from __future__ import annotations

import asyncio
import os
import re
from dataclasses import dataclass
from functools import lru_cache
from typing import Any, Iterable, Mapping

from unstructured_client import UnstructuredClient
from unstructured_client.models.errors.sdkerror import SDKError
from unstructured_client.models.operations import partition as partition_ops
from unstructured_client.models.shared import partition_parameters as shared_params

try:  # optional dependency; skip silently if unavailable
    import dotenv
except ImportError:  # pragma: no cover - handled at runtime
    dotenv = None

if dotenv:
    dotenv.load_dotenv()

UNSTRUCTURED_API_URL = os.getenv("UNSTRUCTURED_API_URL")


class PartitionError(RuntimeError):
    """Raised when the Unstructured partition API returns an error response."""


@dataclass(slots=True)
class NormalizedElement:
    """Representation of a single element returned by the Unstructured API."""

    id: str
    type: str
    text: str | None
    metadata: dict[str, Any]
    image_id: str | None
    index: int


@dataclass(slots=True)
class ImageAsset:
    """Binary image referenced from an element in the parsed document."""

    id: str
    data: str
    content_type: str
    metadata: dict[str, Any]
    index: int


@lru_cache(maxsize=1)
def _get_partition_client() -> UnstructuredClient:
    api_key = os.getenv("UNSTRUCTURED_API_KEY")
    if not api_key:
        raise PartitionError(
            "UNSTRUCTURED_API_KEY is not configured. Set it in the environment before running."
        )

    kwargs: dict[str, Any] = {"api_key_auth": api_key}
    if UNSTRUCTURED_API_URL:
        kwargs["server_url"] = UNSTRUCTURED_API_URL.rstrip("/")

    return UnstructuredClient(**kwargs)


async def partition_pdf(data: bytes, *, file_name: str | None = None) -> list[dict[str, Any]]:
    """Call the Unstructured SDK and return raw element dictionaries."""

    client = _get_partition_client()
    display_name = file_name or "document.pdf"
    partition_params = shared_params.PartitionParameters(
        files=shared_params.Files(
            content=data,
            file_name=display_name,
            content_type="application/pdf",
        ),
        strategy=shared_params.Strategy.HI_RES,
        include_page_breaks=False,
        extract_image_block_types=["Image", "Table"],
    )
    request = partition_ops.PartitionRequest(partition_parameters=partition_params)

    try:
        response = await asyncio.to_thread(
            client.general.partition,
            request=request,
        )
    except SDKError as exc:  # pragma: no cover - tested via API call
        raise PartitionError(
            f"Unstructured API error ({exc.status_code}): {exc.body or exc.message}"
        ) from exc
    except Exception as exc:  # pragma: no cover - surface unexpected failures
        raise PartitionError(f"Failed to reach Unstructured API: {exc}") from exc

    if response.status_code >= 400 or response.elements is None:
        raise PartitionError(
            f"Unstructured API returned an unexpected response ({response.status_code})."
        )

    return response.elements


def _coerce_dict(value: Mapping[str, Any] | None) -> dict[str, Any]:
    return dict(value) if value else {}


def normalize_elements(
    raw_elements: Iterable[Mapping[str, Any]],
) -> tuple[list[NormalizedElement], list[ImageAsset]]:
    """Generate normalized element and image records for the frontend."""

    normalized: list[NormalizedElement] = []
    images: list[ImageAsset] = []

    for index, raw in enumerate(raw_elements):
        element_type = str(raw.get("type") or raw.get("element_type") or "Unknown")
        metadata = _coerce_dict(raw.get("metadata"))
        element_id = str(
            raw.get("element_id")
            or metadata.get("element_id")
            or metadata.get("id")
            or f"element-{index}"
        )

        image_base64 = metadata.pop("image_base64", None)
        image_mime_type = metadata.pop("image_mime_type", None)
        caption = metadata.get("caption") or raw.get("text")
        image_id: str | None = None

        if image_base64:
            image_id = str(metadata.get("image_id") or f"image-{index}")
            images.append(
                ImageAsset(
                    id=image_id,
                    data=image_base64,
                    content_type=str(image_mime_type or "image/png"),
                    metadata={
                        "caption": caption,
                        "element_id": element_id,
                        "page_number": metadata.get("page_number"),
                    },
                    index=index,
                )
            )

        normalized.append(
            NormalizedElement(
                id=element_id,
                type=element_type,
                text=(raw.get("text") if raw.get("text") is not None else None),
                metadata=metadata,
                image_id=image_id,
                index=index,
            )
        )

    return normalized, images


def plain_text_from_elements(elements: Iterable[NormalizedElement]) -> str:
    blocks: list[str] = []
    for element in elements:
        if not element.text:
            continue
        clean = element.text.strip()
        if not clean:
            continue
        if element.type.lower() in {
            "list_item",
            "bulleted_list_item",
            "enumerated_list_item",
        }:
            blocks.append(f"- {clean}")
        else:
            blocks.append(clean)
    return "\n\n".join(blocks)


def convert_elements_to_markdown(elements: Iterable[NormalizedElement]) -> str:
    lines: list[str] = []
    for element in elements:
        lower_type = element.type.lower()
        text = (element.text or "").strip()

        if not text and not element.image_id:
            continue

        if lower_type in {"title", "header", "heading"}:
            level = int(
                element.metadata.get("level")
                or element.metadata.get("heading_level")
                or 1
            )
            level = max(1, min(level, 6))
            if text:
                lines.append(f"{'#' * level} {text}")
        elif lower_type == "section-header":
            if text:
                lines.append(f"### {text}")
        elif lower_type in {"list_item", "bulleted_list_item"}:
            lines.append(f"- {text}")
        elif lower_type == "enumerated_list_item":
            lines.append(f"1. {text}")
        elif lower_type == "table":
            table_markdown = element.metadata.get("text_as_html") or text
            if table_markdown:
                lines.append(table_markdown)
        elif lower_type in {"equation", "formula"}:
            if text:
                lines.append(f"$$\n{text}\n$$")
        elif element.image_id:
            caption = element.metadata.get("caption") or text or "Image"
            lines.append(f"![{caption}](image:{element.image_id})")
        else:
            if text:
                lines.append(text)

    return "\n\n".join(lines).strip()


def split_into_words(text: str) -> list[str]:
    """Tokenize text into words for the speed reader."""
    raw_tokens = re.findall(r"[\w'-]+|[.,;:?!]", text)
    tokens: list[str] = []
    for piece in raw_tokens:
        if piece in {".", ",", ";", ":", "?", "!"} and tokens:
            tokens[-1] = f"{tokens[-1]}{piece}"
        else:
            tokens.append(piece)
    return tokens
