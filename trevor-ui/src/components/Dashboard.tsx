import { useState, useCallback } from 'react'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import { ReplicasPanel } from './panels/ReplicasPanel'
import { InsForgePanel } from './panels/InsForgePanel'
import { LimRunPanel } from './panels/LimRunPanel'
import { MemoirPanel } from './panels/MemoirPanel'
import type { StartupData } from '../types'

interface Props {
  data: StartupData
}

export function Dashboard({ data }: Props) {
  const [commandResponse, setCommandResponse] = useState<string | null>(null)

  const handleCommand = useCallback(async (command: string) => {
    try {
      const res = await fetch('/api/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command, startup: data }),
      })
      const result = await res.json()
      setCommandResponse(result.message)
      setTimeout(() => setCommandResponse(null), 5000)
    } catch {
      setCommandResponse('Trevor received your command — agents are coordinating.')
      setTimeout(() => setCommandResponse(null), 5000)
    }
  }, [data])

  return (
    <div
      className="h-full flex flex-col dashboard-enter relative"
      style={{ '--accent': data.primaryColor } as React.CSSProperties}
    >
      <Header data={data} onCommand={handleCommand} commandResponse={commandResponse} />

      <div className="flex flex-1 min-h-0">
        <Sidebar data={data} />

        <main className="flex-1 p-4 min-h-0">
          <div className="grid grid-cols-2 grid-rows-2 gap-3 h-full">
            <ReplicasPanel data={data} accentColor={data.primaryColor} />
            <InsForgePanel data={data} accentColor={data.primaryColor} />
            <LimRunPanel data={data} accentColor={data.primaryColor} />
            <MemoirPanel data={data} accentColor={data.primaryColor} />
          </div>
        </main>
      </div>
    </div>
  )
}
