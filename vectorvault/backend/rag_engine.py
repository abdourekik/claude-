import uuid
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer

from models import SourceChunk, DocumentMeta

CHUNK_SIZE = 512
CHUNK_OVERLAP = 64
DB_PATH = Path(__file__).parent / "chroma_db"
META_PATH = Path(__file__).parent / "doc_meta.json"

_model: Optional[SentenceTransformer] = None
_client: Optional[chromadb.PersistentClient] = None
_collection = None


def _get_model() -> SentenceTransformer:
    global _model
    if _model is None:
        _model = SentenceTransformer("all-MiniLM-L6-v2")
    return _model


def _get_collection():
    global _client, _collection
    if _client is None:
        _client = chromadb.PersistentClient(
            path=str(DB_PATH),
            settings=Settings(anonymized_telemetry=False),
        )
        _collection = _client.get_or_create_collection(
            name="vectorvault",
            metadata={"hnsw:space": "cosine"},
        )
    return _collection


def _load_meta() -> dict:
    if META_PATH.exists():
        return json.loads(META_PATH.read_text())
    return {}


def _save_meta(meta: dict) -> None:
    META_PATH.write_text(json.dumps(meta, indent=2))


def _chunk_text(text: str) -> list[str]:
    words = text.split()
    chunks, start = [], 0
    while start < len(words):
        end = start + CHUNK_SIZE
        chunks.append(" ".join(words[start:end]))
        start += CHUNK_SIZE - CHUNK_OVERLAP
    return [c for c in chunks if c.strip()]


def ingest_document(content: str, title: str, tags: list[str]) -> DocumentMeta:
    doc_id = str(uuid.uuid4())
    chunks = _chunk_text(content)
    model = _get_model()
    collection = _get_collection()

    embeddings = model.encode(chunks, convert_to_list=True)
    ids = [f"{doc_id}_{i}" for i in range(len(chunks))]
    metadatas = [{"doc_id": doc_id, "title": title, "tags": json.dumps(tags), "chunk_index": i} for i in range(len(chunks))]

    collection.add(ids=ids, embeddings=embeddings, documents=chunks, metadatas=metadatas)

    meta = _load_meta()
    meta[doc_id] = {
        "doc_id": doc_id,
        "title": title,
        "tags": tags,
        "chunk_count": len(chunks),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    _save_meta(meta)

    return DocumentMeta(**meta[doc_id])


def semantic_search(query: str, top_k: int = 5) -> list[SourceChunk]:
    model = _get_model()
    collection = _get_collection()

    query_emb = model.encode([query], convert_to_list=True)
    results = collection.query(query_embeddings=query_emb, n_results=min(top_k, collection.count() or 1))

    chunks = []
    for i, doc in enumerate(results["documents"][0]):
        meta = results["metadatas"][0][i]
        # cosine distance → similarity
        score = 1.0 - (results["distances"][0][i] if results.get("distances") else 0.0)
        chunks.append(SourceChunk(
            doc_id=meta["doc_id"],
            title=meta["title"],
            excerpt=doc[:300] + ("…" if len(doc) > 300 else ""),
            score=round(score, 4),
        ))
    return chunks


def list_documents() -> list[DocumentMeta]:
    meta = _load_meta()
    return [DocumentMeta(**v) for v in meta.values()]


def delete_document(doc_id: str) -> int:
    collection = _get_collection()
    existing = collection.get(where={"doc_id": doc_id})
    if not existing["ids"]:
        return 0
    collection.delete(ids=existing["ids"])

    meta = _load_meta()
    meta.pop(doc_id, None)
    _save_meta(meta)
    return len(existing["ids"])
