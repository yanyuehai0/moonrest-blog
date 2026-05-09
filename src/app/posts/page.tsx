import { prisma } from '@/lib/prisma'
import { PostsClient } from '@/components/blog/PostsClient'

export default async function PostsPage() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      tags: true,
      createdAt: true,
      content: true,
      readingTime: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  const parsedPosts = posts.map(post => ({
    ...post,
    tags: post.tags ? JSON.parse(post.tags) : [],
  }))

  // Get all unique tags
  const allTags = Array.from(
    new Set(parsedPosts.flatMap(post => post.tags))
  ).sort()

  return <PostsClient posts={parsedPosts} allTags={allTags} />
}