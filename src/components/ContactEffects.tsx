'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Inspired by React Bits SplashCursor (trending on X):
 * Silky, soft-dissolving chromatic watercolor-ink ribbon reacting to pointer velocity
 * on the warm alabaster Contact stage (zero clutter, fades back to pure paper at rest).
 */
export function FluidInkRibbon({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const activeRef = useRef(active)
  const nodesRef = useRef<
    { x: number; y: number; vx: number; vy: number; r: number; life: number; hue: 'orange' | 'red' | 'lagoon' }[]
  >([])
  const lastRef = useRef<{ x: number; y: number; init: boolean }>({ x: 0, y: 0, init: false })
  activeRef.current = active

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let w = 0
    let h = 0

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = parent.clientWidth
      h = parent.clientHeight
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    const ro = new ResizeObserver(resize)
    if (canvas.parentElement) ro.observe(canvas.parentElement)

    const onMove = (e: PointerEvent) => {
      if (!activeRef.current) return
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return

      if (!lastRef.current.init) {
        lastRef.current = { x, y, init: true }
        return
      }
      const dx = x - lastRef.current.x
      const dy = y - lastRef.current.y
      const speed = Math.hypot(dx, dy)
      if (speed < 3) return
      lastRef.current.x = x
      lastRef.current.y = y

      const hues: ('orange' | 'red' | 'lagoon')[] = ['orange', 'red', 'lagoon']
      nodesRef.current.push({
        x,
        y,
        vx: dx * 0.14 + (Math.random() - 0.5) * 0.9,
        vy: dy * 0.14 + (Math.random() - 0.5) * 0.9,
        r: Math.min(82, 26 + speed * 1.15),
        life: 1,
        hue: hues[nodesRef.current.length % 3],
      })
      if (nodesRef.current.length > 48) nodesRef.current.shift()
    }

    window.addEventListener('pointermove', onMove, { passive: true })

    const draw = () => {
      raf = requestAnimationFrame(draw)
      if (!activeRef.current || w === 0 || h === 0) return

      ctx.clearRect(0, 0, w, h)
      const nodes = nodesRef.current
      for (let i = nodes.length - 1; i >= 0; i--) {
        const n = nodes[i]
        n.x += n.vx
        n.y += n.vy
        n.vx *= 0.94
        n.vy *= 0.94
        n.r += 0.65
        n.life -= 0.017
        if (n.life <= 0) {
          nodes.splice(i, 1)
          continue
        }
        const a = n.life * n.life * 0.24
        const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r)
        if (n.hue === 'orange') {
          g.addColorStop(0, `rgba(254, 126, 60, ${a * 1.35})`)
          g.addColorStop(0.55, `rgba(254, 126, 60, ${a * 0.4})`)
          g.addColorStop(1, 'rgba(254, 126, 60, 0)')
        } else if (n.hue === 'red') {
          g.addColorStop(0, `rgba(228, 32, 27, ${a * 1.1})`)
          g.addColorStop(0.55, `rgba(228, 32, 27, ${a * 0.3})`)
          g.addColorStop(1, 'rgba(228, 32, 27, 0)')
        } else {
          g.addColorStop(0, `rgba(14, 104, 115, ${a * 1.15})`)
          g.addColorStop(0.55, `rgba(14, 104, 115, ${a * 0.32})`)
          g.addColorStop(1, 'rgba(14, 104, 115, 0)')
        }
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ mixBlendMode: 'multiply' }}
    />
  )
}

/**
 * Inspired by React Bits BlurText:
 * Smooth per-character unblur & upward optical settle when the Contact scene enters.
 */
export function BlurRevealText({
  text,
  active,
  className = '',
}: {
  text: string
  active: boolean
  className?: string
}) {
  return (
    <h2 className={className} aria-label={text}>
      {text.split('').map((char, idx) => (
        <span
          key={`${char}-${idx}`}
          className="inline-block transition-[opacity,transform,filter] duration-700"
          style={{
            transitionDelay: active ? `${idx * 34}ms` : '0ms',
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
            opacity: active ? 1 : 0,
            transform: active ? 'translateY(0px)' : 'translateY(18px)',
            filter: active ? 'blur(0px)' : 'blur(10px)',
            whiteSpace: char === ' ' ? 'pre' : 'normal',
          }}
        >
          {char}
        </span>
      ))}
    </h2>
  )
}

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789._@'

/**
 * Inspired by React Bits Magnet + Motion Primitives TextScramble:
 * Smooth cursor magnetic pull + crisp character decode shimmer on hover/click.
 */
export function MagneticScrambleButton({
  label,
  copiedLabel,
  copied,
  onClick,
  icon,
}: {
  label: string
  copiedLabel: string
  copied: boolean
  onClick: () => void
  icon: ReactNode
}) {
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [display, setDisplay] = useState(label)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const runScramble = (target: string) => {
    if (timerRef.current) clearInterval(timerRef.current)
    let frame = 0
    const total = target.length
    timerRef.current = setInterval(() => {
      frame += 1.4
      const next = target
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' '
          if (idx < frame) return ch
          return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
        })
        .join('')
      setDisplay(next)
      if (frame >= total) {
        if (timerRef.current) clearInterval(timerRef.current)
        setDisplay(target)
      }
    }, 24)
  }

  useEffect(() => {
    setDisplay(copied ? copiedLabel : label)
  }, [copied, copiedLabel, label])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  return (
    <button
      type="button"
      onClick={() => {
        onClick()
        runScramble(copiedLabel)
      }}
      onPointerEnter={() => {
        if (!copied) runScramble(label)
      }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        setOffset({
          x: (e.clientX - r.left - r.width / 2) * 0.24,
          y: (e.clientY - r.top - r.height / 2) * 0.28,
        })
      }}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
      className="flex items-center gap-2.5 rounded-full bg-[#FE7E3C] px-6 py-3 text-sm font-semibold text-[#111518] shadow-[0_12px_34px_rgba(254,126,60,0.34)] transition-transform duration-200"
      style={{
        transform: `translate(${offset.x}px, ${offset.y}px)`,
      }}
    >
      {icon}
      <span className="tabular-nums">{display}</span>
    </button>
  )
}
