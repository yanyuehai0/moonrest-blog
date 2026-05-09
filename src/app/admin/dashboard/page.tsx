import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { PostTable } from '@/components/admin/PostTable'

export default async function DashboardPage() {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: 'desc' },
  })

  const totalPosts = posts.length
  const publishedPosts = posts.filter(p => p.published).length
  const draftPosts = totalPosts - publishedPosts

  return (
    <div className="container mx-auto py-8 px-4 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
            管理后台
          </h1>
          <p className="text-cyan-400/50 text-sm mt-1">欢迎回来，开始管理你的内容</p>
        </div>
        <Link href="/admin/new">
          <button className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-pink-500 hover:from-cyan-400 hover:to-pink-400 text-white font-medium rounded-lg transition-all duration-200 cursor-pointer shadow-lg shadow-cyan-500/20 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            新建文章
          </button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Posts */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-pink-500/20 rounded-xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity duration-300" />
          <div className="relative rounded-xl bg-[#0a0a0f]/90 backdrop-blur-sm border border-cyan-500/30 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-cyan-400/50 text-sm">文章总数</p>
                <p className="text-3xl font-bold text-white mt-1">{totalPosts}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Published */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity duration-300" />
          <div className="relative rounded-xl bg-[#0a0a0f]/90 backdrop-blur-sm border border-green-500/30 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-400/50 text-sm">已发布</p>
                <p className="text-3xl font-bold text-white mt-1">{publishedPosts}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-green-500/20 flex items-center justify-center">
                <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Drafts */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 to-yellow-500/20 rounded-xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity duration-300" />
          <div className="relative rounded-xl bg-[#0a0a0f]/90 backdrop-blur-sm border border-orange-500/30 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-400/50 text-sm">草稿</p>
                <p className="text-3xl font-bold text-white mt-1">{draftPosts}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-orange-500/20 flex items-center justify-center">
                <svg className="w-6 h-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Post Table */}
      <div className="rounded-xl bg-[#0a0a0f]/90 backdrop-blur-sm border border-cyan-500/20 overflow-hidden">
        <div className="p-6 border-b border-cyan-500/10">
          <h2 className="text-lg font-semibold text-white">文章列表</h2>
        </div>
        <div className="p-6">
          <PostTable posts={posts} />
        </div>
      </div>
    </div>
  )
}