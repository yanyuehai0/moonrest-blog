import { prisma } from '@/lib/prisma'
import { PostTable } from '@/components/admin/PostTable'

export default async function DashboardPage() {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="container mx-auto py-8 px-4">
      <PostTable posts={posts} />
    </div>
  )
}