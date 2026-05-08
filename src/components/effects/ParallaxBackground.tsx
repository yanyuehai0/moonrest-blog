'use client'

import { useEffect, useRef, useCallback } from 'react'

interface Particle {
  x: number
  y: number
  size: number
  depth: number  // 0.0 = far (slow), 1.0 = near (fast)
  color: string
  speedY: number  // individual fall speed
  baseY: number  // original y for seamless looping
}

interface GeoShape {
  x: number
  y: number
  size: number
  color: string
  type: 'circle' | 'square' | 'triangle'
  rotation: number
  rotSpeed: number
  floatSpeed: number
  floatOffset: number
}

export function ParallaxBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const scrollYRef = useRef(0)
  const lastScrollYRef = useRef(0)
  const mouseRef = useRef({ x: 0, y: 0 })
  const particlesRef = useRef<Particle[]>([])
  const geoShapesRef = useRef<GeoShape[]>([])
  const animationRef = useRef<number>(0)
  const timeRef = useRef(0)

  const initParticles = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const particles: Particle[] = []
    const colors = ['#00ffff', '#ff00ff', '#00ff88', '#ff8800', '#8800ff', '#ff0088']

    // Particles - 4 distinct depth layers for parallax effect
    // Layer 0: Far (tiny, slow, dim) - 60 particles
    // Layer 1: Mid-far (small, moderate) - 80 particles
    // Layer 2: Mid-near (medium, faster) - 70 particles
    // Layer 3: Near (larger, fast, bright) - 50 particles
    // Total: 260 particles

    const layerConfigs = [
      { count: 60, sizeMin: 1, sizeMax: 3, depth: 0.08, speed: 0.05 },
      { count: 80, sizeMin: 2, sizeMax: 5, depth: 0.3, speed: 0.1 },
      { count: 70, sizeMin: 3, sizeMax: 7, depth: 0.55, speed: 0.15 },
      { count: 50, sizeMin: 4, sizeMax: 10, depth: 0.9, speed: 0.2 },
    ]

    layerConfigs.forEach((layer) => {
      for (let i = 0; i < layer.count; i++) {
        const baseY = Math.random() * canvas.height
        particles.push({
          x: Math.random() * canvas.width,
          y: baseY,
          size: Math.random() * (layer.sizeMax - layer.sizeMin) + layer.sizeMin,
          depth: layer.depth,
          color: colors[Math.floor(Math.random() * colors.length)],
          speedY: layer.speed + Math.random() * 0.05,
          baseY: baseY,
        })
      }
    })

    particlesRef.current = particles
  }, [])

  const initGeoShapes = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const shapes: GeoShape[] = []
    const colors = ['#00ffff', '#ff00ff', '#00ff88', '#ff8800', '#8800ff']

    // Add floating geometric shapes - slower movement, with fill
    for (let i = 0; i < 8; i++) {
      shapes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 80 + 40,
        color: colors[Math.floor(Math.random() * colors.length)],
        type: ['circle', 'square', 'triangle'][Math.floor(Math.random() * 3)] as 'circle' | 'square' | 'triangle',
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 0.2,
        floatSpeed: 0.1 + Math.random() * 0.15,
        floatOffset: Math.random() * Math.PI * 2,
      })
    }

    geoShapesRef.current = shapes
  }, [])

  const handleScroll = useCallback(() => {
    scrollYRef.current = window.scrollY
  }, [])

  const handleMouseMove = useCallback((e: MouseEvent) => {
    mouseRef.current = { x: e.clientX, y: e.clientY }
  }, [])

  const render = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const scrollY = scrollYRef.current
    timeRef.current += 0.016
    const w = canvas.width
    const h = canvas.height

    // Clear
    ctx.clearRect(0, 0, w, h)

    // Background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h)
    bgGrad.addColorStop(0, '#020008')
    bgGrad.addColorStop(0.5, '#050012')
    bgGrad.addColorStop(1, '#030010')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, w, h)

    // Nebula glows
    ctx.globalAlpha = 0.06
    const n1 = ctx.createRadialGradient(w * 0.3, h * 0.2, 0, w * 0.3, h * 0.2, w * 0.4)
    n1.addColorStop(0, '#00ffff')
    n1.addColorStop(1, 'transparent')
    ctx.fillStyle = n1
    ctx.fillRect(0, 0, w, h)

    const n2 = ctx.createRadialGradient(w * 0.7, h * 0.8, 0, w * 0.7, h * 0.8, w * 0.35)
    n2.addColorStop(0, '#ff00ff')
    n2.addColorStop(1, 'transparent')
    ctx.fillStyle = n2
    ctx.fillRect(0, 0, w, h)
    ctx.globalAlpha = 1

    // Draw geometric shapes (independent animation, NOT affected by scroll)
    geoShapesRef.current.forEach((shape) => {
      // Slower independent floating animation
      const floatX = Math.sin(timeRef.current * shape.floatSpeed + shape.floatOffset) * 30
      const floatY = Math.cos(timeRef.current * shape.floatSpeed * 0.6 + shape.floatOffset) * 25

      shape.rotation += shape.rotSpeed
      shape.x += floatX * 0.05
      shape.y += floatY * 0.03

      // Wrap around screen
      if (shape.x < -shape.size) shape.x = w + shape.size
      if (shape.x > w + shape.size) shape.x = -shape.size
      if (shape.y < -shape.size) shape.y = h + shape.size
      if (shape.y > h + shape.size) shape.y = -shape.size

      ctx.save()
      ctx.translate(shape.x, shape.y)
      ctx.rotate((shape.rotation * Math.PI) / 180)
      ctx.globalAlpha = 0.15
      ctx.fillStyle = shape.color + '40'  // Semi-transparent fill
      ctx.strokeStyle = shape.color
      ctx.lineWidth = 2
      ctx.shadowColor = shape.color
      ctx.shadowBlur = 20

      if (shape.type === 'circle') {
        ctx.beginPath()
        ctx.arc(0, 0, shape.size / 2, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      } else if (shape.type === 'square') {
        ctx.fillRect(-shape.size / 2, -shape.size / 2, shape.size, shape.size)
        ctx.strokeRect(-shape.size / 2, -shape.size / 2, shape.size, shape.size)
      } else if (shape.type === 'triangle') {
        ctx.beginPath()
        ctx.moveTo(0, -shape.size / 2)
        ctx.lineTo(shape.size / 2, shape.size / 2)
        ctx.lineTo(-shape.size / 2, shape.size / 2)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
      }

      ctx.restore()
    })

    // Draw particles - active movement with mouse aggregation
    const mouse = mouseRef.current
    particlesRef.current.forEach((p, idx) => {
      // Particles fall DOWN as user scrolls DOWN (slower)
      const fallOffset = scrollY * p.depth * 0.2

      // Active floating movement - more dynamic
      const activeX = Math.sin(timeRef.current * 0.5 + idx * 0.3) * 20
      const activeY = Math.cos(timeRef.current * 0.4 + idx * 0.2) * 15

      // Calculate position
      let x = p.x + activeX
      let y = p.y + fallOffset + activeY

      // Mouse interaction - particles ATTRACT to cursor when nearby
      const dx = mouse.x - x
      const dy = mouse.y - y
      const dist = Math.sqrt(dx * dx + dy * dy)

      // Attraction zone - particles gather when mouse is within 180px
      if (dist < 180 && dist > 5) {
        const attraction = (1 - dist / 180) * 3 * p.depth
        x += dx * attraction * 0.05
        y += dy * attraction * 0.05
      }

      // Seamless wrap - maintain relative position in viewport
      const totalHeight = h + p.size * 4
      y = ((y % totalHeight) + totalHeight) % totalHeight

      // Horizontal wrap
      if (x < -p.size) x = w + p.size
      if (x > w + p.size) x = -p.size

      // Draw particle - layer-based rendering
      ctx.save()

      // Clear depth-based opacity: far = subtle, near = vivid
      const layerAlpha = 0.1 + p.depth * 0.5

      // Mouse proximity = brighter and larger (clustering effect)
      const mouseProximity = Math.max(0, 1 - dist / 150)
      ctx.globalAlpha = layerAlpha + mouseProximity * 0.35
      ctx.shadowColor = p.color
      ctx.shadowBlur = 3 + p.depth * 15 + mouseProximity * 20

      const size = p.size * (1 + mouseProximity * 0.8)
      const grad = ctx.createRadialGradient(x, y, 0, x, y, size)
      grad.addColorStop(0, p.color)
      grad.addColorStop(0.4, p.color + 'aa')
      grad.addColorStop(1, 'transparent')

      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(x, y, size, 0, Math.PI * 2)
      ctx.fill()

      ctx.restore()
    })

    // Scroll speed lines
    const velocity = scrollY - lastScrollYRef.current
    lastScrollYRef.current = scrollY

    if (Math.abs(velocity) > 3) {
      const speed = Math.min(Math.abs(velocity) / 8, 1)
      ctx.globalAlpha = speed * 0.12
      for (let i = 0; i < 4; i++) {
        const x = Math.random() * w
        const yBase = Math.random() * h
        const len = 20 + speed * 40
        const grad = ctx.createLinearGradient(0, yBase, 0, yBase + len)
        grad.addColorStop(0, ['#00ffff', '#ff00ff', '#00ff88'][i % 3])
        grad.addColorStop(1, 'transparent')
        ctx.strokeStyle = grad
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(x, yBase)
        ctx.lineTo(x, yBase + len)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }

    // Scanlines
    ctx.globalAlpha = 0.015
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = '#000'
      ctx.fillRect(0, y, w, 1)
    }
    ctx.globalAlpha = 1

    // Vignette
    const vig = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.9)
    vig.addColorStop(0, 'transparent')
    vig.addColorStop(1, 'rgba(0,0,0,0.5)')
    ctx.fillStyle = vig
    ctx.fillRect(0, 0, w, h)

    animationRef.current = requestAnimationFrame(render)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      initParticles()
      initGeoShapes()
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('mousemove', handleMouseMove, { passive: true })

    animationRef.current = requestAnimationFrame(render)

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('mousemove', handleMouseMove)
      cancelAnimationFrame(animationRef.current)
    }
  }, [handleScroll, render, initParticles, initGeoShapes])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: -1 }}
    />
  )
}
