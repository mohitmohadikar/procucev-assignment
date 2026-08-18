from __future__ import annotations

import os
import shutil
import sqlite3
import tempfile
import threading
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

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

app = FastAPI(title="Procucev Speech-to-Text Studio", version="1.0.0")
templates = Jinja2Templates(directory=str(TEMPLATES_DIR))
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

_whisper_model: Any | None = None
_whisper_lock = threading.Lock()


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


def open_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, timeout=30)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    conn.execute("PRAGMA busy_timeout=5000")
    return conn


def init_db() -> None:
    with open_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS transcriptions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                transcript TEXT NOT NULL,
                language TEXT NOT NULL DEFAULT 'auto',
                duration_seconds INTEGER NOT NULL DEFAULT 0,
                word_count INTEGER NOT NULL DEFAULT 0,
                source TEXT NOT NULL DEFAULT 'whisper',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE INDEX IF NOT EXISTS idx_transcriptions_created_at
            ON transcriptions(created_at DESC)
            """
        )


init_db()


def serialize_transcription(row: sqlite3.Row) -> dict[str, Any]:
    transcript = row["transcript"] or ""
    preview = normalize_text(transcript)
    if len(preview) > 160:
        preview = preview[:157].rsplit(" ", 1)[0] + "..."

    return {
        "id": row["id"],
        "title": row["title"],
        "transcript": transcript,
        "preview": preview,
        "language": row["language"],
        "duration_seconds": row["duration_seconds"],
        "word_count": row["word_count"],
        "source": row["source"],
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


def get_transcription_or_404(record_id: int) -> sqlite3.Row:
    with open_db() as conn:
        row = conn.execute(
            "SELECT * FROM transcriptions WHERE id = ?",
            (record_id,),
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Transcription not found")
    return row


def list_transcriptions(search: str | None = None, limit: int = 100) -> list[dict[str, Any]]:
    limit = max(1, min(int(limit or 100), 250))
    query = "SELECT * FROM transcriptions"
    params: list[Any] = []

    clean_search = normalize_text(search)
    if clean_search:
        query += " WHERE title LIKE ? OR transcript LIKE ? OR language LIKE ?"
        like = f"%{clean_search}%"
        params.extend([like, like, like])

    query += " ORDER BY created_at DESC, id DESC LIMIT ?"
    params.append(limit)

    with open_db() as conn:
        rows = conn.execute(query, params).fetchall()

    return [serialize_transcription(row) for row in rows]


def get_dashboard_stats() -> dict[str, Any]:
    with open_db() as conn:
        total_sessions = conn.execute(
            "SELECT COUNT(*) FROM transcriptions"
        ).fetchone()[0]
        total_words = conn.execute(
            "SELECT COALESCE(SUM(word_count), 0) FROM transcriptions"
        ).fetchone()[0]
        latest = conn.execute(
            "SELECT title, created_at FROM transcriptions ORDER BY created_at DESC, id DESC LIMIT 1"
        ).fetchone()

    latest_title = latest["title"] if latest else None
    latest_created_at = latest["created_at"] if latest else None
    return {
        "total_sessions": total_sessions,
        "total_words": total_words,
        "latest_title": latest_title,
        "latest_created_at": latest_created_at,
        "model_name": WHISPER_MODEL_NAME,
        "model_device": WHISPER_DEVICE,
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
def home(request: Request) -> HTMLResponse:
    stats = get_dashboard_stats()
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
def api_status() -> dict[str, Any]:
    stats = get_dashboard_stats()
    stats["model_loaded"] = _whisper_model is not None
    return stats


@app.get("/api/transcriptions")
def api_list_transcriptions(search: str | None = None, limit: int = 100) -> dict[str, Any]:
    return {
        "items": list_transcriptions(search=search, limit=limit),
        "stats": get_dashboard_stats(),
    }


@app.get("/api/transcriptions/{record_id}")
def api_get_transcription(record_id: int) -> dict[str, Any]:
    row = get_transcription_or_404(record_id)
    return {"item": serialize_transcription(row)}


@app.post("/api/transcriptions")
def api_create_transcription(payload: TranscriptionPayload) -> dict[str, Any]:
    transcript = normalize_text(payload.transcript)
    if not transcript:
        raise HTTPException(status_code=422, detail="Transcript cannot be empty")

    title = normalize_text(payload.title) or default_title(transcript)
    language = normalize_text(payload.language) or "auto"
    duration_seconds = max(int(payload.duration_seconds or 0), 0)
    word_total = count_words(transcript)
    timestamp = now_utc()
    source = f"whisper:{WHISPER_MODEL_NAME}"

    with open_db() as conn:
        cursor = conn.execute(
            """
            INSERT INTO transcriptions (
                title, transcript, language, duration_seconds, word_count,
                source, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                title,
                transcript,
                language,
                duration_seconds,
                word_total,
                source,
                timestamp,
                timestamp,
            ),
        )
        record_id = cursor.lastrowid
        row = conn.execute(
            "SELECT * FROM transcriptions WHERE id = ?",
            (record_id,),
        ).fetchone()

    return {"item": serialize_transcription(row), "stats": get_dashboard_stats()}


@app.put("/api/transcriptions/{record_id}")
def api_update_transcription(record_id: int, payload: TranscriptionPayload) -> dict[str, Any]:
    existing = get_transcription_or_404(record_id)
    transcript = normalize_text(payload.transcript)
    if not transcript:
        raise HTTPException(status_code=422, detail="Transcript cannot be empty")

    title = normalize_text(payload.title) or existing["title"]
    language = normalize_text(payload.language) or existing["language"]
    duration_seconds = max(int(payload.duration_seconds or existing["duration_seconds"] or 0), 0)
    word_total = count_words(transcript)
    updated_at = now_utc()

    with open_db() as conn:
        conn.execute(
            """
            UPDATE transcriptions
            SET title = ?, transcript = ?, language = ?, duration_seconds = ?,
                word_count = ?, updated_at = ?
            WHERE id = ?
            """,
            (
                title,
                transcript,
                language,
                duration_seconds,
                word_total,
                updated_at,
                record_id,
            ),
        )
        row = conn.execute(
            "SELECT * FROM transcriptions WHERE id = ?",
            (record_id,),
        ).fetchone()

    return {"item": serialize_transcription(row), "stats": get_dashboard_stats()}


@app.delete("/api/transcriptions/{record_id}")
def api_delete_transcription(record_id: int) -> dict[str, Any]:
    get_transcription_or_404(record_id)
    with open_db() as conn:
        conn.execute("DELETE FROM transcriptions WHERE id = ?", (record_id,))
    return {"deleted": True, "record_id": record_id, "stats": get_dashboard_stats()}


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
