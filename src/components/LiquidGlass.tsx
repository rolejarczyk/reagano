'use client'

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'

/**
 * True optical Liquid Glass surface inspired by Apple Liquid Glass & liquidglass.onemorethink.dev.
 *
 * Uses a dynamically computed Snell's-law rounded-bezel normal map fed into an SVG
 * <feDisplacementMap> with subtle RGB chromatic dispersion (full GPU backdrop refraction on
 * Chromium), paired with multi-layered Fresnel specular rims, crystal-clear low-opacity body,
 * and pointer-reactive caustic sheen that also looks luminous and transparent on Safari/iOS.
 */

interface LiquidGlassProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
  /** Visual brightness polarity of the backdrop behind this glass */
  tone?: 'dark' | 'light'
  /** Corner radius in px (also shapes the optical bezel displacement map) */
  radius?: number
  /** Refraction displacement strength */
  strength?: number
  /** 'crystal' = 90%+ transparent non-frosted glass with strong RGB aberration */
  clarity?: 'default' | 'crystal'
  /** Chromatic aberration spread factor (default 0.08, crystal 0.28) */
  aberration?: number
  /** Whether pointer hover shifts the specular caustic highlight */
  interactive?: boolean
}

function buildBezelDisplacementMap(
  width: number,
  height: number,
  radius: number,
  bezelPx: number
): string {
  const w = Math.max(48, Math.min(256, Math.round(width * 0.5)))
  const h = Math.max(32, Math.min(256, Math.round(height * 0.5)))
  const scale = w / Math.max(1, width)
  const r = Math.min(radius * scale, Math.min(w, h) * 0.48)
  const bezel = Math.max(4, Math.min(bezelPx * scale, Math.min(w, h) * 0.35))

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const img = ctx.createImageData(w, h)
  const data = img.data
  const hw = w * 0.5 - r
  const hh = h * 0.5 - r

  for (let y = 0; y < h; y++) {
    const py = y + 0.5 - h * 0.5
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - w * 0.5
      // Signed distance to rounded rectangle perimeter (negative inside)
      const qx = Math.abs(px) - hw
      const qy = Math.abs(py) - hh
      const ox = Math.max(qx, 0)
      const oy = Math.max(qy, 0)
      const outside = Math.hypot(ox, oy)
      const inside = Math.min(Math.max(qx, qy), 0)
      const sdf = outside + inside - r

      // Depth inward from perimeter [0..bezel]
      const depth = -sdf
      let nx = 0
      let ny = 0

      if (depth > 0 && depth < bezel) {
        // Outward normal of rounded rect
        if (qx > 0 || qy > 0) {
          const len = Math.max(1e-4, Math.hypot(ox, oy))
          nx = (Math.sign(px) * ox) / len
          ny = (Math.sign(py) * oy) / len
        } else if (qx > qy) {
          nx = Math.sign(px)
          ny = 0
        } else {
          nx = 0
          ny = Math.sign(py)
        }
        // Convex liquid-glass edge profile (steepest right near rim, smooth plateau inside)
        const u = 1 - depth / bezel
        const bend = u * u * (3 - 2 * u)
        nx *= bend
        ny *= bend
      }

      const idx = (y * w + x) * 4
      data[idx] = Math.round(128 + nx * 126)
      data[idx + 1] = Math.round(128 + ny * 126)
      data[idx + 2] = 128
      data[idx + 3] = 255
    }
  }

  ctx.putImageData(img, 0, 0)
  return canvas.toDataURL('image/png')
}

