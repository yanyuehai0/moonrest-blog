import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { PostCard } from '@/components/blog/PostCard'
import { PortfolioCard } from '@/components/portfolio/PortfolioCard'
import { Button } from '@/components/ui/button'

interface Props {
  params: { tag: string }
}

export default async function TagPage({ params }: Props) {
  const tag = decodeURIComponent(params.tag)

  const [posts, portfolio] = await Promise.all([
    prisma.post.findMany({
      where: { published: true, tags: { contains: tag } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.portfolioItem.findMany({
      where: { tags: { contains: tag } },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  const parsedPosts = posts.map(p => ({
    ...p,
    tags: p.tags ? JSON.parse(p.tags) : [],
  }))

  const parsedPortfolio = portfolio.map(p => ({
    ...p,
    images: JSON.parse(p.images) as string[],
    tags: JSON.parse(p.tags) as string[],
    type: p.type as 'dev' | 'design',
  }))

  if (parsedPosts.length === 0 && parsedPortfolio.length === 0) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <section className="container mx-auto px-4">
        <Link href="/">
          <Button variant="ghost" className="mb-6 text-cyan-400 hover:text-cyan-300">
            &larr; 返回首页
          </Button>
        </Link>

        <h1 className="text-4xl font-bold mb-2" style={{ textShadow: '0 0 10px #ec4899' }}>#{tag}</h1>
        <p className="text-cyan-400/60 mb-12">
          包含 {parsedPosts.length} 篇文章和 {parsedPortfolio.length} 个作品
        </p>

        {parsedPosts.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-pink-400 mb-6">文章</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {parsedPosts.map(post => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        )}

        {parsedPortfolio.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-cyan-400 mb-6">作品</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {parsedPortfolio.map(item => (
                <PortfolioCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
