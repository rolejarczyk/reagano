'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { SITE_CONFIG } from '@/data/portfolio'

const NAV_ITEMS = [
  { href: '/', label: 'Story' },
  { href: '/work', label: 'Work' },
  { href: '/ventures', label: 'Ventures' },
  { href: '/dispatches', label: 'Dispatches' },
  { href: '/contact', label: 'Contact' },
] as const

export function Navbar() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isStoryHome = pathname === '/'
  const showSurface = scrolled && !isStoryHome

  return (
    <header
      className="fixed top-0 left-0 right-0 z-40"
      style={{
        backgroundColor: showSurface ? 'rgba(8, 9, 11, 0.84)' : 'transparent',
        borderBottom: showSurface ? '1px solid var(--border)' : '1px solid transparent',
        backdropFilter: showSurface ? 'blur(16px)' : 'none',
        WebkitBackdropFilter: showSurface ? 'blur(16px)' : 'none',
        transition:
          'background-color 200ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 sm:px-10">
        <Link
          href="/"
          className="type-brand text-[var(--text)] no-underline inline-flex items-baseline gap-0.5"
          aria-label="Reagan Olejarczyk home"
        >
          <span>{SITE_CONFIG.wordmark}</span>
          <span style={{ color: 'var(--accent)' }}>.</span>
        </Link>

        {/* Single-line desktop navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className="type-sm no-underline whitespace-nowrap"
                style={{
                  color: active ? 'var(--text)' : 'var(--text-muted)',
                  fontWeight: active ? 600 : 500,
                  transition: 'color 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {item.label}
              </Link>
            )
          })}

          <a
            href={SITE_CONFIG.xUrl}
            target="_blank"
            rel="noreferrer"
            className="type-sm no-underline inline-flex items-center gap-1 whitespace-nowrap"
            style={{
              color: 'var(--accent)',
              fontWeight: 600,
              transition: 'opacity 180ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <span>X</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center p-2 text-[var(--text)] bg-transparent border-0 cursor-pointer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile slide-down drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden px-6 pb-7 pt-2 border-b"
          style={{
            backgroundColor: 'rgba(8, 9, 11, 0.96)',
            borderColor: 'var(--border)',
            backdropFilter: 'blur(18px)',
            WebkitBackdropFilter: 'blur(18px)',
          }}
        >
          <div className="flex flex-col gap-4">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="type-body no-underline"
                  style={{
                    color: active ? 'var(--text)' : 'var(--text-muted)',
                    fontWeight: active ? 600 : 500,
                  }}
                >
                  {item.label}
                </Link>
              )
            })}
            <a
              href={SITE_CONFIG.xUrl}
              target="_blank"
              rel="noreferrer"
              className="type-body no-underline inline-flex items-center gap-1.5 pt-2 border-t"
              style={{
                color: 'var(--accent)',
                borderColor: 'var(--border)',
                fontWeight: 600,
              }}
            >
              <span>Follow on X</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </nav>
      )}
    </header>
  )
}
