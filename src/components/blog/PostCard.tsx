import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useState } from 'react'

interface PostCardProps {
  post: {
    id: string
    title: string
    slug: string
    excerpt: string | null
    createdAt: Date | string
    tags?: string[]
  }
}

export function PostCard({ post }: PostCardProps) {
  const date = typeof post.createdAt === 'string' ? new Date(post.createdAt) : post.createdAt
  const formattedDate = date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const [isHovered, setIsHovered] = useState(false)
  const [isGlitching, setIsGlitching] = useState(false)

  const handleMouseEnter = () => {
    setIsHovered(true)
    setIsGlitching(true)
    setTimeout(() => setIsGlitching(false), 300)
  }

  const tags = post.tags || []

  return (
    <Link href={`/posts/${post.slug}`}>
      <div
        className={`relative h-full transition-transform duration-300 ${isHovered ? 'translate-y-[-4px]' : ''}`}
        style={{ perspective: '1000px' }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={() => { setIsHovered(false); setIsGlitching(false) }}
      >
        <Card className={`h-full bg-card/50 border-pink-500/20 transition-all duration-300 relative overflow-hidden
          ${isHovered ? 'border-pink-500/50 shadow-[0_0_30px_rgba(236,72,153,0.4)]' : ''}`}
        >
          <CardHeader>
            <CardTitle className={`line-clamp-2 text-lg transition-colors duration-200 ${isGlitching ? 'animate-pulse' : ''} ${isHovered ? 'text-pink-400' : 'text-cyan-400'}`}>
              {post.title}
            </CardTitle>
            <CardDescription className="text-cyan-400/60">{formattedDate}</CardDescription>
          </CardHeader>

          {post.excerpt && (
            <CardContent>
              <p className="line-clamp-3 text-sm text-cyan-400/70 group-hover:text-cyan-400 transition-colors duration-200">
                {post.excerpt}
              </p>
            </CardContent>
          )}

          {tags.length > 0 && (
            <div className="px-6 pb-2 flex flex-wrap gap-1">
              {tags.slice(0, 3).map(tag => (
                <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-pink-500/10 text-pink-400 border border-pink-500/20">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Neon progress bar */}
          <div className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r from-cyan-500 via-pink-500 to-cyan-500 transition-all duration-500 ${isHovered ? 'w-full' : 'w-0'}`} />

          {/* Corner accents */}
          <div className={`absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-pink-500/30 transition-all duration-300 ${isHovered ? 'border-pink-500/60' : ''}`} />
          <div className={`absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-cyan-500/30 transition-all duration-300 ${isHovered ? 'border-cyan-500/60' : ''}`} />
        </Card>
      </div>
    </Link>
  )
}