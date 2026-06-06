import { GeneratedLogo } from './GeneratedLogo'
import { SponsorCredits } from './SponsorCredits'
import type { StartupData } from '../types'

interface Props {
  data: StartupData
}

export function Sidebar({ data }: Props) {
  return (
    <aside className="w-56 border-r border-[#1a1a1a] flex flex-col shrink-0 h-full">
      <div className="p-5 border-b border-[#1a1a1a]">
        <div className="flex items-center gap-3 mb-3">
          <GeneratedLogo data={data} size="md" />
          <div>
            <h2 className="font-bold text-sm leading-tight">{data.name}</h2>
            <p className="text-[10px] text-[#525252] font-mono mt-0.5 leading-snug">
              {data.tagline}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <SponsorCredits accentColor={data.primaryColor} />
      </div>

      <div className="p-4 border-t border-[#1a1a1a]">
        <div className="text-[10px] font-mono text-[#404040] text-center">
          powered by <span className="text-[#525252]">trevor.</span>
        </div>
      </div>
    </aside>
  )
}
