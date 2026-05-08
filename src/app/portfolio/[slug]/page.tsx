import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface PortfolioDetailPageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const items = await prisma.portfolioItem.findMany({
    select: { slug: true },
  })
  return items.map((item) => ({ slug: item.slug }))
}

export default async function PortfolioDetailPage({ params }: PortfolioDetailPageProps) {
  const { slug } = await params
  const item = await prisma.portfolioItem.findUnique({
    where: { slug },
  })

  if (!item) {
    notFound()
  }

  const parsedItem = {
    ...item,
    images: JSON.parse(item.images),
    tags: JSON.parse(item.tags),
    techStack: item.techStack ? JSON.parse(item.techStack) : [],
  }

  const date = new Date(item.createdAt)
  const formattedDate = date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <section className="container mx-auto px-4 max-w-4xl">
        <Link href="/portfolio">
          <Button variant="ghost" className="mb-4">
            &larr; 返回作品集
          </Button>
        </Link>

        <h1 className="text-4xl font-bold mb-2" style={{ textShadow: '0 0 10px #ec4899, 0 0 20px #ec4899' }}>
          {parsedItem.title}
        </h1>
        <p className="text-cyan-400 mb-6" style={{ textShadow: '0 0 10px #06b6d4' }}>
          {item.type === 'dev' ? '开发项目' : '设计作品'} / {formattedDate}
        </p>

        <Card className="mb-8 bg-card/50 border-pink-500/30">
          <CardContent className="p-6">
            <p className="text-cyan-400/80 mb-6">{parsedItem.description}</p>

            {parsedItem.techStack.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-pink-400 mb-2">技术栈 / 工具</h3>
                <div className="flex flex-wrap gap-2">
                  {parsedItem.techStack.map((tech: string) => (
                    <span key={tech} className="text-sm px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-400">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {parsedItem.tags.map((tag: string) => (
                <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-400">
                  #{tag}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Image Gallery */}
        {parsedItem.images.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4 text-pink-400">图片展示</h2>
            <div className="grid gap-4">
              {parsedItem.images.map((image: string, index: number) => (
                <div key={index} className="overflow-hidden rounded-lg border border-cyan-500/30">
                  <img
                    src={image}
                    alt={`${parsedItem.title} - 图片 ${index + 1}`}
                    className="w-full h-auto object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Links */}
        <div className="flex gap-4">
          {parsedItem.demoUrl && (
            <a href={parsedItem.demoUrl} target="_blank" rel="noopener noreferrer">
              <Button className="bg-pink-500/20 text-pink-400 hover:bg-pink-500/40">
                查看 Demo
              </Button>
            </a>
          )}
          {parsedItem.repoUrl && (
            <a href={parsedItem.repoUrl} target="_blank" rel="noopener noreferrer">
              <Button className="bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/40">
                查看源码
              </Button>
            </a>
          )}
        </div>
      </section>
    </div>
  )
}
