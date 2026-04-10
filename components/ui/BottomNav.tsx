'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { MessageSquare, Plus, User } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

export default function BottomNav() {
  const pathname = usePathname()
  const { t } = useLanguage()

  const NAV_ITEMS = [
    { href: '/projects', label: t.nav.projects, icon: MessageSquare },
    { href: '/record', label: t.nav.record, icon: Plus },
    { href: '/profile', label: t.nav.profile, icon: User },
  ]

  return (
    <nav className="bottom-nav">
      <ul className="flex items-stretch h-full max-w-lg mx-auto px-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || (href === '/projects' && pathname.startsWith('/chat'))
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
              >
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                <span className="nav-label">{label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
