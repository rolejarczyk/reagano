import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SITE_CONFIG } from '@/data/portfolio'

export function Footer() {
  return (
    <footer
      className="relative z-10 border-t mt-24"
      style={{
        borderColor: 'var(--border)',
        backgroundColor: 'rgba(8, 9, 11, 0.85)',
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <div className="flex flex-col gap-1">
          <Link href="/" className="type-brand text-[var(--text)] no-underline">
            {SITE_CONFIG.wordmark}
            <span style={{ color: 'var(--accent)' }}>.</span>
          </Link>
          <p className="type-sm m-0" style={{ color: 'var(--text-muted)' }}>
            {SITE_CONFIG.name} · Built for {SITE_CONFIG.domain}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <Link href="/" className="type-sm no-underline" style={{ color: 'var(--text-muted)' }}>
            Story
          </Link>
          <Link href="/work" className="type-sm no-underline" style={{ color: 'var(--text-muted)' }}>
            Work
          </Link>
          <Link href="/ventures" className="type-sm no-underline" style={{ color: 'var(--text-muted)' }}>
            Ventures
          </Link>
          <Link href="/dispatches" className="type-sm no-underline" style={{ color: 'var(--text-muted)' }}>
            Dispatches
          </Link>
          <a
            href={SITE_CONFIG.xUrl}
            target="_blank"
            rel="noreferrer"
            className="type-sm no-underline inline-flex items-center gap-1"
            style={{ color: 'var(--accent)', fontWeight: 600 }}
          >
            <span>@{SITE_CONFIG.xHandle}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  )
}
