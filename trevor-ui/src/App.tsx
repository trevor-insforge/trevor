import { useState } from 'react'
import { LandingPage } from './components/LandingPage'
import { Dashboard } from './components/Dashboard'
import type { StartupData } from './types'

type Phase = 'landing' | 'generating' | 'dashboard'

export default function App() {
  const [phase, setPhase] = useState<Phase>('landing')
  const [startupData, setStartupData] = useState<StartupData | null>(null)

  const handleSubmit = async (idea: string) => {
    setPhase('generating')

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea }),
      })
      const data: StartupData = await res.json()
      setStartupData(data)
      document.documentElement.style.setProperty('--accent', data.primaryColor)
      setPhase('dashboard')
    } catch {
      setPhase('landing')
    }
  }

  return (
    <div className="h-full bg-[#0a0a0a] overflow-hidden">
      {(phase === 'landing' || phase === 'generating') && (
        <div className={`h-full ${phase === 'generating' ? 'landing-exit' : ''}`}>
          <LandingPage onSubmit={handleSubmit} loading={phase === 'generating'} />
        </div>
      )}

      {phase === 'dashboard' && startupData && (
        <Dashboard data={startupData} />
      )}
    </div>
  )
}
