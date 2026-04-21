import io
from pathlib import Path

import pypdf
from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

import claude_client
import rag_engine
from models import (
    ChatRequest,
    ChatResponse,
    DeleteResponse,
    DocumentMeta,
    NoteIngest,
    SearchResponse,
)

load_dotenv()

app = FastAPI(title="VectorVault API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Ingest ──────────────────────────────────────────────────────────────────

@app.post("/ingest/note", response_model=DocumentMeta)
def ingest_note(payload: NoteIngest):
    if not payload.content.strip():
        raise HTTPException(400, "Content cannot be empty")
    return rag_engine.ingest_document(payload.content, payload.title, payload.tags)


@app.post("/ingest/file", response_model=DocumentMeta)
async def ingest_file(
    file: UploadFile = File(...),
    title: str = Form(""),
    tags: str = Form(""),
):
    raw = await file.read()
    filename = file.filename or "upload"
    doc_title = title.strip() or Path(filename).stem

    tag_list = [t.strip() for t in tags.split(",") if t.strip()]

    if filename.endswith(".pdf"):
        reader = pypdf.PdfReader(io.BytesIO(raw))
        content = "\n".join(page.extract_text() or "" for page in reader.pages)
    else:
        content = raw.decode("utf-8", errors="replace")

    if not content.strip():
        raise HTTPException(400, "Could not extract text from the uploaded file")

    return rag_engine.ingest_document(content, doc_title, tag_list)


# ── Search ───────────────────────────────────────────────────────────────────

@app.get("/search", response_model=SearchResponse)
def search(q: str, top_k: int = 5):
    if not q.strip():
        raise HTTPException(400, "Query cannot be empty")
    results = rag_engine.semantic_search(q, top_k)
    return SearchResponse(results=results)


# ── Chat ─────────────────────────────────────────────────────────────────────

@app.post("/chat", response_model=ChatResponse)
def chat(payload: ChatRequest):
    if not payload.question.strip():
        raise HTTPException(400, "Question cannot be empty")
    chunks = rag_engine.semantic_search(payload.question, payload.top_k)
    answer = claude_client.answer_with_rag(payload.question, chunks)
    return ChatResponse(answer=answer, sources=chunks)


# ── Documents ────────────────────────────────────────────────────────────────

@app.get("/documents", response_model=list[DocumentMeta])
def list_docs():
    return rag_engine.list_documents()


@app.delete("/documents/{doc_id}", response_model=DeleteResponse)
def delete_doc(doc_id: str):
    deleted = rag_engine.delete_document(doc_id)
    if deleted == 0:
        raise HTTPException(404, f"Document '{doc_id}' not found")
    return DeleteResponse(deleted=deleted, doc_id=doc_id)


@app.get("/health")
def health():
    return {"status": "ok"}
