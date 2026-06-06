import type { StartupData } from '../types'

interface Props {
  data: StartupData
  size?: 'sm' | 'md' | 'lg'
}

const sizeMap = { sm: 32, md: 48, lg: 64 }

export function GeneratedLogo({ data, size = 'md' }: Props) {
  const px = sizeMap[size]
  const radius =
    data.logoShape === 'circle' ? '50%' :
    data.logoShape === 'rounded' ? '12px' :
    data.logoShape === 'hexagon' ? '0' : '4px'

  const clipPath = data.logoShape === 'hexagon'
    ? 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)'
    : undefined

  return (
    <div
      className="flex items-center justify-center shrink-0 font-bold select-none"
      style={{
        width: px,
        height: px,
        borderRadius: radius,
        clipPath,
        background: `linear-gradient(135deg, ${data.primaryColor}, ${data.primaryColor}88)`,
        fontSize: px * 0.45,
        boxShadow: `0 0 20px ${data.primaryColor}40`,
      }}
    >
      {data.logoIcon}
    </div>
  )
}
