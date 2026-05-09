'use client'

import { useState } from 'react'
import Link from 'next/link'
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
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleteTitle, setDeleteTitle] = useState('')

  const openDeleteDialog = (post: Post) => {
    setDeleteId(post.id)
    setDeleteTitle(post.title)
  }

  return (
    <>
      {/* Mobile: Card Layout */}
      <div className="md:hidden space-y-3">
        {posts.length === 0 ? (
          <p className="text-cyan-400/50 text-center py-8">暂无文章</p>
        ) : (
          posts.map((post) => (
            <div
              key={post.id}
              className="rounded-lg bg-white/5 border border-cyan-500/20 p-4 hover:border-cyan-500/40 transition-colors duration-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-white truncate">{post.title}</h3>
                  <p className="text-cyan-400/50 text-sm truncate mt-1">{post.slug}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                      post.published
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                    }`}>
                      {post.published ? '已发布' : '草稿'}
                    </span>
                    <span className="text-cyan-400/30 text-xs">
                      {new Date(post.createdAt).toLocaleDateString('zh-CN')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Link href={`/admin/edit/${post.id}`}>
                    <button className="p-2 rounded-lg hover:bg-cyan-500/10 text-cyan-400/70 hover:text-cyan-400 transition-colors duration-200 cursor-pointer">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                  </Link>
                  <button
                    onClick={() => openDeleteDialog(post)}
                    className="p-2 rounded-lg hover:bg-pink-500/10 text-pink-400/70 hover:text-pink-400 transition-colors duration-200 cursor-pointer"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop: Table Layout */}
      <div className="hidden md:block overflow-x-auto">
        {posts.length === 0 ? (
          <p className="text-cyan-400/50 text-center py-8">暂无文章</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-cyan-500/10 hover:bg-transparent">
                <TableHead className="text-cyan-400/70 font-medium">标题</TableHead>
                <TableHead className="text-cyan-400/70 font-medium">Slug</TableHead>
                <TableHead className="text-cyan-400/70 font-medium">状态</TableHead>
                <TableHead className="text-cyan-400/70 font-medium">日期</TableHead>
                <TableHead className="text-cyan-400/70 font-medium text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.map((post) => (
                <TableRow
                  key={post.id}
                  className="border-cyan-500/10 hover:bg-cyan-500/5 transition-colors duration-200 group"
                >
                  <TableCell className="font-medium text-white group-hover:text-cyan-400 transition-colors duration-200">
                    {post.title}
                  </TableCell>
                  <TableCell className="text-cyan-400/50">{post.slug}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                      post.published
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                    }`}>
                      {post.published ? '已发布' : '草稿'}
                    </span>
                  </TableCell>
                  <TableCell className="text-cyan-400/50">
                    {new Date(post.createdAt).toLocaleDateString('zh-CN')}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/admin/edit/${post.id}`}>
                        <button className="p-2 rounded-lg hover:bg-cyan-500/10 text-cyan-400/70 hover:text-cyan-400 transition-colors duration-200 cursor-pointer">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                      </Link>
                      <button
                        onClick={() => openDeleteDialog(post)}
                        className="p-2 rounded-lg hover:bg-pink-500/10 text-pink-400/70 hover:text-pink-400 transition-colors duration-200 cursor-pointer"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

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