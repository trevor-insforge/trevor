import { useState, useEffect } from 'react'
import { ArrowRight, Loader2, Sparkles } from 'lucide-react'

interface Props {
  onSubmit: (idea: string) => void
  loading: boolean
}

export function LandingPage({ onSubmit, loading }: Props) {
  const [idea, setIdea] = useState('')
  const [focused, setFocused] = useState(false)
  const [introPhase, setIntroPhase] = useState<'playing' | 'exiting' | 'done'>('playing')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      setIntroPhase('done')
      setReady(true)
      return
    }

    const exitTimer = setTimeout(() => setIntroPhase('exiting'), 2200)
    const doneTimer = setTimeout(() => {
      setIntroPhase('done')
      setReady(true)
    }, 3000)

    return () => {
      clearTimeout(exitTimer)
      clearTimeout(doneTimer)
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (idea.trim() && !loading) onSubmit(idea.trim())
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      if (idea.trim() && !loading) onSubmit(idea.trim())
    }
  }

  return (
    <>
      {introPhase !== 'done' && (
        <div className={`intro-overlay ${introPhase === 'exiting' ? 'exiting' : ''}`}>
          <div className="intro-glow-burst" />
          <div className="intro-sweep" />
          <h1 className="intro-logo text-8xl font-extrabold tracking-tight">
            <span className="trevor-rainbow-glow">
              <span className="trevor-rainbow">trevor.</span>
            </span>
          </h1>
          <p className="intro-tagline text-[#737373] text-xs tracking-[0.25em] uppercase font-mono">
            ideas to realities
          </p>
        </div>
      )}

      <div className={`landing-page landing-content h-full min-h-dvh flex flex-col items-center justify-center px-6 ${ready ? 'ready' : ''}`}>
        <div className="landing-orb landing-orb-1" />
        <div className="landing-orb landing-orb-2" />

        <div className="relative z-10 w-full max-w-xl">
          <div className="landing-hero mb-14 text-center">
            <h1 className="text-7xl font-extrabold tracking-tight mb-4">
              <span className="trevor-rainbow-glow">
                <span className="trevor-rainbow">trevor.</span>
              </span>
            </h1>
            <p className="landing-tagline text-[#737373] text-xs tracking-[0.25em] uppercase font-mono">
              ideas to realities
            </p>
          </div>

          <form onSubmit={handleSubmit} className="landing-form-card">
            <div className="flex items-center gap-2 mb-5">
              <Sparkles size={14} className="text-[#525252] shrink-0" />
              <label
                htmlFor="idea"
                className="text-[15px] font-medium text-[#c4c4c4] tracking-tight"
              >
                Describe your startup idea.
              </label>
            </div>

            <div className="relative">
              <textarea
                id="idea"
                value={idea}
                onChange={e => setIdea(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onKeyDown={handleKeyDown}
                placeholder="A platform that uses AI to match freelance designers with startups based on brand aesthetic..."
                disabled={loading}
                rows={5}
                className="landing-input w-full px-4 py-3.5 text-[#e5e5e5] placeholder-[#3a3a3a] resize-none focus:outline-none font-mono text-sm leading-relaxed disabled:opacity-50"
              />
              {focused && (
                <div className="absolute bottom-3 right-3 font-mono text-[10px] text-[#404040] pointer-events-none">
                  {idea.length > 0 ? `${idea.length} chars` : '⌘ + enter'}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={!idea.trim() || loading}
              className="landing-btn mt-5 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm disabled:opacity-25 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Trevor is thinking...
                </>
              ) : (
                <>
                  Build my startup
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="landing-footer text-center mt-6 font-mono text-[10px] text-[#2a2a2a] tracking-wide">
            one prompt · full startup
          </p>
        </div>
      </div>
    </>
  )
}
