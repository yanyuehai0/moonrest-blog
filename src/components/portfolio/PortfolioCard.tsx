'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'

interface PortfolioCardProps {
  item: {
    id: string
    title: string
    slug: string
    description: string
    type: 'dev' | 'design'
    images: string[]
    tags: string[]
    demoUrl?: string | null
    repoUrl?: string | null
  }
}

export function PortfolioCard({ item }: PortfolioCardProps) {
  const [isFlipped, setIsFlipped] = useState(false)
  const [imageError, setImageError] = useState(false)

  return (
    <div
      className="relative h-72 cursor-pointer"
      style={{ perspective: '1000px' }}
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
    >
      <div
        className={`relative w-full h-full transition-transform duration-500`}
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
        }}
      >
        {/* Front */}
        <Card className={`absolute w-full h-full bg-card/50 border-pink-500/30 transition-all duration-300 group
          ${isFlipped ? 'opacity-0' : 'hover:border-pink-500/60 hover:shadow-[0_0_30px_rgba(236,72,153,0.4)]'}`}
        >
          {!imageError && item.images[0] ? (
            <div className="w-full h-40 overflow-hidden rounded-t-lg">
              <img
                src={item.images[0]}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={() => setImageError(true)}
              />
            </div>
          ) : (
            <div className="w-full h-40 bg-gradient-to-br from-pink-500/20 to-cyan-500/20 rounded-t-lg flex items-center justify-center">
              <span className="text-4xl">{item.type === 'dev' ? '</>' : '🎨'}</span>
            </div>
          )}
          <CardContent className="p-4">
            <h3 className="text-lg font-bold text-cyan-400 group-hover:text-pink-400 transition-colors line-clamp-1">
              {item.title}
            </h3>
            <p className="text-sm text-cyan-400/60 line-clamp-2 mt-1">{item.description}</p>
            <div className="flex flex-wrap gap-1 mt-2">
              {item.tags.slice(0, 3).map(tag => (
                <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400">
                  #{tag}
                </span>
              ))}
            </div>
          </CardContent>
          <div className="h-1 w-0 bg-gradient-to-r from-cyan-500 to-pink-500 group-hover:w-full transition-all duration-500" />
        </Card>

        {/* Back */}
        <Card className={`absolute w-full h-full bg-card/80 border-cyan-500/30 flex flex-col items-center justify-center p-6
          ${isFlipped ? 'opacity-100' : 'opacity-0'}`}
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <span className="text-5xl mb-4">{item.type === 'dev' ? '</>' : '🎨'}</span>
          <h3 className="text-xl font-bold text-center mb-2" style={{ textShadow: '0 0 10px #ec4899, 0 0 20px #ec4899' }}>{item.title}</h3>
          <p className="text-sm text-cyan-400/70 text-center mb-4">{item.type === 'dev' ? '开发项目' : '设计作品'}</p>
          <div className="flex gap-2">
            {item.demoUrl && (
              <a href={item.demoUrl} target="_blank" rel="noopener noreferrer"
                 className="px-3 py-1 text-sm bg-pink-500/20 text-pink-400 rounded hover:bg-pink-500/40 transition-colors">
                Demo
              </a>
            )}
            {item.repoUrl && (
              <a href={item.repoUrl} target="_blank" rel="noopener noreferrer"
                 className="px-3 py-1 text-sm bg-cyan-500/20 text-cyan-400 rounded hover:bg-cyan-500/40 transition-colors">
                Code
              </a>
            )}
            <Link href={`/portfolio/${item.slug}`}
                  className="px-3 py-1 text-sm bg-gradient-to-r from-pink-500 to-cyan-500 text-white rounded hover:opacity-90 transition-opacity">
              查看
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
