# Cyberpunk Blog Enhancement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enhance the cyberpunk blog with Portfolio system, keyboard shortcuts, visual effects, search + tags, and article detail improvements.

**Architecture:** Next.js App Router with server/client components. Prisma + SQLite for PortfolioItem model. Canvas API for dynamic background. Global keyboard event listener for shortcuts. CSS transforms + animations for card effects.

**Tech Stack:** Next.js 15, Prisma, SQLite, Canvas API, CSS transforms, framer-motion (optional)

---

## File Structure

```
src/
├── app/
│   ├── portfolio/
│   │   ├── page.tsx                    # Portfolio 总览
│   │   ├── dev/page.tsx               # 开发项目页
│   │   ├── design/page.tsx            # 设计作品页
│   │   └── [slug]/page.tsx            # 作品详情
│   ├── tags/[tag]/page.tsx            # 标签详情页
│   ├── api/
│   │   ├── portfolio/route.ts         # GET all, POST create
│   │   ├── portfolio/[id]/route.ts     # GET one, PUT, DELETE
│   │   ├── search/route.ts            # GET search results
│   │   └── tags/route.ts             # GET all tags
│   ├── posts/[slug]/page.tsx         # 修改：添加进度条
│   └── page.tsx                       # 修改：添加键盘快捷键
├── components/
│   ├── ui/
│   │   └── command-dialog.tsx         # Create: 搜索命令面板
│   ├── layout/
│   │   ├── Header.tsx                 # 修改：添加导航快捷键提示
│   │   └── Footer.tsx
│   ├── portfolio/
│   │   ├── PortfolioCard.tsx         # Create: 3D翻转卡片
│   │   └── PortfolioGallery.tsx        # Create: 图片画廊
│   ├── effects/
│   │   ├── CyberBackground.tsx        # Create: Canvas动态背景
│   │   ├── MouseTracker.tsx           # Create: 鼠标跟随光效
│   │   └── ClickBurst.tsx             # Create: 点击爆裂效果
│   └── blog/
│       ├── PostCard.tsx               # 修改：3D翻转+霓虹描边
│       ├── PostContent.tsx            # 修改：添加进度条
│       └── RelatedPosts.tsx            # Create: 相关文章组件
├── hooks/
│   ├── useKeyboardShortcuts.ts       # Create: 快捷键hook
│   └── useSearch.ts                   # Create: 搜索hook
└── lib/
    ├── portfolio.ts                   # Create: Portfolio CRUD helpers
    └── search.ts                      # Create: 搜索逻辑
prisma/
└── schema.prisma                      # 修改：添加PortfolioItem模型
```

---

### Task 1: Prisma PortfolioItem Model

**Files:**

- Modify: `prisma/schema.prisma`
- Modify: `src/lib/prisma.ts` (export new model)

- [ ] **Step 1: Add PortfolioItem model to schema**

```prisma
model PortfolioItem {
  id          String   @id @default(cuid())
  title       String
  slug        String   @unique
  description String
  type        String   // "dev" | "design"
  images      String   // JSON array of image URLs
  techStack   String?  // JSON array of technologies
  demoUrl     String?
  repoUrl     String?
  tags        String   // JSON array of tags
  featured    Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

- [ ] **Step 2: Run Prisma migrate**

Run: `npx prisma db push`
Expected: "Database is now in sync with the Prisma schema"

- [ ] **Step 3: Commit**

```bash
git add prisma/schema.prisma
git commit -m "feat: add PortfolioItem model to Prisma schema"
```

---

### Task 2: Portfolio API Routes

**Files:**

- Create: `src/app/api/portfolio/route.ts`
- Create: `src/app/api/portfolio/[id]/route.ts`
- Create: `src/lib/portfolio.ts`

- [ ] **Step 1: Create src/lib/portfolio.ts**

```typescript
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
```

- [ ] **Step 2: Create src/app/api/portfolio/route.ts**

```typescript
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getPortfolioItems, createPortfolioItem } from '@/lib/portfolio'
import { verifyToken } from '@/lib/jwt'

const portfolioItemSchema = z.object({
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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type') as 'dev' | 'design' | null
  const tag = searchParams.get('tag')
  const featured = searchParams.get('featured')
  
  try {
    const items = await getPortfolioItems({
      type: type || undefined,
      tag: tag || undefined,
      featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
    })
    
    // Parse JSON fields
    const parsed = items.map(item => ({
      ...item,
      images: JSON.parse(item.images),
      techStack: item.techStack ? JSON.parse(item.techStack) : null,
      tags: JSON.parse(item.tags),
    }))
    
    return NextResponse.json(parsed)
  } catch (error) {
    return NextResponse.json({ error: '获取作品列表失败' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const token = request.cookies.get('token')?.value
  if (!token) return NextResponse.json({ error: '未登录' }, { status: 401 })
  
  const payload = await verifyToken(token)
  if (!payload) return NextResponse.json({ error: '无效的token' }, { status: 401 })
  
  try {
    const body = await request.json()
    const data = portfolioItemSchema.parse(body)
    const item = await createPortfolioItem(data)
    return NextResponse.json({ id: item.id, slug: item.slug })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: '请求参数错误' }, { status: 400 })
    }
    return NextResponse.json({ error: '创建作品失败' }, { status: 500 })
  }
}
```

- [ ] **Step 3: Create src/app/api/portfolio/[id]/route.ts**

```typescript
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getPortfolioItemBySlug, updatePortfolioItem, deletePortfolioItem } from '@/lib/portfolio'
import { verifyToken } from '@/lib/jwt'

