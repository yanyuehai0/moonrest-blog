# Markdown 编辑器增强实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为管理后台文章编辑页面实现分栏 Markdown 编辑器，支持实时预览、导入导出 MD/PDF

**Architecture:** 分栏布局编辑器，桌面端左右分栏，移动端标签页切换。使用 react-markdown 渲染预览，window.print() + CSS 打印样式导出 PDF。

**Tech Stack:** Next.js App Router, react-markdown, remark-gfm, react-syntax-highlighter

---

## 文件结构

```
src/components/admin/
├── PostForm.tsx          # 主组件，重写自原文件
├── MarkdownToolbar.tsx    # 新建：工具栏组件
├── MarkdownPreview.tsx   # 新建：预览组件
└── PrintStyles.css       # 新建：PDF打印样式（内联或模块）
```

---

## Task 1: MarkdownToolbar 工具栏组件

**Files:**
- Create: `src/components/admin/MarkdownToolbar.tsx`

- [ ] **Step 1: 创建工具栏组件基础结构**

```tsx
'use client'

import { useRef } from 'react'

interface MarkdownToolbarProps {
  content: string
  onContentChange: (content: string) => void
  title: string
  slug: string
  excerpt: string
  published: boolean
}

export function MarkdownToolbar({
  content,
  onContentChange,
  title,
  slug,
  excerpt,
  published,
}: MarkdownToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 插入文本到光标位置
  const insertText = (before: string, after: string = '') => {
    const textarea = document.querySelector('textarea[data-markdown-editor]') as HTMLTextAreaElement
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selected = content.substring(start, end)
    const newText = content.substring(0, start) + before + selected + after + content.substring(end)
    onContentChange(newText)

    // 设置光标位置
    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(start + before.length, start + before.length + selected.length)
    }, 0)
  }

  // 导入 MD 文件
  const handleImport = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      onContentChange(text)
    }
    reader.readAsText(file, 'UTF-8')

    // 重置 input 以允许再次选择同一文件
    e.target.value = ''
  }

  // 导出 MD 文件
  const handleExportMd = () => {
    const frontMatter = `---
title: ${title}
slug: ${slug}
excerpt: ${excerpt}
published: ${published}
---

