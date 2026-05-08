'use client'

import { useState } from 'react'
import { useSearch } from '@/hooks/useSearch'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import Link from 'next/link'

interface SearchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const { query, setQuery, results, loading } = useSearch()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-pink-500/30 p-0 gap-0 max-w-2xl">
        <div className="p-4 border-b border-cyan-500/20">
          <Input
            placeholder="搜索文章和作品..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="bg-transparent border-cyan-500/30 text-cyan-400 placeholder:text-cyan-400/40 focus-visible:ring-cyan-500"
            autoFocus
          />
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {loading && (
            <div className="p-4 text-center text-cyan-400/50">搜索中...</div>
          )}

          {!loading && query && !results && (
            <div className="p-4 text-center text-cyan-400/50">未找到结果</div>
          )}

          {results && (
            <>
              {results.posts.length > 0 && (
                <div className="p-2">
                  <h3 className="text-xs font-bold text-pink-400 uppercase px-2 mb-2">文章</h3>
                  {results.posts.map(post => (
                    <Link
                      key={post.id}
                      href={`/posts/${post.slug}`}
                      onClick={() => onOpenChange(false)}
                      className="block p-2 rounded hover:bg-pink-500/10 transition-colors"
                    >
                      <div className="font-medium text-cyan-400">{post.title}</div>
                      {post.excerpt && (
                        <div className="text-sm text-cyan-400/50 line-clamp-1">{post.excerpt}</div>
                      )}
                    </Link>
                  ))}
                </div>
              )}

              {results.portfolio.length > 0 && (
                <div className="p-2 border-t border-cyan-500/10">
                  <h3 className="text-xs font-bold text-cyan-400 uppercase px-2 mb-2">作品</h3>
                  {results.portfolio.map(item => (
                    <Link
                      key={item.id}
                      href={`/portfolio/${item.slug}`}
                      onClick={() => onOpenChange(false)}
                      className="block p-2 rounded hover:bg-cyan-500/10 transition-colors"
                    >
                      <div className="font-medium text-pink-400">{item.title}</div>
                      <div className="text-sm text-pink-400/50 line-clamp-1">{item.description}</div>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
