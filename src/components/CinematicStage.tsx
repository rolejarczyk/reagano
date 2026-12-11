'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

interface CinematicStageProps {
  /** Active home chapter index (0..4), or -1 for calm ambient backdrop on inner pages */
  chapterIndex: number
}

interface CameraPreset {
  pos: [number, number, number]
  target: [number, number, number]
  accentPos: [number, number, number]
  ringTilt: [number, number]
  monolithSpread: number
}

const CAMERA_PRESETS: CameraPreset[] = [
  // 0: Intro: centered monumental horizon
  {
    pos: [0, 0.15, 9.4],
    target: [0, 0, 0],
    accentPos: [-4.5, 2.2, 4.2],
    ringTilt: [0.35, 0.25],
    monolithSpread: 1.0,
  },
  // 1: Craft: dramatic 3/4 orbit into architectural grid
  {
    pos: [3.2, 0.7, 7.6],
    target: [-0.8, 0.1, -0.4],
    accentPos: [4.2, 1.8, 3.5],
    ringTilt: [0.95, 0.6],
    monolithSpread: 1.18,
  },
  // 2: Ventures: low heroic angle looking across monolith towers
  {
    pos: [-3.4, -1.1, 7.2],
    target: [0.9, 0.35, -0.8],
    accentPos: [-3.6, -0.8, 4.8],
    ringTilt: [1.35, -0.4],
    monolithSpread: 0.92,
  },
  // 3: Work: widescreen elevated gallery sweep
  {
    pos: [0.6, 2.1, 8.6],
    target: [0, -0.25, -0.5],
    accentPos: [2.8, 3.6, 3.2],
    ringTilt: [1.52, 0.12],
    monolithSpread: 1.32,
  },
  // 4: Connect: expansive serene horizon pull-back
  {
    pos: [-1.4, 0.4, 10.6],
    target: [0.4, 0.1, 0],
    accentPos: [0.2, 2.8, 5.2],
    ringTilt: [0.22, -0.35],
    monolithSpread: 1.45,
  },
]

const INNER_PAGE_PRESET: CameraPreset = {
  pos: [1.4, 1.2, 11.2],
  target: [0, 0, -1],
  accentPos: [-3.5, 3.2, 4.0],
  ringTilt: [0.65, 0.2],
  monolithSpread: 1.35,
}

