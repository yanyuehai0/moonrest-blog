import Link from 'next/link'
import { notFound } from 'next/navigation'
import { use } from 'react'
import { prisma } from '@/lib/prisma'
import { PostForm } from '@/components/admin/PostForm'

interface EditPageProps {
  params: Promise<{ id: string }>
}

export default async function EditPostPage({ params }: EditPageProps) {
  const { id } = await params
  const post = await prisma.post.findUnique({
    where: { id },
  })

  if (!post) {
    notFound()
  }

  return (
    <div className="h-[calc(100vh-120px)]">
      {/* Minimal Header */}
      <div className="flex items-center gap-4 mb-4">
        <Link href="/admin/dashboard">
          <button className="p-2 rounded-lg hover:bg-white/5 text-cyan-400/50 hover:text-cyan-400 transition-colors duration-200 cursor-pointer">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </Link>
        <span className="text-sm text-cyan-400/30">编辑文章</span>
      </div>

      <PostForm post={post} />
    </div>
  )
}
