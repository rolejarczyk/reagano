'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { Navbar } from './Navbar'

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isHome = pathname === '/' || pathname === ''

  if (isHome) {
    return <>{children}</>
  }

  return (
    <div className="relative min-h-[100dvh] w-full bg-[var(--bg)] text-[var(--text)]">
      <div className="cinema-grain" aria-hidden="true" />
      <Navbar />
      {children}
    </div>
  )
}
