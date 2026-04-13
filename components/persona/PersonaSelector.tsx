'use client'

import { motion } from 'framer-motion'
import type { PersonaConfig } from '@/lib/personas'
import { useLanguage } from '@/contexts/LanguageContext'

interface PersonaSelectorProps {
  personas: PersonaConfig[]
  selected: string
  onChange: (id: string) => void
}

export default function PersonaSelector({ personas, selected, onChange }: PersonaSelectorProps) {
  const { t } = useLanguage()
  return (
    <div className="flex gap-3">
      {personas.map((persona) => {
        const isActive = selected === persona.id
        return (
          <motion.button
            key={persona.id}
            onClick={() => onChange(persona.id)}
            whileTap={{ scale: 0.94 }}
            className={`
              flex-1 flex flex-col items-center gap-2 p-3 rounded-card border-2
              transition-all duration-200 cursor-pointer
              ${isActive
                ? 'border-current bg-current/10'
                : 'border-white/10 bg-white/5 hover:bg-white/8'
              }
            `}
            style={isActive ? { borderColor: persona.color, color: persona.color } : {}}
          >
            <span className="text-xl">{persona.emoji}</span>
            <div className="text-center">
              <p className={`text-xs font-bold ${isActive ? '' : 'text-white/60'}`}>
                {persona.name}
              </p>
              <p className={`text-label leading-tight mt-0.5 text-center ${isActive ? 'opacity-70' : 'text-white/25'}`}>
                {t.personaTagline[persona.id as keyof typeof t.personaTagline] ?? persona.tagline}
              </p>
            </div>
            {isActive && (
              <motion.div
                layoutId="persona-indicator"
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: persona.color }}
              />
            )}
          </motion.button>
        )
      })}
    </div>
  )
}
