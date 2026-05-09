import { prisma } from '@/lib/prisma'
import { PortfolioClient } from '@/components/portfolio/PortfolioClient'

export default async function PortfolioPage() {
  const items = await prisma.portfolioItem.findMany({
    orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
  })

  const parsedItems = items.map(item => ({
    ...item,
    images: JSON.parse(item.images),
    tags: JSON.parse(item.tags),
    techStack: item.techStack ? JSON.parse(item.techStack) : [],
    type: item.type as 'dev' | 'design',
  }))

  return <PortfolioClient items={parsedItems} />
}