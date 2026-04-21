import { create } from 'zustand'
import type { ChatMessage, DocumentMeta } from '../types'

type Tab = 'chat' | 'add-note' | 'upload' | 'documents'

interface VaultState {
  activeTab: Tab
  messages: ChatMessage[]
  documents: DocumentMeta[]
  isLoading: boolean
  error: string | null

  setActiveTab: (tab: Tab) => void
  addMessage: (msg: ChatMessage) => void
  setDocuments: (docs: DocumentMeta[]) => void
  removeDocument: (doc_id: string) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  clearChat: () => void
}

export const useVaultStore = create<VaultState>((set) => ({
  activeTab: 'chat',
  messages: [],
  documents: [],
  isLoading: false,
  error: null,

  setActiveTab: (tab) => set({ activeTab: tab, error: null }),
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  setDocuments: (docs) => set({ documents: docs }),
  removeDocument: (doc_id) =>
    set((s) => ({ documents: s.documents.filter((d) => d.doc_id !== doc_id) })),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  clearChat: () => set({ messages: [] }),
}))
