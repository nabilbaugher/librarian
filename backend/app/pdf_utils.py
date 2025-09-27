from __future__ import annotations

import re
from io import BytesIO

from pypdf import PdfReader


def extract_text_from_pdf(data: bytes) -> str:
    """Extract text from the uploaded PDF bytes."""
    reader = PdfReader(BytesIO(data))
    text_parts: list[str] = []
    for page in reader.pages:
        extracted = page.extract_text() or ""
        text_parts.append(extracted)
    return "\n".join(text_parts)


def _looks_like_heading(line: str) -> bool:
    """Detect simple headings to upgrade them to markdown headers."""
    words = line.split()
    if not words:
        return False
    if len(words) > 12:
        return False
    # treat fully uppercase or colon-ended short statements as headings
    uppercase_ratio = sum(word.isupper() for word in words) / len(words)
    return uppercase_ratio > 0.6 or line.endswith(":")


def convert_text_to_markdown(text: str) -> str:
    """Convert extracted PDF text into lightweight markdown."""
    markdown_lines: list[str] = []
    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line:
            markdown_lines.append("")
            continue
        if _looks_like_heading(line):
            cleaned = re.sub(r"\s+", " ", line).rstrip(":")
            markdown_lines.append(f"## {cleaned.title()}")
        else:
            # collapse extra internal whitespace but keep equation-like spacing
            cleaned = re.sub(r"\s+", " ", line)
            markdown_lines.append(cleaned)
    markdown = "\n".join(markdown_lines)
    return markdown.strip()


def split_into_words(text: str) -> list[str]:
    """Tokenize text into words for the speed reader."""
    # keep punctuation that helps cadence but drop stray whitespace
    raw_tokens = re.findall(r"[\w'-]+|[.,;:?!]", text)
    tokens: list[str] = []
    for piece in raw_tokens:
        if piece in {".", ",", ";", ":", "?", "!"} and tokens:
            tokens[-1] = f"{tokens[-1]}{piece}"
        else:
            tokens.append(piece)
    return tokens
