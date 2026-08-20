from __future__ import annotations

import os
import shutil
import sqlite3
import tempfile
import threading
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from bson import ObjectId
from bson.errors import InvalidId
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
import whisper
from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, Field


ROOT_DIR = Path(__file__).resolve().parent
DATA_DIR = ROOT_DIR / "data"
STATIC_DIR = ROOT_DIR / "static"
TEMPLATES_DIR = ROOT_DIR / "templates"
DB_PATH = DATA_DIR / "procucev.sqlite3"

DATA_DIR.mkdir(exist_ok=True)
STATIC_DIR.mkdir(exist_ok=True)
TEMPLATES_DIR.mkdir(exist_ok=True)

WHISPER_MODEL_NAME = os.getenv("WHISPER_MODEL", "base")
WHISPER_DEVICE = os.getenv("WHISPER_DEVICE", "cpu")
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://127.0.0.1:27017")
MONGODB_DB_NAME = os.getenv("MONGODB_DB_NAME", "procucev_db")

_mongo_client: AsyncIOMotorClient | None = None
_mongo_db: AsyncIOMotorDatabase | None = None
_whisper_model: Any | None = None
_whisper_lock = threading.Lock()


def get_transcriptions_collection():
    if _mongo_db is None:
        raise RuntimeError("MongoDB is not initialized. Please ensure MongoDB is running.")
    return _mongo_db["transcriptions"]


async def migrate_from_sqlite_if_needed(collection) -> None:
    """Migrate legacy SQLite records to MongoDB on startup if collection is empty."""
    try:
        count = await collection.count_documents({})
        if count == 0 and DB_PATH.exists():
            conn = sqlite3.connect(DB_PATH)
            conn.row_factory = sqlite3.Row
            rows = conn.execute("SELECT * FROM transcriptions ORDER BY id ASC").fetchall()
            docs = []
            for row in rows:
                docs.append({
                    "title": row["title"],
                    "transcript": row["transcript"],
                    "language": row["language"],
                    "duration_seconds": row["duration_seconds"],
                    "word_count": row["word_count"],
                    "source": row["source"],
                    "created_at": row["created_at"],
                    "updated_at": row["updated_at"],
                })
            conn.close()
            if docs:
                await collection.insert_many(docs)
    except Exception:
        pass


@asynccontextmanager
async def lifespan(app: FastAPI):
    global _mongo_client, _mongo_db
    _mongo_client = AsyncIOMotorClient(MONGODB_URI, serverSelectionTimeoutMS=5000)
    _mongo_db = _mongo_client[MONGODB_DB_NAME]
    collection = _mongo_db["transcriptions"]

    try:
        await collection.create_index([("created_at", -1)])
        await collection.create_index(
            [("title", "text"), ("transcript", "text")],
            default_language="none",
            language_override="language_stemming",
        )
        await migrate_from_sqlite_if_needed(collection)
    except Exception as exc:
        print(f"MongoDB index setup or migration notice: {exc}")

    yield

    if _mongo_client:
        _mongo_client.close()


app = FastAPI(title="Procucev Speech-to-Text Studio", version="1.0.0", lifespan=lifespan)
templates = Jinja2Templates(directory=str(TEMPLATES_DIR))
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


class TranscriptionPayload(BaseModel):
    title: str = Field(default="")
    transcript: str = Field(default="")
    language: str = Field(default="auto")
    duration_seconds: int = Field(default=0, ge=0)


def now_utc() -> str:
    return datetime.now(timezone.utc).isoformat()


def normalize_text(value: str | None) -> str:
    return " ".join((value or "").split())


def count_words(value: str | None) -> int:
    text = normalize_text(value)
    return len(text.split()) if text else 0


def default_title(transcript: str) -> str:
    text = normalize_text(transcript)
    if not text:
        return "Untitled transcription"
    return f"Transcription {datetime.now().strftime('%b %d, %H:%M')}"


def serialize_transcription(doc: dict[str, Any]) -> dict[str, Any]:
    doc_id = str(doc.get("_id", doc.get("id", "")))
    transcript = doc.get("transcript") or ""
    preview = normalize_text(transcript)
    if len(preview) > 160:
        preview = preview[:157].rsplit(" ", 1)[0] + "..."

    return {
        "id": doc_id,
        "title": doc.get("title", ""),
        "transcript": transcript,
        "preview": preview,
        "language": doc.get("language", "auto"),
        "duration_seconds": doc.get("duration_seconds", 0),
        "word_count": doc.get("word_count", 0),
        "source": doc.get("source", "whisper"),
        "created_at": doc.get("created_at", ""),
        "updated_at": doc.get("updated_at", ""),
    }


