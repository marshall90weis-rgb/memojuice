import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { LanguageProvider } from '@/contexts/LanguageContext'
import EmailCaptureModal from '@/components/ui/EmailCaptureModal'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-inter',
  display: 'swap',
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://memojuice.app'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'MemoJuice — AI Side-Hustle Partner',
  description: 'Transform messy voice notes into structured side-hustle plans with your AI partner trio: Christal, Jason, and Marshall.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'MemoJuice',
  },
  openGraph: {
    title: 'MemoJuice',
    description: 'Your AI Side-Hustle Partner',
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#1A1B1C' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} dark h-full`} suppressHydrationWarning>
      <body className="min-h-full bg-charcoal dark:bg-charcoal antialiased overflow-x-hidden">
        <LanguageProvider>
          {children}
          <EmailCaptureModal />
        </LanguageProvider>
      </body>
    </html>
  )
}
