import { useState } from 'react'
import { Send } from 'lucide-react'
import { GeneratedLogo } from './GeneratedLogo'
import type { StartupData } from '../types'

interface Props {
  data: StartupData
  onCommand: (command: string) => void
  commandResponse: string | null
}

export function Header({ data, onCommand, commandResponse }: Props) {
  const [command, setCommand] = useState('')
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!command.trim() || sending) return
    setSending(true)
    await onCommand(command.trim())
    setCommand('')
    setSending(false)
  }

  return (
    <header className="h-14 border-b border-[#1a1a1a] flex items-center px-4 gap-4 shrink-0">
      <div className="flex items-center gap-2.5 shrink-0">
        <GeneratedLogo data={data} size="sm" />
        <span className="font-semibold text-sm">{data.name}</span>
      </div>

      <div className="flex-1 flex items-center justify-center gap-2">
        <span className="text-sm text-[#737373]">
          Trevor is building <span className="text-[#d4d4d4] font-medium">{data.name}</span>
        </span>
        <span
          className="w-2 h-2 rounded-full animate-pulse-dot"
          style={{ background: data.primaryColor }}
        />
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2 shrink-0 w-72">
        <div className="relative flex-1">
          <input
            type="text"
            value={command}
            onChange={e => setCommand(e.target.value)}
            placeholder="Tell Trevor to..."
            disabled={sending}
            className="w-full bg-[#111] border border-[#262626] rounded-lg pl-3 pr-8 py-1.5 text-xs font-mono text-[#d4d4d4] placeholder-[#404040] focus:outline-none transition-colors disabled:opacity-50"
            style={{ borderColor: command ? `${data.primaryColor}40` : undefined }}
          />
          <button
            type="submit"
            disabled={!command.trim() || sending}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[#525252] hover:text-[#a3a3a3] disabled:opacity-30 transition-colors"
          >
            <Send size={12} />
          </button>
        </div>
      </form>

      {commandResponse && (
        <div
          className="absolute top-14 right-4 max-w-sm rounded-lg border border-[#262626] bg-[#111] px-3 py-2 text-xs font-mono text-[#a3a3a3] animate-fade-up z-50"
          style={{ borderColor: `${data.primaryColor}30` }}
        >
          {commandResponse}
        </div>
      )}
    </header>
  )
}
