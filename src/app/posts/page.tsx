import { prisma } from '@/lib/prisma'
import { PostsClient } from '@/components/blog/PostsClient'
import { getAuthFromCookies } from '@/lib/jwt'

export const dynamic = 'force-dynamic'

export default async function PostsPage() {
  const [posts, user] = await Promise.all([
    prisma.post.findMany({
      where: { published: true },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        tags: true,
        createdAt: true,
        content: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    getAuthFromCookies(),
  ])

  let lastReadMap: Record<string, Date> = {}
  if (user) {
    const readRecords = await prisma.userPostRead.findMany({
      where: { userId: user.userId },
      select: { postId: true, readAt: true },
    })
    lastReadMap = Object.fromEntries(readRecords.map(r => [r.postId, r.readAt]))
  }

  const parsedPosts = posts.map(post => ({
    ...post,
    tags: post.tags ? JSON.parse(post.tags) : [],
    lastReadAt: lastReadMap[post.id] || null,
  }))

  const allTags = Array.from(
    new Set(parsedPosts.flatMap(post => post.tags))
  ).sort()

  return <PostsClient posts={parsedPosts} allTags={allTags} />
}