import type { Metadata } from 'next'
import { Inter_Tight, Plus_Jakarta_Sans, Space_Grotesk } from 'next/font/google'
import type { ReactNode } from 'react'
import { SiteShell } from '@/components/SiteShell'
import './globals.css'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
})

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-poster',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Reagan Olejarczyk',
    template: '%s | Reagan Olejarczyk',
  },
  description:
    'Reagan Olejarczyk, co-founder of Obros Web Design. Chromatic simplicity, interactive web software, and studio work.',
  metadataBase: new URL('https://reagano.com'),
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    title: 'Reagan Olejarczyk | reagano.com',
    description:
      'Co-founder of Obros Web Design. Chromatic simplicity, interactive web software, and studio work.',
    url: 'https://reagano.com',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jakarta.variable} ${interTight.variable}`}
    >
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  )
}
