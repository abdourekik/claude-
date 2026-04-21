import { useState } from 'react'
import { PlusCircle, Tag, X, CheckCircle } from 'lucide-react'
import { useVaultStore } from '../store/vaultStore'
import type { DocumentMeta } from '../types'

export function NoteInput() {
  const { setLoading, setError, setDocuments, documents } = useVaultStore()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [success, setSuccess] = useState<DocumentMeta | null>(null)

  function addTag() {
    const t = tagInput.trim().toLowerCase()
    if (t && !tags.includes(t)) setTags((prev) => [...prev, t])
    setTagInput('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const res = await fetch('/api/ingest/note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), content: content.trim(), tags }),
      })
      if (!res.ok) throw new Error((await res.json()).detail ?? 'Ingest failed')
      const doc: DocumentMeta = await res.json()
      setSuccess(doc)
      setDocuments([...documents, doc])
      setTitle('')
      setContent('')
      setTags([])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6">
      <h2 className="mb-5 font-semibold text-gray-200">Add a Note</h2>

      {success && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-green-800 bg-green-900/30 px-4 py-3 text-sm text-green-400">
          <CheckCircle size={16} />
          <span>
            <strong>{success.title}</strong> added — {success.chunk_count} chunk{success.chunk_count !== 1 ? 's' : ''} indexed.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-gray-400">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="My note title"
            required
            className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-200 placeholder-gray-600 outline-none focus:border-vault-500 focus:ring-1 focus:ring-vault-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-gray-400">Content</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paste or type your note content here…"
            required
            rows={8}
            className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-200 placeholder-gray-600 outline-none focus:border-vault-500 focus:ring-1 focus:ring-vault-500 font-mono"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-gray-400">Tags (optional)</label>
          <div className="flex gap-2">
            <input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
              placeholder="Add tag + Enter"
              className="flex-1 rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-200 placeholder-gray-600 outline-none focus:border-vault-500 focus:ring-1 focus:ring-vault-500"
            />
            <button
              type="button"
              onClick={addTag}
              className="rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-gray-400 hover:bg-gray-700"
            >
              <Tag size={15} />
            </button>
          </div>
          {tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {tags.map((t) => (
                <span key={t} className="flex items-center gap-1 rounded-full bg-vault-900/60 px-2 py-0.5 text-xs text-vault-400">
                  {t}
                  <button type="button" onClick={() => setTags(tags.filter((x) => x !== t))}>
                    <X size={11} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-vault-600 py-2.5 text-sm font-medium text-white hover:bg-vault-500 transition-colors disabled:opacity-40"
        >
          <PlusCircle size={16} />
          Add to Knowledge Base
        </button>
      </form>
    </div>
  )
}
