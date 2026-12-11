'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  DISPATCHES,
  PROJECTS,
  SITE_CONFIG,
  STORY_CHAPTERS,
  VENTURES,
} from '@/data/portfolio'
import { useStoryChapter } from './SiteShell'

const TOTAL_CHAPTERS = STORY_CHAPTERS.length
const STORY_PROJECTS = PROJECTS.filter((p) => p.featuredInStory)

export function HomeStory() {
  const { chapter, setChapter } = useStoryChapter()
  const [selectedVentureIdx, setSelectedVentureIdx] = useState(0)
  const [selectedProjectIdx, setSelectedProjectIdx] = useState(1)
  const [parallax, setParallax] = useState({ x: 0, y: 0 })

  const cooldownRef = useRef<number>(0)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const chapterRef = useRef<number>(chapter)
  chapterRef.current = chapter

  // Optional ?chapter= deep-link support
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const raw = params.get('chapter')
    if (!raw) return
    const map: Record<string, number> = {
      intro: 0,
      craft: 1,
      ventures: 2,
      work: 3,
      connect: 4,
    }
    const parsed = raw in map ? map[raw] : Number(raw)
    if (!Number.isNaN(parsed) && parsed >= 0 && parsed < TOTAL_CHAPTERS) {
      setChapter(parsed)
    }
  }, [setChapter])

  const stepChapter = useCallback(
    (delta: number) => {
      const now = Date.now()
      if (now - cooldownRef.current < 680) return
      const next = Math.max(0, Math.min(TOTAL_CHAPTERS - 1, chapterRef.current + delta))
      if (next !== chapterRef.current) {
        cooldownRef.current = now
        setChapter(next)
      }
    },
    [setChapter]
  )

  const jumpToChapter = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_CHAPTERS - 1, index))
      cooldownRef.current = Date.now()
      setChapter(clamped)
    },
    [setChapter]
  )

  // Wheel / keyboard / touch gesture transitions (no vertical scrolling)
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const dominant = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (Math.abs(dominant) < 22) return
      stepChapter(dominant > 0 ? 1 : -1)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault()
        stepChapter(1)
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        stepChapter(-1)
      } else if (e.key === 'Home') {
        e.preventDefault()
        jumpToChapter(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        jumpToChapter(TOTAL_CHAPTERS - 1)
      }
    }

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0]
      if (t) touchStartRef.current = { x: t.clientX, y: t.clientY }
    }

    const onTouchEnd = (e: TouchEvent) => {
      const start = touchStartRef.current
      const t = e.changedTouches[0]
      touchStartRef.current = null
      if (!start || !t) return
      const dx = start.x - t.clientX
      const dy = start.y - t.clientY
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 46) return
      const dominant = Math.abs(dy) >= Math.abs(dx) ? dy : dx
      stepChapter(dominant > 0 ? 1 : -1)
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })

    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [stepChapter, jumpToChapter])

  // Subtle foreground portrait depth parallax
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2
      const ny = (e.clientY / window.innerHeight - 0.5) * 2
      setParallax({ x: nx * -10, y: ny * -8 })
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [])

  const getChapterState = (idx: number) => {
    if (idx === chapter) return 'active'
    if (idx < chapter) return 'past'
    return 'future'
  }

  const activeVenture = VENTURES[selectedVentureIdx] ?? VENTURES[0]
  const activeProject = STORY_PROJECTS[selectedProjectIdx] ?? STORY_PROJECTS[0]
  const latestDispatch = DISPATCHES[0]
  const progressPct = ((chapter + 1) / TOTAL_CHAPTERS) * 100

  return (
    <main
      className="relative h-[100dvh] w-full overflow-hidden select-none"
      aria-label="Reagan Olejarczyk interactive story"
    >
      {/* CHAPTER 0: INTRO */}
      <section
        aria-label="Introduction"
        aria-hidden={chapter !== 0}
        data-state={getChapterState(0)}
        className="story-chapter"
      >
        <div className="relative mx-auto flex h-full w-full max-w-7xl flex-col items-center justify-end px-6 pb-24 pt-20 sm:px-10 sm:pb-28">
          <div
            className="pointer-events-none absolute inset-x-0 top-[7%] bottom-[16%] flex items-center justify-center sm:top-[6%] sm:bottom-[14%]"
            style={{
              transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
              transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <img
              src="/images/reagan-hero.jpg"
              alt="Portrait of Reagan Olejarczyk in dark studio lighting"
              className="portrait-hero-mask h-full max-h-[68dvh] w-auto max-w-[90vw] object-contain object-top"
              style={{
                filter: 'contrast(1.03) brightness(0.98)',
              }}
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%]"
            style={{
              background:
                'linear-gradient(to top, rgba(8, 9, 11, 0.96) 18%, rgba(8, 9, 11, 0.72) 58%, transparent 100%)',
            }}
          />

          <div className="relative z-10 flex w-full max-w-full flex-col items-center text-center">
            <h1 className="type-hero m-0 w-full max-w-6xl text-[var(--text)]">
              Reagan Olejarczyk
            </h1>
            <p
              className="type-body mt-4 mb-6 max-w-xl px-1"
              style={{ color: 'var(--text-muted)' }}
            >
              Founder, designer, and engineer crafting web studios, software products, and startups in public.
            </p>
            <button
              type="button"
              onClick={() => jumpToChapter(1)}
              className="btn-primary"
            >
              <span>Enter the story</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* CHAPTER 1: CRAFT */}
      <section
        aria-label="Craft and engineering"
        aria-hidden={chapter !== 1}
        data-state={getChapterState(1)}
        className="story-chapter"
      >
        <div className="mx-auto grid h-full w-full max-w-7xl grid-cols-1 items-center gap-8 px-6 pb-24 pt-20 md:grid-cols-12 md:gap-12 sm:px-10">
          <div className="md:col-span-7 flex flex-col items-start">
            <h2 className="type-heading m-0 max-w-xl text-[var(--text)]">
              Design direction meets production engineering
            </h2>
            <p
              className="type-body mt-5 mb-0 max-w-[56ch]"
              style={{ color: 'var(--text-muted)' }}
            >
              I build interfaces that feel unmistakable in the first three seconds and hold up cleanly in production. From custom web studios to interactive 3D frontends, every detail serves clarity, speed, and real adoption.
            </p>
            <p
              className="type-body mt-4 mb-7 max-w-[56ch] hidden sm:block"
              style={{ color: 'var(--text-muted)' }}
            >
              Working end to end lets ideas move straight from a rough visual instinct to deployed code on Cloudflare without losing their edge along the way.
            </p>
            <button
              type="button"
              onClick={() => jumpToChapter(2)}
              className="btn-primary mt-6 sm:mt-0"
            >
              <span>See the ventures</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="md:col-span-5 hidden md:flex items-center justify-center">
            <div
              className="portrait-gallery-frame w-full max-w-sm"
              style={{
                transform: `translate3d(${parallax.x * 0.7}px, ${parallax.y * 0.7}px, 0)`,
                transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <img
                src="/images/reagan-craft.jpg"
                alt="Reagan Olejarczyk seated in minimalist dark studio lighting"
                className="aspect-[3/4] w-full max-h-[60dvh] object-cover object-top block"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 2: VENTURES */}
      <section
        aria-label="Ventures and startups"
        aria-hidden={chapter !== 2}
        data-state={getChapterState(2)}
        className="story-chapter"
      >
        <div className="mx-auto flex h-full w-full max-w-7xl flex-col justify-center px-6 pb-24 pt-20 sm:px-10">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <h2 className="type-heading m-0 max-w-2xl text-[var(--text)]">
              Ventures built from the ground up
            </h2>

            <div role="tablist" aria-label="Select venture" className="segmented-track self-start">
              {VENTURES.map((venture, idx) => (
                <button
                  key={venture.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedVentureIdx === idx}
                  onClick={() => setSelectedVentureIdx(idx)}
                  className="segmented-item"
                >
                  {venture.name}
                </button>
              ))}
            </div>
          </div>

          <div
            className="mt-7 grid grid-cols-1 items-center gap-7 border-t pt-7 md:grid-cols-12 md:gap-10"
            style={{ borderColor: 'var(--border)' }}
          >
            <div className="md:col-span-7 overflow-hidden rounded-2xl bg-[var(--surface)]">
              <img
                key={activeVenture.image}
                src={activeVenture.image}
                alt={activeVenture.imageAlt}
                className="aspect-[16/9] w-full max-h-[42dvh] object-cover block"
              />
            </div>

            <div className="md:col-span-5 flex flex-col items-start">
              <h3 className="type-subhead m-0 text-[var(--text)]">
                {activeVenture.name}
              </h3>
              <p
                className="type-sm mt-1.5 mb-0"
                style={{ color: 'var(--accent)' }}
              >
                {activeVenture.role} · {activeVenture.period}
              </p>
              <p
                className="type-body mt-4 mb-0 max-w-[46ch]"
                style={{ color: 'var(--text-muted)' }}
              >
                {activeVenture.summary}
              </p>
              <p
                className="type-body mt-3 mb-6 max-w-[46ch] hidden sm:block"
                style={{ color: 'var(--text)' }}
              >
                {activeVenture.focus}
              </p>

              <Link href="/ventures" className="btn-primary mt-5 sm:mt-0">
                <span>Explore ventures</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 3: WORK */}
      <section
        aria-label="Selected work"
        aria-hidden={chapter !== 3}
        data-state={getChapterState(3)}
        className="story-chapter"
      >
        <div className="mx-auto flex h-full w-full max-w-7xl flex-col justify-center px-6 pb-24 pt-20 sm:px-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="type-heading m-0 max-w-xl text-[var(--text)]">
              Projects shaped to ship
            </h2>

            <div
              role="tablist"
              aria-label="Select featured project"
              className="segmented-track self-start max-w-full overflow-x-auto"
            >
              {STORY_PROJECTS.map((project, idx) => (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedProjectIdx === idx}
                  onClick={() => setSelectedProjectIdx(idx)}
                  className="segmented-item"
                >
                  {project.title.split(' ').slice(0, 2).join(' ')}
                </button>
              ))}
            </div>
          </div>

          <div
            className="mt-7 grid grid-cols-1 items-center gap-7 border-t pt-7 md:grid-cols-12 md:gap-10"
            style={{ borderColor: 'var(--border)' }}
          >
            <div className="md:col-span-5 flex flex-col items-start order-2 md:order-1">
              <h3 className="type-subhead m-0 text-[var(--text)]">
                {activeProject.title}
              </h3>
              <p
                className="type-sm tabular-nums mt-1.5 mb-0"
                style={{ color: 'var(--accent)' }}
              >
                {activeProject.role} · {activeProject.year}
              </p>
              <p
                className="type-body mt-4 mb-0 max-w-[46ch]"
                style={{ color: 'var(--text-muted)' }}
              >
                {activeProject.summary}
              </p>
              <p
                className="type-body mt-3 mb-6 max-w-[46ch] hidden sm:block"
                style={{ color: 'var(--text)' }}
              >
                {activeProject.outcome}
              </p>

              <Link href="/work" className="btn-primary mt-5 sm:mt-0">
                <span>View all projects</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="md:col-span-7 order-1 md:order-2 overflow-hidden rounded-2xl bg-[var(--surface)]">
              <img
                key={activeProject.image}
                src={activeProject.image}
                alt={activeProject.imageAlt}
                className="aspect-[16/9] w-full max-h-[42dvh] object-cover block"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 4: CONNECT */}
      <section
        aria-label="Connect and X dispatches"
        aria-hidden={chapter !== 4}
        data-state={getChapterState(4)}
        className="story-chapter"
      >
        <div className="mx-auto grid h-full w-full max-w-7xl grid-cols-1 items-center gap-8 px-6 pb-24 pt-20 md:grid-cols-12 md:gap-12 sm:px-10">
          <div className="md:col-span-5 hidden md:flex items-center justify-center">
            <div
              className="portrait-gallery-frame w-full max-w-sm"
              style={{
                transform: `translate3d(${parallax.x * 0.65}px, ${parallax.y * 0.65}px, 0)`,
                transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <img
                src="/images/reagan-candid.jpg"
                alt="Candid smiling portrait of Reagan Olejarczyk in dark studio lighting"
                className="aspect-[3/4] w-full max-h-[60dvh] object-cover object-top block"
              />
            </div>
          </div>

          <div className="md:col-span-7 flex flex-col items-start">
            <h2 className="type-heading m-0 max-w-xl text-[var(--text)]">
              Follow the builds as they ship on X
            </h2>
            <p
              className="type-body mt-5 mb-0 max-w-[54ch]"
              style={{ color: 'var(--text-muted)' }}
            >
              Whenever a design clicks or a new launch goes live, I share the breakdown on X and archive the full work right here on {SITE_CONFIG.domain}.
            </p>

            <div
              className="mt-6 w-full max-w-xl border-t border-b py-4"
              style={{ borderColor: 'var(--border)' }}
            >
              <p className="type-sm m-0" style={{ color: 'var(--accent)' }}>
                Latest dispatch · {latestDispatch.date}
              </p>
              <p className="type-subhead mt-1.5 mb-0 text-[var(--text)]">
                {latestDispatch.title}
              </p>
            </div>

            <div className="mt-7">
              <a
                href={SITE_CONFIG.xUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
              >
                <span>Follow @{SITE_CONFIG.xHandle} on X</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* BOTTOM HORIZON STORY RAIL */}
      <nav
        aria-label="Story chapters"
        className="fixed bottom-4 left-0 right-0 z-30 flex flex-col items-center gap-2.5 px-3 sm:bottom-5 sm:px-4"
      >
        <div className="flex max-w-full items-center gap-2">
          <button
            type="button"
            onClick={() => jumpToChapter(chapter - 1)}
            disabled={chapter === 0}
            aria-label="Previous chapter"
            className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-full border bg-[rgba(16,18,22,0.78)] text-[var(--text)] cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            style={{
              borderColor: 'var(--border)',
              backdropFilter: 'blur(14px)',
              transition: 'opacity 180ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div role="tablist" aria-label="Chapters" className="segmented-track max-w-full">
            {STORY_CHAPTERS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={chapter === idx}
                onClick={() => jumpToChapter(idx)}
                className="segmented-item !px-2.5 sm:!px-3.5"
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => jumpToChapter(chapter + 1)}
            disabled={chapter === TOTAL_CHAPTERS - 1}
            aria-label="Next chapter"
            className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-full border bg-[rgba(16,18,22,0.78)] text-[var(--text)] cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            style={{
              borderColor: 'var(--border)',
              backdropFilter: 'blur(14px)',
              transition: 'opacity 180ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          aria-hidden="true"
          className="h-[2px] w-44 overflow-hidden rounded-full"
          style={{ backgroundColor: 'rgba(244, 242, 237, 0.14)' }}
        >
          <div
            className="h-full rounded-full"
            style={{
              width: `${progressPct}%`,
              backgroundColor: 'var(--accent)',
              transition: 'width 420ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        </div>
      </nav>
    </main>
  )
}
