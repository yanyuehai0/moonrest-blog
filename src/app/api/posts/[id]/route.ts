import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/jwt'

async function findPost(id: string) {
  return prisma.post.findFirst({
    where: {
      OR: [{ id }, { slug: id }],
      published: true,
    },
  })
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const post = await findPost(id)

  if (!post) {
    return NextResponse.json({ error: '文章不存在' }, { status: 404 })
  }

  const token = request.cookies.get('token')?.value
  let lastReadAt = null

  if (token) {
    const payload = await verifyToken(token)
    if (payload) {
      const readRecord = await prisma.userPostRead.findUnique({
        where: { userId_postId: { userId: payload.userId, postId: post.id } },
      })
      lastReadAt = readRecord?.readAt ?? null
    }
  }

  return NextResponse.json({ ...post, lastReadAt })
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const token = request.cookies.get('token')?.value

  if (!token) {
    return NextResponse.json({ error: '未登录' }, { status: 401 })
  }

  const payload = await verifyToken(token)
  if (!payload) {
    return NextResponse.json({ error: '无效的 token' }, { status: 401 })
  }

  const post = await findPost(id)
  if (!post) {
    return NextResponse.json({ error: '文章不存在' }, { status: 404 })
  }

  const now = new Date()
  const record = await prisma.userPostRead.upsert({
    where: { userId_postId: { userId: payload.userId, postId: post.id } },
    create: { userId: payload.userId, postId: post.id, readAt: now },
    update: { readAt: now },
  })

  return NextResponse.json({ lastReadAt: record.readAt })
}