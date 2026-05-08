import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { PostContent } from '@/components/blog/PostContent'
import { ReadingProgress } from '@/components/blog/ReadingProgress'
import { RelatedPosts } from '@/components/blog/RelatedPosts'
import { Button } from '@/components/ui/button'

interface PostPageProps {
  params: { slug: string }
}

export async function generateStaticParams() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    select: { slug: true },
  })
  return posts.map((post) => ({ slug: post.slug }))
}

export default async function PostPage({ params }: PostPageProps) {
  const post = await prisma.post.findUnique({
    where: { slug: params.slug, published: true },
    include: {
      tags: {
        include: {
          tag: true,
        },
      },
    },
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

  // Fetch related posts based on tags
  const tagIds = post.tags.map((pt) => pt.tagId)
  const relatedPosts = await prisma.post.findMany({
    where: {
      published: true,
      slug: { not: params.slug },
      tags: {
        some: {
          tagId: { in: tagIds },
        },
      },
    },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      createdAt: true,
    },
    take: 3,
  })

  return (
    <>
      <ReadingProgress />
      <div className="container mx-auto max-w-3xl py-8 px-4">
        <Link href="/">
          <Button variant="ghost" className="mb-4">
            &larr; 返回首页
          </Button>
        </Link>
        <article>
          <h1 className="text-4xl font-bold mb-4">{post.title}</h1>
          <p className="text-muted-foreground mb-4">{formattedDate}</p>
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {post.tags.map(({ tag }) => (
                <span
                  key={tag.id}
                  className="px-2 py-1 text-xs rounded-full border border-pink-500/30 text-pink-400"
                >
                  {tag.name}
                </span>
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