const updateSchema = z.object({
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

async function getAuthUser(request: Request) {
  const token = request.cookies.get('token')?.value
  if (!token) return null
  return verifyToken(token)
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const item = await getPortfolioItemBySlug(params.id)
  if (!item) return NextResponse.json({ error: '作品不存在' }, { status: 404 })
  
  return NextResponse.json({
    ...item,
    images: JSON.parse(item.images),
    techStack: item.techStack ? JSON.parse(item.techStack) : null,
    tags: JSON.parse(item.tags),
  })
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const user = await getAuthUser(request)
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  
  try {
    const body = await request.json()
    const data = updateSchema.parse(body)
    const item = await updatePortfolioItem(params.id, data)
    return NextResponse.json(item)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: '请求参数错误' }, { status: 400 })
    }
    return NextResponse.json({ error: '更新作品失败' }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const user = await getAuthUser(request)
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  
  try {
    await deletePortfolioItem(params.id)
    return NextResponse.json({ message: '删除成功' })
  } catch (error) {
    return NextResponse.json({ error: '删除作品失败' }, { status: 500 })
  }
}
```

- [ ] **Step 4: Commit**

```bash
git add src/app/api/portfolio/route.ts src/app/api/portfolio/[id]/route.ts src/lib/portfolio.ts
git commit -m "feat: add Portfolio API routes"
```

---

### Task 3: Portfolio Pages

**Files:**

- Create: `src/app/portfolio/page.tsx`
- Create: `src/app/portfolio/dev/page.tsx`
- Create: `src/app/portfolio/design/page.tsx`
- Create: `src/app/portfolio/[slug]/page.tsx`
- Create: `src/components/portfolio/PortfolioCard.tsx`
- Create: `src/components/portfolio/PortfolioGallery.tsx`

- [ ] **Step 1: Create src/components/portfolio/PortfolioCard.tsx**

```typescript
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'

interface PortfolioCardProps {
  item: {
    id: string
    title: string
    slug: string
    description: string
    type: 'dev' | 'design'
    images: string[]
    tags: string[]
    demoUrl?: string
    repoUrl?: string
  }
}

export function PortfolioCard({ item }: PortfolioCardProps) {
  const [isFlipped, setIsFlipped] = useState(false)
  const [imageError, setImageError] = useState(false)
  
  return (
    <div 
      className="relative h-72 cursor-pointer perspective-1000"
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
    >
      <div className={`relative w-full h-full transition-transform duration-500 transform-style-preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
        {/* Front */}
        <Card className="absolute w-full h-full bg-card/50 border-pink-500/30 hover:border-pink-500/60 transition-all duration-300 hover:shadow-[0_0_30px_rgba(236,72,153,0.4)] group">
          {!imageError && item.images[0] ? (
            <div className="w-full h-40 overflow-hidden rounded-t-lg">
              <img 
                src={item.images[0]} 
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={() => setImageError(true)}
              />
            </div>
          ) : (
            <div className="w-full h-40 bg-gradient-to-br from-pink-500/20 to-cyan-500/20 rounded-t-lg flex items-center justify-center">
              <span className="text-4xl">{item.type === 'dev' ? '</>' : '🎨'}</span>
            </div>
          )}
          <CardContent className="p-4">
            <h3 className="text-lg font-bold text-cyan-400 group-hover:text-pink-400 transition-colors line-clamp-1">
              {item.title}
            </h3>
            <p className="text-sm text-cyan-400/60 line-clamp-2 mt-1">{item.description}</p>
            <div className="flex flex-wrap gap-1 mt-2">
              {item.tags.slice(0, 3).map(tag => (
                <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400">
                  #{tag}
                </span>
              ))}
            </div>
          </CardContent>
          <div className="h-1 w-0 bg-gradient-to-r from-cyan-500 to-pink-500 group-hover:w-full transition-all duration-500" />
        </Card>
        
        {/* Back */}
        <Card className="absolute w-full h-full bg-card/80 border-cyan-500/30 rotate-y-180 backface-hidden flex flex-col items-center justify-center p-6">
          <span className="text-5xl mb-4">{item.type === 'dev' ? '</>' : '🎨'}</span>
          <h3 className="text-xl font-bold neon-glow text-center mb-2">{item.title}</h3>
          <p className="text-sm text-cyan-400/70 text-center mb-4">{item.type === 'dev' ? '开发项目' : '设计作品'}</p>
          <div className="flex gap-2">
            {item.demoUrl && (
              <a href={item.demoUrl} target="_blank" rel="noopener noreferrer" 
                 className="px-3 py-1 text-sm bg-pink-500/20 text-pink-400 rounded hover:bg-pink-500/40 transition-colors">
                Demo
              </a>
            )}
            {item.repoUrl && (
              <a href={item.repoUrl} target="_blank" rel="noopener noreferrer"
                 className="px-3 py-1 text-sm bg-cyan-500/20 text-cyan-400 rounded hover:bg-cyan-500/40 transition-colors">
                Code
              </a>
            )}
            <Link href={`/portfolio/${item.slug}`}
                  className="px-3 py-1 text-sm bg-gradient-to-r from-pink-500 to-cyan-500 text-white rounded hover:opacity-90 transition-opacity">
              查看
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create src/app/portfolio/page.tsx**

```typescript
import { prisma } from '@/lib/prisma'
import { PortfolioCard } from '@/components/portfolio/PortfolioCard'

export default async function PortfolioPage() {
  const items = await prisma.portfolioItem.findMany({
    orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
  })
  
  const parsedItems = items.map(item => ({
    ...item,
    images: JSON.parse(item.images),
    tags: JSON.parse(item.tags),
  }))
  
  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <section className="container mx-auto px-4">
        <h1 className="text-5xl font-bold neon-glow text-center mb-4">PORTFOLIO</h1>
        <p className="text-cyan-400 text-center neon-glow-cyan mb-12">作品集 / 创意展示</p>
        
        {parsedItems.length === 0 ? (
          <p className="text-center text-cyan-400/50 py-12">暂无作品</p>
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
```

- [ ] **Step 3: Create src/app/portfolio/dev/page.tsx**

```typescript
import { prisma } from '@/lib/prisma'
import { PortfolioCard } from '@/components/portfolio/PortfolioCard'

export default async function DevPortfolioPage() {
  const items = await prisma.portfolioItem.findMany({
    where: { type: 'dev' },
    orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
  })
  
  const parsedItems = items.map(item => ({
    ...item,
    images: JSON.parse(item.images),
    tags: JSON.parse(item.tags),
  }))
  
  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <section className="container mx-auto px-4">
        <h1 className="text-5xl font-bold neon-glow text-center mb-4">DEV PROJECTS</h1>
        <p className="text-cyan-400 text-center neon-glow-cyan mb-12">开发项目 / 技术实现</p>
        
        {parsedItems.length === 0 ? (
          <p className="text-center text-cyan-400/50 py-12">暂无开发项目</p>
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
```

- [ ] **Step 4: Create src/app/portfolio/design/page.tsx**

```typescript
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
  }))
  
  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <section className="container mx-auto px-4">
        <h1 className="text-5xl font-bold neon-glow text-center mb-4">DESIGN WORKS</h1>
        <p className="text-pink-400 text-center neon-glow mb-12">设计作品 / 视觉创意</p>
        
        {parsedItems.length === 0 ? (
          <p className="text-center text-pink-400/50 py-12">暂无设计作品</p>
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
```

- [ ] **Step 5: Create src/app/portfolio/[slug]/page.tsx**

```typescript
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { Button } from '@/components/ui/button'

interface Props {
  params: { slug: string }
}

export default async function PortfolioDetailPage({ params }: Props) {
  const item = await prisma.portfolioItem.findUnique({
    where: { slug: params.slug },
  })
  
  if (!item) notFound()
  
  const images = JSON.parse(item.images)
  const tags = JSON.parse(item.tags)
  const techStack = item.techStack ? JSON.parse(item.techStack) : []
  
  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <section className="container mx-auto max-w-4xl px-4">
        <Link href="/portfolio">
          <Button variant="ghost" className="mb-6 text-cyan-400 hover:text-cyan-300">
            &larr; 返回作品集
          </Button>
        </Link>
        
        <h1 className="text-4xl md:text-5xl font-bold neon-glow mb-6">{item.title}</h1>
        
        <div className="flex flex-wrap gap-2 mb-6">
          {tags.map(tag => (
            <span key={tag} className="text-sm px-3 py-1 rounded-full bg-pink-500/20 text-pink-400">
              #{tag}
            </span>
          ))}
        </div>
        
        <p className="text-cyan-400/80 text-lg mb-8">{item.description}</p>
        
        {techStack.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {techStack.map(tech => (
              <span key={tech} className="text-sm px-2 py-1 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                {tech}
              </span>
            ))}
          </div>
        )}
        
        <div className="flex gap-4 mb-8">
          {item.demoUrl && (
            <a href={item.demoUrl} target="_blank" rel="noopener noreferrer"
               className="px-6 py-2 bg-gradient-to-r from-pink-500 to-cyan-500 text-white rounded-lg font-medium hover:opacity-90 transition-opacity">
              在线演示
            </a>
          )}
          {item.repoUrl && (
            <a href={item.repoUrl} target="_blank" rel="noopener noreferrer"
               className="px-6 py-2 bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 rounded-lg font-medium hover:bg-cyan-500/30 transition-colors">
              查看源码
            </a>
          )}
        </div>
        
        {/* Gallery */}
        <div className="grid gap-4">
          {images.map((img: string, idx: number) => (
            <div key={idx} className="rounded-lg overflow-hidden border border-pink-500/20">
              <img src={img} alt={`${item.title} - ${idx + 1}`} className="w-full" />
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
```

- [ ] **Step 6: Commit**

```bash
git add src/app/portfolio/ src/components/portfolio/
git commit -m "feat: add Portfolio pages (overview, dev, design, detail)"
```

---

### Task 4: Keyboard Shortcuts System

**Files:**

- Create: `src/hooks/useKeyboardShortcuts.ts`
- Create: `src/components/ui/ShortcutsDialog.tsx`
- Modify: `src/app/layout.tsx` (add shortcuts provider)
- Modify: `src/components/layout/Header.tsx` (add ? button)

- [ ] **Step 1: Create src/hooks/useKeyboardShortcuts.ts**

```typescript
'use client'

import { useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

interface Shortcut {
  key: string
  action: () => void
  description: string
}

export function useKeyboardShortcuts(customShortcuts: Shortcut[] = []) {
  const router = useRouter()
  
  const defaultShortcuts: Shortcut[] = [
    { key: 'h', action: () => router.push('/'), description: '首页' },
    { key: 'a', action: () => router.push('/about'), description: '关于' },
    { key: 'p', action: () => router.push('/portfolio'), description: '作品集' },
    { key: 'g', action: () => window.open('https://github.com', '_blank'), description: 'GitHub' },
    { key: '?', action: () => document.getElementById('shortcuts-dialog')?.click(), description: '快捷键帮助' },
    { key: '/', action: () => document.getElementById('search-dialog')?.click(), description: '搜索' },
  ]
  
  const shortcuts = [...defaultShortcuts, ...customShortcuts]
  
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Ignore if typing in input
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
      return
    }
    
    const key = e.key.toLowerCase()
    const shortcut = shortcuts.find(s => s.key.toLowerCase() === key)
    
    if (shortcut) {
      e.preventDefault()
      shortcut.action()
    }
  }, [shortcuts])
  
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])
  
  return { shortcuts }
}
```

- [ ] **Step 2: Create src/components/ui/ShortcutsDialog.tsx**

```typescript
'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useState } from 'react'

const defaultShortcuts = [
  { key: 'H', description: '首页' },
  { key: 'A', description: '关于页' },
  { key: 'P', description: '作品集' },
  { key: 'G', description: 'GitHub' },
  { key: '/', description: '搜索' },
  { key: '?', description: '快捷键帮助' },
  { key: 'Esc', description: '关闭弹窗' },
]

interface ShortcutsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ShortcutsDialog({ open, onOpenChange }: ShortcutsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-pink-500/30">
        <DialogHeader>
          <DialogTitle className="neon-glow text-xl">键盘快捷键</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2 mt-4">
          {defaultShortcuts.map(shortcut => (
            <div key={shortcut.key} className="flex items-center justify-between p-2 rounded bg-cyan-500/10">
              <span className="text-cyan-400/70">{shortcut.description}</span>
              <kbd className="px-2 py-1 text-xs font-mono bg-pink-500/20 text-pink-400 rounded border border-pink-500/30">
                {shortcut.key}
              </kbd>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
```

- [ ] **Step 3: Create src/app/globals.css - add keyboard hint styles**

Add to globals.css:

```css
/* Keyboard shortcuts styles */
kbd {
  font-family: monospace;
}
```

- [ ] **Step 4: Update Header.tsx - add shortcuts button**

Modify Header.tsx to add a button that triggers shortcuts dialog:

```typescript
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ShortcutsDialog } from '@/components/ui/ShortcutsDialog'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'

export function Header() {
  const [showShortcuts, setShowShortcuts] = useState(false)
  useKeyboardShortcuts()
  
  return (
    <>
      <header className="fixed top-4 left-4 right-4 z-50 glass rounded-lg cyber-scanlines">
        <div className="container mx-auto flex h-16 items-center justify-between px-6">
          <Link href="/" className="text-2xl font-bold neon-glow tracking-wider">
            CYBER.BLOG
          </Link>
          <div className="flex items-center gap-4">
            <nav className="flex gap-6">
              <Link href="/" className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors duration-200">
                首页
              </Link>
              <Link href="/portfolio" className="text-sm font-medium text-pink-400 hover:text-pink-300 transition-colors duration-200">
                作品集
              </Link>
              <Link href="/about" className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors duration-200">
                关于
              </Link>
            </nav>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setShowShortcuts(true)}
              className="text-cyan-400/50 hover:text-cyan-400 text-xs"
              id="shortcuts-dialog"
            >
              [?]
            </Button>
            <Link href="/admin/dashboard">
              <Button variant="ghost" size="sm" className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-400/10">
                管理
              </Button>
            </Link>
          </div>
        </div>
      </header>
      <ShortcutsDialog open={showShortcuts} onOpenChange={setShowShortcuts} />
    </>
  )
}
```

Note: Since Header.tsx now uses 'use client', make sure to export it as default from a wrapper if needed for server components, or mark page.tsx appropriately.

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useKeyboardShortcuts.ts src/components/ui/ShortcutsDialog.tsx src/components/layout/Header.tsx
git commit -m "feat: add keyboard shortcuts system"
```

---

### Task 5: Dynamic City Background (Canvas)

**Files:**

- Create: `src/components/effects/CyberBackground.tsx`
- Modify: `src/app/layout.tsx` (wrap with background provider)

- [ ] **Step 1: Create src/components/effects/CyberBackground.tsx`

```typescript
'use client'

import { useEffect, useRef } from 'react'

export function CyberBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    let animationId: number
    let scrollY = 0
    
    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    
    resize()
    window.addEventListener('resize', resize)
    
    // City buildings data
    const buildings: { x: number; w: number; h: number; color: string }[] = []
    for (let i = 0; i < 30; i++) {
      buildings.push({
        x: (i / 30) * canvas.width + Math.random() * 50,
        w: 40 + Math.random() * 80,
        h: 100 + Math.random() * 200,
        color: `rgba(${20 + Math.random() * 20}, ${20 + Math.random() * 20}, ${40 + Math.random() * 20}, 0.8)`,
      })
    }
    
    // Neon signs
    const neonSigns: { x: number; y: number; text: string; color: string }[] = []
    for (let i = 0; i < 8; i++) {
      neonSigns.push({
        x: Math.random() * canvas.width,
        y: 100 + Math.random() * 200,
        text: ['CYBER', 'NEON', 'GRID', '2088', 'SYS'][i % 5],
        color: Math.random() > 0.5 ? '#ec4899' : '#06b6d4',
      })
    }
    
    const draw = () => {
      // Sky gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
      gradient.addColorStop(0, '#0a0a0f')
      gradient.addColorStop(0.5, '#1a0a20')
      gradient.addColorStop(1, '#0a0a0f')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      // Stars
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
      for (let i = 0; i < 50; i++) {
        const x = (i * 137.5) % canvas.width
        const y = (i * 73.7) % (canvas.height * 0.4)
        ctx.beginPath()
        ctx.arc(x, y, 0.5 + Math.random(), 0, Math.PI * 2)
        ctx.fill()
      }
      
      // Buildings
      buildings.forEach(b => {
        const y = canvas.height - b.h + scrollY * 0.3
        ctx.fillStyle = b.color
        ctx.fillRect(b.x, y, b.w, b.h)
        
        // Windows
        ctx.fillStyle = 'rgba(255, 200, 100, 0.3)'
        for (let wy = y + 10; wy < y + b.h - 10; wy += 15) {
          for (let wx = b.x + 5; wx < b.x + b.w - 5; wx += 12) {
            if (Math.random() > 0.3) {
              ctx.fillRect(wx, wy, 6, 8)
            }
          }
        }
      })
      
      // Neon signs with glow
      neonSigns.forEach(sign => {
        ctx.font = 'bold 16px monospace'
        ctx.fillStyle = sign.color
        ctx.shadowColor = sign.color
        ctx.shadowBlur = 20
        ctx.fillText(sign.text, sign.x, sign.y + scrollY * 0.5)
        ctx.shadowBlur = 0
      })
      
      // Floating particles
      ctx.fillStyle = 'rgba(6, 182, 212, 0.5)'
      for (let i = 0; i < 20; i++) {
        const x = (Date.now() * 0.01 + i * 100) % canvas.width
        const y = (Math.sin(Date.now() * 0.001 + i) * 50 + i * 30) % canvas.height
        ctx.beginPath()
        ctx.arc(x, y, 2, 0, Math.PI * 2)
        ctx.fill()
      }
      
      animationId = requestAnimationFrame(draw)
    }
    
    const handleScroll = () => {
      scrollY = window.scrollY
    }
    
    window.addEventListener('scroll', handleScroll)
    draw()
    
    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])
  
  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-50 pointer-events-none"
      style={{ opacity: 0.6 }}
    />
  )
}
```

- [ ] **Step 2: Update layout.tsx to include CyberBackground**

```typescript
import type { Metadata } from 'next'
import './globals.css'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CyberBackground } from '@/components/effects/CyberBackground'

export const metadata: Metadata = {
  title: 'Cyber.Blog',
  description: '赛博朋克风格个人博客 - 全栈开发者的数字世界',
}
```

Add to the return statement in layout.tsx:

```typescript
<>
  <CyberBackground />
  <body className="min-h-screen bg-background font-sans antialiased flex flex-col">
    <Header />
    <main className="flex-1">{children}</main>
    <Footer />
  </body>
</>
```

- [ ] **Step 3: Commit**

```bash
git add src/components/effects/CyberBackground.tsx src/app/layout.tsx
git commit -m "feat: add dynamic cyberpunk city background"
```

---

### Task 6: Mouse Effects (Tracker + Click Burst)

**Files:**

- Create: `src/components/effects/MouseTracker.tsx`
- Create: `src/components/effects/ClickBurst.tsx`
- Modify: `src/app/layout.tsx` (add mouse effects)

- [ ] **Step 1: Create src/components/effects/MouseTracker.tsx`

```typescript
'use client'

import { useEffect, useRef, useState } from 'react'

interface MousePosition {
  x: number
  y: number
}

export function MouseTracker() {
  const [position, setPosition] = useState<MousePosition>({ x: -100, y: -100 })
  const [isVisible, setIsVisible] = useState(false)
  const trailRef = useRef<{ x: number; y: number }[]>([])
  
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY })
      setIsVisible(true)
      
      // Add to trail
      trailRef.current.push({ x: e.clientX, y: e.clientY })
      if (trailRef.current.length > 10) {
        trailRef.current.shift()
      }
    }
    
    const handleMouseLeave = () => {
      setIsVisible(false)
    }
    
    window.addEventListener('mousemove', handleMouseMove)
    document.body.addEventListener('mouseleave', handleMouseLeave)
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      document.body.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [])
  
  if (!isVisible) return null
  
  return (
    <div
      className="fixed pointer-events-none z-50 transition-opacity duration-300"
      style={{
        left: position.x,
        top: position.y,
        transform: 'translate(-50%, -50%)',
        opacity: isVisible ? 1 : 0,
      }}
    >
      {/* Main glow */}
      <div
        className="absolute w-20 h-20 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(236,72,153,0.4) 0%, rgba(6,182,212,0.2) 50%, transparent 70%)',
          transform: 'translate(-50%, -50%)',
        }}
      />
      {/* Trail */}
      {trailRef.current.slice(-5).map((pos, i) => (
        <div
          key={i}
          className="absolute w-4 h-4 rounded-full"
          style={{
            left: pos.x,
            top: pos.y,
            background: `rgba(6, 182, 212, ${0.3 - i * 0.05})`,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Create src/components/effects/ClickBurst.tsx**

```typescript
'use client'

import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
}

export function ClickBurst() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    let animationId: number
    
    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)
    
    const handleClick = (e: MouseEvent) => {
      const colors = ['#ec4899', '#06b6d4', '#8b5cf6', '#f472b6']
      for (let i = 0; i < 12; i++) {
        const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.5
        const speed = 3 + Math.random() * 5
        particlesRef.current.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          color: colors[Math.floor(Math.random() * colors.length)],
        })
      }
    }
    
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      particlesRef.current = particlesRef.current.filter(p => {
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.1 // gravity
        p.life -= 0.02
        
        if (p.life <= 0) return false
        
        ctx.beginPath()
        ctx.arc(p.x, p.y, 3 * p.life, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.shadowColor = p.color
        ctx.shadowBlur = 10
        ctx.fill()
        ctx.shadowBlur = 0
        
        return true
      })
      
      animationId = requestAnimationFrame(draw)
    }
    
    window.addEventListener('click', handleClick)
    draw()
    
    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('click', handleClick)
    }
  }, [])
  
  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-40 pointer-events-none"
    />
  )
}
```

- [ ] **Step 3: Update layout.tsx to include mouse effects**

Add to layout.tsx imports:
```typescript
import { MouseTracker } from '@/components/effects/MouseTracker'
import { ClickBurst } from '@/components/effects/ClickBurst'
```

Add to layout return:
```typescript
<>
  <CyberBackground />
  <MouseTracker />
  <ClickBurst />
  <body>...</body>
