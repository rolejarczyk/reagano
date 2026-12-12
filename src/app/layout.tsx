import type { Metadata } from 'next'
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from 'next/font/google'
import type { ReactNode } from 'react'
import { SiteShell } from '@/components/SiteShell'
import './globals.css'

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-bricolage',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Reagan Olejarczyk',
    template: '%s | Reagan Olejarczyk',
  },
  description:
    'Reagan Olejarczyk, co-founder of Obros Web Design. Projects and notes on web development and software.',
  metadataBase: new URL('https://reagano.com'),
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    title: 'Reagan Olejarczyk | reagano.com',
    description:
      'Co-founder of Obros Web Design. Projects and notes on web development and software.',
    url: 'https://reagano.com',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${jakarta.variable}`}>
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  )
}
