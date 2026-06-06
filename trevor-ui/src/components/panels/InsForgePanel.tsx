import { useEffect, useState } from 'react'
import { Server, Activity } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import type { StartupData, MLMetrics } from '../../types'
import { TerminalLog } from '../TerminalLog'
import { SponsorBadge } from '../SponsorBadge'
import { buildInsForgeLogs, buildMLMetrics, streamLogs } from '../../lib/streamSimulator'

interface Props {
  data: StartupData
  accentColor: string
}

export function InsForgePanel({ data, accentColor }: Props) {
  const [logs, setLogs] = useState<string[]>([])
  const [deployStatus, setDeployStatus] = useState<'provisioning' | 'deploying' | 'running'>('provisioning')
  const [mlMetrics, setMlMetrics] = useState<MLMetrics | null>(null)
  const [active, setActive] = useState(true)

  useEffect(() => {
    const allLogs = buildInsForgeLogs(data)
    let cancelled = false

    streamLogs(allLogs, (log) => {
      if (cancelled) return
      setLogs(prev => [...prev, log])

      if (log.includes('Deploying to edge')) setDeployStatus('deploying')
      if (log.includes('RUNNING')) setDeployStatus('running')
      if (log.includes('Starting training')) {
        setMlMetrics({ epoch: 0, totalEpochs: 20, loss: 2.341, accuracy: 0.42, history: [] })
      }
      if (log.match(/Epoch \d+/)) {
        const match = log.match(/Epoch (\d+)\/(\d+)/)
        if (match) {
          const epoch = parseInt(match[1])
          const metrics = buildMLMetrics(data)
          setMlMetrics({
            ...metrics,
            epoch,
            history: metrics.history.slice(0, epoch),
          })
        }
      }
      if (log.includes('Training complete')) {
        setMlMetrics(buildMLMetrics(data))
      }
    }, 380).then(() => {
      if (!cancelled) setActive(false)
    })

    return () => { cancelled = true }
  }, [data])

  const statusColors = {
    provisioning: '#f59e0b',
    deploying: '#3b82f6',
    running: '#22c55e',
  }

  return (
    <div
      className={`rounded-lg border bg-[#111] flex flex-col h-full overflow-hidden ${active ? 'panel-active' : ''}`}
      style={{ borderColor: `${accentColor}40` }}
    >
      <div className="px-4 py-3 border-b border-[#1a1a1a] flex items-center justify-between">
        <div>
          <div className="text-[10px] font-mono text-[#525252] uppercase tracking-wider">Infrastructure + ML</div>
          <div className="text-xs text-[#a3a3a3] mt-0.5">Powered by InsForge · agent-native cloud infrastructure</div>
        </div>
        <SponsorBadge domain="insforge.ai" />
      </div>

      <div className="px-4 flex items-center gap-3 border-b border-[#1a1a1a] py-2">
        <Server size={12} className="text-[#525252]" />
        <span className="font-mono text-[10px] text-[#a3a3a3]">Agent deployment:</span>
        <span
          className="font-mono text-[10px] uppercase font-semibold flex items-center gap-1.5"
          style={{ color: statusColors[deployStatus] }}
        >
          <Activity size={10} className={deployStatus !== 'running' ? 'animate-pulse' : ''} />
          {deployStatus}
        </span>
      </div>

      <div className="flex-1 overflow-hidden p-3 flex flex-col gap-3 min-h-0">
        {data.hasML && mlMetrics && mlMetrics.history.length > 0 && (
          <div className="shrink-0">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[10px] text-[#525252]">
                Training: epoch {mlMetrics.epoch}/{mlMetrics.totalEpochs}
              </span>
              <span className="font-mono text-[10px]" style={{ color: accentColor }}>
                loss: {mlMetrics.loss.toFixed(3)} · acc: {(mlMetrics.accuracy * 100).toFixed(1)}%
              </span>
            </div>
            <ResponsiveContainer width="100%" height={100}>
              <LineChart data={mlMetrics.history}>
                <XAxis dataKey="epoch" tick={{ fontSize: 9, fill: '#525252' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="loss" tick={{ fontSize: 9, fill: '#525252' }} axisLine={false} tickLine={false} width={30} />
                <YAxis yAxisId="acc" orientation="right" tick={{ fontSize: 9, fill: '#525252' }} axisLine={false} tickLine={false} width={30} domain={[0, 1]} />
                <Tooltip
                  contentStyle={{ background: '#1a1a1a', border: '1px solid #333', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                />
                <Line yAxisId="loss" type="monotone" dataKey="loss" stroke="#ef4444" strokeWidth={1.5} dot={false} />
                <Line yAxisId="acc" type="monotone" dataKey="accuracy" stroke={accentColor} strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
            {mlMetrics.artifactUrl && mlMetrics.epoch === mlMetrics.totalEpochs && (
              <a
                href={mlMetrics.artifactUrl}
                className="font-mono text-[10px] mt-1 block hover:underline"
                style={{ color: accentColor }}
              >
                📦 {mlMetrics.artifactUrl}
              </a>
            )}
          </div>
        )}

        <div className="flex-1 min-h-0">
          <TerminalLog logs={logs} active={active} maxHeight={data.hasML ? '120px' : '200px'} />
        </div>
      </div>
    </div>
  )
}
