import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { PostContent } from '@/components/blog/PostContent'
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

  return (
    <div className="container mx-auto max-w-3xl py-8 px-4">
      <Link href="/">
        <Button variant="ghost" className="mb-4">
          &larr; 返回首页
        </Button>
      </Link>
      <article>
        <h1 className="text-4xl font-bold mb-4">{post.title}</h1>
        <p className="text-muted-foreground mb-8">{formattedDate}</p>
        <PostContent content={post.content} />
      </article>
    </div>
  )
}
