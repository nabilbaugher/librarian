from __future__ import annotations

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .pdf_utils import convert_text_to_markdown, extract_text_from_pdf, split_into_words

app = FastAPI(title="Librarian API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ExtractedDocument(BaseModel):
    markdown: str
    plain_text: str
    words: list[str]


@app.post("/api/extract", response_model=ExtractedDocument)
async def extract_document(file: UploadFile = File(...)) -> ExtractedDocument:
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF uploads are supported")

    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    try:
        text = extract_text_from_pdf(data)
    except Exception as exc:  # pragma: no cover - surface parsing failures
        raise HTTPException(status_code=422, detail=f"Failed to extract text: {exc}") from exc

    markdown = convert_text_to_markdown(text)
    words = split_into_words(text)

    return ExtractedDocument(markdown=markdown, plain_text=text, words=words)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}
