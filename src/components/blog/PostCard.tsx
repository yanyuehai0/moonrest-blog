'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

interface PostCardProps {
  post: {
    id: string
    title: string
    slug: string
    excerpt: string | null
    createdAt: Date | string
    tags?: string[]
    content?: string
    readingTime?: number
  }
}

function useTypewriter(text: string, speed: number = 30, startOnHover: boolean = false) {
  const [displayed, setDisplayed] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const indexRef = useRef(0)
  const intervalRef = useRef<NodeJS.Timeout>()

  useEffect(() => {
    if (!text) return

    if (startOnHover && !isTyping) {
      setDisplayed('')
      indexRef.current = 0
      return
    }

    if (!startOnHover && displayed === '' && text) {
      setIsTyping(true)
      indexRef.current = 0
    }

    if (isTyping && indexRef.current < text.length) {
      intervalRef.current = setInterval(() => {
        if (indexRef.current < text.length) {
          setDisplayed(text.slice(0, indexRef.current + 1))
          indexRef.current++
        } else {
          if (intervalRef.current) clearInterval(intervalRef.current)
          setIsTyping(false)
        }
      }, speed)
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [text, speed, startOnHover, isTyping, displayed])

  const start = () => {
    if (displayed === text) return
    setIsTyping(true)
  }

  const reset = () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    setDisplayed('')
    indexRef.current = 0
    setIsTyping(false)
  }

  return { displayed, isTyping, start, reset }
}

export function PostCard({ post }: PostCardProps) {
  const date = typeof post.createdAt === 'string' ? new Date(post.createdAt) : post.createdAt
  const formattedDate = date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const [isHovered, setIsHovered] = useState(false)

  const tags = post.tags || []

  // Typewriter for a tech tagline
  const techTagline = post.excerpt || '探索无限可能的技术世界'
  const { displayed: tagline, start: startTagline, reset: resetTagline } = useTypewriter(techTagline, 40, true)

  // Reading time from props (stored in DB) or calculate fallback
  const contentLength = post.content ? post.content.split(' ').length : 0
  const storedReadTime = post.readingTime
  const calculatedReadTime = Math.max(1, Math.ceil(contentLength / 200))
  const readTime = storedReadTime || calculatedReadTime

  return (
    <Link href={`/posts/${post.slug}`}>
      <div
        className={`relative h-full cursor-pointer transition-all duration-300 ${isHovered ? '-translate-y-2' : ''}`}
        onMouseEnter={() => {
          setIsHovered(true)
          startTagline()
        }}
        onMouseLeave={() => {
          setIsHovered(false)
          resetTagline()
        }}
      >
        <Card
          className={`h-full bg-card/60 border-pink-500/20 transition-all duration-300 relative overflow-hidden
            ${isHovered ? 'border-pink-500/50 shadow-[0_0_30px_rgba(236,72,153,0.4)]' : ''}`}
        >
          <CardHeader>
            <CardTitle
              className={`line-clamp-2 text-lg transition-colors duration-300 ${isHovered ? 'text-cyan-400' : 'text-cyan-400/80'}`}
            >
              {post.title}
            </CardTitle>
            <div className="flex items-center gap-3 text-xs">
              <CardDescription className="text-pink-400/50">{formattedDate}</CardDescription>
              <span className="text-cyan-400/30">|</span>
              <span className="text-cyan-400/50">{readTime} 分钟阅读</span>
            </div>
          </CardHeader>

          <CardContent>
            <p className="text-sm text-cyan-400/60 min-h-[3rem]">
              {tagline}
              {isHovered && <span className="animate-pulse">▋</span>}
            </p>
          </CardContent>

          {tags.length > 0 && (
            <div className="px-6 pb-2 flex flex-wrap gap-1">
              {tags.slice(0, 3).map(tag => (
                <span
                  key={tag}
                  className="text-xs px-2 py-0.5 rounded-full bg-pink-500/10 text-pink-400 border border-pink-500/20"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Hover stats */}
          <div className={`absolute bottom-4 right-4 transition-all duration-300 ${isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'}`}>
            <div className="flex items-center gap-2 text-xs text-cyan-400/40">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span>查看全文</span>
            </div>
          </div>

          {/* Bottom gradient line */}
          <div
            className={`absolute bottom-0 left-0 right-0 h-1 transition-all duration-500 ${isHovered ? 'opacity-100' : 'opacity-0'}`}
            style={{
              background: 'linear-gradient(90deg, #06b6d4, #ec4899)',
              boxShadow: '0 0 15px rgba(236,72,153,0.8)',
            }}
          />

          {/* Left accent line */}
          {/* <div
            className={`absolute top-4 bottom-4 left-0 w-1 transition-all duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}
            style={{
              background: 'linear-gradient(180deg, #06b6d4, #ec4899)',
              boxShadow: '0 0 10px rgba(6,182,212,0.6)',
            }}
          /> */}
        </Card>
      </div>
    </Link>
  )
}