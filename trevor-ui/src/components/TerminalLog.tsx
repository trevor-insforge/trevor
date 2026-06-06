import { useEffect, useRef } from 'react'

interface Props {
  logs: string[]
  active?: boolean
  maxHeight?: string
}

export function TerminalLog({ logs, active = true, maxHeight = '160px' }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [logs])

  return (
    <div
      ref={containerRef}
      className="font-mono text-[11px] leading-relaxed overflow-y-auto text-[#a3a3a3]"
      style={{ maxHeight }}
    >
      {logs.map((log, i) => (
        <div key={i} className="flex gap-2 py-0.5">
          <span className="text-[#525252] shrink-0 select-none">
            {String(i + 1).padStart(2, '0')}
          </span>
          <span className={i === logs.length - 1 && active ? 'text-[#d4d4d4]' : ''}>
            {log}
          </span>
        </div>
      ))}
      {active && (
        <div className="py-0.5 cursor-blink text-[#d4d4d4]">&nbsp;</div>
      )}
    </div>
  )
}
