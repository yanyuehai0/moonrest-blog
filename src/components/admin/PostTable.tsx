'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DeleteDialog } from './DeleteDialog'

interface Post {
  id: string
  title: string
  slug: string
  excerpt: string | null
  published: boolean
  createdAt: Date | string
}

interface PostTableProps {
  posts: Post[]
}

export function PostTable({ posts }: PostTableProps) {
  const router = useRouter()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleteTitle, setDeleteTitle] = useState('')

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/admin/login')
    router.refresh()
  }

  const openDeleteDialog = (post: Post) => {
    setDeleteId(post.id)
    setDeleteTitle(post.title)
  }

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">文章管理</h1>
        <div className="space-x-2">
          <Button variant="outline" onClick={handleLogout}>
            登出
          </Button>
          <Link href="/admin/new">
            <Button>新建文章</Button>
          </Link>
        </div>
      </div>

      {posts.length === 0 ? (
        <p className="text-muted-foreground">暂无文章</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>标题</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>日期</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.map((post) => (
              <TableRow key={post.id}>
                <TableCell className="font-medium">{post.title}</TableCell>
                <TableCell className="text-muted-foreground">{post.slug}</TableCell>
                <TableCell>{post.published ? '已发布' : '草稿'}</TableCell>
                <TableCell>
                  {new Date(post.createdAt).toLocaleDateString('zh-CN')}
                </TableCell>
                <TableCell className="space-x-2">
                  <Link href={`/admin/edit/${post.id}`}>
                    <Button variant="ghost" size="sm">
                      编辑
                    </Button>
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => openDeleteDialog(post)}>
                    删除
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {deleteId && (
        <DeleteDialog
          open={!!deleteId}
          onOpenChange={(open) => {
            if (!open) {
              setDeleteId(null)
              setDeleteTitle('')
            }
          }}
          postId={deleteId}
          postTitle={deleteTitle}
        />
      )}
    </>
  )
}