`
    const fullContent = frontMatter + content
    const blob = new Blob([fullContent], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${slug || 'article'}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  // 导出 PDF
  const handleExportPdf = () => {
    window.print()
  }

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.markdown"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex flex-wrap items-center gap-2 p-3 rounded-lg bg-white/5 border border-cyan-500/20 mb-3">
        {/* 导入/导出按钮组 */}
        <div className="flex items-center gap-1 pr-2 border-r border-cyan-500/20">
          <button
            type="button"
            onClick={handleImport}
            className="px-3 py-1.5 rounded text-xs font-medium text-cyan-400/70 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors duration-200 cursor-pointer"
          >
            导入
          </button>
          <button
            type="button"
            onClick={handleExportMd}
            className="px-3 py-1.5 rounded text-xs font-medium text-cyan-400/70 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors duration-200 cursor-pointer"
          >
            导出MD
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="px-3 py-1.5 rounded text-xs font-medium text-pink-400/70 hover:text-pink-400 hover:bg-pink-500/10 transition-colors duration-200 cursor-pointer"
          >
            导出PDF
          </button>
        </div>

        {/* 格式按钮组 */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => insertText('**', '**')}
            className="w-8 h-8 rounded hover:bg-cyan-500/10 text-cyan-400/70 hover:text-cyan-400 transition-colors duration-200 cursor-pointer font-bold"
            title="粗体"
          >
            B
          </button>
          <button
            type="button"
            onClick={() => insertText('*', '*')}
            className="w-8 h-8 rounded hover:bg-cyan-500/10 text-cyan-400/70 hover:text-cyan-400 transition-colors duration-200 cursor-pointer italic"
            title="斜体"
          >
            I
          </button>
          <button
            type="button"
            onClick={() => insertText('# ')}
            className="w-8 h-8 rounded hover:bg-cyan-500/10 text-cyan-400/70 hover:text-cyan-400 transition-colors duration-200 cursor-pointer text-sm font-bold"
            title="标题1"
          >
            H1
          </button>
          <button
            type="button"
            onClick={() => insertText('## ')}
            className="w-8 h-8 rounded hover:bg-cyan-500/10 text-cyan-400/70 hover:text-cyan-400 transition-colors duration-200 cursor-pointer text-sm font-bold"
            title="标题2"
          >
            H2
          </button>
          <button
            type="button"
            onClick={() => insertText('`', '`')}
            className="w-8 h-8 rounded hover:bg-cyan-500/10 text-cyan-400/70 hover:text-cyan-400 transition-colors duration-200 cursor-pointer font-mono text-sm"
            title="行内代码"
          >
            {'</>'}
          </button>
          <button
            type="button"
            onClick={() => insertText('```\n', '\n```')}
            className="w-8 h-8 rounded hover:bg-cyan-500/10 text-cyan-400/70 hover:text-cyan-400 transition-colors duration-200 cursor-pointer font-mono text-xs"
            title="代码块"
          >
            {'{ }'}
          </button>
          <button
            type="button"
            onClick={() => insertText('[', '](url)')}
            className="w-8 h-8 rounded hover:bg-cyan-500/10 text-cyan-400/70 hover:text-cyan-400 transition-colors duration-200 cursor-pointer"
            title="链接"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => insertText('![alt](', ')')}
            className="w-8 h-8 rounded hover:bg-cyan-500/10 text-cyan-400/70 hover:text-cyan-400 transition-colors duration-200 cursor-pointer"
            title="图片"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => insertText('> ')}
            className="w-8 h-8 rounded hover:bg-cyan-500/10 text-cyan-400/70 hover:text-cyan-400 transition-colors duration-200 cursor-pointer"
            title="引用"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => insertText('- ')}
            className="w-8 h-8 rounded hover:bg-cyan-500/10 text-cyan-400/70 hover:text-cyan-400 transition-colors duration-200 cursor-pointer"
            title="列表"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* 字数统计 */}
        <div className="ml-auto text-xs text-cyan-400/50">
          {content.length} 字符
        </div>
      </div>
    </>
  )
}
```

- [ ] **Step 2: 提交**
```bash
git add src/components/admin/MarkdownToolbar.tsx
git commit -m "feat: add MarkdownToolbar component with import/export buttons"
```

---

## Task 2: MarkdownPreview 预览组件

**Files:**
- Create: `src/components/admin/MarkdownPreview.tsx`

- [ ] **Step 1: 创建预览组件**

```tsx
'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/cjs/styles/prism'

interface MarkdownPreviewProps {
  content: string
}

export function MarkdownPreview({ content }: MarkdownPreviewProps) {
  return (
    <div className="prose prose-invert prose-cyan max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '')
            const inline = !match
            return inline ? (
              <code
                className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-400 font-mono text-sm"
                {...props}
              >
                {children}
              </code>
            ) : (
              <SyntaxHighlighter
                style={oneDark}
                language={match[1]}
                PreTag="div"
                className="rounded-lg !bg-[#1a1a2e] !border border-cyan-500/20"
              >
                {String(children).replace(/\n$/, '')}
              </SyntaxHighlighter>
            )
          },
          a({ href, children }) {
            return (
              <a href={href} className="text-cyan-400 hover:text-cyan-300 underline" target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            )
          },
          table({ children }) {
            return (
              <div className="overflow-x-auto">
                <table className="table-auto border-collapse border border-cyan-500/20">
                  {children}
                </table>
              </div>
            )
          },
          th({ children }) {
            return (
              <th className="border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-left text-cyan-400">
                {children}
              </th>
            )
          },
          td({ children }) {
            return (
              <td className="border border-cyan-500/20 px-4 py-2">
                {children}
              </td>
            )
          },
          blockquote({ children }) {
            return (
              <blockquote className="border-l-4 border-cyan-500/50 pl-4 py-1 my-4 bg-cyan-500/5 rounded-r-lg">
                {children}
              </blockquote>
            )
          },
          h1({ children }) {
            return (
              <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text text-transparent mt-6 mb-4">
                {children}
              </h1>
            )
          },
          h2({ children }) {
            return (
              <h2 className="text-xl font-bold text-white mt-6 mb-3">
                {children}
              </h2>
            )
          },
          h3({ children }) {
            return (
              <h3 className="text-lg font-semibold text-cyan-400 mt-4 mb-2">
                {children}
              </h3>
            )
          },
          p({ children }) {
            return (
              <p className="text-cyan-100/80 leading-relaxed mb-4">
                {children}
              </p>
            )
          },
          ul({ children }) {
            return <ul className="list-disc list-inside space-y-1 text-cyan-100/80 mb-4">{children}</ul>
          },
          ol({ children }) {
            return <ol className="list-decimal list-inside space-y-1 text-cyan-100/80 mb-4">{children}</ol>
          },
          li({ children }) {
            return <li className="text-cyan-100/80">{children}</li>
          },
          input({ type, checked }) {
            if (type === 'checkbox') {
              return (
                <input
                  type="checkbox"
                  checked={checked}
                  readOnly
                  className="mr-2 accent-cyan-500"
                />
              )
            }
            return null
          },
          hr() {
            return <hr className="border-cyan-500/20 my-6" />
          },
          img({ src, alt }) {
            return (
              <img
                src={src}
                alt={alt}
                className="rounded-lg max-w-full h-auto my-4 border border-cyan-500/20"
              />
            )
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
```

