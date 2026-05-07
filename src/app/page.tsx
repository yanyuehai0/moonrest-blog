import { prisma } from '@/lib/prisma'
import { PostCard } from '@/components/blog/PostCard'

export default async function HomePage() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden cyber-scanlines">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/30 via-background to-background" />

        {/* Floating particles effect */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
          <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-pink-500 rounded-full animate-pulse" />
          <div className="absolute bottom-1/3 left-1/3 w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse" />
        </div>

        <div className="relative z-10 text-center px-4">
          <h1 className="text-6xl md:text-8xl font-bold mb-6 glitch-text neon-glow" data-text="CYBER.BLOG">
            CYBER.BLOG
          </h1>
          <p className="text-xl md:text-2xl text-cyan-400 neon-glow-cyan">
            全栈开发者的数字世界
          </p>
        </div>

        {/* Laser line at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
      </section>

      {/* Posts Grid Section */}
      <section className="container mx-auto py-16 px-4">
        <div className="flex items-center gap-4 mb-12">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent to-pink-500/50" />
          <h2 className="text-3xl font-bold neon-glow text-pink-500">最新文章</h2>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent to-pink-500/50" />
        </div>

        {posts.length === 0 ? (
          <p className="text-center text-cyan-400/50 py-12">暂无文章</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}