import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

interface PostCardProps {
  post: {
    id: string
    title: string
    slug: string
    excerpt: string | null
    createdAt: Date | string
  }
}

export function PostCard({ post }: PostCardProps) {
  const date = typeof post.createdAt === 'string' ? new Date(post.createdAt) : post.createdAt
  const formattedDate = date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <Link href={`/posts/${post.slug}`}>
      <Card className="h-full bg-card/50 border-pink-500/20 hover:border-pink-500/50 transition-all duration-300 hover:shadow-[0_0_30px_rgba(236,72,153,0.3)] hover:-translate-y-1 cursor-pointer group">
        <CardHeader>
          <CardTitle className="line-clamp-2 text-lg group-hover:text-pink-400 transition-colors duration-200">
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
        <div className="h-1 w-0 bg-gradient-to-r from-cyan-500 to-pink-500 group-hover:w-full transition-all duration-500" />
      </Card>
    </Link>
  )
}