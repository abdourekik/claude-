# VectorVault

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=flat&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![ChromaDB](https://img.shields.io/badge/ChromaDB-0.5-FF6B35?style=flat)](https://trychroma.com)
[![Claude](https://img.shields.io/badge/Claude-Haiku_4.5-7C3AED?style=flat)](https://anthropic.com)

**A full-stack RAG application that turns your documents and notes into a conversational, citable knowledge base.**

Upload files and paste notes → they're automatically chunked, embedded, and stored in a local vector database. Then ask questions in natural language — Claude answers using only your content, with every response citing the exact source chunks it used.

---

## Features

- **Document Ingestion** — Upload `.txt`, `.md`, or `.pdf` files, or paste notes directly. Content is automatically chunked (512 tokens, 64 overlap) and embedded using `sentence-transformers`.
- **Semantic Search** — Vector similarity search via ChromaDB (cosine distance) retrieves the most relevant chunks for any query.
- **RAG Chat** — Claude Haiku synthesizes answers grounded strictly in your retrieved context — no hallucination, always cites sources.
- **Source Transparency** — Every AI response shows which chunks were used, the originating document title, and a similarity score.
- **Knowledge Browser** — View, tag, and delete all indexed documents from a clean library UI.

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│                  React Frontend                  │
│  Chat Panel · Note Input · File Upload · Library │
└──────────────────────┬──────────────────────────┘
                       │ REST API (FastAPI)
┌──────────────────────▼──────────────────────────┐
│                 FastAPI Backend                  │
│                                                  │
│  /ingest/note   /ingest/file   /search           │
│  /chat          /documents     /health           │
└────────────┬──────────────────────┬─────────────┘
             │                      │
┌────────────▼──────┐  ┌───────────▼────────────┐
│   ChromaDB        │  │   Claude Haiku API      │
│  (local vector DB)│  │  (answer generation)    │
└────────────┬──────┘  └────────────────────────┘
             │
┌────────────▼──────────────────────┐
│  sentence-transformers            │
│  all-MiniLM-L6-v2 (local)        │
└───────────────────────────────────┘
```

**Key design decisions:**
- ChromaDB runs fully embedded — no Docker, no external service, data persists to `backend/chroma_db/`
- Embeddings are computed locally with `all-MiniLM-L6-v2` — no API cost for ingestion
- Only the LLM call hits an external API (Claude Haiku — fast and cheap)
- RAG prompt strictly constrains Claude to retrieved context to prevent hallucination

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend API | Python 3.11 · FastAPI · Uvicorn |
| Vector DB | ChromaDB 0.5 (embedded) |
| Embeddings | sentence-transformers `all-MiniLM-L6-v2` |
| LLM | Anthropic Claude Haiku 4.5 |
| PDF Parsing | pypdf |
| Frontend | React 18 · TypeScript · Vite |
| Styling | Tailwind CSS 3 |
| State | Zustand |
| Markdown | react-markdown + remark-gfm |

---

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/)

### 1. Clone

```bash
git clone https://github.com/YOUR_USERNAME/vectorvault.git
cd vectorvault
```

### 2. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp ../.env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

uvicorn main:app --reload
# API running at http://localhost:8000
# Docs at http://localhost:8000/docs
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
# App running at http://localhost:5173
```

### 4. Use It

1. Open `http://localhost:5173`
2. Click **Add Note** or **Upload** to ingest content
3. Switch to **Chat** and ask questions about your documents
4. See answers with source citations and similarity scores

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/ingest/note` | Ingest a text note |
| `POST` | `/ingest/file` | Upload and ingest a file |
| `GET`  | `/search?q=...&top_k=5` | Semantic search |
| `POST` | `/chat` | RAG chat (returns answer + sources) |
| `GET`  | `/documents` | List all indexed documents |
| `DELETE` | `/documents/{doc_id}` | Delete a document |
| `GET`  | `/health` | Health check |

Full interactive docs available at `http://localhost:8000/docs` when the backend is running.

---

## Example Usage

```python
import httpx

# Ingest a note
httpx.post("http://localhost:8000/ingest/note", json={
    "title": "Transformer Architecture",
    "content": "The transformer model uses self-attention mechanisms...",
    "tags": ["ai", "research"]
})

# Ask a question
resp = httpx.post("http://localhost:8000/chat", json={
    "question": "How does self-attention work?",
    "top_k": 3
})
print(resp.json()["answer"])
# → "Based on the Transformer Architecture note, self-attention works by..."
```

---

## Project Structure

```
vectorvault/
├── backend/
│   ├── main.py           # FastAPI app and all route handlers
│   ├── rag_engine.py     # ChromaDB integration, chunking, embedding, retrieval
│   ├── claude_client.py  # Anthropic API client and RAG prompt logic
│   ├── models.py         # Pydantic request/response schemas
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.tsx                      # Root layout and navigation
│   │   ├── components/
│   │   │   ├── ChatPanel.tsx            # Conversational chat UI
│   │   │   ├── NoteInput.tsx            # Text note ingestion form
│   │   │   ├── DocumentUpload.tsx       # File upload with drag-and-drop
│   │   │   ├── DocumentBrowser.tsx      # Library view with delete
│   │   │   └── SourceCard.tsx           # Source citation card
│   │   ├── store/vaultStore.ts          # Zustand global state
│   │   └── types/index.ts               # Shared TypeScript types
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## What I Learned / Highlights

- **Chunking strategy matters** — 512-token chunks with 64-token overlap preserve context across chunk boundaries, improving retrieval recall significantly
- **Cosine similarity in ChromaDB** — returns distances (0 = identical, 2 = opposite); converting to `1 - distance` gives an intuitive similarity score
- **RAG prompt engineering** — constraining Claude to only use provided context eliminates hallucination while keeping answers grounded and citable
- **Local embeddings** — running `all-MiniLM-L6-v2` locally means zero cost and zero latency for ingestion, making the UX feel instant

---

## License

MIT — free to use, fork, and adapt.
