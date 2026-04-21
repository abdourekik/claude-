import { useEffect, useRef, useState } from 'react'
import { Send, Trash2, Bot, User } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useVaultStore } from '../store/vaultStore'
import { SourceCard } from './SourceCard'
import type { ChatMessage, ChatResponse } from '../types'

function uuid() {
  return crypto.randomUUID()
}

export function ChatPanel() {
  const { messages, addMessage, isLoading, setLoading, setError, clearChat } = useVaultStore()
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSend() {
    const q = input.trim()
    if (!q || isLoading) return

    const userMsg: ChatMessage = { id: uuid(), role: 'user', content: q, timestamp: Date.now() }
    addMessage(userMsg)
    setInput('')
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, top_k: 5 }),
      })
      if (!res.ok) throw new Error((await res.json()).detail ?? 'Request failed')
      const data: ChatResponse = await res.json()

      const assistantMsg: ChatMessage = {
        id: uuid(),
        role: 'assistant',
        content: data.answer,
        sources: data.sources,
        timestamp: Date.now(),
      }
      addMessage(assistantMsg)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-800 px-4 py-3">
        <h2 className="font-semibold text-gray-200">Chat with your Knowledge Base</h2>
        {messages.length > 0 && (
          <button
            onClick={clearChat}
            className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-gray-500 hover:bg-gray-800 hover:text-gray-300"
          >
            <Trash2 size={12} /> Clear
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex h-full items-center justify-center">
            <div className="text-center text-gray-600">
              <Bot size={40} className="mx-auto mb-3 text-vault-800" />
              <p className="text-sm">Ask anything about your stored documents and notes.</p>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="mt-1 shrink-0 rounded-full bg-vault-900 p-1.5">
                <Bot size={14} className="text-vault-400" />
              </div>
            )}

            <div className={`max-w-[80%] space-y-2 ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
              <div
                className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'rounded-tr-sm bg-vault-600 text-white'
                    : 'rounded-tl-sm bg-gray-800 text-gray-200'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <div className="prose prose-invert prose-sm max-w-none">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  msg.content
                )}
              </div>

              {msg.sources && msg.sources.length > 0 && (
                <div className="w-full space-y-1.5">
                  <p className="text-xs text-gray-600">Sources used:</p>
                  {msg.sources.map((s, i) => (
                    <SourceCard key={s.doc_id + i} source={s} index={i + 1} />
                  ))}
                </div>
              )}
            </div>

            {msg.role === 'user' && (
              <div className="mt-1 shrink-0 rounded-full bg-gray-800 p-1.5">
                <User size={14} className="text-gray-400" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3">
            <div className="mt-1 shrink-0 rounded-full bg-vault-900 p-1.5">
              <Bot size={14} className="text-vault-400" />
            </div>
            <div className="rounded-2xl rounded-tl-sm bg-gray-800 px-4 py-3">
              <span className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-vault-500"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-800 p-4">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Ask your knowledge base anything…"
            disabled={isLoading}
            className="flex-1 rounded-xl border border-gray-700 bg-gray-800 px-4 py-2.5 text-sm text-gray-200 placeholder-gray-600 outline-none focus:border-vault-500 focus:ring-1 focus:ring-vault-500 disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="rounded-xl bg-vault-600 px-4 py-2.5 text-white hover:bg-vault-500 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
