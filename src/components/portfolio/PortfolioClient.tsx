'use client'

import { useState } from 'react'
import { PortfolioCard } from '@/components/portfolio/PortfolioCard'
import { AnimatedCounter } from '@/components/AnimatedCounter'
import { StaggeredItem } from '@/components/AnimatedSection'

interface PortfolioItem {
  id: string
  title: string
  slug: string
  description: string
  type: 'dev' | 'design'
  images: string[]
  tags: string[]
  techStack?: string[]
  demoUrl?: string | null
  repoUrl?: string | null
  featured: boolean
}

interface PortfolioClientProps {
  items: PortfolioItem[]
}

export function PortfolioClient({ items }: PortfolioClientProps) {
  const [filter, setFilter] = useState<'all' | 'dev' | 'design'>('all')

  const featuredItems = items.filter(item => item.featured)
  const filteredItems = filter === 'all' ? items : items.filter(item => item.type === filter)
  const devCount = items.filter(item => item.type === 'dev').length
  const designCount = items.filter(item => item.type === 'design').length

  const filters = [
    { key: 'all' as const, label: '全部', count: items.length },
    { key: 'dev' as const, label: '开发', count: devCount },
    { key: 'design' as const, label: '设计', count: designCount },
  ]

  return (
    <div className="min-h-screen pt-24 pb-16">
      {/* Header Section */}
      <section className="container mx-auto px-6 mb-16">
        {/* Page Title */}
        <div className="text-center mb-12">
          <h1 className="text-6xl md:text-7xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
            PORTFOLIO
          </h1>
          <p className="text-cyan-400/60 text-lg">作品集 / 创意展示</p>
        </div>

        {/* Stats Section with animated borders */}
        <div className="relative max-w-2xl mx-auto mb-12 p-6 rounded-2xl bg-gradient-to-r from-cyan-500/5 via-pink-500/5 to-purple-500/5 border border-cyan-500/20">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-500/10 to-pink-500/10 blur-xl -z-10" />
          <div className="flex justify-center items-center gap-6 md:gap-16">
            <div className="text-center group">
              <div className="text-5xl md:text-6xl font-bold text-pink-400 mb-1 group-hover:scale-110 transition-transform duration-300">
                <AnimatedCounter value={items.length} />
              </div>
              <div className="text-cyan-400/50 text-sm tracking-wider">总项目</div>
            </div>
            <div className="w-px h-16 bg-gradient-to-b from-transparent via-cyan-500/30 to-transparent" />
            <div className="text-center group">
              <div className="text-5xl md:text-6xl font-bold text-cyan-400 mb-1 group-hover:scale-110 transition-transform duration-300">
                <AnimatedCounter value={devCount} />
              </div>
              <div className="text-cyan-400/50 text-sm tracking-wider">开发</div>
            </div>
            <div className="w-px h-16 bg-gradient-to-b from-transparent via-pink-500/30 to-transparent" />
            <div className="text-center group">
              <div className="text-5xl md:text-6xl font-bold text-purple-400 mb-1 group-hover:scale-110 transition-transform duration-300">
                <AnimatedCounter value={designCount} />
              </div>
              <div className="text-cyan-400/50 text-sm tracking-wider">设计</div>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex justify-center">
          <div className="inline-flex gap-1 p-1.5 rounded-xl bg-white/5 border border-cyan-500/20">
            {filters.map(f => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 cursor-pointer ${
                  filter === f.key
                    ? 'bg-gradient-to-r from-cyan-500 to-pink-500 text-white shadow-lg shadow-cyan-500/25'
                    : 'text-cyan-400/70 hover:text-cyan-400 hover:bg-white/5'
                }`}
              >
                {f.label}
                <span className={`ml-1.5 text-xs ${filter === f.key ? 'text-white/70' : 'text-cyan-400/40'}`}>
                  {f.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Section */}
      {filter === 'all' && featuredItems.length > 0 && (
        <section className="container mx-auto px-6 mb-16">
          <div className="flex items-center gap-4 mb-8">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-pink-500/50 to-transparent" />
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
              <h2 className="text-xl font-bold text-pink-400">精选作品</h2>
            </div>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-pink-500/50 to-transparent" />
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredItems.map((item, index) => (
              <StaggeredItem key={item.id} index={index} baseDelay={100}>
                <div className="relative group h-full">
                  <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 via-pink-500 to-purple-500 rounded-2xl opacity-60 group-hover:opacity-100 transition-opacity duration-500 blur-sm" />
                  <div className="relative h-full bg-[#0a0a0f] rounded-2xl overflow-hidden border border-cyan-500/20 group-hover:border-pink-500/40 transition-all duration-500">
                    {item.images[0] && (
                      <div className="relative h-56 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-transparent to-transparent z-10" />
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex items-center gap-2 mb-3">
                        <span className={`px-3 py-1 text-xs rounded-full font-medium ${
                          item.type === 'dev'
                            ? 'bg-pink-500/20 text-pink-400 border border-pink-500/30'
                            : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                        }`}>
                          {item.type === 'dev' ? '开发' : '设计'}
                        </span>
                        <span className="text-xs text-pink-400/60 flex items-center gap-1">
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          Featured
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-white/90 mb-2 group-hover:text-cyan-400 transition-colors duration-300">{item.title}</h3>
                      <p className="text-cyan-400/50 text-sm line-clamp-2 mb-4">{item.description}</p>
                      {item.techStack && (
                        <div className="flex flex-wrap gap-2">
                          {item.techStack.slice(0, 4).map((tech) => (
                            <span key={tech} className="text-xs px-2.5 py-1 rounded-full bg-white/5 text-cyan-400/70 border border-cyan-500/20">
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </StaggeredItem>
            ))}
          </div>
        </section>
      )}

      {/* All Items Grid */}
      <section className="container mx-auto px-6">
        <div className="flex items-center gap-4 mb-8">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
          <h2 className="text-xl font-bold text-cyan-400 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            {filter === 'all' ? '全部作品' : filter === 'dev' ? '开发项目' : '设计作品'}
          </h2>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
        </div>

        {filteredItems.length === 0 ? (
          <div className="text-center py-20">
            <svg className="w-16 h-16 mx-auto text-cyan-400/30 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p className="text-cyan-400/40 text-lg">暂无作品</p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <PortfolioCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}