export function LiquidGlass({
  children,
  className = '',
  style,
  tone = 'dark',
  radius = 24,
  strength = 22,
  clarity = 'default',
  aberration,
  interactive = true,
}: LiquidGlassProps) {
  const rawId = useId().replace(/:/g, '')
  const filterId = `lg-${rawId}`
  const ref = useRef<HTMLDivElement | null>(null)
  const [mapUrl, setMapUrl] = useState('')
  const [sheen, setSheen] = useState({ x: 30, y: 18, active: false })

  const isCrystal = clarity === 'crystal'
  const dispStrength = isCrystal ? Math.max(strength, 40) : strength
  const abSpread = aberration ?? (isCrystal ? 0.28 : 0.1)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const update = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width < 12 || rect.height < 12) return
      const bezel = isCrystal
        ? Math.min(38, Math.min(rect.width, rect.height) * 0.34)
        : Math.min(28, Math.min(rect.width, rect.height) * 0.28)
      setMapUrl(buildBezelDisplacementMap(rect.width, rect.height, radius, bezel))
    }

    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [radius, isCrystal])

  const isLight = tone === 'light'
  const blurAmount = isCrystal ? 0.45 : 2.2
  const fallbackBlur = isCrystal ? 1.5 : 10

  return (
    <div
      ref={ref}
      onPointerMove={
        interactive
          ? (e) => {
              const r = e.currentTarget.getBoundingClientRect()
              setSheen({
                x: ((e.clientX - r.left) / r.width) * 100,
                y: ((e.clientY - r.top) / r.height) * 100,
                active: true,
              })
            }
          : undefined
      }
      onPointerLeave={
        interactive ? () => setSheen((s) => ({ ...s, active: false })) : undefined
      }
      className={`relative overflow-hidden ${className}`}
      style={{
        borderRadius: radius,
        backgroundColor: isCrystal
          ? isLight
            ? 'rgba(255, 255, 255, 0.08)'
            : 'rgba(255, 255, 255, 0.018)'
          : isLight
            ? 'rgba(255, 255, 255, 0.16)'
            : 'rgba(255, 255, 255, 0.035)',
        backdropFilter: mapUrl
          ? `url(#${filterId}) blur(${blurAmount}px) saturate(${isCrystal ? 1.95 : 1.75}) brightness(${isLight ? 1.04 : 1.09})`
          : `blur(${fallbackBlur}px) saturate(1.75) brightness(${isLight ? 1.04 : 1.08})`,
        WebkitBackdropFilter: `blur(${fallbackBlur}px) saturate(1.8) brightness(${isLight ? 1.04 : 1.08})`,
        boxShadow: isCrystal
          ? [
              'inset 0 1.25px 1.5px rgba(255, 255, 255, 0.56)',
              'inset 0 -1.5px 2.5px rgba(254, 126, 60, 0.34)',
              'inset 1.5px 0 2px rgba(72, 224, 245, 0.32)',
              'inset -1.5px 0 2px rgba(228, 32, 27, 0.28)',
              '0 18px 46px rgba(0, 0, 0, 0.38)',
            ].join(', ')
          : isLight
            ? [
                'inset 0 1px 1px rgba(255, 255, 255, 0.82)',
                'inset 0 -1px 2px rgba(254, 126, 60, 0.22)',
                'inset 1px 0 1px rgba(255, 255, 255, 0.55)',
                'inset -1px 0 1px rgba(14, 104, 115, 0.16)',
                '0 18px 48px rgba(17, 20, 23, 0.10)',
              ].join(', ')
            : [
                'inset 0 1px 1px rgba(255, 255, 255, 0.42)',
                'inset 0 -1px 2px rgba(254, 126, 60, 0.20)',
                'inset 1px 0 1px rgba(180, 235, 255, 0.22)',
                'inset -1px 0 1px rgba(255, 255, 255, 0.12)',
                '0 20px 54px rgba(0, 0, 0, 0.34)',
              ].join(', '),
        border: isLight
          ? '1px solid rgba(255, 255, 255, 0.52)'
          : isCrystal
            ? '1px solid rgba(255, 255, 255, 0.22)'
            : '1px solid rgba(255, 255, 255, 0.16)',
        ...style,
      }}
    >
      {/* Hidden SVG refraction filter with high RGB chromatic edge dispersion */}
      {mapUrl && (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute h-0 w-0 overflow-hidden"
        >
          <defs>
            <filter
              id={filterId}
              x="-8%"
              y="-8%"
              width="116%"
              height="116%"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={mapUrl}
                x="0"
                y="0"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                result="dispMap"
              />
              {/* Red channel higher refraction */}
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale={dispStrength * (1 + abSpread)}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispR"
              />
              <feColorMatrix
                in="dispR"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="chanR"
              />
              {/* Green channel neutral refraction */}
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale={dispStrength}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispG"
              />
              <feColorMatrix
                in="dispG"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="chanG"
              />
              {/* Blue channel tighter refraction */}
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale={dispStrength * (1 - abSpread)}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispB"
              />
              <feColorMatrix
                in="dispB"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="chanB"
              />
              <feBlend in="chanR" in2="chanG" mode="screen" result="rg" />
              <feBlend in="rg" in2="chanB" mode="screen" />
            </filter>
          </defs>
        </svg>
      )}

      {/* Subtle directional Fresnel gloss + interactive liquid caustic */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          borderRadius: radius,
          background: isLight
            ? `radial-gradient(circle 220px at ${sheen.x}% ${sheen.y}%, rgba(255,255,255,${sheen.active ? 0.36 : 0.18}), transparent 70%), linear-gradient(135deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.02) 45%, rgba(254,126,60,0.06) 100%)`
            : `radial-gradient(circle 220px at ${sheen.x}% ${sheen.y}%, rgba(255,255,255,${sheen.active ? 0.16 : 0.06}), transparent 70%), linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.01) 42%, rgba(254,126,60,0.06) 100%)`,
        }}
      />

      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  )
}
