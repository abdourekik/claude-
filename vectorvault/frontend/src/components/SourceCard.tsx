import { FileText } from 'lucide-react'
import type { SourceChunk } from '../types'

interface Props {
  source: SourceChunk
  index: number
}

export function SourceCard({ source, index }: Props) {
  const pct = Math.round(source.score * 100)

  return (
    <div className="rounded-lg border border-gray-700 bg-gray-800/60 p-3 text-sm">
      <div className="flex items-start gap-2">
        <FileText size={14} className="mt-0.5 shrink-0 text-vault-400" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-medium text-vault-300">
              [{index}] {source.title}
            </span>
            <span className="shrink-0 rounded-full bg-vault-900/60 px-2 py-0.5 text-xs text-vault-400">
              {pct}%
            </span>
          </div>
          <p className="mt-1 line-clamp-2 text-gray-400">{source.excerpt}</p>
        </div>
      </div>
    </div>
  )
}
