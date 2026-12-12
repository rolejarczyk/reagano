import Link from 'next/link'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { VENTURES, SITE_CONFIG } from '@/data/portfolio'
import { LegacyChapter } from '@/components/LegacyChapter'

const obros = VENTURES[0]

const invitations = [
  {
    label: 'Say hello as a builder',
    subject: 'Builder introduction',
    description: 'Show me what you’re making, swap notes, or tell me about something we could build together.',
  },
  {
    label: 'Ask for help with a project',
    subject: 'Could use your help',
    description: 'Tell me what you’re trying to make and where you’re stuck. A few sentences are plenty.',
  },
]

export default function HomePage() {
  return (
    <main className="home-page">
      <LegacyChapter />
      <section className="home-hero" aria-labelledby="home-title">
        <img
          className="home-portrait"
          src="/images/reagan-hero.jpg"
          alt="Portrait of Reagan Olejarczyk"
          fetchPriority="high"
        />
        <div className="home-width home-intro">
          <h1 id="home-title">{SITE_CONFIG.name}</h1>
          <p className="home-tagline">I design and build for the web.</p>
          <p className="home-muted">
            I co-founded Obros Web Design. I work on client websites and build small tools for my own work.
          </p>
          <a className="btn-primary" href="#connect">Get in touch <ArrowDown size={18} aria-hidden="true" /></a>
        </div>
      </section>

      <section className="home-width home-work" id="work" aria-labelledby="home-work-title">
        <h2 id="home-work-title">Selected work</h2>
        <article className="home-project">
          <div className="home-project-image">
            <img src={obros.image} alt="" loading="lazy" decoding="async" />
          </div>
          <div className="home-project-copy">
            <h3>{obros.name}</h3>
            <p>{obros.summary}</p>
            <p className="home-muted">I work on visual identity and frontend development, from the first layout through launch.</p>
            <Link className="link-editorial" href="/work#obros-web-design">
              See the Obros project <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </article>
        <div className="home-elsewhere">
          <Link href="/work">All projects <ArrowUpRight size={16} aria-hidden="true" /></Link>
          <Link href="/dispatches">Read my notes <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="home-connect" id="connect" aria-labelledby="home-contact-title">
        <div className="home-width home-contact-inner">
          <h2 id="home-contact-title">What are you working on?</h2>
          <div className="home-invitations">
            {invitations.map(({ label, subject, description }) => (
              <div key={subject}>
                <a className="link-editorial" href={`mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(subject)}`}>
                  {label} <ArrowUpRight size={18} aria-hidden="true" />
                </a>
                <p className="home-muted">{description}</p>
              </div>
            ))}
          </div>
          <div className="home-elsewhere">
            <a href={`mailto:${SITE_CONFIG.email}`}>{SITE_CONFIG.email}</a>
            <a href={SITE_CONFIG.xUrl} target="_blank" rel="noreferrer">
              Follow Reagan on X <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}
