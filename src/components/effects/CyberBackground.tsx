'use client'

import { useEffect, useRef } from 'react'

export function CyberBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    let scrollY = 0

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resize()
    window.addEventListener('resize', resize)

    // City buildings
    const buildings: { x: number; w: number; h: number; color: string }[] = []
    for (let i = 0; i < 30; i++) {
      buildings.push({
        x: (i / 30) * canvas.width + Math.random() * 50,
        w: 40 + Math.random() * 80,
        h: 100 + Math.random() * 200,
        color: `rgba(${20 + Math.random() * 20}, ${20 + Math.random() * 20}, ${40 + Math.random() * 20}, 0.8)`,
      })
    }

    // Neon signs
    const neonSigns: { x: number; y: number; text: string; color: string }[] = []
    for (let i = 0; i < 8; i++) {
      neonSigns.push({
        x: Math.random() * canvas.width,
        y: 100 + Math.random() * 200,
        text: ['CYBER', 'NEON', 'GRID', '2088', 'SYS'][i % 5],
        color: Math.random() > 0.5 ? '#ec4899' : '#06b6d4',
      })
    }

    const draw = () => {
      // Sky gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
      gradient.addColorStop(0, '#0a0a0f')
      gradient.addColorStop(0.5, '#1a0a20')
      gradient.addColorStop(1, '#0a0a0f')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Stars
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
      for (let i = 0; i < 50; i++) {
        const x = (i * 137.5) % canvas.width
        const y = (i * 73.7) % (canvas.height * 0.4)
        ctx.beginPath()
        ctx.arc(x, y, 0.5 + Math.random(), 0, Math.PI * 2)
        ctx.fill()
      }

      // Buildings
      buildings.forEach(b => {
        const y = canvas.height - b.h + scrollY * 0.3
        ctx.fillStyle = b.color
        ctx.fillRect(b.x, y, b.w, b.h)

        // Windows
        ctx.fillStyle = 'rgba(255, 200, 100, 0.3)'
        for (let wy = y + 10; wy < y + b.h - 10; wy += 15) {
          for (let wx = b.x + 5; wx < b.x + b.w - 5; wx += 12) {
            if (Math.random() > 0.3) {
              ctx.fillRect(wx, wy, 6, 8)
            }
          }
        }
      })

      // Neon signs with glow
      neonSigns.forEach(sign => {
        ctx.font = 'bold 16px monospace'
        ctx.fillStyle = sign.color
        ctx.shadowColor = sign.color
        ctx.shadowBlur = 20
        ctx.fillText(sign.text, sign.x, sign.y + scrollY * 0.5)
        ctx.shadowBlur = 0
      })

      // Floating particles
      ctx.fillStyle = 'rgba(6, 182, 212, 0.5)'
      for (let i = 0; i < 20; i++) {
        const x = (Date.now() * 0.01 + i * 100) % canvas.width
        const y = (Math.sin(Date.now() * 0.001 + i) * 50 + i * 30) % canvas.height
        ctx.beginPath()
        ctx.arc(x, y, 2, 0, Math.PI * 2)
        ctx.fill()
      }

      animationId = requestAnimationFrame(draw)
    }

    const handleScroll = () => {
      scrollY = window.scrollY
    }

    window.addEventListener('scroll', handleScroll)
    draw()

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-50 pointer-events-none"
      style={{ opacity: 0.6 }}
    />
  )
}