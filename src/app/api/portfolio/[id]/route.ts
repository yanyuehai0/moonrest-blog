import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { verifyToken } from '@/lib/jwt'
import { getPortfolioItemBySlug, updatePortfolioItem, deletePortfolioItem } from '@/lib/portfolio'

const updatePortfolioItemSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().min(1).optional(),
  type: z.enum(['dev', 'design']).optional(),
  images: z.array(z.string()).optional(),
  techStack: z.array(z.string()).optional(),
  demoUrl: z.string().url().optional(),
  repoUrl: z.string().url().optional(),
  tags: z.array(z.string()).optional(),
  featured: z.boolean().optional(),
})

async function getAuthUser(request: NextRequest) {
  const token = request.cookies.get('token')?.value
  if (!token) return null
  return verifyToken(token)
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  try {
    const item = await getPortfolioItemBySlug(id)
    if (!item) {
      return NextResponse.json({ error: '作品集不存在' }, { status: 404 })
    }
    return NextResponse.json(item)
  } catch (error) {
    return NextResponse.json({ error: '获取作品集失败' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await getAuthUser(request)
  if (!user) {
    return NextResponse.json({ error: '未登录' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const data = updatePortfolioItemSchema.parse(body)

    const item = await updatePortfolioItem(id, data)

    return NextResponse.json(item)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: '请求参数错误' }, { status: 400 })
    }
    return NextResponse.json({ error: '更新作品集失败' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await getAuthUser(request)
  if (!user) {
    return NextResponse.json({ error: '未登录' }, { status: 401 })
  }

  try {
    await deletePortfolioItem(id)
    return NextResponse.json({ message: '删除成功' })
  } catch (error) {
    return NextResponse.json({ error: '删除作品集失败' }, { status: 500 })
  }
}
