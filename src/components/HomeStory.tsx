'use client'

import { useEffect, useRef, useState, type TouchEvent } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { PROJECTS, SITE_CONFIG, STORY_CHAPTERS, VENTURES } from '@/data/portfolio'

const scenes = [
  { image: '/images/reagan-hero.jpg', alt: 'Reagan Olejarczyk in dark studio lighting' },
  { image: '/images/reagan-desk.jpg', alt: 'Reagan working at his desk' },
  { image: VENTURES[0].image, alt: VENTURES[0].imageAlt },
  { image: PROJECTS[2].image, alt: PROJECTS[2].imageAlt },
  { image: '/images/reagan-candid.jpg', alt: 'Reagan smiling in dark studio lighting' },
]

const email = (subject: string) => `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(subject)}`

export function HomeStory() {
  const [chapter, setChapter] = useState(0)
  const headingRefs = useRef<Array<HTMLHeadingElement | null>>([])
  const focusChapter = useRef(false)
  const touchStart = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get('chapter')
    if (!raw) return
    const legacyChapter = raw === 'craft' || raw === '1' ? 'work' : raw === '3' ? 'work' : raw
    const named = STORY_CHAPTERS.findIndex(({ id }) => id === legacyChapter)
    const index = named >= 0 ? named : Number(legacyChapter)
    if (Number.isInteger(index) && index >= 0 && index < scenes.length) setChapter(index)
  }, [])

  useEffect(() => {
    if (!focusChapter.current) return
    focusChapter.current = false
    headingRefs.current[chapter]?.focus({ preventScroll: true })
  }, [chapter])

  function navigate(index: number, focus = false) {
    if (index < 0 || index >= scenes.length || index === chapter) return
    focusChapter.current = focus
    setChapter(index)
  }

  function swipe(event: TouchEvent) {
    const start = touchStart.current
    touchStart.current = null
    const finish = event.changedTouches[0]
    if (!start || !finish) return
    const dx = finish.clientX - start.x
    const dy = finish.clientY - start.y
    if (Math.abs(dx) > 55 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
      navigate(chapter + (dx < 0 ? 1 : -1))
    }
  }

  const headings = [
    'Good work starts with a conversation.',
    'Design that makes it to production.',
    'Building Obros.',
    'Notes from the work.',
    'Tell me what you’re working on.',
  ]

  return (
    <main className="portfolio-story relative z-10">
      <div
        className="portfolio-stage"
        onTouchStart={(event) => {
          const touch = event.touches[0]
          touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null
        }}
        onTouchEnd={swipe}
        onTouchCancel={() => { touchStart.current = null }}
      >
        <div className="portfolio-film">
          {scenes.map((scene, index) => (
            <img
              key={scene.image}
              src={scene.image}
              alt={scene.alt}
              aria-hidden={chapter !== index}
              className="portfolio-frame"
              data-current={chapter === index}
              fetchPriority={index === 0 ? 'high' : 'auto'}
            />
          ))}
        </div>

        <div className="portfolio-panels">
          {headings.map((heading, index) => {
            const Heading = index === 0 ? 'h1' : 'h2'
            return (
              <section
                key={heading}
                id={`chapter-${STORY_CHAPTERS[index].id}`}
                aria-labelledby={`chapter-heading-${index}`}
                inert={index !== chapter}
                className="portfolio-panel"
                data-current={index === chapter}
              >
                <Heading
                  id={`chapter-heading-${index}`}
                  tabIndex={-1}
                  ref={(node) => { headingRefs.current[index] = node }}
                >
                  {heading}
                </Heading>
                {index === 0 && (
                  <>
                    <p>I’m Reagan Olejarczyk, co-founder of Obros Web Design. I design and build for the web, and I’d love to hear what you’re working on.</p>
                    <button className="btn-primary" onClick={() => navigate(4, true)} type="button">
                      Say hello <ArrowUpRight size={18} aria-hidden="true" />
                    </button>
                  </>
                )}
                {index === 1 && (
                  <>
                    <p>I build websites, React interfaces, and small tools. At Obros, I work across design and development, from the first layout through launch.</p>
                    <Link className="link-editorial" href="/work">See selected work <ArrowUpRight size={17} aria-hidden="true" /></Link>
                  </>
                )}
                {index === 2 && (
                  <>
                    <p>I co-founded Obros to design and build custom websites. If you’re planning a launch or rethinking an existing site, tell me where you’re stuck.</p>
                    <Link className="link-editorial" href="/ventures">More about Obros <ArrowUpRight size={17} aria-hidden="true" /></Link>
                  </>
                )}
                {index === 3 && (
                  <>
                    <p>I write about the decisions behind my projects, from building this site to using T3 to draft updates.</p>
                    <Link className="link-editorial" href="/dispatches">Read the dispatches <ArrowUpRight size={17} aria-hidden="true" /></Link>
                  </>
                )}
                {index === 4 && (
                  <div className="portfolio-invitations">
                    <div>
                      <a className="link-editorial" href={email('Builder introduction')}>
                        Meet another builder <ArrowUpRight size={17} aria-hidden="true" />
                      </a>
                      <p>Show me what you’re making, swap notes, or pitch a collaboration.</p>
                    </div>
                    <div>
                      <a className="link-editorial" href={email('Could use your help')}>
                        Get help with a project <ArrowUpRight size={17} aria-hidden="true" />
                      </a>
                      <p>Tell me what you’re trying to build and where you could use a hand.</p>
                    </div>
                    <a href={SITE_CONFIG.xUrl} className="portfolio-social" target="_blank" rel="noreferrer">Follow reagan on X <ArrowUpRight size={15} aria-hidden="true" /></a>
                  </div>
                )}
              </section>
            )
          })}
        </div>
      </div>

      <nav
        className="portfolio-chapters"
        aria-label="Homepage chapters"
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault()
            navigate(chapter + (event.key === 'ArrowRight' ? 1 : -1))
          }
        }}
      >
        <button type="button" className="portfolio-arrow" aria-label="Previous chapter" disabled={chapter === 0} onClick={() => navigate(chapter - 1)}>
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <div className="portfolio-chapter-list">
          {STORY_CHAPTERS.map(({ id, label }, index) => (
            <button key={id} type="button" aria-current={index === chapter ? 'step' : undefined} aria-controls={`chapter-${id}`} onClick={() => navigate(index)}>
              {label}
            </button>
          ))}
        </div>
        <button type="button" className="portfolio-arrow" aria-label="Next chapter" disabled={chapter === scenes.length - 1} onClick={() => navigate(chapter + 1)}>
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </nav>
    </main>
  )
}
