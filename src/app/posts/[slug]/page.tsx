"use client"

import { notFound } from 'next/navigation'
import Link from 'next/link'
import { PostContent } from '@/components/blog/PostContent'
import { ReadingProgress } from '@/components/blog/ReadingProgress'
import { RelatedPosts } from '@/components/blog/RelatedPosts'
import { Button } from '@/components/ui/button'
import { useEffect, useState } from 'react'
import { formatRelativeTime } from '@/utils/date'

interface PostPageProps {
  params: Promise<{ slug: string }>
}

interface Post {
  id: string
  title: string
  content: string
  createdAt: string
  tags: string | null
  lastReadAt: string | null
}

interface RelatedPost {
  id: string
  title: string
  slug: string
  excerpt: string | null
  createdAt: string
  tags: string
}

export default function PostPage({ params }: PostPageProps) {
  const [lastReadTime, setLastReadTime] = useState<string>('')
  const [post, setPost] = useState<Post | null>(null)
  const [relatedPosts, setRelatedPosts] = useState<RelatedPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    params.then(async (resolved) => {
      try {
        const [postRes, relatedRes] = await Promise.all([
          fetch(`/api/posts/${resolved.slug}`, { credentials: 'include' }),
          fetch(`/api/posts`, { credentials: 'include' }),
        ])

        const postData = await postRes.json()
        setPost(postData)
        if (postData.lastReadAt) {
          setLastReadTime(formatRelativeTime(new Date(postData.lastReadAt)))
        }

        const allPosts = await relatedRes.json()
        const postTags = postData.tags ? JSON.parse(postData.tags) : []

        const related = allPosts.posts
          .filter((p: RelatedPost) => p.id !== postData.id)
          .map((p: RelatedPost) => ({
            ...p,
            tags: p.tags || '',
          }))
          .filter((p: RelatedPost & { tags: string[] }) => {
            const tags = typeof p.tags === 'string' ? JSON.parse(p.tags) : p.tags
            return tags.some((tag: string) => postTags.includes(tag))
          })
          .slice(0, 3)

        setRelatedPosts(related)
      } catch (error) {
        console.error('Failed to load post:', error)
      } finally {
        setLoading(false)
      }

      const res = await fetch(`/api/posts/${resolved.slug}`, { method: 'PATCH', credentials: 'include' })
      const data = await res.json()
      if (data.lastReadAt) {
        setLastReadTime(formatRelativeTime(new Date(data.lastReadAt)))
      }
    })
  }, [params])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#0f0f1a] to-[#0a0a0f] flex items-center justify-center">
        <div className="animate-pulse text-cyan-400/50">加载中...</div>
      </div>
    )
  }

  if (!post) {
    notFound()
  }

  const date = new Date(post.createdAt)
  const formattedDate = date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const postTags: string[] = post.tags ? JSON.parse(post.tags) : []

  return (
    <>
      <ReadingProgress />
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#0f0f1a] to-[#0a0a0f]">
        {/* Header Section */}
        <div className="relative pt-16 pb-8 px-4">
          <div className="container mx-auto max-w-2xl">
            <Link href="/posts">
              <Button variant="ghost" className="mb-8 text-cyan-400/60 hover:text-cyan-400 hover:bg-white/5 transition-all duration-200 cursor-pointer">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                返回文章列表
              </Button>
            </Link>

            {/* Title Block */}
            <header className="mb-8">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 leading-tight bg-gradient-to-r from-cyan-400 via-pink-500 to-cyan-400 bg-clip-text text-transparent">
                {post.title}
              </h1>
              <div className="flex items-center gap-4 text-sm text-cyan-400/50 mb-6">
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {formattedDate}
                </span>
                {lastReadTime && (
                  <>
                    <span className="w-px h-4 bg-cyan-400/20" />
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {lastReadTime}
                    </span>
                  </>
                )}
              </div>
              {postTags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {postTags.map(tag => (
                    <Link key={tag} href={`/tags/${tag}`}>
                      <span className="px-3 py-1 text-xs rounded-full bg-pink-500/10 text-pink-400/80 border border-pink-500/20 hover:bg-pink-500/20 hover:border-pink-500/30 transition-all duration-200 cursor-pointer">
                        #{tag}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </header>
          </div>
        </div>

        {/* Content Section */}
        <div className="px-4 pb-16">
          <div className="container mx-auto max-w-2xl">
            <article className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 md:p-8 backdrop-blur-sm">
              <PostContent content={post.content} />
            </article>

            {/* Back to Top */}
            <div className="flex justify-center mt-8">
              <a
                href="#"
                className="text-cyan-400/40 hover:text-cyan-400 transition-colors duration-200 cursor-pointer flex items-center gap-2 text-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
                回到顶部
              </a>
            </div>

            {/* Related Posts */}
            {relatedPosts.length > 0 && (
              <div className="mt-16">
                <RelatedPosts posts={relatedPosts} />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}