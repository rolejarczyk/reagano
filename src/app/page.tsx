'use client'

import { ArrowDown, ArrowUpRight, Check, Copy, Send } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ChromaticImage } from '@/components/ChromaticImage'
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

const BENTO_PROJECTS = [
  {
    id: 'obros',
    title: 'obros.',
    subtitle: 'Obros Web Design',
    role: 'Co-Founder, Design & Engineering',
    year: '2025',
    summary:
      'Custom websites, brand identities, and responsive frontend systems built for clients.',
    span: 'lg:col-span-7',
    featuredImage: '/images/work-obros.jpg',
  },
  {
    id: 'reagano',
    title: 'reagano.com',
    subtitle: 'Personal Portfolio',
    role: 'Design & Frontend',
    year: '2026',
    summary:
      'Chromatic simplicity site built with real-time WebGL liquify physics and optical liquid glass.',
    span: 'lg:col-span-5',
  },
  {
    id: 'x-assistant',
    title: 'X Drafting Assistant',
    subtitle: 'Workspace Workflow',
    role: 'System Design',
    year: '2026',
    summary:
      'T3 workflow turning shipped milestones and design notes directly into ready-to-review X drafts.',
    span: 'lg:col-span-5',
  },
  {
    id: 'design-systems',
    title: 'Frontend Design Systems',
    subtitle: 'Component Architecture',
    role: 'Frontend Architect',
    year: '2025',
    summary:
      'Reusable React primitives, restrained typography scales, and static Cloudflare Pages launches.',
    span: 'lg:col-span-7',
  },
]