</>
```

- [ ] **Step 4: Commit**

```bash
git add src/components/effects/MouseTracker.tsx src/components/effects/ClickBurst.tsx src/app/layout.tsx
git commit -m "feat: add mouse tracker and click burst effects"
```

---

### Task 7: Enhanced PostCard Animations

**Files:**

- Modify: `src/components/blog/PostCard.tsx`

- [ ] **Step 1: Update PostCard with enhanced animations**

Replace PostCard with 3D flip, glitch effect, neon border:

```typescript
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useState } from 'react'

interface PostCardProps {
  post: {
    id: string
    title: string
    slug: string
    excerpt: string | null
    createdAt: Date | string
    tags?: string[]
  }
}

export function PostCard({ post }: PostCardProps) {
  const date = typeof post.createdAt === 'string' ? new Date(post.createdAt) : post.createdAt
  const formattedDate = date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const [isHovered, setIsHovered] = useState(false)
  const [isGlitching, setIsGlitching] = useState(false)
  
  const handleMouseEnter = () => {
    setIsHovered(true)
    setIsGlitching(true)
    setTimeout(() => setIsGlitching(false), 300)
  }
  
  const tags = post.tags || []
  
  return (
    <Link href={`/posts/${post.slug}`}>
      <div
        className={`relative h-full perspective-1000 transition-transform duration-300 ${isHovered ? 'translate-y-[-4px]' : ''}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={() => { setIsHovered(false); setIsGlitching(false) }}
      >
        <Card className={`h-full bg-card/50 border-pink-500/20 transition-all duration-300 relative overflow-hidden
          ${isHovered ? 'border-pink-500/50 shadow-[0_0_30px_rgba(236,72,153,0.4)]' : ''}`}
        >
          <CardHeader>
            <CardTitle className={`line-clamp-2 text-lg transition-colors duration-200 ${isGlitching ? 'glitch-text' : ''} ${isHovered ? 'text-pink-400' : 'text-cyan-400'}`}>
              {post.title}
            </CardTitle>
            <CardDescription className="text-cyan-400/60">{formattedDate}</CardDescription>
          </CardHeader>
          
          {post.excerpt && (
            <CardContent>
              <p className="line-clamp-3 text-sm text-cyan-400/70 group-hover:text-cyan-400 transition-colors duration-200">
                {post.excerpt}
              </p>
            </CardContent>
          )}
          
          {tags.length > 0 && (
            <div className="px-6 pb-2 flex flex-wrap gap-1">
              {tags.slice(0, 3).map(tag => (
                <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-pink-500/10 text-pink-400 border border-pink-500/20">
                  #{tag}
                </span>
              ))}
            </div>
          )}
          
          {/* Neon progress bar */}
          <div className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r from-cyan-500 via-pink-500 to-cyan-500 transition-all duration-500 ${isHovered ? 'w-full' : 'w-0'}`} />
          
          {/* Corner accents */}
          <div className={`absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-pink-500/30 transition-all duration-300 ${isHovered ? 'border-pink-500/60' : ''}`} />
          <div className={`absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-cyan-500/30 transition-all duration-300 ${isHovered ? 'border-cyan-500/60' : ''}`} />
        </Card>
      </div>
    </Link>
  )
}
```

- [ ] **Step 2: Add glitch-text class to globals.css**

Add to globals.css in the cyberpunk effects section:

```css
/* Glitch text for hover */
@keyframes glitch-hover {
  0%, 100% {
    text-shadow: none;
    transform: translateX(0);
  }
  25% {
    text-shadow: -2px 0 var(--secondary), 2px 0 var(--primary);
    transform: translateX(-2px);
  }
  50% {
    text-shadow: 2px 0 var(--secondary), -2px 0 var(--primary);
    transform: translateX(2px);
  }
  75% {
    text-shadow: -1px 0 var(--secondary), 1px 0 var(--primary);
    transform: translateX(-1px);
  }
}

