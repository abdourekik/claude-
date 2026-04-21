# Portfolio Project Log

---

## 2026-04-21 — VectorVault

**GitHub:** https://github.com/abdourekik/vectorvault

**One-line description:** A full-stack RAG application that turns documents and notes into a conversational, citable knowledge base.

**Tech Stack:**
- Backend: Python · FastAPI · ChromaDB · sentence-transformers
- LLM: Anthropic Claude Haiku 4.5
- Frontend: React 18 · TypeScript · Tailwind CSS · Zustand · Vite

**Trending inspiration:**
- RAG systems ranked as the #1 in-demand AI skill for 2026 (expertshub.ai)
- AI agent repos (Langflow 146k⭐, Dify 136k⭐) dominating GitHub trending
- Agentic AI developer roles commanding 15–20% salary premium on job boards
- Product Hunt top launches week of April 20 centred on AI knowledge tools and multi-agent coordination

**What makes it portfolio-worthy:**
- Demonstrates full RAG pipeline ownership: chunking → embedding → vector retrieval → LLM synthesis → source citation
- Zero-infra design (ChromaDB embedded, local embeddings) shows architectural pragmatism
- Full-stack: REST API design, React UI, state management, file handling
- Directly maps to "AI-Integrated Full-Stack Developer" job listings circulating in April 2026

---

## 2026-04-21 — TrendHQ (Day 2)

**GitHub:** https://github.com/abdourekik/trendhq

**One-line description:** A keyboard-driven terminal TUI dashboard in Go that aggregates GitHub Trending, Hacker News, and dev.to into one auto-refreshing view.

**Tech Stack:**
- Language: Go 1.22
- TUI: Bubble Tea + Lipgloss + Bubbles (Charmbracelet suite)
- APIs: GitHub Search API · HN Firebase JSON API · dev.to REST API

**Trending inspiration:**
- Go premium salary signal: backend Go roles paying 15–20% above market in April 2026 HN hiring posts
- CLI/TUI tools trending hard — 78% of devs spend >50% of day in terminal (Stack Overflow 2025)
- TypeScript overtook Python as #1 GitHub language; Go dominates systems/infra hiring
- HN top thread: "Are the costs of AI agents also rising exponentially?" — developer tools moment

**What makes it portfolio-worthy:**
- Go proficiency: goroutines, channels, sync primitives (parallel HN fetches via semaphore pool)
- Bubble Tea MVU architecture: immutable model, pure Update/View — shows systems design thinking
- Ships as a single self-contained binary via `go install` — zero runtime deps
- Memorable in a portfolio: TUI apps are visually distinctive and immediately useful
- Completely different stack from Day 1 — demonstrates breadth across Python/FastAPI/React AND Go/TUI
