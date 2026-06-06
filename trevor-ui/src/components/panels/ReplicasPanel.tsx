import { useEffect, useState } from 'react'
import { GitCommit, Bug, GitPullRequest, FolderTree } from 'lucide-react'
import type { StartupData, FileTreeNode, CommitEntry } from '../../types'
import { TerminalLog } from '../TerminalLog'
import { SponsorBadge } from '../SponsorBadge'
import {
  buildReplicasLogs,
  buildFileTree,
  buildCommits,
  streamLogs,
} from '../../lib/streamSimulator'

interface Props {
  data: StartupData
  accentColor: string
}

function FileTreeView({ nodes, depth = 0 }: { nodes: FileTreeNode[]; depth?: number }) {
  return (
    <div>
      {nodes.map((node, i) => (
        <div key={i}>
          <div
            className="font-mono text-[10px] text-[#a3a3a3] py-0.5 flex items-center gap-1"
            style={{ paddingLeft: depth * 12 }}
          >
            <span className="text-[#525252]">{node.type === 'dir' ? '📁' : '📄'}</span>
            {node.name}
          </div>
          {node.children && <FileTreeView nodes={node.children} depth={depth + 1} />}
        </div>
      ))}
    </div>
  )
}

export function ReplicasPanel({ data, accentColor }: Props) {
  const [logs, setLogs] = useState<string[]>([])
  const [fileTree, setFileTree] = useState<FileTreeNode[]>([])
  const [commits, setCommits] = useState<CommitEntry[]>([])
  const [bugScans, setBugScans] = useState<string[]>([])
  const [prDescription, setPrDescription] = useState('')
  const [active, setActive] = useState(true)
  const [tab, setTab] = useState<'tree' | 'commits' | 'bugs' | 'pr'>('tree')

  useEffect(() => {
    const allLogs = buildReplicasLogs(data)
    let cancelled = false

    streamLogs(allLogs, (log) => {
      if (cancelled) return
      setLogs(prev => [...prev, log])

      if (log.includes('Creating /')) {
        setFileTree(buildFileTree(data))
      }
      if (log.includes('PR description')) {
        setPrDescription(
          `## ${data.name} MVP Implementation\n\n### Summary\nImplements core MVP features for ${data.name}.\n\n### Changes\n${data.firstFeatures.map(f => `- ${f}`).join('\n')}\n\n### Tech Stack\n${data.techStack.join(', ')}\n\n### Testing\n- [x] Unit tests passing\n- [x] E2E smoke tests\n- [x] Security scan clean`
        )
      }
      if (log.includes('Scanning')) {
        setBugScans(['Dependency audit: 0 critical', 'SAST scan: clean', 'Secret detection: none found'])
      }
      if (log.includes('feat:')) {
        setCommits(buildCommits(data))
      }
    }, 350).then(() => {
      if (!cancelled) setActive(false)
    })

    return () => { cancelled = true }
  }, [data])

  const tabs = [
    { id: 'tree' as const, icon: FolderTree, label: 'Files' },
    { id: 'commits' as const, icon: GitCommit, label: 'Commits' },
    { id: 'bugs' as const, icon: Bug, label: 'Scans' },
    { id: 'pr' as const, icon: GitPullRequest, label: 'PR' },
  ]

  return (
    <div
      className={`rounded-lg border bg-[#111] flex flex-col h-full overflow-hidden ${active ? 'panel-active' : ''}`}
      style={{ borderColor: `${accentColor}40` }}
    >
      <div className="px-4 py-3 border-b border-[#1a1a1a] flex items-center justify-between">
        <div>
          <div className="text-[10px] font-mono text-[#525252] uppercase tracking-wider">Engineering</div>
          <div className="text-xs text-[#a3a3a3] mt-0.5">Powered by Replicas · background coding agent</div>
        </div>
        <SponsorBadge domain="replicas.dev" />
      </div>

      <div className="flex gap-1 px-3 pt-2">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono transition-colors"
            style={{
              background: tab === t.id ? `${accentColor}20` : 'transparent',
              color: tab === t.id ? accentColor : '#525252',
            }}
          >
            <t.icon size={10} />
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-hidden p-3 grid grid-rows-[1fr_auto] gap-2 min-h-0">
        <div className="overflow-y-auto min-h-0">
          {tab === 'tree' && (
            fileTree.length > 0
              ? <FileTreeView nodes={fileTree} />
              : <div className="font-mono text-[10px] text-[#525252]">Building file tree...</div>
          )}
          {tab === 'commits' && (
            <div className="space-y-1">
              {commits.map(c => (
                <div key={c.hash} className="font-mono text-[10px] flex gap-2 py-0.5">
                  <span style={{ color: accentColor }}>{c.hash}</span>
                  <span className="text-[#a3a3a3] flex-1">{c.message}</span>
                  <span className="text-[#525252]">{c.time}</span>
                </div>
              ))}
              {commits.length === 0 && <div className="font-mono text-[10px] text-[#525252]">Waiting for commits...</div>}
            </div>
          )}
          {tab === 'bugs' && (
            <div className="space-y-1">
              {bugScans.map((s, i) => (
                <div key={i} className="font-mono text-[10px] text-[#22c55e] flex gap-2">
                  <span>✓</span> {s}
                </div>
              ))}
              {bugScans.length === 0 && <div className="font-mono text-[10px] text-[#525252]">Scan pending...</div>}
            </div>
          )}
          {tab === 'pr' && (
            prDescription
              ? <pre className="font-mono text-[10px] text-[#a3a3a3] whitespace-pre-wrap">{prDescription}</pre>
              : <div className="font-mono text-[10px] text-[#525252]">Generating PR description...</div>
          )}
        </div>

        <div className="border-t border-[#1a1a1a] pt-2">
          <TerminalLog logs={logs} active={active} maxHeight="100px" />
        </div>
      </div>
    </div>
  )
}
