'use client'

import { useEffect, useRef, useState, useCallback } from 'react'

interface TrailDot {
  x: number
  y: number
  size: number
  opacity: number
}

type CursorMode = 'default' | 'hovering' | 'clicking' | 'header'

export function MouseTracker() {
  const containerRef = useRef<HTMLDivElement>(null)
  const trailRef = useRef<TrailDot[]>([])
  const mouseRef = useRef({ x: -100, y: -100, visible: false })
  const modeRef = useRef<CursorMode>('default')
  const animationRef = useRef<number | undefined>(undefined)

  const handleMouseMove = useCallback((e: MouseEvent) => {
    mouseRef.current = { x: e.clientX, y: e.clientY, visible: true }

    // Detect special areas
    const target = e.target as HTMLElement
    const isInteractive = target.closest('a, button, [role="button"], .cursor-hover')
    const isHeader = target.closest('header, nav')

    if (isInteractive) {
      modeRef.current = 'hovering'
    } else if (isHeader) {
      modeRef.current = 'header'
    } else {
      modeRef.current = 'default'
    }

    // Reset trail on movement for fresh effect
    if (trailRef.current.length === 0) {
      for (let i = 0; i < 6; i++) {
        trailRef.current.push({
          x: e.clientX,
          y: e.clientY,
          size: 3 + i * 2,
          opacity: 0.5 - i * 0.07,
        })
      }
    }
  }, [])

  const handleMouseDown = useCallback(() => {
    modeRef.current = 'clicking'
    setTimeout(() => {
      if (modeRef.current === 'clicking') {
        modeRef.current = 'default'
      }
    }, 200)
  }, [])

  const handleMouseLeave = useCallback(() => {
    mouseRef.current.visible = false
  }, [])

  useEffect(() => {
    const updateTrail = () => {
      const mouse = mouseRef.current
      const trail = trailRef.current
      const mode = modeRef.current

      // Update trail positions
      for (let i = trail.length - 1; i >= 1; i--) {
        const current = trail[i]
        const target = trail[i - 1]
        const ease = 0.25 - i * 0.02
        current.x += (target.x - current.x) * ease
        current.y += (target.y - current.y) * ease
      }

      // First point follows mouse
      if (trail.length > 0) {
        const first = trail[0]
        first.x += (mouse.x - first.x) * 0.5
        first.y += (mouse.y - first.y) * 0.5
      }

      animationRef.current = requestAnimationFrame(updateTrail)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mousedown', handleMouseDown)
    document.body.addEventListener('mouseleave', handleMouseLeave)
    animationRef.current = requestAnimationFrame(updateTrail)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mousedown', handleMouseDown)
      document.body.removeEventListener('mouseleave', handleMouseLeave)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [handleMouseMove, handleMouseDown, handleMouseLeave])

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-30 overflow-hidden"
    >
      <MouseGlow mouseRef={mouseRef} modeRef={modeRef} />
      <TrailDots trailRef={trailRef} mouseRef={mouseRef} />
      <ClickRipple mouseRef={mouseRef} />
    </div>
  )
}

function MouseGlow({
  mouseRef,
  modeRef
}: {
  mouseRef: React.MutableRefObject<{ x: number; y: number; visible: boolean }>
  modeRef: React.MutableRefObject<CursorMode>
}) {
  const glowRef = useRef<HTMLDivElement>(null)
  const currentRef = useRef({ x: -100, y: -100 })

  useEffect(() => {
    let animationId: number

    const animate = () => {
      const target = mouseRef.current
      const mode = modeRef.current
      currentRef.current.x += (target.x - currentRef.current.x) * 0.2
      currentRef.current.y += (target.y - currentRef.current.y) * 0.2

      if (glowRef.current) {
        glowRef.current.style.transform = `translate(${currentRef.current.x}px, ${currentRef.current.y}px) translate(-50%, -50%)`

        // Mode-based styling
        let opacity = target.visible ? 1 : 0
        let scale = 1
        let hue = '270deg' // pink

        if (mode === 'hovering') {
          opacity *= 0.3
          scale = 0.5
        } else if (mode === 'clicking') {
          scale = 2
          hue = '180deg' // cyan
        } else if (mode === 'header') {
          hue = '300deg' // purple
          scale = 1.2
        }

        glowRef.current.style.opacity = String(opacity)
        glowRef.current.style.transform = `translate(${currentRef.current.x}px, ${currentRef.current.y}px) translate(-50%, -50%) scale(${scale})`
        glowRef.current.style.background = mode === 'clicking'
          ? 'radial-gradient(circle, rgba(6,182,212,0.9) 0%, rgba(236,72,153,0.6) 40%, transparent 70%)'
          : 'radial-gradient(circle, rgba(236,72,153,0.8) 0%, rgba(6,182,212,0.5) 40%, transparent 70%)'
      }

      animationId = requestAnimationFrame(animate)
    }

    animationId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationId)
  }, [mouseRef, modeRef])

  if (!mouseRef.current.visible) return null

  return (
    <div
      ref={glowRef}
      className="absolute w-16 h-16 rounded-full transition-all duration-150"
      style={{
        left: 0,
        top: 0,
        opacity: 0,
        background: 'radial-gradient(circle, rgba(236,72,153,0.8) 0%, rgba(6,182,212,0.5) 40%, transparent 70%)',
        boxShadow: '0 0 25px rgba(236,72,153,0.6), 0 0 50px rgba(6,182,212,0.4)',
        filter: 'blur(4px)',
      }}
    />
  )
}

