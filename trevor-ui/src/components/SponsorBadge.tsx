interface Props {
  domain: string
}

export function SponsorBadge({ domain }: Props) {
  return (
    <a
      href={`https://${domain}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono text-[#737373] hover:text-[#a3a3a3] transition-colors border border-[#262626] hover:border-[#404040]"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
      {domain}
    </a>
  )
}