export default function HomePage() {
  const [chapter, setChapter] = useState(0)
  const [transitioning, setTransitioning] = useState(false)
  const [activeProject, setActiveProject] = useState('obros')
  const [rippleToken, setRippleToken] = useState(0)
  const [contactMode, setContactMode] = useState<'build' | 'stuck'>('build')
  const [copied, setCopied] = useState(false)
  const [formName, setFormName] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formMessage, setFormMessage] = useState('')
  const [formSent, setFormSent] = useState(false)

  const lockRef = useRef(false)
  const touchStartY = useRef<number | null>(null)
  const chapterRef = useRef(chapter)
  chapterRef.current = chapter

  const goTo = useCallback((nextIdx: number) => {
    const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, nextIdx))
    if (clamped === chapterRef.current || lockRef.current) return
    lockRef.current = true
    setTransitioning(true)

    setTimeout(() => {
      setChapter(clamped)
    }, 220)

    setTimeout(() => {
      setTransitioning(false)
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

  const isLight = CHAPTERS[chapter].mode === 'light'

  return (
    <main
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="relative h-[100dvh] w-screen overflow-hidden bg-[#040709]"
    >
      {/* Adaptive borderless top bar with Liquid Glass navigation capsule */}
      <header
        className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-4 transition-colors duration-500 sm:px-10 sm:py-5"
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
          <nav aria-label="Primary chapters" className="flex items-center gap-0.5 sm:gap-1">
            {CHAPTERS.map((ch, idx) => {
              const active = chapter === idx
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  className="rounded-full px-3 py-1 text-xs font-medium tracking-tight transition-[background-color,color,opacity] duration-200 sm:px-3.5"
                  style={{
                    backgroundColor: active
                      ? isLight
                        ? 'rgba(20, 26, 29, 0.12)'
                        : 'rgba(255, 255, 255, 0.14)'
                      : 'transparent',
                    opacity: active ? 1 : 0.62,
                    boxShadow: active
                      ? isLight
                        ? 'inset 0 1px 1px rgba(255,255,255,0.75)'
                        : 'inset 0 1px 1px rgba(255,255,255,0.35)'
                      : 'none',
                  }}
                >
                  {ch.label}
                </button>
              )
            })}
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

      {/* CHAPTER 02: Projects — 16px/12px Micro-Ripple Grid + Crystal High-Aberration Liquid Glass Bento */}
      <section
        aria-hidden={chapter !== 1}
        className="absolute inset-0 transition-[opacity,transform,filter] duration-700"
        style={{
          opacity: chapter === 1 ? 1 : 0,
          transform: chapter === 1 ? 'scale(1)' : 'scale(1.04)',
          filter: chapter === 1 ? 'blur(0px)' : 'blur(12px)',
          pointerEvents: chapter === 1 ? 'auto' : 'none',
          zIndex: chapter === 1 ? 10 : 1,
        }}
      >
        <BackgroundRippleGrid active={chapter === 1} rippleToken={rippleToken} />

        <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-6xl flex-col justify-center px-5 pt-14 text-[#F4F4F0] sm:px-12">
          <div className="pointer-events-auto grid grid-cols-1 gap-3.5 sm:gap-4 lg:grid-cols-12">
            {BENTO_PROJECTS.map((proj) => {
              const selected = activeProject === proj.id
              return (
                <div key={proj.id} className={proj.span}>
                  <LiquidGlass
                    tone="dark"
                    clarity="crystal"
                    radius={24}
                    strength={44}
                    aberration={0.3}
                    className="h-full transition-transform duration-200 hover:-translate-y-0.5"
                    style={{
                      borderColor: selected
                        ? 'rgba(254, 126, 60, 0.42)'
                        : 'rgba(255, 255, 255, 0.20)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveProject(proj.id)
                        setRippleToken((n) => n + 1)
                      }}
                      className="flex h-full w-full flex-col justify-between p-5 text-left sm:p-6"
                    >
                      {proj.featuredImage ? (
                        <div className="grid h-full grid-cols-1 items-center gap-5 sm:grid-cols-12">
                          <div className="flex h-full flex-col justify-between sm:col-span-7">
                            <div className="flex items-center justify-between text-[11px] font-medium text-white/50">
                              <span>{proj.role}</span>
                              <span className="tabular-nums">{proj.year}</span>
                            </div>
                            <div className="my-4">
                              <h2
                                className="font-display text-4xl font-bold leading-[0.9] tracking-tighter sm:text-5xl"
                                style={{
                                  color: 'rgba(255,255,255,0.92)',
                                  textShadow: '0 0 24px rgba(254,126,60,0.22)',
                                }}
                              >
                                {proj.title}
                              </h2>
                              <p className="mt-3 text-xs leading-relaxed text-white/74 sm:text-sm">
                                {proj.summary}
                              </p>
                            </div>
                            <span className="text-[11px] font-semibold text-[#FE7E3C]">
                              {proj.subtitle}
                            </span>
                          </div>

                          <div className="hidden h-44 sm:col-span-5 sm:block">
                            <ChromaticImage
                              src={proj.featuredImage}
                              alt="Obros Web Design architectural glass composition"
                              active={chapter === 1}
                            />
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center justify-between text-[11px] font-medium text-white/48">
                            <span>{proj.role}</span>
                            <span className="tabular-nums">{proj.year}</span>
                          </div>
                          <div className="my-4">
                            <h2
                              className="font-display text-2xl font-bold tracking-tight sm:text-3xl"
                              style={{
                                color: selected
                                  ? 'rgba(255,255,255,0.95)'
                                  : 'rgba(244,244,240,0.82)',
                              }}
                            >
                              {proj.title}
                            </h2>
                            <p className="mt-2 text-xs leading-relaxed text-white/70 sm:text-sm">
                              {proj.summary}
                            </p>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-white/45">
                            <span>{proj.subtitle}</span>
                            <span
                              className="h-1.5 w-1.5 rounded-full transition-colors duration-200"
                              style={{
                                backgroundColor: selected
                                  ? '#FE7E3C'
                                  : 'rgba(255,255,255,0.22)',
                              }}
                            />
                          </div>
                        </>
                      )}
                    </button>
                  </LiquidGlass>
                </div>
              )
            })}
          </div>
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
                    const subject =
                      contactMode === 'build'
                        ? `New build note from ${formName || 'a visitor'}`
                        : `Looking for help — ${formName || 'a visitor'}`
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
                    <div className="inline-flex rounded-full border border-[#141A1D]/12 bg-white/45 p-0.5">
                      {(
                        [
                          { id: 'build', label: 'Share a build' },
                          { id: 'stuck', label: 'Get unstuck' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setContactMode(opt.id)}
                          className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-[background-color,color] duration-150"
                          style={{
                            backgroundColor: contactMode === opt.id ? '#141A1D' : 'transparent',
                            color: contactMode === opt.id ? '#F4F4F0' : '#141A1D',
                          }}
                        >
                          {opt.label}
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
                      placeholder={
                        contactMode === 'build'
                          ? 'What are you working on?'
                          : 'Where are you stuck? A few lines is plenty.'
                      }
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
          opacity: transitioning ? 0.56 : 0,
          background:
            'radial-gradient(circle at 55% 45%, rgba(254,126,60,0.85), rgba(228,32,27,0.55) 38%, rgba(14,104,115,0.75) 72%, rgba(14,24,27,0.95) 100%)',
          backdropFilter: transitioning ? 'blur(18px)' : 'blur(0px)',
        }}
      />
    </main>
  )
}
