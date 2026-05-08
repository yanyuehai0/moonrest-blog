import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q') || ''

  if (!q) return NextResponse.json({ posts: [], portfolio: [] })

  try {
    const posts = await prisma.post.findMany({
      where: {
        published: true,
        OR: [
          { title: { contains: q } },
          { content: { contains: q } },
          { excerpt: { contains: q } },
        ],
      },
      select: { id: true, title: true, slug: true, excerpt: true, createdAt: true, tags: true },
      take: 5,
    })

    const portfolio = await prisma.portfolioItem.findMany({
      where: {
        OR: [
          { title: { contains: q } },
          { description: { contains: q } },
          { tags: { contains: q } },
        ],
      },
      select: { id: true, title: true, slug: true, description: true, type: true, tags: true },
      take: 5,
    })

    return NextResponse.json({
      posts: posts.map(p => ({ ...p, tags: p.tags ? JSON.parse(p.tags) : [] })),
      portfolio: portfolio.map(p => ({ ...p, tags: JSON.parse(p.tags) })),
    })
  } catch (error) {
    return NextResponse.json({ error: '搜索失败' }, { status: 500 })
  }
}
