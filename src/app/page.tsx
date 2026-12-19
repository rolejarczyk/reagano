'use client'

import { ArrowDown, ArrowRight, ArrowUpRight, Check, Copy, Send } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  BackgroundRippleGrid,
  ChromaticGradientAnimation,
} from '@/components/CinematicBackdrop'
import { CinematicWarpHero } from '@/components/CinematicWarpHero'
import {
  BlurRevealText,
  FluidInkRibbon,
} from '@/components/ContactEffects'
import { LiquidGlass } from '@/components/LiquidGlass'
import { XTimelineEmbed } from '@/components/XTimelineEmbed'
import { SITE_CONFIG } from '@/data/portfolio'

const CHAPTERS = [
  { id: 'intro', label: 'Intro', mode: 'light' as const },
  { id: 'projects', label: 'Projects', mode: 'dark' as const },
  { id: 'feed', label: 'Feed', mode: 'dark' as const },
  { id: 'contact', label: 'Contact', mode: 'light' as const },
]

const CONTACT_TOPICS = [
  {
    label: 'Share a build',
    subject: 'New build note',
    prompt: 'What are you working on?',
  },
  {
    label: 'Recruit me',
    subject: 'Job opportunity',
    prompt: 'Tell me about the role and your team.',
  },
  {
    label: "Let's connect",
    subject: 'Introduction',
    prompt: 'A quick intro and what you’d like to talk about.',
  },
]

const BENTO_PROJECTS = [
  {
    id: 'obros',
    title: 'Obros Web Design',
    displayTitle: 'Obros.',
    slug: 'obros-web-design',
    topics: ['Web design', 'Brand identity', 'Frontend'],
    role: 'Co-Founder, Design & Engineering',
    year: '2025',
    summary:
      'Custom websites, brand identities, and responsive frontend systems built for clients.',
    color: '#FE7E3C',
  },
  {
    id: 'reagano',
    title: 'reagano.com',
    displayTitle: 'reagano.com',
    slug: 'reagano-story-engine',
    topics: ['Next.js', 'WebGL', 'Cloudflare'],
    role: 'Design & Frontend',
    year: '2026',
    summary:
      'My portfolio for sharing projects and meeting other builders. Built with Next.js and interactive WebGL.',
    color: '#56ddda',
  },
  {
    id: 'x-assistant',
    title: 'X Drafting Assistant',
    displayTitle: 'Assistant',
    displayLead: 'X Drafting',
    slug: 'x-build-dispatch',
    topics: ['T3', 'X', 'Workflow design'],
    role: 'System Design',
    year: '2026',
    summary:
      'A T3 workflow that turns project milestones and design notes into X drafts I can review before posting.',
    color: '#ffc66d',
  },
  {
    id: 'design-systems',
    title: 'Frontend Design Systems',
    displayTitle: 'Systems',
    displayLead: 'Frontend',
    displayPrefix: 'Design',
    slug: 'custom-design-systems',
    topics: ['React', 'TypeScript', 'Cloudflare'],
    role: 'Frontend Architect',
    year: '2025',
    summary:
      'Reusable React primitives, restrained typography scales, and static Cloudflare Pages launches.',
    color: '#E4201B',
  },
]

