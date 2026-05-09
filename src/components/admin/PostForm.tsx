'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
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

  // Split editor state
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

  // Handle drag divider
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
      setSplitRatio(Math.min(0.7, Math.max(0.3, newRatio)))
    }

    const handleMouseUp = () => {
      if (isDragging.current) {
        isDragging.current = false
        document.body.style.cursor = ''
        document.body.style.userSelect = ''
      }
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
            color: #e0e0e0 !important;
            padding: 2rem;
          }
          .print-content::before {
            content: '';
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            height: 4px;
            background: linear-gradient(90deg, #06b6d4, #ec4899, #06b6d4);
            background-size: 200% 100%;
            animation: gradient-flow 3s linear infinite;
          }
          @keyframes gradient-flow {
            0% { background-position: 0% 50%; }
            100% { background-position: 200% 50%; }
          }
          .print-content h1 {
            background: linear-gradient(90deg, #06b6d4, #ec4899);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            font-size: 2rem;
            margin-bottom: 1.5rem;
          }
          .print-content pre {
            background: #1a1a2e !important;
            border: 1px solid #06b6d433;
            border-radius: 8px;
            padding: 1rem;
            overflow-x: auto;
          }
          .print-content code {
            background: #1a1a2e !important;
            color: #06b6d4;
          }
          .print-content a {
            color: #06b6d4 !important;
          }
          @page {
            margin: 2cm;
            background: #0a0a0f;
          }
          .print-header {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            padding: 1rem 2rem;
            background: linear-gradient(180deg, #0a0a0f 0%, transparent 100%);
            color: #06b6d4;
            font-size: 0.75rem;
            text-align: center;
          }
          .print-footer {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            padding: 1rem 2rem;
            background: linear-gradient(0deg, #0a0a0f 0%, transparent 100%);
            color: #666;
            font-size: 0.75rem;
            text-align: center;
          }
        }
      `}</style>

      <form onSubmit={handleSubmit} className="space-y-6">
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
            rows={3}
            className="w-full px-4 py-3 rounded-lg bg-white/5 border border-cyan-500/30 text-white placeholder:text-cyan-400/30 focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/20 transition-all duration-200 outline-none resize-none"
          />
        </div>

        {/* Editor */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-cyan-400/70">
            内容 (Markdown)
          </label>

          {/* Toolbar */}
          <MarkdownToolbar
            content={content}
            onContentChange={setContent}
            title={title}
            slug={slug}
            excerpt={excerpt}
            published={published}
          />

          {/* Split Editor - Desktop */}
          <div
            ref={containerRef}
            className="hidden md:flex h-[600px] rounded-lg overflow-hidden border border-cyan-500/30"
          >
            {/* Editor Panel */}
            <div
              className="flex flex-col bg-white/5"
              style={{ width: `${splitRatio * 100}%` }}
            >
              <div className="px-4 py-2 text-xs text-cyan-400/50 border-b border-cyan-500/20 font-mono bg-white/5">
                编辑器
              </div>
              <textarea
                data-markdown-editor
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="使用 Markdown 编写文章内容..."
                className="flex-1 w-full px-4 py-3 bg-transparent text-white placeholder:text-cyan-400/30 outline-none resize-none font-mono text-sm"
              />
            </div>

            {/* Drag Handle */}
            <div
              onMouseDown={handleMouseDown}
              className="w-1 bg-cyan-500/30 hover:bg-cyan-500/50 cursor-col-resize transition-colors relative group"
            >
              <div className="absolute inset-y-0 -left-1 -right-1 group-hover:bg-cyan-500/20" />
            </div>

            {/* Preview Panel */}
            <div
              className="flex flex-col bg-black/30"
              style={{ width: `${(1 - splitRatio) * 100}%` }}
            >
              <div className="px-4 py-2 text-xs text-pink-400/50 border-b border-cyan-500/20 font-mono bg-white/5">
                预览
              </div>
              <div className="flex-1 overflow-auto px-6 py-4 print-content">
                <MarkdownPreview content={content} />
              </div>
            </div>
          </div>

          {/* Mobile Tabs */}
          <div className="md:hidden">
            {/* Tab Buttons */}
            <div className="flex rounded-lg overflow-hidden border border-cyan-500/30 mb-4">
              <button
                type="button"
                onClick={() => setActiveTab('edit')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  activeTab === 'edit'
                    ? 'bg-cyan-500/20 text-cyan-400'
                    : 'bg-white/5 text-cyan-400/50 hover:bg-white/10'
                }`}
              >
                编辑
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  activeTab === 'preview'
                    ? 'bg-pink-500/20 text-pink-400'
                    : 'bg-white/5 text-cyan-400/50 hover:bg-white/10'
                }`}
              >
                预览
              </button>
            </div>

            {/* Mobile Editor */}
            <div className="rounded-lg border border-cyan-500/30 overflow-hidden">
              {activeTab === 'edit' ? (
                <textarea
                  data-markdown-editor
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="使用 Markdown 编写文章内容..."
                  className="w-full h-[400px] px-4 py-3 bg-white/5 text-white placeholder:text-cyan-400/30 outline-none resize-none font-mono text-sm"
                />
              ) : (
                <div className="h-[400px] overflow-auto px-4 py-3 bg-black/30 print-content">
                  <MarkdownPreview content={content} />
                </div>
              )}
            </div>
          </div>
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
          <label className="text-sm font-medium text-cyan-400/70 cursor-pointer" onClick={() => setPublished(!published)}>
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
    </>
  )
}