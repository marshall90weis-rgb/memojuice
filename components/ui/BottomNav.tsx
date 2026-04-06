'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Mic, Lightbulb, User } from 'lucide-react'

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/record', label: 'Record', icon: Mic },
  { href: '/insights', label: 'Insights', icon: Lightbulb },
  { href: '/profile', label: 'Profile', icon: User },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="bottom-nav">
      <ul className="flex items-stretch h-full max-w-lg mx-auto px-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href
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
