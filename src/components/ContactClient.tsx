'use client'

import { useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { SITE_CONFIG } from '@/data/portfolio'
import { Footer } from './Footer'

export function ContactClient() {
  const [copied, setCopied] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.location.href = `mailto:${SITE_CONFIG.email}`
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const subject = encodeURIComponent(`Project inquiry from ${name || 'reagano.com'}`)
    const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`)
    window.location.href = `mailto:${SITE_CONFIG.email}?subject=${subject}&body=${body}`
    setSubmitted(true)
  }

  return (
    <div className="relative z-10 min-h-[100dvh] flex flex-col">
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 pt-32 sm:px-10 sm:pt-36">
        <div className="grid grid-cols-1 gap-14 md:grid-cols-12 md:items-start">
          <div className="md:col-span-6 flex flex-col items-start">
            <h1 className="type-hero m-0 text-[var(--text)]">Let us build</h1>
            <p
              className="type-body mt-5 mb-0 max-w-[50ch]"
              style={{ color: 'var(--text-muted)' }}
            >
              Reach out for custom web design through Obros, product design partnerships, or startup collaborations.
            </p>

            <div
              className="mt-10 w-full max-w-md border-t pt-6 flex flex-col gap-5"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="type-sm m-0" style={{ color: 'var(--text-muted)' }}>
                    Direct email
                  </p>
                  <p className="type-subhead mt-1 mb-0 text-[var(--text)]">
                    {SITE_CONFIG.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-2 rounded-full border px-4 py-2 type-sm bg-transparent text-[var(--text)] cursor-pointer"
                  style={{
                    borderColor: 'var(--border-strong)',
                    transition: 'border-color 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div
                className="flex items-center justify-between gap-4 border-t pt-5"
                style={{ borderColor: 'var(--border)' }}
              >
                <div>
                  <p className="type-sm m-0" style={{ color: 'var(--text-muted)' }}>
                    Public updates
                  </p>
                  <p className="type-subhead mt-1 mb-0 text-[var(--text)]">
                    @{SITE_CONFIG.xHandle} on X
                  </p>
                </div>
                <a
                  href={SITE_CONFIG.xUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="link-editorial"
                >
                  <span>Open profile</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="mt-10 hidden md:block portrait-gallery-frame w-full max-w-xs">
              <img
                src="/images/reagan-candid.jpg"
                alt="Reagan Olejarczyk candid portrait"
                className="aspect-[3/4] w-full object-cover object-top block"
              />
            </div>
          </div>

          <div className="md:col-span-6">
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-6 rounded-2xl border p-7 sm:p-9"
              style={{
                backgroundColor: 'rgba(16, 18, 22, 0.76)',
                borderColor: 'var(--border)',
                backdropFilter: 'blur(16px)',
              }}
            >
              <h2 className="type-heading m-0 text-[var(--text)]">
                Send a note
              </h2>

              <label className="flex flex-col gap-2">
                <span className="type-sm" style={{ color: 'var(--text-muted)' }}>
                  Your name
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="type-body w-full rounded-xl border px-4 py-3 text-[var(--text)] bg-[var(--bg)]"
                  style={{ borderColor: 'var(--border)' }}
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="type-sm" style={{ color: 'var(--text-muted)' }}>
                  Email address
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="type-body w-full rounded-xl border px-4 py-3 text-[var(--text)] bg-[var(--bg)]"
                  style={{ borderColor: 'var(--border)' }}
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="type-sm" style={{ color: 'var(--text-muted)' }}>
                  What are you building?
                </span>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share a quick overview of your product, timeline, or idea."
                  className="type-body w-full resize-y rounded-xl border px-4 py-3 text-[var(--text)] bg-[var(--bg)]"
                  style={{ borderColor: 'var(--border)' }}
                />
              </label>

              <button type="submit" className="btn-primary self-start">
                <span>Open email draft</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>

              {submitted && (
                <p className="type-sm m-0" style={{ color: 'var(--accent)' }}>
                  Your mail client should open with your note ready to send.
                </p>
              )}
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