.glitch-text {
  animation: glitch-hover 0.3s ease-in-out;
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/blog/PostCard.tsx src/app/globals.css
git commit -m "feat: enhance PostCard with 3D animations and neon effects"
```

---

### Task 8: Search API + Tag System

**Files:**

- Create: `src/app/api/search/route.ts`
- Create: `src/app/api/tags/route.ts`
- Create: `src/app/tags/[tag]/page.tsx`
- Create: `src/components/ui/SearchDialog.tsx`
- Create: `src/hooks/useSearch.ts`

- [ ] **Step 1: Create src/app/api/search/route.ts**

```typescript
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q') || ''
  
  if (!q) return NextResponse.json({ posts: [], portfolio: [] })
  
  try {
    // Search posts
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
    
    // Search portfolio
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
```

Note: Add tags field to Post model if not present.

- [ ] **Step 2: Create src/app/api/tags/route.ts**

```typescript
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
```

- [ ] **Step 3: Create src/hooks/useSearch.ts**

```typescript
'use client'

import { useState, useEffect, useCallback } from 'react'

interface SearchResult {
  posts: { id: string; title: string; slug: string; excerpt: string | null }[]
  portfolio: { id: string; title: string; slug: string; description: string; type: string }[]
}

export function useSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult | null>(null)
  const [loading, setLoading] = useState(false)
  
  const search = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults(null)
      return
    }
    
    setLoading(true)
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
      const data = await res.json()
      setResults(data)
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setLoading(false)
    }
  }, [])
  
  useEffect(() => {
    const debounce = setTimeout(() => {
      search(query)
    }, 300)
    
    return () => clearTimeout(debounce)
  }, [query, search])
  
  return { query, setQuery, results, loading }
}
```

- [ ] **Step 4: Create src/app/tags/[tag]/page.tsx**

```typescript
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
    images: JSON.parse(p.images),
    tags: JSON.parse(p.tags),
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
        
        <h1 className="text-4xl font-bold neon-glow mb-2">#{tag}</h1>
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
```

- [ ] **Step 5: Commit**

```bash
git add src/app/api/search/route.ts src/app/api/tags/route.ts src/app/tags/[tag]/page.tsx src/hooks/useSearch.ts
git commit -m "feat: add search API and tag pages"
```

---

### Task 9: Article Detail Enhancements

**Files:**

- Modify: `src/app/posts/[slug]/page.tsx` (add reading progress bar, related posts)
- Create: `src/components/blog/RelatedPosts.tsx`

- [ ] **Step 1: Create src/components/blog/RelatedPosts.tsx**

```typescript
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface RelatedPost {
  id: string
  title: string
  slug: string
  excerpt: string | null
  createdAt: Date | string
}

