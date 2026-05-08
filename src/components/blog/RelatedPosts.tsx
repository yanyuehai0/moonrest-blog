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
      <h3 className="text-xl font-bold mb-6" style={{ textShadow: '0 0 10px #06b6d4' }}>你可能还喜欢</h3>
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
