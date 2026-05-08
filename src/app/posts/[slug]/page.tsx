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
      <div className="container mx-auto max-w-3xl py-8 px-4">
        <Link href="/">
          <Button variant="ghost" className="mb-4 text-cyan-400 hover:text-cyan-300">
            &larr; 返回首页
          </Button>
        </Link>
        <article>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 glitch-text neon-glow" data-text={post.title}>
            {post.title}
          </h1>
          <p className="text-cyan-400/60 mb-4">{formattedDate}</p>
          {postTags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {postTags.map(tag => (
                <Link key={tag} href={`/tags/${tag}`}>
                  <span className="px-3 py-1 text-sm rounded-full bg-pink-500/10 text-pink-400 border border-pink-500/30 hover:bg-pink-500/20 transition-colors">
                    #{tag}
                  </span>
                </Link>
              ))}
            </div>
          )}
          <PostContent content={post.content} />
          <RelatedPosts posts={relatedPosts} />
        </article>
      </div>
    </>
  )
}
