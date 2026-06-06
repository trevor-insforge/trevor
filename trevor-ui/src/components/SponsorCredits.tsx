const SPONSORS = [
  {
    domain: 'replicas.dev',
    name: 'Replicas',
    description: 'Background coding agent',
    color: '#6366f1',
  },
  {
    domain: 'insforge.ai',
    name: 'InsForge',
    description: 'Agent-native cloud infrastructure',
    color: '#06b6d4',
  },
  {
    domain: 'lim.run',
    name: 'lim.run',
    description: 'Cloud agents for mobile dev teams',
    color: '#f59e0b',
  },
  {
    domain: 'memoir.so',
    name: 'Memoir',
    description: 'Product updates into content',
    color: '#ec4899',
  },
]

interface Props {
  accentColor: string
}

export function SponsorCredits({ accentColor }: Props) {
  return (
    <div>
      <h3
        className="text-[10px] font-mono uppercase tracking-wider mb-3"
        style={{ color: accentColor }}
      >
        Sponsor Credits
      </h3>
      <div className="space-y-2">
        {SPONSORS.map(s => (
          <a
            key={s.domain}
            href={`https://${s.domain}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded border border-[#1a1a1a] p-2.5 hover:border-[#262626] transition-colors group"
          >
            <div className="flex items-center gap-2 mb-1">
              <div
                className="w-5 h-5 rounded flex items-center justify-center text-[8px] font-bold font-mono"
                style={{ background: `${s.color}20`, color: s.color }}
              >
                {s.name.charAt(0)}
              </div>
              <span className="text-[11px] font-semibold group-hover:text-white transition-colors">
                {s.name}
              </span>
            </div>
            <p className="text-[9px] font-mono text-[#525252] leading-snug pl-7">
              {s.description}
            </p>
          </a>
        ))}
      </div>
    </div>
  )
}
