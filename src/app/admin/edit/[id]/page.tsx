import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { PostForm } from '@/components/admin/PostForm'

interface EditPageProps {
  params: { id: string }
}

export default async function EditPostPage({ params }: EditPageProps) {
  const post = await prisma.post.findUnique({
    where: { id: params.id },
  })

  if (!post) {
    notFound()
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-3xl">
      <PostForm post={post} />
    </div>
  )
}