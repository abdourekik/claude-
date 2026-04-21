import { MessageSquare, PlusCircle, Upload, Library, AlertCircle, Vault } from 'lucide-react'
import { useVaultStore } from './store/vaultStore'
import { ChatPanel } from './components/ChatPanel'
import { NoteInput } from './components/NoteInput'
import { DocumentUpload } from './components/DocumentUpload'
import { DocumentBrowser } from './components/DocumentBrowser'
import clsx from 'clsx'

const TABS = [
  { id: 'chat',      label: 'Chat',      icon: MessageSquare },
  { id: 'add-note',  label: 'Add Note',  icon: PlusCircle    },
  { id: 'upload',    label: 'Upload',    icon: Upload        },
  { id: 'documents', label: 'Library',   icon: Library       },
] as const

export default function App() {
  const { activeTab, setActiveTab, error } = useVaultStore()

  return (
    <div className="flex h-screen flex-col bg-gray-950 text-gray-200">
      {/* Top nav */}
      <header className="flex items-center gap-3 border-b border-gray-800 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-vault-600 p-1.5">
            <Vault size={18} className="text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight">
            Vector<span className="text-vault-400">Vault</span>
          </span>
        </div>
        <span className="ml-1 rounded-full bg-vault-900/60 px-2 py-0.5 text-xs text-vault-400">
          RAG Knowledge Base
        </span>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <nav className="flex w-52 shrink-0 flex-col gap-1 border-r border-gray-800 p-3">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={clsx(
                'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                activeTab === id
                  ? 'bg-vault-900/50 text-vault-300'
                  : 'text-gray-500 hover:bg-gray-900 hover:text-gray-300',
              )}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>

        {/* Main */}
        <main className="flex flex-1 flex-col overflow-hidden">
          {error && (
            <div className="flex items-center gap-2 border-b border-red-900 bg-red-950/40 px-4 py-2.5 text-sm text-red-400">
              <AlertCircle size={15} /> {error}
            </div>
          )}

          <div className="flex-1 overflow-y-auto">
            {activeTab === 'chat'      && <ChatPanel />}
            {activeTab === 'add-note'  && <NoteInput />}
            {activeTab === 'upload'    && <DocumentUpload />}
            {activeTab === 'documents' && <DocumentBrowser />}
          </div>
        </main>
      </div>
    </div>
  )
}