- [ ] **Step 2: 提交**
```bash
git add src/components/admin/MarkdownPreview.tsx
git commit -m "feat: add MarkdownPreview component with syntax highlighting"
```

---

## Task 3: 重写 PostForm 主组件

**Files:**
- Modify: `src/components/admin/PostForm.tsx`

- [ ] **Step 1: 重写 PostForm 组件**

```tsx
'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { MarkdownToolbar } from './MarkdownToolbar'
import { MarkdownPreview } from './MarkdownPreview'

interface PostFormProps {
  post?: {
    id: string
    title: string
    slug: string
    content: string
    excerpt: string | null
    published: boolean
  }
}

export function PostForm({ post }: PostFormProps) {
  const router = useRouter()
  const [title, setTitle] = useState(post?.title || '')
  const [slug, setSlug] = useState(post?.slug || '')
  const [content, setContent] = useState(post?.content || '')
  const [excerpt, setExcerpt] = useState(post?.excerpt || '')
  const [published, setPublished] = useState(post?.published || false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit')
  const [splitRatio, setSplitRatio] = useState(0.5)
  const containerRef = useRef<HTMLDivElement>(null)
  const isDragging = useRef(false)

  // Auto-generate slug from title
  useEffect(() => {
    if (!post && title) {
      setSlug(
        title
          .toLowerCase()
          .replace(/[^a-z0-9一-龥]/g, '-')
          .replace(/-+/g, '-')
          .replace(/^-|-$/g, '')
      )
    }
  }, [title, post])

  // Handle split drag
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    isDragging.current = true
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
  }, [])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current || !containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const newRatio = (e.clientX - rect.left) / rect.width
      setSplitRatio(Math.max(0.3, Math.min(0.7, newRatio)))
    }

    const handleMouseUp = () => {
      isDragging.current = false
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const url = post ? `/api/posts/${post.id}` : '/api/posts'
      const method = post ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, slug, content, excerpt, published }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || '保存失败')
        return
      }

      router.push('/admin/dashboard')
    } catch {
      setError('网络错误')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Print styles for PDF export */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-content,
          .print-content * {
            visibility: visible;
          }
          .print-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: #0a0a0f !important;
            color: #fff !important;
          }
          .print-header {
            display: block !important;
            background: linear-gradient(135deg, rgba(0, 255, 255, 0.2), rgba(255, 0, 255, 0.2));
            padding: 20px 40px;
            margin-bottom: 30px;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .print-title {
            font-size: 28px;
            background: linear-gradient(135deg, #0ff, #f0f);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            margin-bottom: 10px;
          }
          .print-content h1,
          .print-content h2,
          .print-content h3 {
            color: #fff !important;
          }
          .print-content p,
          .print-content li,
          .print-content td,
          .print-content th,
          .print-content span {
            color: #ccc !important;
          }
          .print-content pre {
            background: #1a1a2e !important;
            border: 1px solid rgba(0, 255, 255, 0.3) !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .print-content code {
            background: rgba(0, 255, 255, 0.1) !important;
            padding: 2px 6px !important;
            border-radius: 4px !important;
          }
          .print-footer {
            display: block !important;
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            text-align: center;
            padding: 15px;
            border-top: 1px solid rgba(0, 255, 255, 0.2);
            font-size: 12px;
            color: rgba(0, 255, 255, 0.5);
          }
          @page {
            size: A4;
            margin: 15mm;
          }
        }
        .print-header,
        .print-footer {
          display: none;
        }
      `}</style>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-4 rounded-lg bg-pink-500/10 border border-pink-500/30 text-pink-400 flex items-center gap-3">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        {/* Title */}
        <div className="space-y-2">
          <label htmlFor="title" className="text-sm font-medium text-cyan-400/70">
            标题
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="输入文章标题"
            required
            className="w-full px-4 py-3 rounded-lg bg-white/5 border border-cyan-500/30 text-white placeholder:text-cyan-400/30 focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/20 transition-all duration-200 outline-none"
          />
        </div>

        {/* Slug */}
        <div className="space-y-2">
          <label htmlFor="slug" className="text-sm font-medium text-cyan-400/70">
            Slug
          </label>
          <input
            id="slug"
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="article-slug"
            pattern="^[a-z0-9-]+$"
            required
            className="w-full px-4 py-3 rounded-lg bg-white/5 border border-cyan-500/30 text-white placeholder:text-cyan-400/30 focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/20 transition-all duration-200 outline-none font-mono text-sm"
          />
          <p className="text-xs text-cyan-400/30">
            只能包含小写字母、数字和连字符
          </p>
        </div>

        {/* Excerpt */}
        <div className="space-y-2">
          <label htmlFor="excerpt" className="text-sm font-medium text-cyan-400/70">
            摘要
          </label>
          <textarea
            id="excerpt"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="文章摘要（可选）"
            rows={2}
            className="w-full px-4 py-3 rounded-lg bg-white/5 border border-cyan-500/30 text-white placeholder:text-cyan-400/30 focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/20 transition-all duration-200 outline-none resize-none"
          />
        </div>

        {/* Mobile Tab Switcher */}
        <div className="md:hidden flex rounded-lg bg-white/5 border border-cyan-500/20 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('edit')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 cursor-pointer ${
              activeTab === 'edit'
                ? 'bg-cyan-500/20 text-cyan-400'
                : 'text-cyan-400/50 hover:text-cyan-400'
            }`}
          >
            编辑
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 cursor-pointer ${
              activeTab === 'preview'
                ? 'bg-cyan-500/20 text-cyan-400'
                : 'text-cyan-400/50 hover:text-cyan-400'
            }`}
          >
            预览
          </button>
        </div>

        {/* Editor / Preview */}
        <div
          ref={containerRef}
          className="hidden md:block rounded-lg bg-[#0a0a0f]/50 border border-cyan-500/20 overflow-hidden"
        >
          <MarkdownToolbar
            content={content}
            onContentChange={setContent}
            title={title}
            slug={slug}
            excerpt={excerpt}
            published={published}
          />

          <div className="flex" style={{ height: '500px' }}>
            {/* Editor */}
            <div style={{ width: `${splitRatio * 100}%` }} className="relative">
              <textarea
                data-markdown-editor
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="使用 Markdown 编写文章内容..."
                required
                className="w-full h-full p-4 bg-transparent text-cyan-100/80 placeholder:text-cyan-400/30 outline-none resize-none font-mono text-sm leading-relaxed"
              />
            </div>

            {/* Drag Handle */}
            <div
              onMouseDown={handleMouseDown}
              className="w-1 bg-cyan-500/20 hover:bg-cyan-500/40 cursor-col-resize transition-colors duration-200 flex-shrink-0"
            />

            {/* Preview */}
            <div
              style={{ width: `${(1 - splitRatio) * 100}%` }}
              className="overflow-auto p-4 bg-[#0a0a0f]/30"
            >
              <MarkdownPreview content={content} />
            </div>
          </div>
        </div>

        {/* Mobile Editor */}
        <div className="md:hidden space-y-2">
          <label htmlFor="content" className="text-sm font-medium text-cyan-400/70">
            内容 (Markdown)
          </label>
          <MarkdownToolbar
            content={content}
            onContentChange={setContent}
            title={title}
            slug={slug}
            excerpt={excerpt}
            published={published}
          />
          {activeTab === 'edit' ? (
            <textarea
              data-markdown-editor
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="使用 Markdown 编写文章内容..."
              rows={15}
              required
              className="w-full p-4 rounded-lg bg-white/5 border border-cyan-500/30 text-white placeholder:text-cyan-400/30 outline-none resize-none font-mono text-sm"
            />
          ) : (
            <div className="p-4 rounded-lg bg-[#0a0a0f]/50 border border-cyan-500/20 min-h-[300px]">
              <MarkdownPreview content={content} />
            </div>
          )}
        </div>

        {/* Published Switch */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={published}
            onClick={() => setPublished(!published)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 cursor-pointer ${
              published ? 'bg-cyan-500' : 'bg-white/10'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                published ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
          <label
            className="text-sm font-medium text-cyan-400/70 cursor-pointer"
            onClick={() => setPublished(!published)}
          >
            {published ? '已发布' : '存为草稿'}
          </label>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-pink-500 hover:from-cyan-400 hover:to-pink-400 text-white font-medium rounded-lg transition-all duration-200 disabled:opacity-50 cursor-pointer shadow-lg shadow-cyan-500/20 flex items-center gap-2"
          >
            {loading ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                保存中...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                保存
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => router.push('/admin/dashboard')}
            className="px-6 py-3 rounded-lg border border-cyan-500/30 text-cyan-400/70 hover:text-cyan-400 hover:border-cyan-500/50 hover:bg-cyan-500/10 transition-all duration-200 cursor-pointer"
          >
            取消
          </button>
        </div>
      </form>

      {/* Print-only elements */}
      <div className="print-content">
        <div className="print-header">
          <div className="print-title">{title}</div>
          <div className="text-sm text-cyan-400/50">Moonrest - {new Date().toLocaleDateString('zh-CN')}</div>
        </div>
        <div className="p-8">
          <MarkdownPreview content={content} />
        </div>
        <div className="print-footer">
          第 {1} 页 / 共 {1} 页
        </div>
      </div>
    </>
  )
}
```

- [ ] **Step 2: 提交**
```bash
git add src/components/admin/PostForm.tsx
git commit -m "feat: rewrite PostForm with split-pane markdown editor"
```

---

## Task 4: 验证构建

**Files:**
- None (verification only)

- [ ] **Step 1: 运行构建**

```bash
npm run build
```

Expected: Build completes without errors

---

## Task 5: 测试功能

**Files:**
- None (manual testing)

- [ ] **Step 1: 启动开发服务器**

```bash
npm run dev
```

- [ ] **Step 2: 测试编辑/预览**
- 访问 /admin/new 或 /admin/edit/[id]
- 验证分栏布局显示正确
- 验证拖动分割线有效
- 验证 Markdown 预览渲染正确

- [ ] **Step 3: 测试导入导出**
- 导入一个 .md 文件
- 导出 MD 文件
- 导出 PDF (检查打印样式)

---

## 实施检查清单

- [ ] MarkdownToolbar 组件已创建
- [ ] MarkdownPreview 组件已创建
- [ ] PostForm 已重写支持分栏
- [ ] 移动端标签页切换有效
- [ ] 拖动分割线有效
- [ ] 导入 MD 文件有效
- [ ] 导出 MD 文件有效
- [ ] 导出 PDF 样式正确
- [ ] 构建成功

---

## 依赖说明

无需安装新依赖。使用的库：
- `react-markdown` (已有)
- `remark-gfm` (已有)
- `react-syntax-highlighter` (已有)
