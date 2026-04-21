import { useEffect, useState } from 'react'
import { Trash2, FileText, Tag, RefreshCw, Database } from 'lucide-react'
import { useVaultStore } from '../store/vaultStore'
import type { DocumentMeta } from '../types'

export function DocumentBrowser() {
  const { documents, setDocuments, removeDocument, setError } = useVaultStore()
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [fetching, setFetching] = useState(false)

  async function fetchDocs() {
    setFetching(true)
    try {
      const res = await fetch('/api/documents')
      if (!res.ok) throw new Error('Failed to fetch documents')
      const data: DocumentMeta[] = await res.json()
      setDocuments(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setFetching(false)
    }
  }

  useEffect(() => { fetchDocs() }, [])

  async function handleDelete(doc_id: string) {
    setLoadingId(doc_id)
    try {
      const res = await fetch(`/api/documents/${doc_id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error((await res.json()).detail ?? 'Delete failed')
      removeDocument(doc_id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoadingId(null)
    }
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <div className="p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-semibold text-gray-200">Knowledge Base</h2>
        <button
          onClick={fetchDocs}
          disabled={fetching}
          className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-gray-400 hover:bg-gray-800 hover:text-gray-200 disabled:opacity-40"
        >
          <RefreshCw size={13} className={fetching ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {documents.length === 0 && !fetching ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-gray-600">
          <Database size={36} className="text-gray-800" />
          <p className="text-sm">No documents yet. Add a note or upload a file to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {documents.map((doc) => (
            <div
              key={doc.doc_id}
              className="flex items-start justify-between gap-3 rounded-xl border border-gray-800 bg-gray-900/60 p-4"
            >
              <div className="flex min-w-0 gap-3">
                <FileText size={16} className="mt-0.5 shrink-0 text-vault-500" />
                <div className="min-w-0">
                  <p className="truncate font-medium text-gray-200">{doc.title}</p>
                  <p className="mt-0.5 text-xs text-gray-600">
                    {doc.chunk_count} chunk{doc.chunk_count !== 1 ? 's' : ''} · {formatDate(doc.created_at)}
                  </p>
                  {doc.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {doc.tags.map((t) => (
                        <span key={t} className="flex items-center gap-0.5 rounded-full bg-gray-800 px-2 py-0.5 text-xs text-gray-500">
                          <Tag size={9} /> {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={() => handleDelete(doc.doc_id)}
                disabled={loadingId === doc.doc_id}
                className="shrink-0 rounded-md p-1.5 text-gray-600 hover:bg-red-900/30 hover:text-red-400 disabled:opacity-40 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
