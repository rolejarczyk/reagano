'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { PROJECTS, type ProjectItem } from '@/data/portfolio'
import { Footer } from './Footer'

const CATEGORIES: Array<'All' | ProjectItem['category']> = [
  'All',
  'Studio',
  'Interactive',
  'Product',
]

export function WorkArchive() {
  const [filter, setFilter] = useState<'All' | ProjectItem['category']>('All')

  const visible =
    filter === 'All' ? PROJECTS : PROJECTS.filter((project) => project.category === filter)

  return (
    <div className="relative z-10 min-h-[100dvh] flex flex-col">
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 pt-32 sm:px-10 sm:pt-36">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="type-hero m-0 text-[var(--text)]">Selected work</h1>
            <p
              className="type-body mt-4 mb-0 max-w-[58ch]"
              style={{ color: 'var(--text-muted)' }}
            >
              Web studios, interactive 3D builds, and focused software systems designed and shipped end to end.
            </p>
          </div>

          <div role="tablist" aria-label="Filter projects" className="segmented-track self-start">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={filter === category}
                onClick={() => setFilter(category)}
                className="segmented-item"
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col">
          {visible.map((project, idx) => {
            const reverse = idx % 2 === 1
            return (
              <article
                id={project.slug}
                key={project.id}
                className="grid grid-cols-1 items-center gap-8 border-t py-14 md:grid-cols-12 md:gap-12"
                style={{ borderColor: 'var(--border)' }}
              >
                <div
                  className={`md:col-span-7 overflow-hidden rounded-2xl bg-[var(--surface)] ${
                    reverse ? 'md:order-2' : 'md:order-1'
                  }`}
                >
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    className="aspect-[16/10] w-full object-cover block"
                  />
                </div>

                <div
                  className={`md:col-span-5 flex flex-col items-start ${
                    reverse ? 'md:order-1' : 'md:order-2'
                  }`}
                >
                  <h2 className="type-heading m-0 text-[var(--text)]">
                    {project.title}
                  </h2>
                  <p
                    className="type-sm tabular-nums mt-2.5 mb-0"
                    style={{ color: 'var(--accent)' }}
                  >
                    {project.role} · {project.category} · {project.year}
                  </p>
                  <p
                    className="type-body mt-5 mb-0 max-w-[50ch]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {project.summary}
                  </p>
                  <p
                    className="type-body mt-3.5 mb-7 max-w-[50ch]"
                    style={{ color: 'var(--text)' }}
                  >
                    {project.outcome}
                  </p>

                  {project.url && (
                    <Link href={project.url} className="link-editorial">
                      <span>{project.urlLabel ?? 'View project'}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </main>

      <Footer />
    </div>
  )
}
