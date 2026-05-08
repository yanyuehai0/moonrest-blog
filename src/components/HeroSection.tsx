'use client'

import { useEffect, useRef, useState } from 'react'
import { useTypingEffect } from '@/hooks/useTypingEffect'

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null)
  const [scrollY, setScrollY] = useState(0)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const { displayText: typingText, isTyping } = useTypingEffect(
    '全栈开发者的数字世界',
    80,
    40,
    2000,
    800
  )

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY)
    }

    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX - window.innerWidth / 2) / window.innerWidth,
        y: (e.clientY - window.innerHeight / 2) / window.innerHeight,
      })
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('mousemove', handleMouseMove, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  // Differential parallax offsets
  const bgOffset = scrollY * 0.3
  const titleOffset = scrollY * 0.5
  const subtitleOffset = scrollY * 0.7
  const buttonsOffset = scrollY * 0.9

  // 3D tilt for avatar
  const tiltX = mousePos.y * 15
  const tiltY = -mousePos.x * 15

  // Light sweep position
  const lightX = ((mousePos.x + 1) / 2) * 100

  return (
    <section ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Layer - slowest */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ transform: `translateY(${bgOffset}px)` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 via-transparent to-transparent" />
      </div>

      {/* Ambient light that follows mouse */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20 transition-all duration-1000 ease-out"
        style={{
          background: `radial-gradient(ellipse at ${lightX}% 40%, rgba(0, 255, 255, 0.2) 0%, transparent 50%)`,
        }}
      />

      {/* Floating particles decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {mounted && [...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-cyan-400/50"
            style={{
              left: `${(i * 17 + 23) % 100}%`,
              top: `${(i * 37 + 11) % 100}%`,
              animation: `float ${3 + (i % 4)}s ease-in-out infinite`,
              animationDelay: `${(i % 5) * 0.4}s`,
              opacity: 0.3 + (i % 5) * 0.1,
            }}
          />
        ))}
      </div>

      {/* Main content */}
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        {/* Avatar with rotating 270-degree gradient arc */}
        <div
          className="relative w-48 h-48 mx-auto mb-10"
        >
          {/* Ambient glow behind avatar */}
          <div
            className="absolute inset-[-30px] rounded-full opacity-50 blur-2xl"
            style={{
              background: 'radial-gradient(circle, rgba(0, 255, 255, 0.5) 0%, rgba(100, 0, 255, 0.3) 50%, transparent 70%)',
            }}
          />

          {/* 270-degree rotating gradient arc */}
          <div
            className="absolute inset-0 rounded-full animate-spin"
            style={{
              background: 'conic-gradient(from -45deg, transparent 0deg, #0ff 30deg, #0af 60deg, #f0f 90deg, #f0a 120deg, #f0f 150deg, #a0f 180deg, #f0f 210deg, #0ff 240deg, transparent 270deg)',
              animation: 'spin 2s linear infinite',
            }}
          />

          {/* Inner dark layer */}
          <div
            className="absolute inset-[4px] rounded-full"
            style={{
              background: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%)',
            }}
          />

          {/* Avatar inner with gradient border */}
          <div
            className="absolute inset-[7px] rounded-full"
            style={{
              background: 'linear-gradient(135deg, #0ff 0%, #f0f 50%, #00f 100%)',
              padding: '2px',
            }}
          >
            {/* Avatar face */}
            <div
              className="w-full h-full rounded-full flex items-center justify-center"
              style={{
                background: 'linear-gradient(180deg, #1a1a2e 0%, #0a0a0f 100%)',
              }}
            >
              <span
                className="text-6xl font-bold"
                style={{
                  background: 'linear-gradient(135deg, #0ff, #f0f)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 0 12px rgba(0, 255, 255, 0.5))',
                }}
              >
                M
              </span>
            </div>
          </div>
        </div>

        {/* Tag line */}
        <div
          className={`mb-6 inline-block px-5 py-1.5 border border-cyan-500/30 rounded-full text-cyan-400/70 text-sm tracking-wider transition-all duration-700 ${
            mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{ transitionDelay: mounted ? '100ms' : '0ms' }}
        >
          Full Stack Developer
        </div>

        {/* Gradient flowing text title */}
        <h1
          className={`text-5xl md:text-7xl lg:text-8xl font-bold mb-6 relative transition-all duration-700 ${
            mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
          style={{ transitionDelay: mounted ? '200ms' : '0ms' }}
        >
          <span
            className="relative"
            style={{
              background: 'linear-gradient(90deg, #0ff, #fff, #f0f, #fff, #0ff)',
              backgroundSize: '200% 100%',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              animation: 'titleGradient 3s linear infinite',
              textShadow: 'none',
              filter: 'drop-shadow(0 0 20px rgba(0,255,255,0.8)) drop-shadow(0 0 40px rgba(255,0,255,0.4))',
            }}
          >
            Moonrest
          </span>
        </h1>

        {/* Subtitle with typing effect */}
        <p
          className={`text-lg md:text-2xl text-cyan-400/80 mb-10 max-w-xl mx-auto leading-relaxed ${
            mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
          style={{ transitionDelay: mounted ? '400ms' : '0ms', minHeight: '2.5rem' }}
        >
          {typingText || ' '}
          {isTyping && <span className="inline-block w-0.5 h-5 bg-cyan-400/80 ml-1 animate-blink" />}
        </p>

        {/* Buttons */}
        <div
          className={`flex flex-col sm:flex-row gap-4 justify-center transition-all duration-700 ${
            mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
          style={{ transitionDelay: mounted ? '600ms' : '0ms' }}
        >
          <a
            href="/posts"
            className="group px-8 py-3.5 bg-gradient-to-r from-cyan-500 to-pink-500 rounded-lg font-semibold text-white hover:opacity-90 transition-all duration-200 cursor-pointer relative overflow-hidden"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
            <span className="relative">阅读文章</span>
          </a>
          <a
            href="/portfolio"
            className="group px-8 py-3.5 border border-cyan-500/50 rounded-lg font-semibold text-cyan-400 hover:bg-cyan-500/10 hover:border-cyan-400 transition-all duration-200 cursor-pointer relative overflow-hidden"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
            <span className="relative">查看作品</span>
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        className={`absolute bottom-8 left-1/2 -translate-x-1/2 transition-all duration-700 ${
          mounted ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ transitionDelay: mounted ? '1000ms' : '0ms' }}
      >
        <div className="w-6 h-10 border-2 border-cyan-500/40 rounded-full flex justify-center pt-2 relative overflow-hidden">
          <div
            className="w-1.5 h-1.5 bg-cyan-400/60 rounded-full"
            style={{
              animation: 'scrollBounce 1.5s ease-in-out infinite',
            }}
          />
        </div>
      </div>

      {/* Bottom gradient line */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes titleGradient {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        @keyframes scrollBounce {
          0%, 100% { transform: translateY(0); opacity: 1; }
          50% { transform: translateY(6px); opacity: 0.5; }
        }
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
        .animate-blink {
          animation: blink 1s step-end infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes gradientShift {
          0%, 100% {
            filter: hue-rotate(0deg) saturate(1);
          }
          50% {
            filter: hue-rotate(60deg) saturate(1.3);
          }
        }
        .perspective-1000 {
          perspective: 1000px;
        }
      `}</style>
    </section>
  )
}
