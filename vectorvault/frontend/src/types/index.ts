export interface SourceChunk {
  doc_id: string
  title: string
  excerpt: string
  score: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: SourceChunk[]
  timestamp: number
}

export interface DocumentMeta {
  doc_id: string
  title: string
  tags: string[]
  chunk_count: number
  created_at: string
}

export interface ChatResponse {
  answer: string
  sources: SourceChunk[]
}

export interface SearchResponse {
  results: SourceChunk[]
}
