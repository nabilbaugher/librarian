# Librarian Backend

Prototype FastAPI backend for the Librarian project.

## Setup

```bash
uv venv
. .venv/bin/activate
uv sync
```

## Run

```bash
uv run uvicorn app.main:app --reload
```

The API exposes:

- `POST /api/extract` – accepts a PDF upload (`file` field) and returns extracted plain text, lightweight markdown, and tokenized words.
- `GET /health` – simple health check.

The service enables the frontend to present both the PDF viewer and the parsed reading modes.