export function CinematicStage({ chapterIndex }: CinematicStageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chapterRef = useRef<number>(chapterIndex)
  chapterRef.current = chapterIndex

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x08090b, 0.068)

    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      60
    )
    const initial =
      chapterRef.current >= 0 ? CAMERA_PRESETS[chapterRef.current] ?? CAMERA_PRESETS[0] : INNER_PAGE_PRESET
    camera.position.set(...initial.pos)

    // Lighting rig: cool architectural fill + warm tungsten cinema key + subtle rim
    const ambient = new THREE.AmbientLight(0xd9e1f2, 0.32)
    scene.add(ambient)

    const warmKey = new THREE.PointLight(0xe69f3e, 28, 24, 1.6)
    warmKey.position.set(...initial.accentPos)
    scene.add(warmKey)

    const ivoryRim = new THREE.DirectionalLight(0xf4f2ed, 1.15)
    ivoryRim.position.set(5, 6, 4)
    scene.add(ivoryRim)

    const coolBack = new THREE.PointLight(0x4b6a9b, 14, 24, 1.7)
    coolBack.position.set(-5.5, -2.5, -4)
    scene.add(coolBack)

    // Root world group
    const world = new THREE.Group()
    scene.add(world)

    // Architectural obsidian monolith slabs
    const slabMat = new THREE.MeshStandardMaterial({
      color: 0x111318,
      metalness: 0.78,
      roughness: 0.28,
    })

    const edgeMat = new THREE.LineBasicMaterial({
      color: 0xe69f3e,
      transparent: true,
      opacity: 0.22,
    })

    const basePositions: Array<[number, number, number, number, number, number, number]> = [
      [-4.1, 0.2, -2.6, 1.25, 4.8, 0.24, 0.18],
      [-2.3, -0.9, -4.4, 1.6, 3.6, 0.22, -0.14],
      [2.8, 0.5, -3.2, 1.35, 5.2, 0.24, -0.22],
      [4.5, -0.6, -2.0, 1.1, 3.9, 0.22, 0.15],
      [0.1, -1.6, -5.2, 2.8, 2.2, 0.24, 0.05],
      [-0.8, 2.1, -4.8, 1.9, 2.6, 0.2, -0.08],
      [3.6, 1.9, -5.6, 1.5, 3.1, 0.2, 0.25],
    ]

    const monoliths: Array<{
      group: THREE.Group
      base: [number, number, number]
      baseRotY: number
      phase: number
    }> = []

    const geometriesToDispose: THREE.BufferGeometry[] = []

    basePositions.forEach(([x, y, z, w, h, d, rotY], i) => {
      const group = new THREE.Group()
      const geo = new THREE.BoxGeometry(w, h, d)
      geometriesToDispose.push(geo)
      const mesh = new THREE.Mesh(geo, slabMat)
      group.add(mesh)

      const edgesGeo = new THREE.EdgesGeometry(geo)
      geometriesToDispose.push(edgesGeo)
      const wire = new THREE.LineSegments(edgesGeo, edgeMat)
      group.add(wire)

      group.position.set(x, y, z)
      group.rotation.y = rotY
      world.add(group)

      monoliths.push({
        group,
        base: [x, y, z],
        baseRotY: rotY,
        phase: i * 0.9,
      })
    })

    // Luminous precision orbital rings
    const ringGroup = new THREE.Group()
    world.add(ringGroup)

    const outerRingGeo = new THREE.TorusGeometry(3.7, 0.012, 16, 140)
    const innerRingGeo = new THREE.TorusGeometry(2.55, 0.008, 12, 120)
    geometriesToDispose.push(outerRingGeo, innerRingGeo)

    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0xe69f3e,
      emissive: 0xe69f3e,
      emissiveIntensity: 0.45,
      metalness: 0.85,
      roughness: 0.2,
      transparent: true,
      opacity: 0.58,
    })

    const innerRingMat = new THREE.MeshStandardMaterial({
      color: 0xf4f2ed,
      emissive: 0xf4f2ed,
      emissiveIntensity: 0.2,
      metalness: 0.6,
      roughness: 0.35,
      transparent: true,
      opacity: 0.28,
    })

    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat)
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat)
    innerRing.rotation.x = Math.PI * 0.32
    innerRing.rotation.y = Math.PI * 0.18
    ringGroup.add(outerRing, innerRing)
    ringGroup.position.set(0, 0, -1.6)

    // Volumetric atmospheric dust field
    const particleCount = 320
    const particlePositions = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 24
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 14
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2
    }
    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
    geometriesToDispose.push(particleGeo)

    const particleMat = new THREE.PointsMaterial({
      color: 0xf4f2ed,
      size: 0.032,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
    const particles = new THREE.Points(particleGeo, particleMat)
    scene.add(particles)

    // Pointer parallax state
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', onResize)

    const currentLook = new THREE.Vector3(...initial.target)
    const desiredPos = new THREE.Vector3(...initial.pos)
    const desiredLook = new THREE.Vector3(...initial.target)
    const desiredLight = new THREE.Vector3(...initial.accentPos)
    let currentSpread = initial.monolithSpread
    let frameId = 0
    const clock = new THREE.Clock()

    const renderFrame = () => {
      const elapsed = clock.getElapsedTime()
      const idx = chapterRef.current
      const preset =
        idx >= 0 ? CAMERA_PRESETS[idx] ?? CAMERA_PRESETS[0] : INNER_PAGE_PRESET

      pointer.x += (pointer.tx - pointer.x) * 0.045
      pointer.y += (pointer.ty - pointer.y) * 0.045

      const parallaxScale = prefersReducedMotion ? 0 : 0.42
      desiredPos.set(
        preset.pos[0] + pointer.x * parallaxScale,
        preset.pos[1] - pointer.y * parallaxScale * 0.65,
        preset.pos[2]
      )
      desiredLook.set(preset.target[0], preset.target[1], preset.target[2])
      desiredLight.set(...preset.accentPos)

      const lerpFactor = prefersReducedMotion ? 0.16 : 0.048
      camera.position.lerp(desiredPos, lerpFactor)
      currentLook.lerp(desiredLook, lerpFactor)
      camera.lookAt(currentLook)

      warmKey.position.lerp(desiredLight, lerpFactor)
      currentSpread += (preset.monolithSpread - currentSpread) * lerpFactor

      // Gentle architectural motion
      ringGroup.rotation.x += (preset.ringTilt[0] - ringGroup.rotation.x) * lerpFactor
      ringGroup.rotation.y += (preset.ringTilt[1] - ringGroup.rotation.y) * lerpFactor
      if (!prefersReducedMotion) {
        outerRing.rotation.z = elapsed * 0.045
        innerRing.rotation.z = -elapsed * 0.06
        particles.rotation.y = elapsed * 0.012
      }

      monoliths.forEach((m) => {
        const drift = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.35 + m.phase) * 0.14
        m.group.position.x = m.base[0] * currentSpread
        m.group.position.y = m.base[1] + drift
        m.group.rotation.y =
          m.baseRotY + (prefersReducedMotion ? 0 : Math.cos(elapsed * 0.22 + m.phase) * 0.04)
      })

      renderer.render(scene, camera)
      frameId = window.requestAnimationFrame(renderFrame)
    }

    frameId = window.requestAnimationFrame(renderFrame)

    return () => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', onResize)
      geometriesToDispose.forEach((g) => g.dispose())
      slabMat.dispose()
      edgeMat.dispose()
      outerRingMat.dispose()
      innerRingMat.dispose()
      particleMat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      style={{
        background:
          'radial-gradient(ellipse 75% 65% at 50% 42%, rgba(230, 159, 62, 0.085) 0%, rgba(16, 20, 29, 0.42) 48%, #08090b 100%)',
      }}
    >
      <div ref={containerRef} className="w-full h-full" />
      {/* Subtle atmospheric vignette for guaranteed WCAG AA legibility over 3D geometry */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(8, 9, 11, 0.06) 0%, rgba(8, 9, 11, 0.58) 78%, rgba(8, 9, 11, 0.88) 100%)',
        }}
      />
    </div>
  )
}
