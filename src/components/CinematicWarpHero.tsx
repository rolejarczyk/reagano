'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * CinematicWarpHero:
 * Full-bleed WebGL2 Forward-Warp Liquify hero rendering "REAGANO" on textured
 * gallery paper, melting into the Black Pearl Ember palette (#FE7E3C, #E4201B,
 * #61413C, #0E6873, #1A2C30).
 *
 * Dragging anywhere warps the pixels; after 900ms untouched it slowly begins
 * creeping back and eases smoothly over 6.5s back to its original resting warp.
 */

const FALLBACK_FONT = "'Inter Tight', 'Helvetica Neue', Arial, sans-serif"

type StrokeDef = {
  pts: [number, number][]
  radius: number[]
  passes: number
  strength: number
}

// Sweeping melt strokes anchored to the right side of "REAGANO" (especially the "NO"),
// matching the exact silhouette and drama of the LET IT GO reference poster.
const HERO_STROKES: StrokeDef[] = [
  // Right edge of "O" -> sweeping luminous river out to the right edge
  {
    pts: [
      [0.95, -0.52],
      [0.98, 0.25],
      [1.08, 0.92],
      [1.36, 1.52],
      [1.78, 2.02],
      [2.28, 2.48],
    ],
    radius: [0.44, 0.65, 0.92, 1.25, 1.62, 2.05],
    passes: 3,
    strength: 0.96,
  },
  // Bottom of "O" -> wide crimson/black-pearl mass pouring toward bottom-right
  {
    pts: [
      [0.86, -0.1],
      [0.92, 0.92],
      [1.08, 2.2],
      [1.34, 3.65],
      [1.68, 5.2],
      [2.05, 7.0],
    ],
    radius: [0.42, 0.66, 1.05, 1.65, 2.38, 3.15],
    passes: 3,
    strength: 0.95,
  },
  // Left stroke of "O" / right stroke of "N" -> sharp fiery ribbon dropping downward
  {
    pts: [
      [0.74, -0.42],
      [0.76, 0.55],
      [0.82, 1.85],
      [0.92, 3.35],
      [1.04, 5.05],
      [1.16, 6.95],
    ],
    radius: [0.28, 0.38, 0.5, 0.66, 0.86, 1.08],
    passes: 3,
    strength: 0.94,
  },
  // Subtle left cool-lagoon pull under "AN"
  {
    pts: [
      [0.58, -0.25],
      [0.59, 0.45],
      [0.62, 1.45],
      [0.66, 2.65],
    ],
    radius: [0.22, 0.28, 0.36, 0.44],
    passes: 2,
    strength: 0.86,
  },
]

interface Op {
  cx: number
  cy: number
  vx: number
  vy: number
  r: number
  s: number
  b: number
}

interface Layout {
  x0: number
  w: number
  by: number
  capH: number
  sy: number
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function drawInk(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  family: string
): Layout {
  ctx.fillStyle = '#000000'
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#ffffff'
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'

  const word = 'REAGANO'
  let size = Math.min(W * 0.21, H * 0.22, 196)
  const widthOf = (str: string) => {
    ctx.font = `800 ${size}px ${family}`
    let sum = 0
    for (const ch of str) sum += ctx.measureText(ch).width
    return sum - 0.04 * size * (str.length - 1)
  }

  let lw = widthOf(word)
  const limit = W * 0.78
  if (lw > limit) {
    size *= limit / lw
    lw = widthOf(word)
  }

  ctx.font = `800 ${size}px ${family}`
  const capH = ctx.measureText('H').actualBoundingBoxAscent || size * 0.72
  const x0 = (W - lw) * 0.5
  const by = H * 0.5 + capH * 0.34

  let x = x0
  for (const ch of word) {
    ctx.fillText(ch, x, by)
    x += ctx.measureText(ch).width - 0.04 * size
  }

  const sy = Math.max(1, (H - by) / (H * 0.45))
  return { x0, w: lw, by, capH, sy }
}

function drawPaper(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const rnd = mulberry32(4242)
  const big = Math.max(W, H)
  const k = Math.max(0.7, big / 900)

  ctx.fillStyle = '#e7e6e2'
  ctx.fillRect(0, 0, W, H)

  const g = ctx.createRadialGradient(W * 0.26, H * 0.14, 0, W * 0.26, H * 0.14, big * 0.78)
  g.addColorStop(0, 'rgba(255,255,255,0.62)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)

  for (let i = 0; i < 65; i++) {
    const x = rnd() * W
    const y = rnd() * H
    const r = (0.06 + rnd() * 0.22) * big
    const light = rnd() > 0.46
    const a = 0.018 + rnd() * 0.04
    const mg = ctx.createRadialGradient(x, y, 0, x, y, r)
    mg.addColorStop(0, light ? `rgba(255,255,255,${a})` : `rgba(105,112,120,${a})`)
    mg.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = mg
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }

  // Faint creases
  for (let i = 0; i < 3; i++) {
    const x1 = rnd() * W
    const x2 = rnd() * W
    const cxp = rnd() * W
    const cyp = rnd() * H
    ctx.lineWidth = 1.1 * k
    ctx.strokeStyle = 'rgba(255,255,255,0.36)'
    ctx.beginPath()
    ctx.moveTo(x1, 0)
    ctx.quadraticCurveTo(cxp, cyp, x2, H)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(85,90,98,0.07)'
    ctx.beginPath()
    ctx.moveTo(x1 + 1.4 * k, 0)
    ctx.quadraticCurveTo(cxp + 1.4 * k, cyp, x2 + 1.4 * k, H)
    ctx.stroke()
  }

  const specks = Math.round((W * H) / 3200)
  for (let i = 0; i < specks; i++) {
    const r = (0.3 + Math.pow(rnd(), 3) * 1.2) * k
    ctx.fillStyle = `rgba(20,24,28,${0.18 + rnd() * 0.45})`
    ctx.beginPath()
    ctx.arc(rnd() * W, rnd() * H, r, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.lineCap = 'round'
  for (let i = 0; i < 36; i++) {
    const x = rnd() * W
    const y = rnd() * H
    const len = (2 + rnd() * 11) * k
    const ang = rnd() * Math.PI * 2
    ctx.strokeStyle = `rgba(24,28,32,${0.32 + rnd() * 0.34})`
    ctx.lineWidth = (0.45 + rnd() * 0.45) * k
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(
      x + Math.cos(ang + 0.7) * len * 0.6,
      y + Math.sin(ang + 0.7) * len * 0.6,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len
    )
    ctx.stroke()
  }
}

function boxBlur(a: Float32Array, t: Float32Array, w: number, h: number, r: number) {
  const inv = 1 / (2 * r + 1)
  for (let y = 0; y < h; y++) {
    const o = y * w
    let s = 0
    for (let k = -r; k <= r; k++) s += a[o + Math.min(w - 1, Math.max(0, k))]
    for (let x = 0; x < w; x++) {
      t[o + x] = s * inv
      s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0
    for (let k = -r; k <= r; k++) s += t[Math.min(h - 1, Math.max(0, k)) * w + x]
    for (let y = 0; y < h; y++) {
      a[y * w + x] = s * inv
      s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]
    }
  }
}

function buildOps(layout: Layout): Op[] {
  const { x0, w, by, capH, sy } = layout
  const ops: Op[] = []
  const maxPasses = Math.max(...HERO_STROKES.map((s) => s.passes))
  for (let pass = 0; pass < maxPasses; pass++) {
    for (const stroke of HERO_STROKES) {
      if (pass >= stroke.passes) continue
      const pts = stroke.pts.map(([ax, ay]) => [x0 + ax * w, by + ay * capH * (ay > 0 ? sy : 1)])
      const radii = stroke.radius.map((r) => r * capH)
      for (let seg = 0; seg < pts.length - 1; seg++) {
        const [ax, ay] = pts[seg]
        const [bx, byy] = pts[seg + 1]
        const ra = radii[seg]
        const rb = radii[seg + 1]
        const segLen = Math.hypot(bx - ax, byy - ay)
        if (segLen < 0.001) continue
        const ux = (bx - ax) / segLen
        const uy = (byy - ay) / segLen
        let t = 0
        while (t < segLen) {
          const r = ra + (rb - ra) * (t / segLen)
          const t2 = Math.min(segLen, t + Math.max(1, r * 0.1))
          const r2 = ra + (rb - ra) * (t2 / segLen)
          ops.push({
            cx: ax + ux * t,
            cy: ay + uy * t,
            vx: ux * (t2 - t),
            vy: uy * (t2 - t),
            r,
            s: stroke.strength,
            b: (r2 / r - 1) / stroke.passes,
          })
          t = t2
        }
      }
    }
  }
  return ops
}

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uInk;
uniform sampler2D uPaper;
uniform sampler2D uDisp;
uniform vec2 uRes;
uniform float uCap;
uniform vec2 uHoverPos;
uniform vec2 uHoverVel;
uniform vec2 uParallax;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 warmRamp(float t, vec3 paper) {
  t = clamp(t, 0.0, 1.0);
  vec3 c = mix(paper, vec3(0.99, 0.72, 0.55), smoothstep(0.0, 0.14, t));
  c = mix(c, vec3(0.996, 0.494, 0.235), smoothstep(0.14, 0.32, t)); // #FE7E3C Burnt Orange
  c = mix(c, vec3(0.894, 0.125, 0.106), smoothstep(0.32, 0.50, t)); // #E4201B Lust
  c = mix(c, vec3(0.380, 0.255, 0.235), smoothstep(0.50, 0.68, t)); // #61413C Copper
  c = mix(c, vec3(0.055, 0.408, 0.451), smoothstep(0.68, 0.84, t)); // #0E6873 Blue Lagoon
  c = mix(c, vec3(0.102, 0.173, 0.188), smoothstep(0.84, 1.0, t));  // #1A2C30 Black Pearl
  return c;
}

vec3 coolRamp(float t, vec3 paper) {
  t = clamp(t, 0.0, 1.0);
  vec3 c = mix(paper, vec3(0.79, 0.84, 0.86), smoothstep(0.0, 0.20, t));
  c = mix(c, vec3(0.055, 0.408, 0.451), smoothstep(0.20, 0.50, t));
  c = mix(c, vec3(0.102, 0.173, 0.188), smoothstep(0.50, 0.78, t));
  c = mix(c, vec3(0.035, 0.055, 0.065), smoothstep(0.78, 1.0, t));
  return c;
}

float ink(vec2 p, float lod) { return textureLod(uInk, p, lod).r; }

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / uRes.y;
  vec4 D = texture(uDisp, uv);
  vec2 d = D.rg;

  // Ultra-subtle ~3% hover micro-warp (separate from click-and-drag; never mutates base field)
  vec2 hDiff = uv - uHoverPos;
  vec2 hDiffA = vec2(hDiff.x * aspect, hDiff.y);
  float hDist = length(hDiffA);
  float hFalloff = exp(-hDist * hDist * 18.0);
  d -= uHoverVel * hFalloff * 0.032;

  float heat = D.b;
  float m = length(vec2(d.x * aspect, d.y)) / uCap;
  float smear = smoothstep(0.06, 1.05, m);
  vec2 src = uv + d;

  float lod = smear * clamp(1.0 + log2(1.0 + m) * 1.32, 0.0, 4.8);
  vec2 tail = d * 0.10 * smear;
  float I = 0.0;
  for (int k = 0; k < 7; k++) {
    float f = float(k) / 6.0 - 0.5;
    I += ink(src + tail * f, lod);
  }
  I /= 7.0;

  vec2 n = vec2(-d.y, d.x * aspect);
  float nl = length(n);
  n = nl > 1e-5 ? n / nl : vec2(1.0, 0.0);
  n.x /= aspect;
  float off = uCap * (0.25 + 0.58 * smear);
  float iL = ink(src - n * off, lod + 1.0);
  float iR = ink(src + n * off, lod + 1.0);
  float side = clamp((iL - iR) * 2.2, -1.0, 1.0);
  float warm = clamp(0.60 + 0.40 * side + (uv.x - 0.5) * 0.55, 0.0, 1.0);

  vec3 paper = texture(uPaper, src).rgb;

  float hL = texture(uDisp, uv - vec2(0.06, 0.0)).b;
  float hR = texture(uDisp, uv + vec2(0.06, 0.0)).b;
  float hazeWarm = clamp((hL - hR) * 5.0 + 0.42, 0.0, 1.0);
  vec3 hazeTint = mix(vec3(0.42, 0.58, 0.62), vec3(1.0, 0.66, 0.46), hazeWarm);
  paper = mix(paper, paper * hazeTint, clamp(heat, 0.0, 1.0) * 0.62);

  float sp = uCap * (0.014 + 0.055 * smear);
  float spx = sp / aspect;
  float lodL = lod * 0.58;
  float cR = ink(src + vec2(spx, 0.0), lodL);
  float cG = ink(src, lodL);
  float cB = ink(src - vec2(spx, 0.0), lodL);
  vec3 inkCol = vec3(0.045, 0.055, 0.065);
  vec3 letter = vec3(
    mix(paper.r, inkCol.r, cR),
    mix(paper.g, inkCol.g, cG),
    mix(paper.b, inkCol.b, cB)
  );
  float soft = ink(src + vec2(0.0, -uCap * 0.065), 3.0);
  letter *= 1.0 - soft * 0.16;

  vec3 melt = mix(coolRamp(I, paper), warmRamp(I, paper), warm);
  vec3 col = mix(letter, melt, smear);

  // Subtle paper-grain parallax that shifts just a few pixels with pointer movement
  vec2 px = floor((uv * uRes + uParallax * 7.5) / 1.4);
  float g = hash12(px) - 0.5;
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  float dark = 1.0 - lum;
  col += g * (0.042 + 0.105 * dark);
  col += step(0.9976, hash12(px * 1.37 + 91.7)) * dark * 0.48;

  vec2 q = uv - 0.5;
  col *= 1.0 - dot(q, q) * 0.14;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn('CinematicWarpHero shader error:', gl.getShaderInfoLog(sh))
    gl.deleteShader(sh)
    return null
  }
  return sh
}

export function CinematicWarpHero({ active }: { active: boolean }) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const activeRef = useRef(active)
  const [unsupported, setUnsupported] = useState(false)
  activeRef.current = active

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return

    const canvas = document.createElement('canvas')
    canvas.style.display = 'block'
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.touchAction = 'none'
    wrap.appendChild(canvas)

    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      premultipliedAlpha: false,
    })
    if (!gl) {
      wrap.removeChild(canvas)
      setUnsupported(true)
      return
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    const prog = gl.createProgram()
    if (!vs || !fs || !prog) {
      setUnsupported(true)
      return
    }
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setUnsupported(true)
      return
    }

    const vao = gl.createVertexArray()
    const vbo = gl.createBuffer()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const uInk = gl.getUniformLocation(prog, 'uInk')
    const uPaper = gl.getUniformLocation(prog, 'uPaper')
    const uDisp = gl.getUniformLocation(prog, 'uDisp')
    const uRes = gl.getUniformLocation(prog, 'uRes')
    const uCap = gl.getUniformLocation(prog, 'uCap')
    const uHoverPos = gl.getUniformLocation(prog, 'uHoverPos')
    const uHoverVel = gl.getUniformLocation(prog, 'uHoverVel')
    const uParallax = gl.getUniformLocation(prog, 'uParallax')

    const makeTex = () => {
      const t = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      return t
    }
    const inkTex = makeTex()
    const paperTex = makeTex()
    const dispTex = makeTex()
    gl.bindTexture(gl.TEXTURE_2D, inkTex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)

    const inkCanvas = document.createElement('canvas')
    const paperCanvas = document.createElement('canvas')

    let disposed = false
    let W = 0
    let H = 0
    let layout: Layout | null = null
    let GW = 0
    let GH = 0
    let cellX = 1
    let cellY = 1
    let Dx = new Float32Array(0)
    let Dy = new Float32Array(0)
    let baseDx = new Float32Array(0)
    let baseDy = new Float32Array(0)
    let fromDx = new Float32Array(0)
    let fromDy = new Float32Array(0)
    let tmpX = new Float32Array(0)
    let tmpY = new Float32Array(0)
    let heatA = new Float32Array(0)
    let heatB = new Float32Array(0)
    let packed = new Float32Array(0)
    let ops: Op[] = []
    let opIndex = 0
    let anim: { start: number; dur: number } | null = null
    let warpBack: { triggerAt: number; start: number | null; dur: number } | null = null
    let userWarped = false
    let dirty = false
    let raf = 0
    let buildId = 0
    let dragging = false
    let activePointerId: number | null = null
    let lastX = 0
    let lastY = 0
    const hover = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, vx: 0, vy: 0, px: 0, py: 0 }

    const bil = (arr: Float32Array, fx: number, fy: number) => {
      const ix = fx | 0
      const iy = fy | 0
      const tx = fx - ix
      const ty = fy - iy
      const ix1 = ix < GW - 1 ? ix + 1 : ix
      const iy1 = iy < GH - 1 ? iy + 1 : iy
      const a = arr[iy * GW + ix]
      const b = arr[iy * GW + ix1]
      const c = arr[iy1 * GW + ix]
      const e = arr[iy1 * GW + ix1]
      const top = a + (b - a) * tx
      return top + (c + (e - c) * tx - top) * ty
    }

    const step = (cx: number, cy: number, vx: number, vy: number, r: number, s: number, b: number) => {
      const minCell = Math.min(cellX, cellY)
      const m = Math.ceil(Math.hypot(vx, vy) / minCell + (Math.abs(b) * r) / minCell) + 2
      const i0 = Math.max(0, Math.floor((cx - r) / cellX))
      const i1 = Math.min(GW - 1, Math.ceil((cx + r) / cellX))
      const j0 = Math.max(0, Math.floor((cy - r) / cellY))
      const j1 = Math.min(GH - 1, Math.ceil((cy + r) / cellY))
      if (i0 > i1 || j0 > j1) return
      const ei0 = Math.max(0, i0 - m)
      const ei1 = Math.min(GW - 1, i1 + m)
      const ej0 = Math.max(0, j0 - m)
      const ej1 = Math.min(GH - 1, j1 + m)
      for (let j = ej0; j <= ej1; j++) {
        const o = j * GW
        tmpX.set(Dx.subarray(o + ei0, o + ei1 + 1), o + ei0)
        tmpY.set(Dy.subarray(o + ei0, o + ei1 + 1), o + ei0)
      }
      const r2 = r * r
      for (let j = j0; j <= j1; j++) {
        const py = (j + 0.5) * cellY
        const dy = py - cy
        for (let i = i0; i <= i1; i++) {
          const px = (i + 0.5) * cellX
          const dx = px - cx
          const d2 = dx * dx + dy * dy
          if (d2 >= r2) continue
          let f = 1 - d2 / r2
          f = f * f * s
          const ox = vx * f + dx * b * f
          const oy = vy * f + dy * b * f
          let fx = (px - ox) / cellX - 0.5
          let fy = (py - oy) / cellY - 0.5
          if (fx < ei0) fx = ei0
          else if (fx > ei1) fx = ei1
          if (fy < ej0) fy = ej0
          else if (fy > ej1) fy = ej1
          const idx = j * GW + i
          Dx[idx] = bil(tmpX, fx, fy) - ox
          Dy[idx] = bil(tmpY, fx, fy) - oy
        }
      }
    }

    const runOps = (target: number) => {
      while (opIndex < target && opIndex < ops.length) {
        const o = ops[opIndex++]
        step(o.cx, o.cy, o.vx, o.vy, o.r, o.s, o.b)
      }
    }

    const pack = () => {
      if (!layout) return
      const n = GW * GH
      const cap = layout.capH
      for (let i = 0; i < n; i++) heatA[i] = Math.hypot(Dx[i], Dy[i]) / cap
      const R = Math.max(2, Math.round((cap * 1.1) / cellX))
      boxBlur(heatA, heatB, GW, GH, R)
      boxBlur(heatA, heatB, GW, GH, R)
      for (let i = 0; i < n; i++) {
        const k = i * 4
        packed[k] = Dx[i] / W
        packed[k + 1] = Dy[i] / H
        packed[k + 2] = 1 - Math.exp(-heatA[i] / 1.55)
        packed[k + 3] = 0
      }
      gl.bindTexture(gl.TEXTURE_2D, dispTex)
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GW, GH, gl.RGBA, gl.FLOAT, packed)
    }

    const draw = () => {
      if (!layout) return
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.useProgram(prog)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, inkTex)
      gl.uniform1i(uInk, 0)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, paperTex)
      gl.uniform1i(uPaper, 1)
      gl.activeTexture(gl.TEXTURE2)
      gl.bindTexture(gl.TEXTURE_2D, dispTex)
      gl.uniform1i(uDisp, 2)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uCap, layout.capH / H)
      gl.uniform2f(uHoverPos, hover.x, hover.y)
      gl.uniform2f(uHoverVel, hover.vx, hover.vy)
      gl.uniform2f(uParallax, hover.px, hover.py)
      gl.bindVertexArray(vao)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const readFamily = () =>
      getComputedStyle(document.documentElement).getPropertyValue('--font-poster').trim() ||
      FALLBACK_FONT

    const rebuild = async (animate: boolean) => {
      const id = ++buildId
      const rect = wrap.getBoundingClientRect()
      W = Math.max(1, rect.width)
      H = Math.max(1, rect.height)
      const family = readFamily()
      try {
        await Promise.race([
          document.fonts.load(`800 96px ${family}`),
          new Promise((r) => setTimeout(r, 1500)),
        ])
      } catch {
        // fallback font
      }
      if (disposed || id !== buildId) return

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(W * dpr))
      canvas.height = Math.max(1, Math.round(H * dpr))

      const ts = Math.min(dpr, 2048 / Math.max(W, H))
      inkCanvas.width = paperCanvas.width = Math.max(1, Math.round(W * ts))
      inkCanvas.height = paperCanvas.height = Math.max(1, Math.round(H * ts))
      const ictx = inkCanvas.getContext('2d')
      const pctx = paperCanvas.getContext('2d')
      if (!ictx || !pctx) return
      ictx.setTransform(ts, 0, 0, ts, 0, 0)
      pctx.setTransform(ts, 0, 0, ts, 0, 0)
      layout = drawInk(ictx, W, H, family)
      drawPaper(pctx, W, H)

      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4)
      gl.bindTexture(gl.TEXTURE_2D, inkTex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, inkCanvas)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.bindTexture(gl.TEXTURE_2D, paperTex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paperCanvas)

      const cell = Math.max(2, Math.sqrt((W * H) / 45000))
      GW = Math.max(8, Math.round(W / cell))
      GH = Math.max(8, Math.round(H / cell))
      cellX = W / GW
      cellY = H / GH
      const n = GW * GH
      Dx = new Float32Array(n)
      Dy = new Float32Array(n)
      baseDx = new Float32Array(n)
      baseDy = new Float32Array(n)
      fromDx = new Float32Array(n)
      fromDy = new Float32Array(n)
      tmpX = new Float32Array(n)
      tmpY = new Float32Array(n)
      heatA = new Float32Array(n)
      heatB = new Float32Array(n)
      packed = new Float32Array(n * 4)
      gl.bindTexture(gl.TEXTURE_2D, dispTex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, GW, GH, 0, gl.RGBA, gl.FLOAT, packed)

      ops = buildOps(layout)
      opIndex = 0
      warpBack = null
      userWarped = false
      if (animate) {
        anim = { start: performance.now() + 260, dur: 2400 }
      } else {
        runOps(ops.length)
        baseDx.set(Dx)
        baseDy.set(Dy)
        anim = null
      }
      dirty = true
    }

    const scheduleWarpBack = () => {
      if (!userWarped) return
      warpBack = {
        triggerAt: performance.now() + 900,
        start: null,
        dur: 6500,
      }
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!layout || !activeRef.current) return
      if (anim) {
        const t = Math.min(1, Math.max(0, (now - anim.start) / anim.dur))
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
        const target = t >= 1 ? ops.length : Math.floor(e * ops.length)
        if (target > opIndex) {
          runOps(target)
          dirty = true
        }
        if (t >= 1) {
          baseDx.set(Dx)
          baseDy.set(Dy)
          anim = null
        }
      } else if (warpBack && !dragging) {
        if (now >= warpBack.triggerAt) {
          if (warpBack.start === null) {
            warpBack.start = now
            fromDx.set(Dx)
            fromDy.set(Dy)
          }
          const u = Math.min(1, (now - warpBack.start) / warpBack.dur)
          // Slow-start cubic ease-in-out: wakes up gently, pulls back smoothly, settles softly
          const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2
          const n = Dx.length
          for (let i = 0; i < n; i++) {
            Dx[i] = fromDx[i] + (baseDx[i] - fromDx[i]) * e
            Dy[i] = fromDy[i] + (baseDy[i] - fromDy[i]) * e
          }
          dirty = true
          if (u >= 1) {
            warpBack = null
            userWarped = false
          }
        }
      }
      // Smooth 3% hover micro-warp & subtle grain parallax updates
      const prevHx = hover.x
      const prevHy = hover.y
      hover.x += (hover.tx - hover.x) * 0.14
      hover.y += (hover.ty - hover.y) * 0.14
      const nextPx = (hover.tx - 0.5) * 2
      const nextPy = (hover.ty - 0.5) * 2
      const dpx = nextPx - hover.px
      const dpy = nextPy - hover.py
      hover.px += dpx * 0.08
      hover.py += dpy * 0.08
      if (!dragging) {
        hover.vx = hover.vx * 0.84 + (hover.x - prevHx) * 2.2
        hover.vy = hover.vy * 0.84 + (hover.y - prevHy) * 2.2
      } else {
        hover.vx *= 0.8
        hover.vy *= 0.8
      }
      const hoverMoving =
        Math.abs(hover.vx) > 0.0002 ||
        Math.abs(hover.vy) > 0.0002 ||
        Math.abs(dpx) > 0.001 ||
        Math.abs(dpy) > 0.001

      if (dirty) {
        dirty = false
        pack()
        draw()
      } else if (hoverMoving) {
        draw()
      }
    }
    raf = requestAnimationFrame(frame)

    const local = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect()
      return [e.clientX - r.left, e.clientY - r.top] as const
    }
    const onDown = (e: PointerEvent) => {
      if (!layout || !activeRef.current) return
      if (anim) {
        runOps(ops.length)
        baseDx.set(Dx)
        baseDy.set(Dy)
        anim = null
      }
      warpBack = null
      dragging = true
      activePointerId = e.pointerId
      try {
        wrap.setPointerCapture(e.pointerId)
      } catch {
        // ignore if unsupported
      }
      ;[lastX, lastY] = local(e)
    }
    const onMove = (e: PointerEvent) => {
      if (!layout) return
      const [x, y] = local(e)
      hover.tx = Math.max(0, Math.min(1, x / Math.max(1, W)))
      hover.ty = Math.max(0, Math.min(1, y / Math.max(1, H)))
      if (!dragging) return
      if (activePointerId !== null && e.pointerId !== activePointerId) return
      const vx = x - lastX
      const vy = y - lastY
      const L = Math.hypot(vx, vy)
      if (L < 0.5) return
      const r = layout.capH * 1.08
      const n = Math.max(1, Math.ceil(L / (r * 0.12)))
      for (let k = 0; k < n; k++) {
        step(lastX + (vx * k) / n, lastY + (vy * k) / n, vx / n, vy / n, r, 0.9, 0)
      }
      lastX = x
      lastY = y
      userWarped = true
      dirty = true
    }
    const finishDrag = () => {
      if (!dragging) return
      if (activePointerId !== null) {
        try {
          if (wrap.hasPointerCapture(activePointerId)) {
            wrap.releasePointerCapture(activePointerId)
          }
        } catch {
          // ignore
        }
      }
      dragging = false
      activePointerId = null
      scheduleWarpBack()
    }

    wrap.addEventListener('pointerdown', onDown)
    wrap.addEventListener('pointermove', onMove)
    wrap.addEventListener('pointerup', finishDrag)
    wrap.addEventListener('pointercancel', finishDrag)
    wrap.addEventListener('lostpointercapture', finishDrag)
    window.addEventListener('pointerup', finishDrag)
    window.addEventListener('touchend', finishDrag, { passive: true })

    let resizeTimer: ReturnType<typeof setTimeout> | null = null
    const ro = new ResizeObserver(() => {
      const rect = wrap.getBoundingClientRect()
      if (Math.abs(rect.width - W) < 1 && Math.abs(rect.height - H) < 1) return
      if (resizeTimer) clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => rebuild(false), 160)
    })
    ro.observe(wrap)

    void rebuild(false)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      if (resizeTimer) clearTimeout(resizeTimer)
      ro.disconnect()
      wrap.removeEventListener('pointerdown', onDown)
      wrap.removeEventListener('pointermove', onMove)
      wrap.removeEventListener('pointerup', finishDrag)
      wrap.removeEventListener('pointercancel', finishDrag)
      wrap.removeEventListener('lostpointercapture', finishDrag)
      window.removeEventListener('pointerup', finishDrag)
      window.removeEventListener('touchend', finishDrag)
      gl.deleteTexture(inkTex)
      gl.deleteTexture(paperTex)
      gl.deleteTexture(dispTex)
      gl.deleteBuffer(vbo)
      gl.deleteVertexArray(vao)
      gl.deleteProgram(prog)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      if (canvas.parentNode === wrap) wrap.removeChild(canvas)
    }
  }, [])

  return (
    <div
      ref={wrapRef}
      className="relative h-full w-full cursor-grab overflow-hidden bg-[#e7e6e2] select-none active:cursor-grabbing"
    >
      {unsupported && (
        <div className="flex h-full w-full items-center justify-center bg-[#e7e6e2] font-display text-5xl font-bold tracking-tighter text-[#141A1D]">
          REAGANO
        </div>
      )}
    </div>
  )
}
