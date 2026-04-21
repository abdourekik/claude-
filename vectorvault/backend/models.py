from pydantic import BaseModel
from typing import Optional


class NoteIngest(BaseModel):
    content: str
    title: str
    tags: list[str] = []


class ChatRequest(BaseModel):
    question: str
    top_k: int = 5


class SourceChunk(BaseModel):
    doc_id: str
    title: str
    excerpt: str
    score: float


class ChatResponse(BaseModel):
    answer: str
    sources: list[SourceChunk]


class DocumentMeta(BaseModel):
    doc_id: str
    title: str
    tags: list[str]
    chunk_count: int
    created_at: str


class DeleteResponse(BaseModel):
    deleted: int
    doc_id: str


class SearchResponse(BaseModel):
    results: list[SourceChunk]