export default function HomePage() {
  const [chapter, setChapter] = useState(0)
  const [pendingChapter, setPendingChapter] = useState<number | null>(null)
  const [hoveredChapter, setHoveredChapter] = useState<number | null>(null)
  const [hoveredProject, setHoveredProject] = useState<string | null>(null)
  const [pinnedProject, setPinnedProject] = useState<string | null>(null)
  const [projectRipple, setProjectRipple] = useState<{ x: number; y: number } | null>(null)
  const [contactTopic, setContactTopic] = useState(CONTACT_TOPICS[0])
  const [copied, setCopied] = useState(false)
  const [formName, setFormName] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formMessage, setFormMessage] = useState('')
  const [formSent, setFormSent] = useState(false)

  const lockRef = useRef(false)
  const magneticTileRef = useRef<HTMLButtonElement | null>(null)
  const touchStartY = useRef<number | null>(null)
  const chapterRef = useRef(chapter)
  chapterRef.current = chapter

  const goTo = useCallback((nextIdx: number) => {
    const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, nextIdx))
    if (clamped === chapterRef.current || lockRef.current) return
    magneticTileRef.current?.style.removeProperty('--project-tile-pull')
    magneticTileRef.current = null
    lockRef.current = true
    setPendingChapter(clamped)

    setTimeout(() => {
      setChapter(clamped)
    }, 220)

    setTimeout(() => {
      setPendingChapter(null)
      lockRef.current = false
    }, 680)
  }, [])

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      // Allow scrolling inside the X timeline embed without hijacking chapter change
      const target = e.target as HTMLElement | null
      if (target?.closest('.x-timeline-shell')) return
      if (Math.abs(e.deltaY) < 22) return
      e.preventDefault()
      if (e.deltaY > 0) goTo(chapterRef.current + 1)
      else goTo(chapterRef.current - 1)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault()
        goTo(chapterRef.current + 1)
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        goTo(chapterRef.current - 1)
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [goTo])

  const onTouchStart = (e: React.TouchEvent) => {
    if (chapter === 0) return
    const target = e.target as HTMLElement | null
    if (target?.closest('.x-timeline-shell')) return
    touchStartY.current = e.touches[0]?.clientY ?? null
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (chapter === 0 || touchStartY.current === null) return
    const endY = e.changedTouches[0]?.clientY ?? touchStartY.current
    const delta = touchStartY.current - endY
    touchStartY.current = null
    if (Math.abs(delta) < 48) return
    if (delta > 0) goTo(chapter + 1)
    else goTo(chapter - 1)
  }

  const selectedProject = BENTO_PROJECTS.find(({ id }) => id === (pinnedProject ?? hoveredProject))
  const highlightedChapter = pendingChapter ?? chapter
  const isLight = CHAPTERS[chapter].mode === 'light'

  function clearProjectMagnet() {
    magneticTileRef.current?.style.removeProperty('--project-tile-pull')
    magneticTileRef.current = null
  }

  function pullProjectTile(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return

    const radius = 72
    let nearest: HTMLButtonElement | null = null
    let distance = radius
    let offsetX = 0
    let offsetY = 0
    for (const tile of event.currentTarget.querySelectorAll<HTMLButtonElement>('.project-grid-trigger')) {
      const bounds = tile.getBoundingClientRect()
      const dx = event.clientX - (bounds.left + bounds.width / 2)
      const dy = event.clientY - (bounds.top + bounds.height / 2)
      const candidate = Math.hypot(dx, dy)
      if (candidate >= distance) continue
      nearest = tile
      distance = candidate
      offsetX = dx
      offsetY = dy
    }

    if (magneticTileRef.current !== nearest) clearProjectMagnet()
    if (!nearest) return

    const strength = distance > 0 ? Math.min(14 / distance, 0.95 * (1 - distance / radius)) : 0
    nearest.style.setProperty('--project-tile-pull', `${offsetX * strength}px ${offsetY * strength}px`)
    magneticTileRef.current = nearest
  }

  return (
    <main
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="relative h-[100dvh] w-screen overflow-hidden bg-[#040709]"
    >
      {/* Adaptive borderless top bar with Liquid Glass navigation capsule */}
      <header
        className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-3 py-4 transition-colors duration-500 sm:px-10 sm:py-5"
        style={{ color: isLight ? '#141A1D' : '#F4F4F0' }}
      >
        <button
          type="button"
          onClick={() => goTo(0)}
          className="font-display text-xl font-bold tracking-tighter"
        >
          reagano<span style={{ color: '#FE7E3C' }}>.</span>
        </button>

        <LiquidGlass
          tone={isLight ? 'light' : 'dark'}
          radius={999}
          strength={18}
          className="px-1.5 py-1"
        >
          <nav
            aria-label="Primary chapters"
            className="chapter-menu"
            data-tone={isLight ? 'light' : 'dark'}
            style={{
              '--selected-chapter': highlightedChapter,
              '--hovered-chapter': hoveredChapter ?? highlightedChapter,
            } as React.CSSProperties}
            onPointerLeave={() => setHoveredChapter(null)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setHoveredChapter(null)
            }}
          >
            <span aria-hidden="true" className="chapter-menu-indicator chapter-menu-selected" />
            <span
              aria-hidden="true"
              className="chapter-menu-indicator chapter-menu-hover"
              data-visible={hoveredChapter !== null && hoveredChapter !== highlightedChapter}
            />
            {CHAPTERS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                className="chapter-menu-item"
                aria-current={chapter === idx ? 'step' : undefined}
                data-highlighted={highlightedChapter === idx}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') setHoveredChapter(idx)
                }}
                onFocus={(event) => {
                  if (event.currentTarget.matches(':focus-visible')) setHoveredChapter(idx)
                }}
                onClick={() => goTo(idx)}
              >
                <span>{ch.label}</span>
              </button>
            ))}
          </nav>
        </LiquidGlass>
      </header>

      {/* Right-edge architectural chapter progress rail */}
      <aside
        aria-label="Chapter progress"
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3.5 sm:flex"
      >
        {CHAPTERS.map((ch, idx) => {
          const active = chapter === idx
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`Go to ${ch.label}`}
              className="group flex items-center gap-2 py-0.5"
            >
              <span
                className="h-[1.5px] transition-[width,background-color] duration-300"
                style={{
                  width: active ? 28 : 11,
                  backgroundColor: active
                    ? '#FE7E3C'
                    : isLight
                      ? 'rgba(20,26,29,0.35)'
                      : 'rgba(244,244,240,0.35)',
                }}
              />
            </button>
          )
        })}
        <span
          className="mt-2 tabular-nums text-[11px] font-semibold transition-colors duration-500"
          style={{ color: isLight ? 'rgba(20,26,29,0.55)' : 'rgba(244,244,240,0.55)' }}
        >
          0{chapter + 1} / 0{CHAPTERS.length}
        </span>
      </aside>

      {/* CHAPTER 01: Full-Bleed WebGL2 Liquify Hero — REAGANO */}
      <section
        aria-hidden={chapter !== 0}
        className="absolute inset-0 transition-[opacity,transform,filter] duration-700"
        style={{
          opacity: chapter === 0 ? 1 : 0,
          transform: chapter === 0 ? 'scale(1)' : 'scale(1.04)',
          filter: chapter === 0 ? 'blur(0px)' : 'blur(12px)',
          pointerEvents: chapter === 0 ? 'auto' : 'none',
          zIndex: chapter === 0 ? 10 : 1,
        }}
      >
        <h1 className="sr-only">{SITE_CONFIG.name}</h1>
        <CinematicWarpHero active={chapter === 0} />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-end px-6 pb-7 sm:px-10 sm:pb-9">
          <div className="pointer-events-auto">
            <LiquidGlass tone="light" radius={999} strength={18}>
              <button
                type="button"
                onClick={() => goTo(1)}
                className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#141A1D] transition-transform duration-150 active:scale-95"
              >
                Enter
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </LiquidGlass>
          </div>
        </div>
      </section>

      <section
        aria-label="Projects"
        aria-hidden={chapter !== 1}
        inert={chapter !== 1}
        onPointerMove={pullProjectTile}
        onPointerLeave={clearProjectMagnet}
        className="project-stage absolute inset-0 transition-[opacity,transform,filter] duration-700"
        style={{
          opacity: chapter === 1 ? 1 : 0,
          transform: chapter === 1 ? 'scale(1)' : 'scale(1.04)',
          filter: chapter === 1 ? 'blur(0px)' : 'blur(12px)',
          pointerEvents: chapter === 1 ? 'auto' : 'none',
          zIndex: chapter === 1 ? 10 : 1,
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            if (event.target instanceof HTMLAnchorElement) {
              event.currentTarget.querySelector<HTMLButtonElement>('.project-grid-trigger[aria-pressed="true"]')?.focus()
            }
            setHoveredProject(null)
            setPinnedProject(null)
          }
        }}
      >
        <BackgroundRippleGrid active={chapter === 1} rippleOrigin={projectRipple} />

        <div className="project-grid-overlay">
          {BENTO_PROJECTS.map((project) => (
            <button
              key={project.id}
              type="button"
              aria-label={project.title}
              aria-pressed={pinnedProject === project.id}
              aria-controls="chapter-project-preview"
              className="project-grid-trigger"
              data-project={project.id}
              data-highlighted={selectedProject?.id === project.id}
              style={{ '--project-tile-color': project.color } as React.CSSProperties}
              onPointerEnter={(event) => {
                if (event.pointerType !== 'touch') setHoveredProject(project.id)
              }}
              onPointerLeave={() => setHoveredProject(null)}
              onFocus={(event) => {
                if (event.currentTarget.matches(':focus-visible')) setHoveredProject(project.id)
              }}
              onBlur={() => setHoveredProject(null)}
              onClick={(event) => {
                const tile = event.currentTarget.getBoundingClientRect()
                const section = event.currentTarget.closest('section')?.getBoundingClientRect()
                if (section?.width && section.height) {
                  setProjectRipple({
                    x: (tile.left + tile.width / 2 - section.left) / section.width,
                    y: (tile.top + tile.height / 2 - section.top) / section.height,
                  })
                }
                setHoveredProject(null)
                setPinnedProject((previous) => previous === project.id ? null : project.id)
              }}
            >
              <span aria-hidden="true" />
            </button>
          ))}
        </div>

        <div id="chapter-project-preview" className="project-grid-preview">
          {selectedProject ? (
            <article
              key={selectedProject.id}
              className="project-detail"
              style={{ '--project-accent': selectedProject.color } as React.CSSProperties}
            >
              <div className="project-detail-meta">
                <span>{selectedProject.role}</span>
                <span>{selectedProject.year}</span>
              </div>
              <h2 className="project-detail-title" aria-label={selectedProject.title}>
                {selectedProject.displayLead && <>{selectedProject.displayLead}<br /></>}
                {selectedProject.displayPrefix && `${selectedProject.displayPrefix} `}
                <span>{selectedProject.displayTitle}</span>
              </h2>
              <p className="project-detail-summary">{selectedProject.summary}</p>
              <div className="project-detail-footer">
                <ul className="project-detail-topics" aria-label="Project topics">
                  {selectedProject.topics.map((topic) => <li key={topic}>{topic}</li>)}
                </ul>
                {pinnedProject === selectedProject.id && (
                  <a className="project-detail-link" href={`/work#${selectedProject.slug}`}>
                    View project <ArrowRight aria-hidden="true" size={19} />
                  </a>
                )}
              </div>
            </article>
          ) : (
            <p className="project-grid-hint">Explore a colored tile. Click or tap to pin its project.</p>
          )}
        </div>
      </section>

      {/* CHAPTER 03: Feed — Styled Official X Timeline Embed inside Transparent Liquid Glass */}
      <section
        aria-hidden={chapter !== 2}
        className="absolute inset-0 transition-[opacity,transform,filter] duration-700"
        style={{
          opacity: chapter === 2 ? 1 : 0,
          transform: chapter === 2 ? 'scale(1)' : 'scale(1.04)',
          filter: chapter === 2 ? 'blur(0px)' : 'blur(12px)',
          pointerEvents: chapter === 2 ? 'auto' : 'none',
          zIndex: chapter === 2 ? 10 : 1,
        }}
      >
        <ChromaticGradientAnimation active={chapter === 2} />

        <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-3xl flex-col justify-center px-5 pt-14 text-[#F4F4F0] sm:px-10">
          <div className="pointer-events-auto">
            <LiquidGlass tone="dark" radius={28} strength={26}>
              <div className="p-6 sm:p-8">
                <div className="mb-4 flex items-center justify-between gap-4 border-b border-white/12 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 font-display text-sm font-bold text-[#FE7E3C]">
                      R
                    </div>
                    <div>
                      <div className="font-display text-sm font-bold tracking-tight text-white sm:text-base">
                        {SITE_CONFIG.name}
                      </div>
                      <div className="text-xs text-white/55">@{SITE_CONFIG.xHandle}</div>
                    </div>
                  </div>

                  <LiquidGlass tone="dark" radius={999} strength={16}>
                    <a
                      href={SITE_CONFIG.xUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white/90 transition-colors duration-150 hover:text-[#FE7E3C]"
                    >
                      Follow on X
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </LiquidGlass>
                </div>

                <XTimelineEmbed handle={SITE_CONFIG.xHandle} active={chapter === 2} />
              </div>
            </LiquidGlass>
          </div>
        </div>
      </section>

      {/* CHAPTER 04: Contact — Alabaster + Ember Horizon + Fluid Ink, BlurText & Magnet Scramble */}
      <section
        aria-hidden={chapter !== 3}
        className="absolute inset-0 overflow-hidden bg-[#F2F1ED] text-[#141A1D] transition-[opacity,transform,filter] duration-700"
        style={{
          opacity: chapter === 3 ? 1 : 0,
          transform: chapter === 3 ? 'scale(1)' : 'scale(1.04)',
          filter: chapter === 3 ? 'blur(0px)' : 'blur(12px)',
          pointerEvents: chapter === 3 ? 'auto' : 'none',
          zIndex: chapter === 3 ? 10 : 1,
        }}
      >
        <div
          className="pointer-events-none absolute -bottom-32 right-[-10%] h-[540px] w-[540px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(254,126,60,0.68) 0%, rgba(228,32,27,0.42) 45%, rgba(14,104,115,0.28) 76%, transparent 100%)',
          }}
        />

        <FluidInkRibbon active={chapter === 3} />

        <div
          className="grain-overlay pointer-events-none absolute inset-0 opacity-22"
          style={{ mixBlendMode: 'multiply' }}
        />

        <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-center px-6 pt-16 sm:px-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left column: Headline + Balanced Direct Channels (X, Email, Website, GitHub) */}
            <div className="lg:col-span-6">
              <BlurRevealText
                text="Let's build."
                active={chapter === 3}
                className="font-display text-5xl font-bold leading-[0.95] tracking-tighter sm:text-7xl"
              />

              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#141A1D]/70 sm:text-base">
                Find me on X, drop an email, or send a quick note right here.
              </p>

              {/* Balanced direct links — equal visual weight across X, Email, Website, GitHub */}
              <div className="mt-8 divide-y divide-[#141A1D]/12 border-y border-[#141A1D]/12">
                <a
                  href={SITE_CONFIG.xUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between py-3.5 text-sm transition-colors duration-150 hover:text-[#E4201B]"
                >
                  <span className="text-xs font-medium text-[#141A1D]/50">X</span>
                  <span className="flex items-center gap-1.5 font-display font-semibold">
                    @{SITE_CONFIG.xHandle}
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </a>

                <div className="flex items-center justify-between py-3.5 text-sm">
                  <span className="text-xs font-medium text-[#141A1D]/50">Email</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(SITE_CONFIG.email).catch(() => {})
                      setCopied(true)
                      setTimeout(() => setCopied(false), 1800)
                    }}
                    className="flex items-center gap-2 font-display font-semibold transition-colors duration-150 hover:text-[#E4201B]"
                  >
                    <span>{copied ? 'Copied hello@reagano.com' : SITE_CONFIG.email}</span>
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-[#FE7E3C]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 opacity-60" />
                    )}
                  </button>
                </div>

                <a
                  href="https://reagano.com"
                  className="group flex items-center justify-between py-3.5 text-sm transition-colors duration-150 hover:text-[#E4201B]"
                >
                  <span className="text-xs font-medium text-[#141A1D]/50">Website</span>
                  <span className="flex items-center gap-1.5 font-display font-semibold">
                    {SITE_CONFIG.domain}
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </a>

                <a
                  href={SITE_CONFIG.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between py-3.5 text-sm transition-colors duration-150 hover:text-[#E4201B]"
                >
                  <span className="text-xs font-medium text-[#141A1D]/50">GitHub</span>
                  <span className="flex items-center gap-1.5 font-display font-semibold">
                    github.com/{SITE_CONFIG.xHandle}
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </a>
              </div>
            </div>

            {/* Right column: Minimalist Liquid Glass Contact Form */}
            <div className="lg:col-span-6">
              <LiquidGlass tone="light" radius={26} strength={18}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    const subject = `${contactTopic.subject} from ${formName || 'a visitor'}`
                    const body = [
                      formName ? `Name: ${formName}` : '',
                      formEmail ? `Reply-to: ${formEmail}` : '',
                      '',
                      formMessage,
                    ]
                      .filter(Boolean)
                      .join('\n')
                    window.location.href = `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
                      subject
                    )}&body=${encodeURIComponent(body)}`
                    setFormSent(true)
                  }}
                  className="p-6 sm:p-8"
                >
                  <div className="mb-5 flex items-center justify-between gap-2">
                    <div role="group" aria-label="Contact topic" className="inline-flex flex-wrap gap-0.5 rounded-2xl border border-[#141A1D]/12 bg-white/45 p-0.5">
                      {CONTACT_TOPICS.map((topic) => (
                        <button
                          key={topic.label}
                          type="button"
                          aria-pressed={contactTopic === topic}
                          onClick={() => {
                            setContactTopic(topic)
                            setFormSent(false)
                          }}
                          className="whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold transition-[background-color,color] duration-150 sm:px-3.5"
                          style={{
                            backgroundColor: contactTopic === topic ? '#141A1D' : 'transparent',
                            color: contactTopic === topic ? '#F4F4F0' : '#141A1D',
                          }}
                        >
                          {topic.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => {
                          setFormName(e.target.value)
                          setFormSent(false)
                        }}
                        placeholder="Your name"
                        aria-label="Your name"
                        className="w-full border-b border-[#141A1D]/20 bg-transparent py-2 text-sm text-[#141A1D] placeholder:text-[#141A1D]/45 outline-none transition-[border-color] duration-150 focus:border-[#FE7E3C]"
                      />
                      <input
                        type="email"
                        required
                        value={formEmail}
                        onChange={(e) => {
                          setFormEmail(e.target.value)
                          setFormSent(false)
                        }}
                        placeholder="Your email"
                        aria-label="Your email"
                        className="w-full border-b border-[#141A1D]/20 bg-transparent py-2 text-sm text-[#141A1D] placeholder:text-[#141A1D]/45 outline-none transition-[border-color] duration-150 focus:border-[#FE7E3C]"
                      />
                    </div>

                    <textarea
                      rows={3}
                      required
                      value={formMessage}
                      onChange={(e) => {
                        setFormMessage(e.target.value)
                        setFormSent(false)
                      }}
                      placeholder={contactTopic.prompt}
                      aria-label="Message"
                      className="w-full resize-none border-b border-[#141A1D]/20 bg-transparent py-2 text-sm text-[#141A1D] placeholder:text-[#141A1D]/45 outline-none transition-[border-color] duration-150 focus:border-[#FE7E3C]"
                    />
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-4">
                    <span className="text-xs text-[#141A1D]/55">
                      {formSent ? 'Draft opened for hello@reagano.com' : 'Goes to hello@reagano.com'}
                    </span>

                    <button
                      type="submit"
                      className="flex items-center gap-2 rounded-full bg-[#141A1D] px-5 py-2.5 text-xs font-semibold text-[#F4F4F0] transition-[background-color,color,transform] duration-150 hover:bg-[#FE7E3C] hover:text-[#111518] active:scale-95"
                    >
                      Send note
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </form>
              </LiquidGlass>
            </div>
          </div>
        </div>
      </section>

      {/* Chromatic Grainy Warp Transition Veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 transition-opacity duration-300"
        style={{
          opacity: pendingChapter !== null ? 0.56 : 0,
          background:
            'radial-gradient(circle at 55% 45%, rgba(254,126,60,0.85), rgba(228,32,27,0.55) 38%, rgba(14,104,115,0.75) 72%, rgba(14,24,27,0.95) 100%)',
          backdropFilter: pendingChapter !== null ? 'blur(18px)' : 'blur(0px)',
        }}
      />
    </main>
  )
}
