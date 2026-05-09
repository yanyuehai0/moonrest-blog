'use client'

import { useState, useEffect, useCallback } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import { useSearch } from '@/hooks/useSearch'

interface SearchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const { query, setQuery, results, loading } = useSearch()
  const [selectedIndex, setSelectedIndex] = useState(0)

  const allResults = results ? [...results.posts, ...results.portfolio] : []

  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!results) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(prev => Math.min(prev + 1, allResults.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(prev => Math.max(prev - 1, 0))
    } else if (e.key === 'Enter' && allResults[selectedIndex]) {
      e.preventDefault()
      const item = allResults[selectedIndex]
      const href = item.hasOwnProperty('excerpt') ? `/posts/${(item as any).slug}` : `/portfolio/${(item as any).slug}`
      window.location.href = href
      onOpenChange(false)
    }
  }, [results, selectedIndex, allResults, onOpenChange])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 gap-0 max-w-2xl overflow-hidden" onKeyDown={handleKeyDown}>
        {/* Visually hidden title for screen readers */}
        <DialogTitle className="sr-only">搜索文章和作品</DialogTitle>

        {/* Search Header */}
        <div className="p-4 border-b border-cyan-500/20 bg-gradient-to-r from-cyan-500/5 to-pink-500/5">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-cyan-400/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <Input
              placeholder="搜索文章和作品..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 bg-white/5 border-cyan-500/30 text-white placeholder:text-cyan-400/40 focus:border-cyan-400/60 transition-all duration-200 text-lg"
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-400/40 hover:text-cyan-400 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto">
          {loading && (
            <div className="flex items-center justify-center gap-2 p-8 text-cyan-400/50">
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>搜索中...</span>
            </div>
          )}

          {!loading && query && results && allResults.length === 0 && (
            <div className="flex flex-col items-center justify-center p-8 text-cyan-400/40">
              <svg className="w-12 h-12 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p>未找到 "{query}" 相关内容</p>
            </div>
          )}

          {results && allResults.length > 0 && (
            <>
              {results.posts.length > 0 && (
                <div className="p-2">
                  <h3 className="text-xs font-bold text-pink-400 uppercase px-3 py-2 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                    </svg>
                    文章
                  </h3>
                  {results.posts.map((post, index) => (
                    <Link
                      key={post.id}
                      href={`/posts/${post.slug}`}
                      onClick={() => onOpenChange(false)}
                      className={`block px-3 py-2 rounded-lg transition-all duration-200 cursor-pointer ${
                        index === selectedIndex
                          ? 'bg-cyan-500/20 border border-cyan-500/30'
                          : 'hover:bg-pink-500/10 border border-transparent'
                      }`}
                    >
                      <div className="font-medium text-white">{post.title}</div>
                      {post.excerpt && (
                        <div className="text-sm text-cyan-400/50 line-clamp-1 mt-0.5">{post.excerpt}</div>
                      )}
                    </Link>
                  ))}
                </div>
              )}

              {results.portfolio.length > 0 && (
                <div className="p-2 border-t border-cyan-500/10">
                  <h3 className="text-xs font-bold text-cyan-400 uppercase px-3 py-2 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    作品
                  </h3>
                  {results.portfolio.map((item, index) => (
                    <Link
                      key={item.id}
                      href={`/portfolio/${item.slug}`}
                      onClick={() => onOpenChange(false)}
                      className={`block px-3 py-2 rounded-lg transition-all duration-200 cursor-pointer ${
                        index + results.posts.length === selectedIndex
                          ? 'bg-pink-500/20 border border-pink-500/30'
                          : 'hover:bg-cyan-500/10 border border-transparent'
                      }`}
                    >
                      <div className="font-medium text-white">{item.title}</div>
                      <div className="text-sm text-pink-400/50 line-clamp-1 mt-0.5">{item.description}</div>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}

          {!query && (
            <div className="p-8 text-center text-cyan-400/30">
              <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <p className="text-sm">输入关键词搜索文章和作品</p>
            </div>
          )}
        </div>

        {/* Footer hint */}
        <div className="px-4 py-3 border-t border-cyan-500/10 bg-white/2 flex items-center justify-between text-xs text-cyan-400/30">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10">↑</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10">↓</kbd>
              导航
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10">Enter</kbd>
              选择
            </span>
          </div>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10">Esc</kbd>
            关闭
          </span>
        </div>
      </DialogContent>
    </Dialog>
  )
}