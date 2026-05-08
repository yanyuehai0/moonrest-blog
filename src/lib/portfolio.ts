import { prisma } from './prisma'

export interface PortfolioItemInput {
  title: string
  slug: string
  description: string
  type: 'dev' | 'design'
  images: string[]
  techStack?: string[]
  demoUrl?: string
  repoUrl?: string
  tags: string[]
  featured?: boolean
}

export async function getPortfolioItems(options?: {
  type?: 'dev' | 'design'
  tag?: string
  featured?: boolean
}) {
  const where: Record<string, unknown> = {}

  if (options?.type) where.type = options.type
  if (options?.tag) where.tags = { contains: options.tag }
  if (options?.featured !== undefined) where.featured = options.featured

  return prisma.portfolioItem.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  })
}

export async function getPortfolioItemBySlug(slug: string) {
  return prisma.portfolioItem.findUnique({ where: { slug } })
}

export async function createPortfolioItem(data: PortfolioItemInput) {
  return prisma.portfolioItem.create({
    data: {
      ...data,
      images: JSON.stringify(data.images),
      techStack: data.techStack ? JSON.stringify(data.techStack) : null,
      tags: JSON.stringify(data.tags),
    },
  })
}

export async function updatePortfolioItem(id: string, data: Partial<PortfolioItemInput>) {
  const updateData: Record<string, unknown> = { ...data }
  if (data.images) updateData.images = JSON.stringify(data.images)
  if (data.techStack) updateData.techStack = JSON.stringify(data.techStack)
  if (data.tags) updateData.tags = JSON.stringify(data.tags)

  return prisma.portfolioItem.update({ where: { id }, data: updateData })
}

export async function deletePortfolioItem(id: string) {
  return prisma.portfolioItem.delete({ where: { id } })
}
