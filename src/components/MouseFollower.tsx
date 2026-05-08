'use client'

import { useEffect, useState, useRef } from 'react'

export function MouseFollower() {
  const [position, setPosition] = useState({ x: -100, y: -100 })
  const [isVisible, setIsVisible] = useState(false)
  const trailRef = useRef<{ x: number; y: number }[]>([])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY })
      setIsVisible(true)

      // Add to trail
      trailRef.current.push({ x: e.clientX, y: e.clientY })
      if (trailRef.current.length > 8) {
        trailRef.current.shift()
      }
    }

    const handleMouseLeave = () => {
      setIsVisible(false)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none z-[5] overflow-hidden">
      {/* Main glow */}
      <div
        className={`absolute transition-all duration-300 ease-out pointer-events-none ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          left: position.x - 150,
          top: position.y - 150,
          width: 300,
          height: 300,
          background: `radial-gradient(circle, rgba(0, 255, 255, 0.08) 0%, rgba(255, 0, 255, 0.05) 40%, transparent 70%)`,
        }}
      />

      {/* Secondary glow */}
      <div
        className={`absolute transition-all duration-500 ease-out pointer-events-none ${
          isVisible ? 'opacity-60' : 'opacity-0'
        }`}
        style={{
          left: position.x - 80,
          top: position.y - 80,
          width: 160,
          height: 160,
          background: `radial-gradient(circle, rgba(255, 0, 255, 0.1) 0%, transparent 70%)`,
        }}
      />

      {/* Trail effect */}
      {trailRef.current.map((pos, i) => {
        const opacity = ((i + 1) / trailRef.current.length) * 0.3
        const size = 20 + ((i + 1) / trailRef.current.length) * 30
        return (
          <div
            key={i}
            className="absolute rounded-full pointer-events-none"
            style={{
              left: pos.x - size / 2,
              top: pos.y - size / 2,
              width: size,
              height: size,
              background: `radial-gradient(circle, rgba(0, 255, 255, ${opacity}) 0%, transparent 70%)`,
              transition: 'all 0.1s ease-out',
            }}
          />
        )
      })}
    </div>
  )
}
