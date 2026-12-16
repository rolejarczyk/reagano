'use client'

import { useEffect, useId, useRef } from 'react'
import { GITHUB_CONTRIBUTION_LEVELS } from '@/lib/githubGrid'

/**
 * Aceternity-inspired Background Ripple Effect blended silently with rolejarczyk's
 * real 368-day GitHub contribution intensity levels:
 *  - Crisp full-screen interactive cell matrix (click anywhere OR trigger rippleToken to send an
 *    expanding luminous wave across every box)
 *  - Subtle per-box hover highlight + soft fade trail as your pointer glides over boxes
 *  - Silent warm Burnt Orange / Crimson / Lagoon embers baked into your real active days
 */
export function BackgroundRippleGrid({
  active,
  rippleToken = 0,
}: {
  active: boolean
  rippleToken?: number
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const activeRef = useRef(active)
  const pointer = useRef({ x: -999, y: -999 })
  const ripplesRef = useRef<{ col: number; row: number; born: number }[]>([])
  const gridDimsRef = useRef({ cols: 26, rows: 14 })
  activeRef.current = active

  // Launch a subtle ripple from center-left whenever the user selects a different project
  useEffect(() => {
    if (!rippleToken) return
    const { cols, rows } = gridDimsRef.current
    ripplesRef.current.push({
      col: Math.floor(cols * (0.25 + Math.random() * 0.5)),
      row: Math.floor(rows * (0.3 + Math.random() * 0.4)),
      born: performance.now(),
    })
    if (ripplesRef.current.length > 6) ripplesRef.current.shift()
  }, [rippleToken])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let w = 0
    let h = 0
    let cols = 26
    let rows = 14
    let cellW = 56
    let cellH = 56
    let hoverTrail = new Float32Array(cols * rows)
    let contribMap = new Uint8Array(cols * rows)

    const rebuildGrid = () => {
      // Exact squares divisible by 4: 16x16px desktop, 12x12px mobile
      const size = w < 640 ? 12 : 16
      cellW = size
      cellH = size
      cols = Math.max(16, Math.ceil(w / size))
      rows = Math.max(16, Math.ceil(h / size))
      gridDimsRef.current = { cols, rows }
      hoverTrail = new Float32Array(cols * rows)
      contribMap = new Uint8Array(cols * rows)

      // Collect the non-zero real contribution levels and scatter them evenly
      // across the whole grid using a deterministic golden-ratio / Halton sequence
      // (eliminates horizontal bunching while preserving your real intensity distribution).
      const activeLevels = GITHUB_CONTRIBUTION_LEVELS.filter((v) => v > 0)
      const count = Math.max(activeLevels.length * 4, Math.min(180, Math.floor((cols * rows) * 0.028)))
      const phiX = 0.61803398875
      const phiY = 0.32471795724
      for (let k = 0; k < count; k++) {
        const u = (k * phiX + 0.13) % 1
        const v = (k * phiY + 0.29) % 1
        // Tiny deterministic jitter so points never align on diagonal lattices
        const jx = (Math.sin(k * 12.9898) * 43758.5453) % 1
        const jy = (Math.sin(k * 78.233) * 19341.1234) % 1
        const fx = (u + (Math.abs(jx) - 0.5) * 0.04 + 1) % 1
        const fy = (v + (Math.abs(jy) - 0.5) * 0.04 + 1) % 1
        const c = Math.min(cols - 1, Math.floor(fx * cols))
        const r = Math.min(rows - 1, Math.floor(fy * rows))
        const lvl = activeLevels.length > 0 ? activeLevels[k % activeLevels.length] : ((k % 4) + 1)
        contribMap[r * cols + c] = lvl
      }
    }

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      w = parent.clientWidth
      h = parent.clientHeight
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      rebuildGrid()
    }

    resize()
    const ro = new ResizeObserver(resize)
    if (canvas.parentElement) ro.observe(canvas.parentElement)

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      if (!activeRef.current || w === 0 || h === 0) return

      // Darker obsidian Black Pearl base (keeping click ripple bright!)
      ctx.fillStyle = '#040709'
      ctx.fillRect(0, 0, w, h)

      // Prune finished ripples (> 2.6s old)
      const ripples = ripplesRef.current
      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].born > 2600) ripples.splice(i, 1)
      }

      const px = pointer.current.x
      const py = pointer.current.y
      const hoveredCol = px >= 0 ? Math.floor(px / cellW) : -1
      const hoveredRow = py >= 0 ? Math.floor(py / cellH) : -1

      // Update per-cell subtle hover trails (2.8-cell soft neighborhood for 16px micro-squares)
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c
          if (hoveredCol >= 0) {
            const dc = c - hoveredCol
            const dr = r - hoveredRow
            const d = Math.hypot(dc, dr)
            if (d < 0.9) {
              hoverTrail[idx] = Math.min(1, hoverTrail[idx] + 0.45)
            } else if (d < 2.8) {
              hoverTrail[idx] = Math.max(hoverTrail[idx] * 0.91, (1 - d / 3.0) * 0.38)
            } else {
              hoverTrail[idx] *= 0.9
            }
          } else {
            hoverTrail[idx] *= 0.9
          }
        }
      }

      // Pass 1: Darker resting grid hairlines (batched into one path for 60fps at 22px!)
      ctx.strokeStyle = 'rgba(244, 244, 240, 0.036)'
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let c = 1; c < cols; c++) {
        const x = Math.round(c * cellW) + 0.5
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
      }
      for (let r = 1; r < rows; r++) {
        const y = Math.round(r * cellH) + 0.5
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
      }
      ctx.stroke()

      // Pass 2: Darker resting contribution embers + subtle chromatic RGB fringe + vibrant click ripple
      const inset = 1
      const bw = Math.max(1, cellW - inset * 2)
      const bh = Math.max(1, cellH - inset * 2)

      for (let r = 0; r < rows; r++) {
        const y = r * cellH
        for (let c = 0; c < cols; c++) {
          const x = c * cellW
          const idx = r * cols + c
          const lvl = contribMap[idx]
          const hov = hoverTrail[idx]

          // Expanding Aceternity wave ripple intensity (tuned for 16px squares)
          let wave = 0
          for (let k = 0; k < ripples.length; k++) {
            const rp = ripples[k]
            const dist = Math.hypot(c - rp.col, r - rp.row)
            const elapsed = now - rp.born - dist * 16
            if (elapsed > 0 && elapsed < 540) {
              const u = elapsed / 540
              const bell = Math.sin(u * Math.PI)
              const atten = Math.exp(-dist * 0.03)
              wave = Math.max(wave, bell * bell * atten)
            }
          }

          if (lvl === 0 && hov < 0.015 && wave < 0.01) continue

          // Darker, moody silent contribution cells
          if (lvl > 0) {
            ctx.fillStyle =
              lvl === 4
                ? 'rgba(180, 74, 30, 0.17)'
                : lvl === 3
                  ? 'rgba(150, 26, 20, 0.14)'
                  : lvl === 2
                    ? 'rgba(92, 54, 42, 0.13)'
                    : 'rgba(12, 76, 86, 0.13)'
            ctx.fillRect(x + inset, y + inset, bw, bh)
          }

          // Subtle Chromatic Aberration (gentler RGB offset fringe on energized hover/ripple cells)
          const energy = Math.max(hov * 0.65, wave)
          if (energy > 0.04) {
            const shift = 1.6 + energy * 1.4
            ctx.fillStyle = `rgba(228, 32, 27, ${energy * 0.14})`
            ctx.fillRect(x + inset - shift, y + inset, bw, bh)
            ctx.fillStyle = `rgba(24, 188, 212, ${energy * 0.13})`
            ctx.fillRect(x + inset + shift, y + inset, bw, bh)
          }

          // Slight hover highlight
          if (hov > 0.015) {
            ctx.fillStyle = `rgba(244, 244, 240, ${hov * 0.12})`
            ctx.fillRect(x + inset, y + inset, bw, bh)
          }

          // Vibrant Burnt Orange -> Lust -> Lagoon click ripple (kept vivid!)
          if (wave > 0.01) {
            ctx.fillStyle =
              wave > 0.42
                ? `rgba(254, 126, 60, ${wave * 0.56})`
                : `rgba(14, 124, 138, ${wave * 0.46})`
            ctx.fillRect(x + inset, y + inset, bw, bh)
          }

          // Brighter micro-cell border when hovered or rippled
          if (hov > 0.05 || wave > 0.05) {
            const a = Math.min(0.65, hov * 0.24 + wave * 0.52)
            ctx.strokeStyle =
              wave > 0.35
                ? `rgba(254, 126, 60, ${a})`
                : `rgba(244, 244, 240, ${a})`
            ctx.strokeRect(
              Math.round(x + inset) + 0.5,
              Math.round(y + inset) + 0.5,
              Math.max(1, Math.round(bw) - 1),
              Math.max(1, Math.round(bh) - 1)
            )
          }
        }
      }

      // Deeper atmospheric vignette
      const vig = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.2,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.82
      )
      vig.addColorStop(0, 'rgba(4, 7, 9, 0.14)')
      vig.addColorStop(1, 'rgba(2, 4, 6, 0.84)')
      ctx.fillStyle = vig
      ctx.fillRect(0, 0, w, h)
    }

    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [])

  return (
    <div
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        pointer.current.x = e.clientX - r.left
        pointer.current.y = e.clientY - r.top
      }}
      onPointerLeave={() => {
        pointer.current.x = -999
        pointer.current.y = -999
      }}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        const nx = (e.clientX - r.left) / Math.max(1, r.width)
        const ny = (e.clientY - r.top) / Math.max(1, r.height)
        const { cols, rows } = gridDimsRef.current
        ripplesRef.current.push({
          col: Math.floor(nx * cols),
          row: Math.floor(ny * rows),
          born: performance.now(),
        })
        if (ripplesRef.current.length > 6) ripplesRef.current.shift()
      }}
      className="relative h-full w-full cursor-pointer overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div
        className="grain-overlay pointer-events-none absolute inset-0 opacity-22"
        style={{ mixBlendMode: 'overlay' }}
      />
    </div>
  )
}

