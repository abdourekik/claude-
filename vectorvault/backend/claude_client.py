import os
import anthropic
from models import SourceChunk

_client: anthropic.Anthropic | None = None

SYSTEM_PROMPT = """You are VectorVault Assistant, an expert at synthesizing information from a personal knowledge base.

Your job:
1. Answer the user's question using ONLY the provided context chunks.
2. Always cite your sources inline using [Source: <title>] notation.
3. If the context doesn't contain enough information to answer, say so honestly — do NOT hallucinate.
4. Be concise but complete. Use markdown for formatting when helpful."""


def _get_client() -> anthropic.Anthropic:
    global _client
    if _client is None:
        api_key = os.getenv("ANTHROPIC_API_KEY")
        if not api_key:
            raise ValueError("ANTHROPIC_API_KEY is not set")
        _client = anthropic.Anthropic(api_key=api_key)
    return _client


def build_context(chunks: list[SourceChunk]) -> str:
    parts = []
    for i, chunk in enumerate(chunks, 1):
        parts.append(f"[Context {i} | Source: {chunk.title}]\n{chunk.excerpt}")
    return "\n\n---\n\n".join(parts)


def answer_with_rag(question: str, chunks: list[SourceChunk]) -> str:
    if not chunks:
        return "I couldn't find any relevant information in your knowledge base to answer that question."

    context = build_context(chunks)
    user_message = f"""Context from knowledge base:

{context}

---

Question: {question}"""

    client = _get_client()
    message = client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=1024,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_message}],
    )
    return message.content[0].text
