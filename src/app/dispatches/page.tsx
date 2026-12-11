import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { DISPATCHES, SITE_CONFIG } from '@/data/portfolio'
import { Footer } from '@/components/Footer'

export const metadata: Metadata = {
  title: 'Dispatches',
  description: 'Build-in-public notes, launches, and design updates shared alongside X.',
}

export default function DispatchesPage() {
  return (
    <div className="relative z-10 min-h-[100dvh] flex flex-col">
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 pt-32 sm:px-10 sm:pt-36">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="type-hero m-0 text-[var(--text)]">Dispatches</h1>
            <p
              className="type-body mt-4 mb-0 max-w-[54ch]"
              style={{ color: 'var(--text-muted)' }}
            >
              Build-in-public notes, launch reflections, and design breakthroughs shared alongside updates on X.
            </p>
          </div>

          <a
            href={SITE_CONFIG.xUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-primary self-start"
          >
            <span>Follow @{SITE_CONFIG.xHandle}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-16 flex flex-col">
          {DISPATCHES.map((item) => (
            <article
              key={item.id}
              className="grid grid-cols-1 gap-4 border-t py-10 md:grid-cols-12 md:gap-8"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="md:col-span-3">
                <p
                  className="type-sm tabular-nums m-0"
                  style={{ color: 'var(--accent)' }}
                >
                  {item.date}
                </p>
              </div>

              <div className="md:col-span-9 flex flex-col items-start">
                <h2 className="type-heading m-0 text-[var(--text)]">
                  {item.title}
                </h2>
                <p
                  className="type-body mt-4 mb-0 max-w-[60ch]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {item.body}
                </p>

                {item.projectSlug && item.projectTitle && (
                  <Link
                    href={`/work#${item.projectSlug}`}
                    className="link-editorial mt-6"
                  >
                    <span>See {item.projectTitle}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  )
}
