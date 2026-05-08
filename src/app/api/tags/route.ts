import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const [posts, portfolio] = await Promise.all([
      prisma.post.findMany({
        where: { published: true },
        select: { tags: true },
      }),
      prisma.portfolioItem.findMany({
        select: { tags: true },
      }),
    ])

    const tagCount: Record<string, { posts: number; portfolio: number }> = {}

    posts.forEach(p => {
      if (p.tags) {
        const tags = JSON.parse(p.tags) as string[]
        tags.forEach(tag => {
          if (!tagCount[tag]) tagCount[tag] = { posts: 0, portfolio: 0 }
          tagCount[tag].posts++
        })
      }
    })

    portfolio.forEach(p => {
      const tags = JSON.parse(p.tags) as string[]
      tags.forEach(tag => {
        if (!tagCount[tag]) tagCount[tag] = { posts: 0, portfolio: 0 }
        tagCount[tag].portfolio++
      })
    })

    const tags = Object.entries(tagCount).map(([name, counts]) => ({
      name,
      counts,
    }))

    return NextResponse.json(tags)
  } catch (error) {
    return NextResponse.json({ error: '获取标签失败' }, { status: 500 })
  }
}
