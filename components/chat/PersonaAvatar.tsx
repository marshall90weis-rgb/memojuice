'use client'

import type { PersonaId } from '@/lib/personas'
import { useLanguage } from '@/contexts/LanguageContext'

// Humanized SVG avatars for each AI partner
// Designed to feel like real WeChat contact avatars

interface PersonaAvatarProps {
  personaId: PersonaId | 'user'
  size?: number
  className?: string
}

const AVATAR_CONFIGS = {
  christal: {
    bg: '#7C3AED',
    face: '#F3E8FF',
    hair: '#4C1D95',
    accent: '#A78BFA',
    label: 'C',
  },
  jason: {
    bg: '#059669',
    face: '#ECFDF5',
    hair: '#064E3B',
    accent: '#34D399',
    label: 'J',
  },
  marshall: {
    bg: '#D97706',
    face: '#FFFBEB',
    hair: '#78350F',
    accent: '#F59E0B',
    label: 'M',
  },
  user: {
    bg: '#584F60',
    face: '#F5F3FF',
    hair: '#2D1B4E',
    accent: '#CEFA05',
    label: '',
  },
}

export default function PersonaAvatar({ personaId, size = 36, className = '' }: PersonaAvatarProps) {
  const cfg = AVATAR_CONFIGS[personaId]
  const r = size / 2
  const { lang } = useLanguage()

  if (personaId === 'user') {
    const userLabel = lang === 'en' ? 'U' : '你'
    return (
      <div
        className={`flex-shrink-0 rounded-full flex items-center justify-center font-bold text-charcoal ${className}`}
        style={{
          width: size,
          height: size,
          background: cfg.accent,
          fontSize: size * 0.32,
        }}
      >
        {userLabel}
      </div>
    )
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={`flex-shrink-0 rounded-full ${className}`}
      style={{ display: 'block' }}
    >
      {/* Background */}
      <circle cx={r} cy={r} r={r} fill={cfg.bg} />

      {/* Hair — top rounded shape */}
      <ellipse
        cx={r}
        cy={r * 0.55}
        rx={r * 0.65}
        ry={r * 0.5}
        fill={cfg.hair}
      />

      {/* Face */}
      <circle cx={r} cy={r * 1.05} r={r * 0.52} fill={cfg.face} />

      {/* Eyes */}
      <circle cx={r - r * 0.2} cy={r * 0.95} r={r * 0.075} fill={cfg.bg} />
      <circle cx={r + r * 0.2} cy={r * 0.95} r={r * 0.075} fill={cfg.bg} />

      {/* Smile */}
      <path
        d={`M ${r - r * 0.22} ${r * 1.13} Q ${r} ${r * 1.27} ${r + r * 0.22} ${r * 1.13}`}
        stroke={cfg.bg}
        strokeWidth={r * 0.08}
        fill="none"
        strokeLinecap="round"
      />

      {/* Accent dot — persona signature color */}
      <circle cx={r * 1.7} cy={r * 0.3} r={r * 0.18} fill={cfg.accent} />
    </svg>
  )
}