/**
 * Aceternity-inspired BackgroundGradientAnimation tuned strictly to Reagan's Black Pearl Ember palette:
 * Deep Black Pearl (#0B1518 -> #1A2C30), Burnt Orange (#FE7E3C), Lust (#E4201B),
 * Blue Lagoon (#0E6873), Copper (#61413C), and a smooth pointer-following luminous orb.
 */
export function ChromaticGradientAnimation({ active }: { active: boolean }) {
  const rawId = useId().replace(/:/g, '')
  const gooId = `goo-${rawId}`
  const interactiveRef = useRef<HTMLDivElement | null>(null)
  const pos = useRef({ curX: 0, curY: 0, tgX: 0, tgY: 0 })
  const activeRef = useRef(active)
  activeRef.current = active

  useEffect(() => {
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!activeRef.current || !interactiveRef.current) return
      const p = pos.current
      p.curX += (p.tgX - p.curX) / 18
      p.curY += (p.tgY - p.curY) / 18
      interactiveRef.current.style.transform = `translate(${Math.round(p.curX)}px, ${Math.round(p.curY)}px)`
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        pos.current.tgX = e.clientX - rect.left - rect.width * 0.5
        pos.current.tgY = e.clientY - rect.top - rect.height * 0.5
      }}
      className="relative h-full w-full overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #091316 0%, #142429 50%, #0A1114 100%)',
      }}
    >
      {/* Gooey metaball SVG filter */}
      <svg aria-hidden="true" className="hidden">
        <defs>
          <filter id={gooId}>
            <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8"
              result="goo"
            />
            <feBlend in="SourceGraphic" in2="goo" />
          </filter>
        </defs>
      </svg>

      {/* Orbiting fluid gradient metaballs in Black Pearl Ember palette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ filter: `url(#${gooId}) blur(42px)` }}
      >
        {/* Orb 1: Burnt Orange (#FE7E3C) */}
        <div
          className="animate-bg-first absolute left-[calc(50%-40%)] top-[calc(50%-40%)] h-[80%] w-[80%] rounded-full opacity-90"
          style={{
            background:
              'radial-gradient(circle at center, rgba(254, 126, 60, 0.82) 0%, rgba(254, 126, 60, 0) 52%)',
            mixBlendMode: 'hard-light',
            transformOrigin: 'center center',
          }}
        />
        {/* Orb 2: Blue Lagoon (#0E6873) */}
        <div
          className="animate-bg-second absolute left-[calc(50%-40%)] top-[calc(50%-40%)] h-[80%] w-[80%] rounded-full opacity-95"
          style={{
            background:
              'radial-gradient(circle at center, rgba(14, 104, 115, 0.92) 0%, rgba(14, 104, 115, 0) 54%)',
            mixBlendMode: 'hard-light',
            transformOrigin: 'calc(50% - 320px)',
          }}
        />
        {/* Orb 3: Lust Crimson (#E4201B) */}
        <div
          className="animate-bg-third absolute left-[calc(50%-40%)] top-[calc(50%-40%)] h-[80%] w-[80%] rounded-full opacity-80"
          style={{
            background:
              'radial-gradient(circle at center, rgba(228, 32, 27, 0.78) 0%, rgba(228, 32, 27, 0) 50%)',
            mixBlendMode: 'hard-light',
            transformOrigin: 'calc(50% + 340px)',
          }}
        />
        {/* Orb 4: Copper (#61413C) */}
        <div
          className="animate-bg-fourth absolute left-[calc(50%-40%)] top-[calc(50%-40%)] h-[80%] w-[80%] rounded-full opacity-75"
          style={{
            background:
              'radial-gradient(circle at center, rgba(155, 86, 58, 0.72) 0%, rgba(97, 65, 60, 0) 52%)',
            mixBlendMode: 'hard-light',
            transformOrigin: 'calc(50% - 180px)',
          }}
        />
        {/* Orb 5: Bright Lagoon Highlight */}
        <div
          className="animate-bg-fifth absolute left-[calc(50%-40%)] top-[calc(50%-40%)] h-[80%] w-[80%] rounded-full opacity-85"
          style={{
            background:
              'radial-gradient(circle at center, rgba(26, 152, 168, 0.75) 0%, rgba(14, 104, 115, 0) 50%)',
            mixBlendMode: 'hard-light',
            transformOrigin: 'calc(50% - 480px) calc(50% + 480px)',
          }}
        />
        {/* Orb 6: Smooth pointer-following Burnt Orange glow */}
        <div
          ref={interactiveRef}
          className="absolute left-[calc(50%-35%)] top-[calc(50%-35%)] h-[70%] w-[70%] rounded-full opacity-65"
          style={{
            background:
              'radial-gradient(circle at center, rgba(254, 126, 60, 0.78) 0%, rgba(254, 126, 60, 0) 50%)',
            mixBlendMode: 'hard-light',
          }}
        />
      </div>

      {/* Fine archival film grain over fluid gradient */}
      <div
        className="grain-overlay pointer-events-none absolute inset-0 opacity-24"
        style={{ mixBlendMode: 'overlay' }}
      />
    </div>
  )
}
