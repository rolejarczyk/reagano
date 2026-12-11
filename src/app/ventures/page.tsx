import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { VENTURES } from '@/data/portfolio'
import { Footer } from '@/components/Footer'

export const metadata: Metadata = {
  title: 'Ventures',
  description: 'Obros Web Design and independent startup ventures built by Reagan Olejarczyk.',
}

export default function VenturesPage() {
  return (
    <div className="relative z-10 min-h-[100dvh] flex flex-col">
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 pt-32 sm:px-10 sm:pt-36">
        <div className="grid grid-cols-1 items-end gap-8 md:grid-cols-12">
          <div className="md:col-span-8">
            <h1 className="type-hero m-0 text-[var(--text)]">Ventures</h1>
            <p
              className="type-body mt-5 mb-0 max-w-[58ch]"
              style={{ color: 'var(--text-muted)' }}
            >
              Companies, creative studios, and independent software initiatives I have co-founded and continue to build.
            </p>
          </div>
          <div className="md:col-span-4 md:flex md:justify-end">
            <Link href="/contact" className="btn-primary">
              <span>Discuss a partnership</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-16 flex flex-col">
          {VENTURES.map((venture) => (
            <section
              key={venture.id}
              className="grid grid-cols-1 items-center gap-8 border-t py-14 md:grid-cols-12 md:gap-12"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="md:col-span-5 flex flex-col items-start">
                <h2 className="type-heading m-0 text-[var(--text)]">
                  {venture.name}
                </h2>
                <p
                  className="type-sm mt-2.5 mb-0"
                  style={{ color: 'var(--accent)' }}
                >
                  {venture.role} · {venture.period}
                </p>
                <p
                  className="type-body mt-5 mb-0 max-w-[50ch]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {venture.summary}
                </p>
                <p
                  className="type-body mt-4 mb-7 max-w-[50ch]"
                  style={{ color: 'var(--text)' }}
                >
                  {venture.focus}
                </p>

                {venture.url && (
                  <Link href={venture.url} className="link-editorial">
                    <span>{venture.urlLabel ?? 'Learn more'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>

              <div className="md:col-span-7 overflow-hidden rounded-2xl bg-[var(--surface)]">
                <img
                  src={venture.image}
                  alt={venture.imageAlt}
                  className="aspect-[16/9] w-full object-cover block"
                />
              </div>
            </section>
          ))}
        </div>

        <section
          className="mt-8 grid grid-cols-1 items-center gap-10 border-t pt-16 md:grid-cols-12"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="md:col-span-5 flex justify-center">
            <div className="portrait-gallery-frame w-full max-w-sm">
              <img
                src="/images/reagan-craft.jpg"
                alt="Reagan Olejarczyk studio portrait"
                className="aspect-[3/4] w-full object-cover object-top block"
              />
            </div>
          </div>
          <div className="md:col-span-7 flex flex-col items-start">
            <h2 className="type-heading m-0 max-w-xl text-[var(--text)]">
              Small teams shipping outsized work
            </h2>
            <p
              className="type-body mt-5 mb-0 max-w-[56ch]"
              style={{ color: 'var(--text-muted)' }}
            >
              Whether launching a custom website through Obros Web Design or prototyping a new startup tool, I favor tight feedback loops, clear typography, and real shipped software over slide decks.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
