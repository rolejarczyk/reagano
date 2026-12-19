'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'

/**
 * WebGL2 ChromaticImage inspired by Aceternity UI's Chromatic Image:
 *  - Real-time RGB chromatic channel separation driven by pointer velocity & hover intensity
 * The image settles between gestures and leaves foreground controls untouched.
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

  vec2 disp = uVel * 0.02 * prox;
  vec2 sampleUv = clamp(uv + disp, 0.002, 0.998);

  // Chromatic aberration RGB channel split (subtle ambient + intense near pointer/motion)
  float velMag = min(1.0, length(uVel) * 3.2);
  float chroma = 0.0012 + (0.005 + 0.007 * velMag) * prox;
  vec2 dir = normalize(diffA + vec2(0.0001, 0.0001));
  vec2 offset = vec2(dir.x / aspect, dir.y) * chroma + uVel * 0.009 * prox;

  float r = texture(uTex, clamp(sampleUv + offset, 0.001, 0.999)).r;
  float g = texture(uTex, sampleUv).g;
  float b = texture(uTex, clamp(sampleUv - offset, 0.001, 0.999)).b;

  vec3 col = vec3(r, g, b);
  // Subtle warm burnt-orange optical rim boost on high-displacement fringes
  float fringe = abs(r - b);
  col += vec3(0.996, 0.494, 0.235) * fringe * (0.08 + 0.15 * prox);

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
  active,
  className,
}: {
  src: string
  active: boolean
  className: string
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const wrap = wrapRef.current
    const section = wrap?.parentElement
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!wrap || !section || !active) return

    const canvas = document.createElement('canvas')
    canvas.className = 'absolute inset-0 h-full w-full'
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false })
    if (!gl) return

    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    const prog = gl.createProgram()
    if (!vs || !fs || !prog) {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      return
    }
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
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
    let raf = 0
    const m = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, vx: 0, vy: 0, hover: 0, thover: 0 }

    function requestDraw() {
      if (loaded && !raf && !reducedMotion.matches) raf = requestAnimationFrame(draw)
    }

    const draw = () => {
      raf = 0
      const prevX = m.x
      const prevY = m.y
      m.x += (m.tx - m.x) * 0.22
      m.y += (m.ty - m.y) * 0.22
      m.vx = m.vx * 0.65 + (m.x - prevX) * 2.5
      m.vy = m.vy * 0.65 + (m.y - prevY) * 2.5
      m.hover += (m.thover - m.hover) * 0.18

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.useProgram(prog)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.uniform1i(uTex, 0)
      gl.uniform2f(uMouse, m.x, m.y)
      gl.uniform2f(uVel, m.vx, m.vy)
      gl.uniform1f(uHover, m.hover)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform2f(uImgRes, imgW, imgH)
      gl.bindVertexArray(vao)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (canvas.parentNode !== wrap) wrap.appendChild(canvas)

      if (Math.abs(m.tx - m.x) + Math.abs(m.ty - m.y) + Math.abs(m.thover - m.hover) +
          Math.abs(m.vx) + Math.abs(m.vy) > 0.008) requestDraw()
    }

    const resize = () => {
      const scale = Math.min(1, 960 / wrap.clientWidth, 600 / wrap.clientHeight)
      canvas.width = Math.max(1, Math.round(wrap.clientWidth * scale))
      canvas.height = Math.max(1, Math.round(wrap.clientHeight * scale))
      requestDraw()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(wrap)

    const img = wrap.querySelector('img')
    const load = () => {
      if (disposed || !img?.naturalWidth) return
      imgW = img.naturalWidth
      imgH = img.naturalHeight
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      loaded = true
      requestDraw()
    }
    img?.addEventListener('load', load)
    load()

    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || reducedMotion.matches) return
      const bounds = wrap.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return
      m.tx = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width))
      m.ty = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height))
      m.thover = 1
      requestDraw()
    }
    const leave = () => {
      m.tx = 0.5
      m.ty = 0.5
      m.thover = 0
      requestDraw()
    }
    const updateMotion = () => {
      cancelAnimationFrame(raf)
      raf = 0
      canvas.remove()
      leave()
    }
    const loseContext = () => {
      loaded = false
      cancelAnimationFrame(raf)
      raf = 0
      canvas.remove()
    }
    section.addEventListener('pointermove', move, { passive: true })
    section.addEventListener('pointerleave', leave)
    reducedMotion.addEventListener('change', updateMotion)
    canvas.addEventListener('webglcontextlost', loseContext)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      observer.disconnect()
      img?.removeEventListener('load', load)
      section.removeEventListener('pointermove', move)
      section.removeEventListener('pointerleave', leave)
      reducedMotion.removeEventListener('change', updateMotion)
      canvas.removeEventListener('webglcontextlost', loseContext)
      gl.deleteTexture(tex)
      gl.deleteBuffer(vbo)
      gl.deleteVertexArray(vao)
      gl.deleteProgram(prog)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
    }
  }, [active, src])

  return (
    <div ref={wrapRef} className={className} aria-hidden="true">
      <Image src={src} alt="" fill sizes="100vw" className="object-cover" />
    </div>
  )
}