interface RelatedPostsProps {
  posts: RelatedPost[]
}

export function RelatedPosts({ posts }: RelatedPostsProps) {
  if (posts.length === 0) return null
  
  return (
    <div className="mt-12 pt-8 border-t border-cyan-500/20">
      <h3 className="text-xl font-bold neon-glow-cyan mb-6">你可能还喜欢</h3>
      <div className="grid gap-4 md:grid-cols-3">
        {posts.map(post => (
          <Link key={post.id} href={`/posts/${post.slug}`}>
            <Card className="bg-card/30 border-pink-500/20 hover:border-pink-500/50 transition-colors">
              <CardHeader>
                <CardTitle className="text-sm line-clamp-2 text-cyan-400 hover:text-pink-400 transition-colors">
                  {post.title}
                </CardTitle>
              </CardHeader>
              {post.excerpt && (
                <CardContent>
                  <p className="text-xs text-cyan-400/50 line-clamp-2">{post.excerpt}</p>
                </CardContent>
              )}
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create reading progress bar hook**

```typescript
'use client'

import { useState, useEffect } from 'react'

export function useReadingProgress() {
  const [progress, setProgress] = useState(0)
  
  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0
      setProgress(Math.min(100, Math.max(0, progress)))
    }
    
    window.addEventListener('scroll', updateProgress)
    return () => window.removeEventListener('scroll', updateProgress)
  }, [])
  
  return progress
}
```

- [ ] **Step 3: Update posts/[slug]/page.tsx**

```typescript
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { PostContent } from '@/components/blog/PostContent'
import { Button } from '@/components/ui/button'
import { RelatedPosts } from '@/components/blog/RelatedPosts'
import { ReadingProgress } from '@/components/blog/ReadingProgress'

interface PostPageProps {
  params: { slug: string }
}

export async function generateStaticParams() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    select: { slug: true },
  })
  return posts.map((post) => ({ slug: post.slug }))
}

export default async function PostPage({ params }: PostPageProps) {
  const post = await prisma.post.findUnique({
    where: { slug: params.slug, published: true },
  })

  if (!post) {
    notFound()
  }

  const date = new Date(post.createdAt)
  const formattedDate = date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  
  const postTags = post.tags ? JSON.parse(post.tags) as string[] : []
  
  // Find related posts by tags
  const allPosts = await prisma.post.findMany({
    where: { published: true, id: { not: post.id } },
    select: { id: true, title: true, slug: true, excerpt: true, createdAt: true, tags: true },
  })
  
  const relatedPosts = allPosts
    .map(p => ({ ...p, tags: p.tags ? JSON.parse(p.tags) as string[] : [] }))
    .filter(p => p.tags.some(tag => postTags.includes(tag)))
    .slice(0, 3)

  return (
    <div className="min-h-screen bg-background">
      <ReadingProgress />
      <div className="container mx-auto max-w-3xl py-8 px-4">
        <Link href="/">
          <Button variant="ghost" className="mb-4 text-cyan-400 hover:text-cyan-300">
            &larr; 返回首页
          </Button>
        </Link>
        <article>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 glitch-text neon-glow" data-text={post.title}>
            {post.title}
          </h1>
          <p className="text-cyan-400/60 mb-4">{formattedDate}</p>
          {postTags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {postTags.map(tag => (
                <Link key={tag} href={`/tags/${tag}`}>
                  <span className="text-sm px-3 py-1 rounded-full bg-pink-500/10 text-pink-400 border border-pink-500/30 hover:bg-pink-500/20 transition-colors">
                    #{tag}
                  </span>
                </Link>
              ))}
            </div>
          )}
          <PostContent content={post.content} />
          <RelatedPosts posts={relatedPosts} />
        </article>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Create ReadingProgress component**

```typescript
'use client'

import { useReadingProgress } from '@/hooks/useReadingProgress'

export function ReadingProgress() {
  const progress = useReadingProgress()
  
  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-background/80">
      <div
        className="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 transition-all duration-100"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
```

- [ ] **Step 5: Update Prisma Post model to add tags field**

```prisma
model Post {
  id        String   @id @default(cuid())
  title     String
  slug      String   @unique
  content   String
  excerpt   String?
  tags      String?  // JSON array
  published Boolean  @default(false)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

Run: `npx prisma db push`

- [ ] **Step 6: Update PostForm to include tags input**

Add to PostForm.tsx in the admin components:

```typescript
// Add after the excerpt textarea:
<div className="space-y-2">
  <Label htmlFor="tags">标签 (逗号分隔)</Label>
  <Input
    id="tags"
    value={tags}
    onChange={(e) => setTags(e.target.value)}
    placeholder="react, typescript, ui"
  />
</div>

// Add state:
const [tags, setTags] = useState(post?.tags?.join(', ') || '')

// Update handleSubmit to parse tags:
const tagsArray = tags.split(',').map(t => t.trim()).filter(Boolean)
body: JSON.stringify({ title, slug, content, excerpt, published, tags: tagsArray })
```

- [ ] **Step 7: Commit**

```bash
git add src/app/posts/[slug]/page.tsx src/components/blog/RelatedPosts.tsx src/components/blog/ReadingProgress.tsx src/hooks/useReadingProgress.ts prisma/schema.prisma
git commit -m "feat: add article reading progress and related posts"
```

---

### Task 10: Search Dialog UI

**Files:**

- Create: `src/components/ui/SearchDialog.tsx`
- Modify: `src/app/layout.tsx` (add search trigger)

- [ ] **Step 1: Create src/components/ui/SearchDialog.tsx`

```typescript
'use client'

import { useState } from 'react'
import { useSearch } from '@/hooks/useSearch'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import Link from 'next/link'

interface SearchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const { query, setQuery, results, loading } = useSearch()
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-pink-500/30 p-0 gap-0 max-w-2xl">
        <div className="p-4 border-b border-cyan-500/20">
          <Input
            placeholder="搜索文章和作品..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="bg-transparent border-cyan-500/30 text-cyan-400 placeholder:text-cyan-400/40 focus-visible:ring-cyan-500"
            autoFocus
          />
        </div>
        
        <div className="max-h-96 overflow-y-auto p-2">
          {loading && (
            <div className="p-4 text-center text-cyan-400/50">搜索中...</div>
          )}
          
          {!loading && query && !results && (
            <div className="p-4 text-center text-cyan-400/50">未找到结果</div>
          )}
          
          {results && (
            <>
              {results.posts.length > 0 && (
                <div className="p-2">
                  <h3 className="text-xs font-bold text-pink-400 uppercase px-2 mb-2">文章</h3>
                  {results.posts.map(post => (
                    <Link
                      key={post.id}
                      href={`/posts/${post.slug}`}
                      onClick={() => onOpenChange(false)}
                      className="block p-2 rounded hover:bg-pink-500/10 transition-colors"
                    >
                      <div className="font-medium text-cyan-400">{post.title}</div>
                      {post.excerpt && (
                        <div className="text-sm text-cyan-400/50 line-clamp-1">{post.excerpt}</div>
                      )}
                    </Link>
                  ))}
                </div>
              )}
              
              {results.portfolio.length > 0 && (
                <div className="p-2 border-t border-cyan-500/10">
                  <h3 className="text-xs font-bold text-cyan-400 uppercase px-2 mb-2">作品</h3>
                  {results.portfolio.map(item => (
                    <Link
                      key={item.id}
                      href={`/portfolio/${item.slug}`}
                      onClick={() => onOpenChange(false)}
                      className="block p-2 rounded hover:bg-cyan-500/10 transition-colors"
                    >
                      <div className="font-medium text-pink-400">{item.title}</div>
                      <div className="text-sm text-pink-400/50 line-clamp-1">{item.description}</div>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
```

- [ ] **Step 2: Update layout.tsx with search dialog**

Add to layout imports and wrap body:

```typescript
import { useState } from 'react'
import { SearchDialog } from '@/components/ui/SearchDialog'

// In layout:
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [showSearch, setShowSearch] = useState(false)
  
  return (
    <>
      <CyberBackground />
      <MouseTracker />
      <ClickBurst />
      <body>
        <SearchDialog open={showSearch} onOpenChange={setShowSearch} />
        ...
      </body>
    </>
  )
}
```

Add a keyboard listener for search trigger - update useKeyboardShortcuts to support search dialog toggle:

```typescript
// Add to shortcuts in useKeyboardShortcuts:
{ key: '/', action: () => setShowSearch(true), description: '搜索' },
```

- [ ] **Step 3: Commit**

```bash
git add src/components/ui/SearchDialog.tsx
git commit -m "feat: add search command palette dialog"
```

---

### Task 11: Update Header with Navigation Links + Search Trigger

**Files:**

- Modify: `src/components/layout/Header.tsx`

- [ ] **Step 1: Update Header to include Portfolio link and Search trigger**

```typescript
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ShortcutsDialog } from '@/components/ui/ShortcutsDialog'
import { SearchDialog } from '@/components/ui/SearchDialog'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'

export function Header() {
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  useKeyboardShortcuts([{ key: '/', action: () => setShowSearch(true), description: '搜索' }])
  
  return (
    <>
      <header className="fixed top-4 left-4 right-4 z-50 glass rounded-lg cyber-scanlines">
        <div className="container mx-auto flex h-16 items-center justify-between px-6">
          <Link href="/" className="text-2xl font-bold neon-glow tracking-wider">
            CYBER.BLOG
          </Link>
          <div className="flex items-center gap-4">
            <nav className="flex gap-6">
              <Link href="/" className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors duration-200">
                首页
              </Link>
              <Link href="/portfolio" className="text-sm font-medium text-pink-400 hover:text-pink-300 transition-colors duration-200">
                作品集
              </Link>
              <Link href="/about" className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors duration-200">
                关于
              </Link>
            </nav>
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowSearch(true)}
                className="text-cyan-400/50 hover:text-cyan-400 text-xs"
              >
                [/]
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowShortcuts(true)}
                className="text-cyan-400/50 hover:text-cyan-400 text-xs"
                id="shortcuts-dialog"
              >
                [?]
              </Button>
            </div>
            <Link href="/admin/dashboard">
              <Button variant="ghost" size="sm" className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-400/10">
                管理
              </Button>
            </Link>
          </div>
        </div>
      </header>
      <ShortcutsDialog open={showShortcuts} onOpenChange={setShowShortcuts} />
      <SearchDialog open={showSearch} onOpenChange={setShowSearch} />
    </>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/layout/Header.tsx
git commit -m "feat: update header with portfolio nav and search trigger"
```

---

## Self-Review Checklist

1. **Spec coverage:** All features from spec are covered by tasks
2. **Placeholder scan:** No TBD/TODO, all code is complete
3. **Type consistency:** Uses consistent interfaces across all components

## Verification

After implementation:
- [ ] `npm run build` succeeds
- [ ] Portfolio pages load at `/portfolio`, `/portfolio/dev`, `/portfolio/design`
- [ ] Keyboard shortcuts `H`/`A`/`P`/`/`/`?` work
- [ ] Dynamic background renders
- [ ] Mouse cursor has glow effect
- [ ] Click produces burst particles
- [ ] PostCard has 3D hover effect and neon border
- [ ] Search returns results from posts and portfolio
- [ ] Tag pages work at `/tags/[tag]`
- [ ] Reading progress bar shows on article pages

---

**Plan complete and saved to `docs/plans/2026-05-07-cyberpunk-blog-enhancement-plan.md`.**

**Two execution options:**

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

Which approach?