def parse_query_id(record_id: str) -> dict[str, Any]:
    try:
        return {"_id": ObjectId(record_id)}
    except (InvalidId, TypeError):
        return {"id": record_id}


async def get_transcription_or_404(record_id: str) -> dict[str, Any]:
    collection = get_transcriptions_collection()
    query = parse_query_id(record_id)
    doc = await collection.find_one(query)
    if doc is None:
        raise HTTPException(status_code=404, detail="Transcription not found")
    return doc


async def list_transcriptions(search: str | None = None, limit: int = 100) -> list[dict[str, Any]]:
    limit = max(1, min(int(limit or 100), 250))
    collection = get_transcriptions_collection()
    query: dict[str, Any] = {}

    clean_search = normalize_text(search)
    if clean_search:
        regex_pattern = {"$regex": clean_search, "$options": "i"}
        query = {
            "$or": [
                {"title": regex_pattern},
                {"transcript": regex_pattern},
                {"language": regex_pattern},
            ]
        }

    cursor = collection.find(query).sort("created_at", -1).limit(limit)
    docs = await cursor.to_list(length=limit)
    return [serialize_transcription(doc) for doc in docs]


async def get_dashboard_stats() -> dict[str, Any]:
    collection = get_transcriptions_collection()
    total_sessions = await collection.count_documents({})
    
    pipeline = [
        {"$group": {"_id": None, "total_words": {"$sum": "$word_count"}}}
    ]
    agg_result = await collection.aggregate(pipeline).to_list(length=1)
    total_words = agg_result[0]["total_words"] if agg_result else 0

    latest_cursor = collection.find().sort("created_at", -1).limit(1)
    latest_docs = await latest_cursor.to_list(length=1)
    latest = latest_docs[0] if latest_docs else None

    latest_title = latest.get("title") if latest else None
    latest_created_at = latest.get("created_at") if latest else None
    return {
        "total_sessions": total_sessions,
        "total_words": total_words,
        "latest_title": latest_title,
        "latest_created_at": latest_created_at,
        "model_name": WHISPER_MODEL_NAME,
        "model_device": WHISPER_DEVICE,
        "database": "MongoDB",
    }


def get_whisper_model() -> Any:
    global _whisper_model
    if _whisper_model is None:
        with _whisper_lock:
            if _whisper_model is None:
                _whisper_model = whisper.load_model(
                    WHISPER_MODEL_NAME,
                    device=WHISPER_DEVICE,
                )
    return _whisper_model


def transcribe_audio_file(audio_path: Path, language: str = "auto", context: str = "") -> tuple[str, str]:
    try:
        model = get_whisper_model()
    except Exception as exc:  # pragma: no cover - depends on local model availability
        raise RuntimeError(
            "Whisper model is not available locally. Browser speech recognition still works, "
            "or you can cache the selected model before using the upload fallback."
        ) from exc

    options: dict[str, Any] = {
        "task": "transcribe",
        "verbose": False,
        "temperature": 0.0,
        "beam_size": 1,
        "best_of": 1,
        "condition_on_previous_text": False,
        "fp16": False,
    }

    normalized_language = normalize_text(language).lower()
    if normalized_language and normalized_language not in {"auto", "mixed"}:
        options["language"] = normalized_language

    prompt = normalize_text(context)
    if prompt:
        options["initial_prompt"] = prompt[:400]

    result = model.transcribe(str(audio_path), **options)
    text = normalize_text(result.get("text", ""))
    detected_language = result.get("language") or normalized_language or "auto"
    return text, detected_language


@app.get("/", response_class=HTMLResponse)
async def home(request: Request) -> HTMLResponse:
    stats = await get_dashboard_stats()
    return templates.TemplateResponse(
        request,
        "index.html",
        {
            "stats": stats,
            "language_options": [
                {"value": "auto", "label": "Auto detect"},
                {"value": "en", "label": "English"},
                {"value": "hi", "label": "Hindi"},
            ],
        },
    )


