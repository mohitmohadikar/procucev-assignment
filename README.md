# Procucev AI Tech Hiring Assignment

This repository implements a real-time speech-to-text web app for the Procucev assignment.

## What it does

- Records microphone audio in the browser
- Uses browser speech recognition for live transcription when available
- Keeps a Whisper upload fallback for local deployments that have model weights cached
- Shows live multilingual transcription while speaking
- Stores completed transcripts in SQLite
- Lets you view, edit, and delete transcription history from the dashboard

## Tech Stack

- Backend: FastAPI
- Transcription: OpenAI Whisper
- Database: MongoDB (Async via Motor)
- Frontend: Vanilla HTML, CSS, and JavaScript

## Local Setup

1. Install dependencies:

```bash
python3 -m pip install -r requirements.txt
```

2. Make sure `ffmpeg` and `mongodb` are available and running.

3. Run the app:

```bash
uvicorn app:app --reload
```

4. Open `http://127.0.0.1:8000`

## Environment Variables

- `MONGODB_URI` - MongoDB connection string, defaults to `mongodb://127.0.0.1:27017`
- `MONGODB_DB_NAME` - MongoDB database name, defaults to `procucev_db`
- `WHISPER_MODEL` - Whisper model name, defaults to `base`
- `WHISPER_DEVICE` - Whisper device, defaults to `cpu`

If you want a lighter model for faster startup, set:

```bash
export WHISPER_MODEL=tiny
```

## Notes

- The live transcription flow prefers browser speech recognition so it works even in locked-down environments.
- The backend still includes a Whisper transcription endpoint for local deployments that can cache model weights.
- The app stores transcript sessions in SQLite and exposes CRUD endpoints for dashboard management.
- If you want the Whisper path, set `WHISPER_MODEL` to a cached model or run it in an environment that can download the weights.
