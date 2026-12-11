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
    default: 'Reagan Olejarczyk | Builder, Designer & Founder',
    template: '%s | Reagan Olejarczyk',
  },
  description:
    'Personal portfolio, ventures, and live build dispatches by Reagan Olejarczyk. Co-founder of Obros Web Design.',
  metadataBase: new URL('https://reagano.com'),
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    title: 'Reagan Olejarczyk | reagano.com',
    description:
      'Founder, product designer, and engineer building web studios, software, and startups.',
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
