import { prisma } from '@/lib/prisma'
import { PortfolioCard } from '@/components/portfolio/PortfolioCard'

export default async function DesignPortfolioPage() {
  const items = await prisma.portfolioItem.findMany({
    where: { type: 'design' },
    orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
  })

  const parsedItems = items.map(item => ({
    ...item,
    images: JSON.parse(item.images),
    tags: JSON.parse(item.tags),
    type: 'design' as const,
  }))

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <section className="container mx-auto px-4">
        <h1 className="text-5xl font-bold text-center mb-4" style={{ textShadow: '0 0 10px #ec4899, 0 0 20px #ec4899, 0 0 40px #ec4899' }}>DESIGN PORTFOLIO</h1>
        <p className="text-cyan-400 text-center mb-12" style={{ textShadow: '0 0 10px #06b6d4' }}>设计作品 / 创意呈现</p>

        {parsedItems.length === 0 ? (
          <p className="text-center text-cyan-400/50 py-12">暂无设计作品</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {parsedItems.map(item => (
              <PortfolioCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
