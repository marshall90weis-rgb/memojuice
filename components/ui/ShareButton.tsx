'use client'

import { useState } from 'react'
import { Share2 } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import ShareModal from './ShareModal'

interface ShareButtonProps {
  projectId: string
}

export default function ShareButton({ projectId }: ShareButtonProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const { t } = useLanguage()

  return (
    <>
      <button
        onClick={() => setModalOpen(true)}
        aria-label={t.share.ariaLabel}
        className="w-9 h-9 rounded-full bg-white/8 flex items-center justify-center text-white/50 hover:bg-white/12 hover:text-white/80 active:scale-95 transition-all"
      >
        <Share2 size={15} />
      </button>

      <ShareModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        projectId={projectId}
      />
    </>
  )
}
