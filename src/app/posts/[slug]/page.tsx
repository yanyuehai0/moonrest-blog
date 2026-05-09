import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { PostContent } from '@/components/blog/PostContent'
import { ReadingProgress } from '@/components/blog/ReadingProgress'
import { RelatedPosts } from '@/components/blog/RelatedPosts'
import { Button } from '@/components/ui/button'

interface PostPageProps {
  params: Promise<{ slug: string }>
}

function calculateReadingTime(content: string): number {
  const wordsPerMinute = 200
  const words = content.trim().split(/\s+/).length
  return Math.max(1, Math.ceil(words / wordsPerMinute))
}

export async function generateStaticParams() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    select: { slug: true },
  })
  return posts.map((post) => ({ slug: post.slug }))
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params
  const post = await prisma.post.findUnique({
    where: { slug, published: true },
  })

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
  const readingTime = post.readingTime || calculateReadingTime(post.content)

  // Fetch related posts based on shared tags
  const allPosts = await prisma.post.findMany({
    where: { published: true, id: { not: post.id } },
    select: { id: true, title: true, slug: true, excerpt: true, createdAt: true, tags: true },
  })

  const relatedPosts = allPosts
    .map(p => ({
      ...p,
      tags: p.tags ? JSON.parse(p.tags) as string[] : [],
    }))
    .filter(p => p.tags.some(tag => postTags.includes(tag)))
    .slice(0, 3)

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
                <span className="w-px h-4 bg-cyan-400/20" />
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {readingTime} 分钟阅读
                </span>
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