@app.get("/api/status")
async def api_status() -> dict[str, Any]:
    stats = await get_dashboard_stats()
    stats["model_loaded"] = _whisper_model is not None
    return stats


@app.get("/api/transcriptions")
async def api_list_transcriptions(search: str | None = None, limit: int = 100) -> dict[str, Any]:
    items = await list_transcriptions(search=search, limit=limit)
    stats = await get_dashboard_stats()
    return {
        "items": items,
        "stats": stats,
    }


@app.get("/api/transcriptions/{record_id}")
async def api_get_transcription(record_id: str) -> dict[str, Any]:
    doc = await get_transcription_or_404(record_id)
    return {"item": serialize_transcription(doc)}


@app.post("/api/transcriptions")
async def api_create_transcription(payload: TranscriptionPayload) -> dict[str, Any]:
    transcript = normalize_text(payload.transcript)
    if not transcript:
        raise HTTPException(status_code=422, detail="Transcript cannot be empty")

    title = normalize_text(payload.title) or default_title(transcript)
    language = normalize_text(payload.language) or "auto"
    duration_seconds = max(int(payload.duration_seconds or 0), 0)
    word_total = count_words(transcript)
    timestamp = now_utc()
    source = f"whisper:{WHISPER_MODEL_NAME}"

    new_doc = {
        "title": title,
        "transcript": transcript,
        "language": language,
        "duration_seconds": duration_seconds,
        "word_count": word_total,
        "source": source,
        "created_at": timestamp,
        "updated_at": timestamp,
    }

    collection = get_transcriptions_collection()
    result = await collection.insert_one(new_doc)
    doc = await collection.find_one({"_id": result.inserted_id})
    stats = await get_dashboard_stats()

    return {"item": serialize_transcription(doc), "stats": stats}


@app.put("/api/transcriptions/{record_id}")
async def api_update_transcription(record_id: str, payload: TranscriptionPayload) -> dict[str, Any]:
    existing = await get_transcription_or_404(record_id)
    transcript = normalize_text(payload.transcript)
    if not transcript:
        raise HTTPException(status_code=422, detail="Transcript cannot be empty")

    title = normalize_text(payload.title) or existing.get("title", "")
    language = normalize_text(payload.language) or existing.get("language", "auto")
    duration_seconds = max(int(payload.duration_seconds or existing.get("duration_seconds") or 0), 0)
    word_total = count_words(transcript)
    updated_at = now_utc()

    update_fields = {
        "title": title,
        "transcript": transcript,
        "language": language,
        "duration_seconds": duration_seconds,
        "word_count": word_total,
        "updated_at": updated_at,
    }

    collection = get_transcriptions_collection()
    query = parse_query_id(record_id)
    await collection.update_one(query, {"$set": update_fields})
    doc = await collection.find_one(query)
    stats = await get_dashboard_stats()

    return {"item": serialize_transcription(doc), "stats": stats}


@app.delete("/api/transcriptions/{record_id}")
async def api_delete_transcription(record_id: str) -> dict[str, Any]:
    await get_transcription_or_404(record_id)
    collection = get_transcriptions_collection()
    query = parse_query_id(record_id)
    await collection.delete_one(query)
    stats = await get_dashboard_stats()
    return {"deleted": True, "record_id": record_id, "stats": stats}


@app.post("/api/transcribe")
def api_transcribe_chunk(
    audio: UploadFile = File(...),
    language: str = Form("auto"),
    context: str = Form(""),
) -> dict[str, Any]:
    suffix = Path(audio.filename or "").suffix or ".webm"
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp_file:
            shutil.copyfileobj(audio.file, tmp_file)
            tmp_path = Path(tmp_file.name)

        text, detected_language = transcribe_audio_file(
            tmp_path,
            language=language,
            context=context,
        )
        return {
            "text": text,
            "language": detected_language,
            "model_name": WHISPER_MODEL_NAME,
            "model_device": WHISPER_DEVICE,
        }
    except RuntimeError as exc:  # pragma: no cover - depends on local model availability
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - surfaced to the UI
        raise HTTPException(status_code=500, detail=f"Transcription failed: {exc}") from exc
    finally:
        if tmp_path and tmp_path.exists():
            tmp_path.unlink(missing_ok=True)
