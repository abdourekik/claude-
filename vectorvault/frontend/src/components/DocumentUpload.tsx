import { useRef, useState } from 'react'
import { Upload, FileText, CheckCircle } from 'lucide-react'
import { useVaultStore } from '../store/vaultStore'
import type { DocumentMeta } from '../types'

export function DocumentUpload() {
  const { setLoading, setError, setDocuments, documents } = useVaultStore()
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [tags, setTags] = useState('')
  const [dragging, setDragging] = useState(false)
  const [success, setSuccess] = useState<DocumentMeta | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) setFile(dropped)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file) return

    setLoading(true)
    setError(null)
    setSuccess(null)

    const form = new FormData()
    form.append('file', file)
    form.append('title', title.trim() || file.name.replace(/\.[^.]+$/, ''))
    form.append('tags', tags)

    try {
      const res = await fetch('/api/ingest/file', { method: 'POST', body: form })
      if (!res.ok) throw new Error((await res.json()).detail ?? 'Upload failed')
      const doc: DocumentMeta = await res.json()
      setSuccess(doc)
      setDocuments([...documents, doc])
      setFile(null)
      setTitle('')
      setTags('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6">
      <h2 className="mb-5 font-semibold text-gray-200">Upload a Document</h2>

      {success && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-green-800 bg-green-900/30 px-4 py-3 text-sm text-green-400">
          <CheckCircle size={16} />
          <span>
            <strong>{success.title}</strong> uploaded — {success.chunk_count} chunk{success.chunk_count !== 1 ? 's' : ''} indexed.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
            dragging ? 'border-vault-500 bg-vault-900/20' : 'border-gray-700 hover:border-gray-600'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".txt,.md,.pdf"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          {file ? (
            <div className="flex flex-col items-center gap-2">
              <FileText size={32} className="text-vault-400" />
              <p className="font-medium text-vault-300">{file.name}</p>
              <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-gray-500">
              <Upload size={32} />
              <p className="text-sm">Drop a file here, or click to browse</p>
              <p className="text-xs">.txt · .md · .pdf</p>
            </div>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-gray-400">Title (optional)</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Leave blank to use filename"
            className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-200 placeholder-gray-600 outline-none focus:border-vault-500 focus:ring-1 focus:ring-vault-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-gray-400">Tags (comma-separated, optional)</label>
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="research, ai, notes"
            className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-200 placeholder-gray-600 outline-none focus:border-vault-500 focus:ring-1 focus:ring-vault-500"
          />
        </div>

        <button
          type="submit"
          disabled={!file}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-vault-600 py-2.5 text-sm font-medium text-white hover:bg-vault-500 transition-colors disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Upload size={16} />
          Upload & Index
        </button>
      </form>
    </div>
  )
}
