import { useEffect, useState } from 'react'
import { Smartphone, Cpu } from 'lucide-react'
import type { StartupData, AgentNode } from '../../types'
import { TerminalLog } from '../TerminalLog'
import { SponsorBadge } from '../SponsorBadge'
import { buildLimRunLogs, buildAgentNodes, streamLogs } from '../../lib/streamSimulator'

interface Props {
  data: StartupData
  accentColor: string
}

const statusConfig = {
  active: { color: '#22c55e', label: 'active' },
  idle: { color: '#525252', label: 'idle' },
  error: { color: '#ef4444', label: 'error' },
}

export function LimRunPanel({ data, accentColor }: Props) {
  const [logs, setLogs] = useState<string[]>([])
  const [nodes, setNodes] = useState<AgentNode[]>([])
  const [iosStatus, setIosStatus] = useState<'building' | 'success' | 'pending'>('pending')
  const [androidStatus, setAndroidStatus] = useState<'building' | 'success' | 'pending'>('pending')
  const [active, setActive] = useState(true)

  useEffect(() => {
    const allLogs = buildLimRunLogs(data)
    let cancelled = false

    setNodes(buildAgentNodes().map(n => ({ ...n, status: 'idle' as const })))

    streamLogs(allLogs, (log) => {
      if (cancelled) return
      setLogs(prev => [...prev, log])

      if (log.includes('Replicas')) {
        setNodes(prev => prev.map(n => n.id === 'replicas' ? { ...n, status: 'active' } : n))
      }
      if (log.includes('InsForge')) {
        setNodes(prev => prev.map(n => n.id === 'insforge' ? { ...n, status: 'active' } : n))
      }
      if (log.includes('Memoir')) {
        setNodes(prev => prev.map(n => n.id === 'memoir' ? { ...n, status: 'active' } : n))
      }
      if (log.includes('iOS agent: ACTIVE')) setIosStatus('building')
      if (log.includes('Android agent: ACTIVE')) setAndroidStatus('building')
      if (log.includes('iOS build: SUCCESS')) setIosStatus('success')
      if (log.includes('Android build: SUCCESS')) setAndroidStatus('success')
    }, 360).then(() => {
      if (!cancelled) setActive(false)
    })

    return () => { cancelled = true }
  }, [data])

  const buildStatusColor = (s: string) =>
    s === 'success' ? '#22c55e' : s === 'building' ? '#f59e0b' : '#525252'

  return (
    <div
      className={`rounded-lg border bg-[#111] flex flex-col h-full overflow-hidden ${active ? 'panel-active' : ''}`}
      style={{ borderColor: `${accentColor}40` }}
    >
      <div className="px-4 py-3 border-b border-[#1a1a1a] flex items-center justify-between">
        <div>
          <div className="text-[10px] font-mono text-[#525252] uppercase tracking-wider">Execution</div>
          <div className="text-xs text-[#a3a3a3] mt-0.5">Powered by lim.run · cloud agents for mobile dev teams</div>
        </div>
        <SponsorBadge domain="lim.run" />
      </div>

      <div className="px-4 py-3 border-b border-[#1a1a1a]">
        <div className="text-[10px] font-mono text-[#525252] mb-2 uppercase">Agent Nodes</div>
        <div className="flex gap-3">
          {nodes.map(node => (
            <div
              key={node.id}
              className="flex-1 rounded border border-[#1a1a1a] p-2 text-center"
              style={{ borderColor: node.status === 'active' ? `${statusConfig[node.status].color}40` : undefined }}
            >
              <Cpu size={14} className="mx-auto mb-1" style={{ color: statusConfig[node.status].color }} />
              <div className="font-mono text-[10px] text-[#a3a3a3]">{node.name}</div>
              <div
                className="font-mono text-[9px] uppercase mt-0.5 font-semibold"
                style={{ color: statusConfig[node.status].color }}
              >
                {statusConfig[node.status].label}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 py-2 border-b border-[#1a1a1a]">
        <div className="text-[10px] font-mono text-[#525252] mb-2 uppercase flex items-center gap-1">
          <Smartphone size={10} /> Mobile Build Pipeline
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { platform: 'iOS', status: iosStatus, time: '42.3s' },
            { platform: 'Android', status: androidStatus, time: '67.1s' },
          ].map(b => (
            <div key={b.platform} className="rounded border border-[#1a1a1a] px-2 py-1.5 flex items-center justify-between">
              <span className="font-mono text-[10px] text-[#a3a3a3]">{b.platform}</span>
              <span
                className="font-mono text-[9px] uppercase font-semibold"
                style={{ color: buildStatusColor(b.status) }}
              >
                {b.status === 'success' ? `✓ ${b.time}` : b.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 p-3 min-h-0">
        <TerminalLog logs={logs} active={active} maxHeight="140px" />
      </div>
    </div>
  )
}
