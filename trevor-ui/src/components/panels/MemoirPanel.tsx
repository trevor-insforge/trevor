import { useEffect, useState } from 'react'
import { Copy, Edit3, Send, FileText, Megaphone, BookOpen, Share2 } from 'lucide-react'
import type { StartupData, ContentCard } from '../../types'
import { TerminalLog } from '../TerminalLog'
import { SponsorBadge } from '../SponsorBadge'
import { buildMemoirLogs, buildContentCards, streamLogs } from '../../lib/streamSimulator'

interface Props {
  data: StartupData
  accentColor: string
}

const typeIcons = {
  changelog: FileText,
  launch: Megaphone,
  readme: BookOpen,
  social: Share2,
}

export function MemoirPanel({ data, accentColor }: Props) {
  const [logs, setLogs] = useState<string[]>([])
  const [cards, setCards] = useState<ContentCard[]>([])
  const [active, setActive] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editContent, setEditContent] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    const allLogs = buildMemoirLogs(data)
    let cancelled = false

    streamLogs(allLogs, (log) => {
      if (cancelled) return
      setLogs(prev => [...prev, log])

      if (log.includes('Content cards ready')) {
        setCards(buildContentCards(data))
      }
    }, 400).then(() => {
      if (!cancelled) setActive(false)
    })

    return () => { cancelled = true }
  }, [data])

  const handleCopy = (card: ContentCard) => {
    navigator.clipboard.writeText(card.content)
    setCopiedId(card.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handlePublish = (id: string) => {
    setCards(prev => prev.map(c => c.id === id ? { ...c, published: true } : c))
  }

  const handleSaveEdit = (id: string) => {
    setCards(prev => prev.map(c => c.id === id ? { ...c, content: editContent } : c))
    setEditingId(null)
  }

  return (
    <div
      className={`rounded-lg border bg-[#111] flex flex-col h-full overflow-hidden ${active ? 'panel-active' : ''}`}
      style={{ borderColor: `${accentColor}40` }}
    >
      <div className="px-4 py-3 border-b border-[#1a1a1a] flex items-center justify-between">
        <div>
          <div className="text-[10px] font-mono text-[#525252] uppercase tracking-wider">Content</div>
          <div className="text-xs text-[#a3a3a3] mt-0.5">Powered by Memoir · turn product updates into content</div>
        </div>
        <SponsorBadge domain="memoir.so" />
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-0">
        {cards.length === 0 ? (
          <div className="font-mono text-[10px] text-[#525252] text-center py-8">
            Watching for commits...
          </div>
        ) : (
          cards.map(card => {
            const Icon = typeIcons[card.type]
            return (
              <div
                key={card.id}
                className="rounded border border-[#1a1a1a] p-3"
                style={{ borderColor: card.published ? `${accentColor}30` : undefined }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <Icon size={11} style={{ color: accentColor }} />
                    <span className="font-mono text-[10px] text-[#a3a3a3] font-semibold">{card.title}</span>
                    {card.published && (
                      <span className="font-mono text-[8px] px-1 py-0.5 rounded" style={{ background: `${accentColor}20`, color: accentColor }}>
                        PUBLISHED
                      </span>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleCopy(card)}
                      className="p-1 rounded hover:bg-[#1a1a1a] transition-colors text-[#525252] hover:text-[#a3a3a3]"
                      title="Copy"
                    >
                      <Copy size={11} />
                    </button>
                    <button
                      onClick={() => { setEditingId(card.id); setEditContent(card.content) }}
                      className="p-1 rounded hover:bg-[#1a1a1a] transition-colors text-[#525252] hover:text-[#a3a3a3]"
                      title="Edit"
                    >
                      <Edit3 size={11} />
                    </button>
                    {!card.published && (
                      <button
                        onClick={() => handlePublish(card.id)}
                        className="p-1 rounded hover:bg-[#1a1a1a] transition-colors"
                        style={{ color: accentColor }}
                        title="Publish"
                      >
                        <Send size={11} />
                      </button>
                    )}
                  </div>
                </div>

                {editingId === card.id ? (
                  <div>
                    <textarea
                      value={editContent}
                      onChange={e => setEditContent(e.target.value)}
                      className="w-full bg-[#0a0a0a] border border-[#262626] rounded p-2 font-mono text-[10px] text-[#d4d4d4] resize-none h-24 focus:outline-none"
                      style={{ borderColor: `${accentColor}40` }}
                    />
                    <div className="flex gap-2 mt-1">
                      <button
                        onClick={() => handleSaveEdit(card.id)}
                        className="font-mono text-[9px] px-2 py-1 rounded"
                        style={{ background: accentColor, color: '#0a0a0a' }}
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="font-mono text-[9px] px-2 py-1 rounded text-[#525252] hover:text-[#a3a3a3]"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="font-mono text-[10px] text-[#737373] line-clamp-3 whitespace-pre-wrap">
                    {card.content}
                  </p>
                )}

                {copiedId === card.id && (
                  <span className="font-mono text-[9px] mt-1 block" style={{ color: accentColor }}>
                    Copied to clipboard
                  </span>
                )}
              </div>
            )
          })
        )}
      </div>

      <div className="border-t border-[#1a1a1a] p-3">
        <TerminalLog logs={logs} active={active} maxHeight="80px" />
      </div>
    </div>
  )
}
