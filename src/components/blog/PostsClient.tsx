'use client'

import { useState, useRef, useEffect } from 'react'
import { PostCard } from '@/components/blog/PostCard'
import { AnimatedCounter } from '@/components/AnimatedCounter'
import { StaggeredItem } from '@/components/AnimatedSection'

interface Post {
  id: string
  title: string
  slug: string
  excerpt: string | null
  tags: string[]
  createdAt: Date
  lastReadAt?: Date | null
}

interface PostsClientProps {
  posts: Post[]
  allTags: string[]
}

export function PostsClient({ posts, allTags }: PostsClientProps) {
  const [tagFilter, setTagFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [showTagDropdown, setShowTagDropdown] = useState(false)
  const tagDropdownRef = useRef<HTMLDivElement>(null)

  const filteredPosts = posts.filter(post => {
    const matchesTag = tagFilter === 'all' || post.tags.includes(tagFilter)
    const matchesSearch = searchQuery === '' ||
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (post.excerpt && post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesTag && matchesSearch
  })

  const totalPosts = posts.length

  const filters = [
    { key: 'all', label: '全部', count: totalPosts },
    ...allTags.map(tag => ({
      key: tag,
      label: tag,
      count: posts.filter(p => p.tags.includes(tag)).length,
    })),
  ]

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (tagDropdownRef.current && !tagDropdownRef.current.contains(event.target as Node)) {
        setShowTagDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="min-h-screen pt-24 pb-16">
      {/* Toggle Button - outside sidebar, always visible */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className={`fixed top-1/2 -translate-y-1/2 z-50 w-8 h-16 flex items-center justify-center rounded-r-lg bg-gradient-to-r from-cyan-500/20 to-pink-500/20 border border-l-0 border-cyan-500/40 text-cyan-400 hover:from-cyan-500/30 hover:to-pink-500/30 transition-all duration-300 cursor-pointer shadow-lg shadow-cyan-500/20 ${
          sidebarOpen ? 'left-64' : 'left-0'
        }`}
        aria-label={sidebarOpen ? '收起筛选面板' : '展开筛选面板'}
      >
        <svg className={`w-4 h-4 transition-transform duration-300 ${sidebarOpen ? '' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <div className="container mx-auto px-6">
        <div className="flex gap-8">
          {/* Sidebar */}
          <aside
            className={`fixed left-0 top-24 h-[calc(100vh-6rem)] w-64 bg-[#0a0a0f]/95 backdrop-blur-sm border-r border-cyan-500/20 transition-all duration-300 z-30 overflow-y-auto ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-64'
            }`}
          >
            <div className="p-6 pt-8">
              {/* Search */}
              <div className="mb-8">
                <h3 className="text-sm font-bold text-cyan-400/70 mb-3 tracking-wider">搜索</h3>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="搜索文章..."
                    className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-cyan-500/30 text-white/80 placeholder:text-cyan-400/30 focus:outline-none focus:border-cyan-400/60 transition-colors"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-400/50 hover:text-cyan-400 cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* Tag Filter */}
              <div className="mb-8" ref={tagDropdownRef}>
                <h3 className="text-sm font-bold text-cyan-400/70 mb-3 tracking-wider">标签筛选</h3>
                <div className="relative">
                  <button
                    onClick={() => setShowTagDropdown(!showTagDropdown)}
                    className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-cyan-500/30 text-cyan-400/70 hover:bg-white/10 hover:border-cyan-400/50 transition-all duration-300 cursor-pointer flex items-center justify-between"
                  >
                    <span>{tagFilter === 'all' ? '全部标签' : tagFilter}</span>
                    <svg className={`w-4 h-4 transition-transform duration-200 ${showTagDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {showTagDropdown && (
                    <div className="absolute top-full mt-2 w-full py-2 rounded-lg bg-[#0a0a0f]/95 border border-cyan-500/30 shadow-xl shadow-cyan-500/10 z-50 max-h-64 overflow-y-auto">
                      {filters.map(f => (
                        <button
                          key={f.key}
                          onClick={() => {
                            setTagFilter(f.key)
                            setShowTagDropdown(false)
                          }}
                          className={`w-full px-4 py-2 text-left text-sm transition-all duration-200 cursor-pointer flex items-center justify-between ${
                            tagFilter === f.key
                              ? 'text-pink-400 bg-pink-500/10'
                              : 'text-cyan-400/70 hover:text-cyan-400 hover:bg-white/5'
                          }`}
                        >
                          <span>{f.label}</span>
                          <span className={`text-xs ${tagFilter === f.key ? 'text-pink-400/60' : 'text-cyan-400/40'}`}>
                            {f.count}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Active Filters */}
              {(searchQuery || tagFilter !== 'all') && (
                <div className="mb-8">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-cyan-400/70 tracking-wider">当前筛选</h3>
                    <button
                      onClick={() => {
                        setSearchQuery('')
                        setTagFilter('all')
                      }}
                      className="text-xs text-pink-400/60 hover:text-pink-400 cursor-pointer"
                    >
                      清除全部
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {searchQuery && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-cyan-500/20 text-cyan-400 text-xs">
                        {searchQuery}
                        <button onClick={() => setSearchQuery('')} className="cursor-pointer">×</button>
                      </span>
                    )}
                    {tagFilter !== 'all' && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-pink-500/20 text-pink-400 text-xs">
                        {tagFilter}
                        <button onClick={() => setTagFilter('all')} className="cursor-pointer">×</button>
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Stats */}
              <div className="pt-4 border-t border-cyan-500/10">
                <div className="text-center">
                  <div className="text-4xl font-bold text-pink-400 mb-1">
                    <AnimatedCounter value={filteredPosts.length} />
                  </div>
                  <div className="text-cyan-400/50 text-sm">篇文章</div>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-72' : ''}`}>
            {/* Page Title */}
            <div className="text-center mb-12">
              <h1 className="text-6xl md:text-7xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                ARTICLES
              </h1>
              <p className="text-cyan-400/60 text-lg">文章 / 技术分享</p>
            </div>

            {/* Posts Grid */}
            <div className="flex items-center gap-4 mb-8">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
              <h2 className="text-xl font-bold text-cyan-400 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
                {tagFilter === 'all' ? '全部文章' : tagFilter}
                {searchQuery && <span className="text-pink-400">: {searchQuery}</span>}
              </h2>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
            </div>

            {filteredPosts.length === 0 ? (
              <div className="text-center py-20">
                <svg className="w-16 h-16 mx-auto text-cyan-400/30 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
                <p className="text-cyan-400/40 text-lg">暂无文章</p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredPosts.map((post, index) => (
                  <StaggeredItem key={post.id} index={index} baseDelay={80}>
                    <PostCard post={post} />
                  </StaggeredItem>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}