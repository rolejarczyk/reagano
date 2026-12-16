'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * WebGL2 ChromaticImage inspired by Aceternity UI's Chromatic Image:
 *  - Real-time RGB chromatic channel separation driven by pointer velocity & hover intensity
 *  - Flowing sine-wave UV distortion ribbons around the pointer
 *  - Smooth 3D perspective tilt + spring-return zoom when hovered
 */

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
uniform sampler2D uTex;
uniform vec2 uMouse;
uniform vec2 uVel;
uniform float uHover;
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uImgRes;

vec2 coverUv(vec2 uv) {
  float canvasAspect = uRes.x / max(1.0, uRes.y);
  float imgAspect = uImgRes.x / max(1.0, uImgRes.y);
  vec2 scale = vec2(1.0);
  if (canvasAspect > imgAspect) {
    scale.y = imgAspect / canvasAspect;
  } else {
    scale.x = canvasAspect / imgAspect;
  }
  return (uv - 0.5) * scale + 0.5;
}

void main() {
  vec2 uv = coverUv(vUv);

  // Distance to pointer in aspect-corrected space
  float aspect = uRes.x / max(1.0, uRes.y);
  vec2 diff = vUv - uMouse;
  vec2 diffA = vec2(diff.x * aspect, diff.y);
  float dist = length(diffA);
  float prox = exp(-dist * 3.4) * uHover;

  // Flowing sine-wave horizontal displacement near cursor + gentle idle micro-shimmer
  float wave = sin(vUv.y * 26.0 - uTime * 3.8) * 0.011 * prox;
  float ripple = cos(dist * 22.0 - uTime * 4.5) * 0.007 * prox;
  vec2 disp = vec2(wave + uVel.x * 0.045 * prox, ripple + uVel.y * 0.045 * prox);
  vec2 sampleUv = clamp(uv + disp, 0.002, 0.998);

  // Chromatic aberration RGB channel split (subtle ambient + intense near pointer/motion)
  float velMag = min(1.0, length(uVel) * 3.2);
  float chroma = (0.0022 + 0.016 * prox + 0.014 * velMag * uHover);
  vec2 dir = normalize(diffA + vec2(0.0001, 0.0001));
  vec2 offset = vec2(dir.x / aspect, dir.y) * chroma + uVel * 0.025;

  float r = texture(uTex, clamp(sampleUv + offset, 0.001, 0.999)).r;
  float g = texture(uTex, sampleUv).g;
  float b = texture(uTex, clamp(sampleUv - offset, 0.001, 0.999)).b;

  vec3 col = vec3(r, g, b);
  // Subtle warm burnt-orange optical rim boost on high-displacement fringes
  float fringe = abs(r - b);
  col += vec3(0.996, 0.494, 0.235) * fringe * (0.28 + 0.55 * prox);

  // Subtle vignette
  vec2 q = vUv - 0.5;
  col *= 1.0 - dot(q, q) * 0.22;

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh)
    return null
  }
  return sh
}

export function ChromaticImage({
  src,
  alt,
  active = true,
  className = '',
}: {
  src: string
  alt: string
  active?: boolean
  className?: string
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const activeRef = useRef(active)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, scale: 1 })
  const [fallback, setFallback] = useState(false)
  const mouseRef = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, vx: 0, vy: 0, hover: 0, thover: 0 })
  activeRef.current = active

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return

    const canvas = document.createElement('canvas')
    canvas.style.display = 'block'
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    wrap.appendChild(canvas)

    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false })
    if (!gl) {
      wrap.removeChild(canvas)
      setFallback(true)
      return
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    const prog = gl.createProgram()
    if (!vs || !fs || !prog) {
      setFallback(true)
      return
    }
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setFallback(true)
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

    const uTex = gl.getUniformLocation(prog, 'uTex')
    const uMouse = gl.getUniformLocation(prog, 'uMouse')
    const uVel = gl.getUniformLocation(prog, 'uVel')
    const uHover = gl.getUniformLocation(prog, 'uHover')
    const uTime = gl.getUniformLocation(prog, 'uTime')
    const uRes = gl.getUniformLocation(prog, 'uRes')
    const uImgRes = gl.getUniformLocation(prog, 'uImgRes')

    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

    let loaded = false
    let imgW = 1
    let imgH = 1
    let disposed = false

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (disposed) return
      imgW = img.naturalWidth || 1
      imgH = img.naturalHeight || 1
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      loaded = true
    }
    img.onerror = () => {
      if (!disposed) setFallback(true)
    }
    img.src = src

    const resize = () => {
      const r = wrap.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(r.width * dpr))
      canvas.height = Math.max(1, Math.round(r.height * dpr))
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)

    let raf = 0
    let t = 0
    const draw = () => {
      raf = requestAnimationFrame(draw)
      if (!activeRef.current || !loaded) return
      t += 0.016
      const m = mouseRef.current
      const prevX = m.x
      const prevY = m.y
      m.x += (m.tx - m.x) * 0.12
      m.y += (m.ty - m.y) * 0.12
      m.vx = m.vx * 0.84 + (m.x - prevX) * 5.2
      m.vy = m.vy * 0.84 + (m.y - prevY) * 5.2
      m.hover += (m.thover - m.hover) * 0.09

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.useProgram(prog)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.uniform1i(uTex, 0)
      gl.uniform2f(uMouse, m.x, m.y)
      gl.uniform2f(uVel, m.vx, m.vy)
      gl.uniform1f(uHover, m.hover)
      gl.uniform1f(uTime, t)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform2f(uImgRes, imgW, imgH)
      gl.bindVertexArray(vao)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    raf = requestAnimationFrame(draw)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      gl.deleteTexture(tex)
      gl.deleteBuffer(vbo)
      gl.deleteVertexArray(vao)
      gl.deleteProgram(prog)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      if (canvas.parentNode === wrap) wrap.removeChild(canvas)
    }
  }, [src])

  return (
    <div
      style={{ perspective: 950 }}
      className={`relative h-full w-full ${className}`}
    >
      <div
        ref={wrapRef}
        role="img"
        aria-label={alt}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))
          const ny = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))
          mouseRef.current.tx = nx
          mouseRef.current.ty = ny
          mouseRef.current.thover = 1
          setTilt({ rx: -(ny - 0.5) * 9, ry: (nx - 0.5) * 9, scale: 1.02 })
        }}
        onPointerLeave={() => {
          mouseRef.current.thover = 0
          mouseRef.current.tx = 0.5
          mouseRef.current.ty = 0.5
          setTilt({ rx: 0, ry: 0, scale: 1 })
        }}
        className="relative h-full w-full overflow-hidden rounded-[22px] transition-transform duration-300"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${tilt.scale})`,
          transformStyle: 'preserve-3d',
        }}
      >
        {fallback && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={alt} className="h-full w-full object-cover" />
        )}
      </div>
    </div>
  )
}
