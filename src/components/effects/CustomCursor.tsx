'use client'

import { useEffect, useState } from 'react'

export function CustomCursor() {
  const [position, setPosition] = useState({ x: -100, y: -100 })
  const [isVisible, setIsVisible] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return

    const updatePosition = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY })
      setIsVisible(true)
    }

    const handleMouseLeave = () => setIsVisible(false)
    const handleMouseEnter = () => setIsVisible(true)

    window.addEventListener('mousemove', updatePosition)
    window.addEventListener('mouseleave', handleMouseLeave)
    window.addEventListener('mouseenter', handleMouseEnter)

    return () => {
      window.removeEventListener('mousemove', updatePosition)
      window.removeEventListener('mouseleave', handleMouseLeave)
      window.removeEventListener('mouseenter', handleMouseEnter)
    }
  }, [mounted])

  if (!mounted) return null

  return (
    <div
      className="fixed pointer-events-none z-[9999]"
      style={{
        left: position.x,
        top: position.y,
        transform: 'translate(-50%, -50%)',
        opacity: isVisible ? 1 : 0,
        transition: 'opacity 0.2s ease',
      }}
    >
      {/* Blinking cursor ring */}
      <div
        className="w-6 h-6 rounded-full animate-cursorBlink"
        style={{
          background: 'transparent',
          border: '2px solid rgba(0,255,255,0.8)',
          boxShadow: '0 0 10px rgba(0,255,255,0.6), inset 0 0 10px rgba(0,255,255,0.3)',
        }}
      />
      <style jsx>{`
        @keyframes cursorBlink {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
            border-color: rgba(0,255,255,0.8);
          }
          50% {
            opacity: 0.3;
            transform: scale(0.8);
            border-color: rgba(0,255,255,0.3);
          }
        }
        .animate-cursorBlink {
          animation: cursorBlink 1s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}