function TrailDots({
  trailRef,
  mouseRef
}: {
  trailRef: React.MutableRefObject<TrailDot[]>
  mouseRef: React.MutableRefObject<{ x: number; y: number; visible: boolean }>
}) {
  const dotsRef = useRef<HTMLDivElement[]>([])

  useEffect(() => {
    let animationId: number

    const updateDots = () => {
      const trail = trailRef.current
      const mouse = mouseRef.current

      dotsRef.current.forEach((dot, i) => {
        if (!dot) return
        const data = trail[i]
        if (data) {
          dot.style.transform = `translate(${data.x}px, ${data.y}px) translate(-50%, -50%)`
          dot.style.opacity = String(data.opacity * (mouse.visible ? 1 : 0))
          dot.style.width = `${data.size}px`
          dot.style.height = `${data.size}px`
        } else {
          dot.style.opacity = '0'
        }
      })

      animationId = requestAnimationFrame(updateDots)
    }

    animationId = requestAnimationFrame(updateDots)
    return () => cancelAnimationFrame(animationId)
  }, [trailRef, mouseRef])

  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          ref={(el) => { if (el) dotsRef.current[i] = el }}
          className="absolute rounded-full"
          style={{
            width: '3px',
            height: '3px',
            left: 0,
            top: 0,
            background: i % 2 === 0 ? '#ec4899' : '#06b6d4',
            boxShadow: i % 2 === 0
              ? '0 0 8px rgba(236,72,153,0.9)'
              : '0 0 8px rgba(6,182,212,0.9)',
            opacity: 0,
          }}
        />
      ))}
    </>
  )
}

function ClickRipple({
  mouseRef
}: {
  mouseRef: React.MutableRefObject<{ x: number; y: number; visible: boolean }>
}) {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([])
  const idRef = useRef(0)

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const id = idRef.current++
      setRipples(prev => [...prev, { id, x: e.clientX, y: e.clientY }])
      setTimeout(() => {
        setRipples(prev => prev.filter(r => r.id !== id))
      }, 600)
    }

    window.addEventListener('click', handleClick)
    return () => window.removeEventListener('click', handleClick)
  }, [])

  return (
    <>
      {ripples.map(ripple => (
        <div
          key={ripple.id}
          className="absolute rounded-full pointer-events-none animate-ripple"
          style={{
            left: ripple.x,
            top: ripple.y,
            transform: 'translate(-50%, -50%)',
            width: '80px',
            height: '80px',
            background: 'radial-gradient(circle, rgba(236,72,153,0.4) 0%, rgba(6,182,212,0.2) 50%, transparent 70%)',
            boxShadow: '0 0 30px rgba(236,72,153,0.5)',
          }}
        />
      ))}
    </>
  )
}