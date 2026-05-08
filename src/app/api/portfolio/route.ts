import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { verifyToken } from '@/lib/jwt'
import { getPortfolioItems, createPortfolioItem } from '@/lib/portfolio'

const createPortfolioItemSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  description: z.string().min(1),
  type: z.enum(['dev', 'design']),
  images: z.array(z.string()),
  techStack: z.array(z.string()).optional(),
  demoUrl: z.string().url().optional(),
  repoUrl: z.string().url().optional(),
  tags: z.array(z.string()),
  featured: z.boolean().default(false),
})

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type') as 'dev' | 'design' | null
  const tag = searchParams.get('tag')
  const featured = searchParams.get('featured')
  const featuredBool = featured !== null ? featured === 'true' : undefined

  try {
    const items = await getPortfolioItems({
      type: type ?? undefined,
      tag: tag ?? undefined,
      featured: featuredBool,
    })
    return NextResponse.json(items)
  } catch (error) {
    return NextResponse.json({ error: '获取作品集列表失败' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get('token')?.value
  if (!token) {
    return NextResponse.json({ error: '未登录' }, { status: 401 })
  }

  const payload = await verifyToken(token)
  if (!payload) {
    return NextResponse.json({ error: '无效的 token' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const data = createPortfolioItemSchema.parse(body)

    const item = await createPortfolioItem(data)

    return NextResponse.json({
      id: item.id,
      title: item.title,
      slug: item.slug,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: '请求参数错误' }, { status: 400 })
    }
    return NextResponse.json({ error: '创建作品集失败' }, { status: 500 })
  }
}
