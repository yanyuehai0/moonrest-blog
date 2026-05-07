import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function AboutPage() {
  return (
    <div className="container mx-auto max-w-3xl py-8 px-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl">关于我</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-slate dark:prose-invert">
          <p>
            这是一个使用 Next.js 构建的个人博客。
          </p>
          <p>
            如果你有任何问题，欢迎通过博客留言与我联系。
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
