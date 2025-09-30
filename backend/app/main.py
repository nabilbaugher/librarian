from __future__ import annotations

from dataclasses import asdict
from typing import Any

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .pdf_utils import (
    ImageAsset,
    NormalizedElement,
    PartitionError,
    convert_elements_to_markdown,
    normalize_elements,
    partition_pdf,
    plain_text_from_elements,
    split_into_words,
)

app = FastAPI(title="Librarian API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class DocumentElementModel(BaseModel):
    id: str
    type: str
    text: str | None
    metadata: dict[str, Any]
    image_id: str | None
    index: int


class ImageAssetModel(BaseModel):
    id: str
    data: str
    content_type: str
    metadata: dict[str, Any]
    index: int


class ExtractedDocument(BaseModel):
    markdown: str
    plain_text: str
    words: list[str]
    elements: list[DocumentElementModel]
    images: list[ImageAssetModel]


@app.post("/api/extract", response_model=ExtractedDocument)
async def extract_document(file: UploadFile = File(...)) -> ExtractedDocument:
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF uploads are supported")

    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    try:
        raw_elements = await partition_pdf(data, file_name=file.filename)
    except PartitionError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - surface parsing failures
        raise HTTPException(status_code=422, detail=f"Failed to parse document: {exc}") from exc

    normalized_elements, image_assets = normalize_elements(raw_elements)
    markdown = convert_elements_to_markdown(normalized_elements)
    plain_text = plain_text_from_elements(normalized_elements)
    words = split_into_words(plain_text)

    element_models = [
        DocumentElementModel(**asdict(element)) for element in normalized_elements
    ]
    image_models = [ImageAssetModel(**asdict(image)) for image in image_assets]

    return ExtractedDocument(
        markdown=markdown,
        plain_text=plain_text,
        words=words,
        elements=element_models,
        images=image_models,
    )


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}
