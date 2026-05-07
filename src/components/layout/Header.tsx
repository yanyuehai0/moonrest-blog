import Link from 'next/link'
import { Button } from '@/components/ui/button'

export function Header() {
  return (
    <header className="border-b">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold">
          我的博客
        </Link>
        <nav className="flex gap-4">
          <Link href="/" className="text-sm font-medium hover:underline">
            首页
          </Link>
          <Link href="/about" className="text-sm font-medium hover:underline">
            关于
          </Link>
          <Link href="/admin/dashboard">
            <Button variant="ghost" size="sm">
              管理
            </Button>
          </Link>
        </nav>
      </div>
    </header>
  )
}
