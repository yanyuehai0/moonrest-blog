'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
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
  const [showToolbar, setShowToolbar] = useState(false)
  const [showMeta, setShowMeta] = useState(false)
  const [view, setView] = useState<'write' | 'preview' | 'split'>('split')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const toolbarRef = useRef<HTMLDivElement>(null)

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

  // Insert text at cursor position
  const insertText = useCallback((before: string, after: string = '') => {
    const textarea = textareaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selected = content.substring(start, end)
    const newText = content.substring(0, start) + before + selected + after + content.substring(end)
    setContent(newText)

    setTimeout(() => {
      textarea.focus()
      const newPos = start + before.length + selected.length
      textarea.setSelectionRange(newPos, newPos)
    }, 0)
  }, [content])

  // Handle file import
  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.md,.markdown'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (event) => {
        setContent(event.target?.result as string)
      }
      reader.readAsText(file)
    }
    input.click()
  }

  // Handle MD export
  const handleExportMd = () => {
    const frontMatter = `---
title: "${title}"
slug: "${slug}"
excerpt: "${excerpt}"
published: ${published}
---

`
    const fullContent = frontMatter + content
    const blob = new Blob([fullContent], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${slug || 'article'}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Handle PDF export
  const handleExportPdf = () => {
    window.print()
  }

  // Handle submit
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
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

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMod = e.metaKey || e.ctrlKey
      if (!isMod) return

      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault()
          insertText('**', '**')
          setShowToolbar(true)
          break
        case 'i':
          e.preventDefault()
          insertText('*', '*')
          setShowToolbar(true)
          break
        case 'k':
          e.preventDefault()
          insertText('[', '](url)')
          setShowToolbar(true)
          break
        case 's':
          e.preventDefault()
          handleSubmit()
          break
        case 'e':
          if (e.shiftKey) {
            e.preventDefault()
            handleExportMd()
          }
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [insertText])

  const [showShortcutModal, setShowShortcutModal] = useState(false)

  const shortcuts = [
    { key: 'Ctrl+B', action: '加粗' },
    { key: 'Ctrl+I', action: '斜体' },
    { key: 'Ctrl+K', action: '链接' },
    { key: 'Ctrl+S', action: '保存' },
    { key: 'Ctrl+Shift+E', action: '导出 MD' },
    { key: 'Ctrl+Shift+P', action: '导出 PDF' },
  ]

  const charCount = content.length
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0

  return (
    <>
      <style jsx global>{`
        .print-content { display: none; }
        @media print {
          body * { visibility: hidden; }
          .print-content, .print-content * { visibility: visible; display: block !important; }
          .print-content {
            position: absolute; left: 0; top: 0; width: 100%;
            background: #0a0a0f !important; color: #e0e0e0 !important; padding: 2rem;
          }
          .print-content h1 {
            background: linear-gradient(90deg, #06b6d4, #ec4899);
            -webkit-background-clip: text; -webkit-text-fill-color: transparent;
            font-size: 2rem; margin-bottom: 1.5rem;
          }
          @page { margin: 2cm; background: #0a0a0f; }
        }
      `}</style>

      <div className="h-[calc(100vh-180px)] flex flex-col">
        {/* Minimal Top Bar */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-white/5">
          <div className="flex items-center gap-4">
            {/* View Toggle */}
            <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1">
              <button
                onClick={() => setView('write')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-all duration-200 cursor-pointer ${
                  view === 'write' ? 'bg-cyan-500/30 text-cyan-400' : 'text-cyan-400/50 hover:text-cyan-400'
                }`}
              >
                写作
              </button>
              <button
                onClick={() => setView('split')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-all duration-200 cursor-pointer ${
                  view === 'split' ? 'bg-cyan-500/30 text-cyan-400' : 'text-cyan-400/50 hover:text-cyan-400'
                }`}
              >
                分栏
              </button>
              <button
                onClick={() => setView('preview')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-all duration-200 cursor-pointer ${
                  view === 'preview' ? 'bg-cyan-500/30 text-cyan-400' : 'text-cyan-400/50 hover:text-cyan-400'
                }`}
              >
                预览
              </button>
            </div>

            {/* Meta Toggle */}
            <button
              onClick={() => setShowMeta(!showMeta)}
              className={`text-xs font-medium transition-all duration-200 cursor-pointer ${
                showMeta ? 'text-cyan-400' : 'text-cyan-400/50 hover:text-cyan-400'
              }`}
            >
              {showMeta ? '隐藏详情' : '显示详情'}
            </button>
          </div>

          <div className="flex items-center gap-6">
            <span className="text-xs text-cyan-400/30 font-mono">
              {charCount} 字 · {wordCount} 词
            </span>
            <button
              onClick={handleImport}
              className="text-xs text-cyan-400/50 hover:text-cyan-400 transition-colors duration-200 cursor-pointer"
            >
              导入
            </button>
            <button
              onClick={handleExportMd}
              className="text-xs text-cyan-400/50 hover:text-cyan-400 transition-colors duration-200 cursor-pointer"
            >
              导出 MD
            </button>
            <button
              onClick={handleExportPdf}
              className="text-xs text-cyan-400/50 hover:text-cyan-400 transition-colors duration-200 cursor-pointer"
            >
              导出 PDF
            </button>
          </div>
        </div>

        {/* Meta Panel - Collapsible */}
        {showMeta && (
          <div className="px-6 py-4 border-b border-white/5 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-cyan-400/50">标题</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="文章标题"
                  className="w-full px-3 py-2 text-sm bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/20 outline-none focus:border-cyan-500/30 transition-colors duration-200"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-cyan-400/50">Slug</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="article-slug"
                  className="w-full px-3 py-2 text-sm bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/20 outline-none focus:border-cyan-500/30 transition-colors duration-200 font-mono"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-cyan-400/50">摘要</label>
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="文章摘要（可选）"
                rows={2}
                className="w-full px-3 py-2 text-sm bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/20 outline-none focus:border-cyan-500/30 transition-colors duration-200 resize-none"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setPublished(!published)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 cursor-pointer ${
                  published ? 'bg-cyan-500' : 'bg-white/10'
                }`}
              >
                <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform duration-200 ${
                  published ? 'translate-x-5' : 'translate-x-1'
                }`} />
              </button>
              <span className="text-xs text-cyan-400/50">{published ? '已发布' : '草稿'}</span>
            </div>
          </div>
        )}

        {/* Floating Toolbar */}
        <div
          ref={toolbarRef}
          className={`px-6 py-2 border-b border-white/5 flex items-center gap-2 transition-all duration-300 ${
            showToolbar ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          onMouseEnter={() => setShowToolbar(true)}
        >
          <button onClick={() => insertText('**', '**')} className="w-8 h-8 rounded hover:bg-white/10 text-cyan-400/60 hover:text-cyan-400 transition-colors duration-200 cursor-pointer font-bold text-sm" title="Ctrl+B">B</button>
          <button onClick={() => insertText('*', '*')} className="w-8 h-8 rounded hover:bg-white/10 text-cyan-400/60 hover:text-cyan-400 transition-colors duration-200 cursor-pointer italic text-sm" title="Ctrl+I">I</button>
          <div className="w-px h-4 bg-white/10" />
          <button onClick={() => insertText('# ')} className="px-2 h-8 rounded hover:bg-white/10 text-cyan-400/60 hover:text-cyan-400 transition-colors duration-200 cursor-pointer text-xs font-medium">H1</button>
          <button onClick={() => insertText('## ')} className="px-2 h-8 rounded hover:bg-white/10 text-cyan-400/60 hover:text-cyan-400 transition-colors duration-200 cursor-pointer text-xs font-medium">H2</button>
          <button onClick={() => insertText('`', '`')} className="px-2 h-8 rounded hover:bg-white/10 text-cyan-400/60 hover:text-cyan-400 transition-colors duration-200 cursor-pointer text-xs font-mono" title="行内代码">{'<>'}</button>
          <button onClick={() => insertText('\n```\n', '\n```\n')} className="px-2 h-8 rounded hover:bg-white/10 text-cyan-400/60 hover:text-cyan-400 transition-colors duration-200 cursor-pointer text-xs font-mono" title="代码块">{'{ }'}</button>
          <div className="w-px h-4 bg-white/10" />
          <button onClick={() => insertText('[', '](url)')} className="w-8 h-8 rounded hover:bg-white/10 text-cyan-400/60 hover:text-cyan-400 transition-colors duration-200 cursor-pointer" title="Ctrl+K">
            <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          </button>
          <button onClick={() => insertText('![alt](', ')')} className="w-8 h-8 rounded hover:bg-white/10 text-cyan-400/60 hover:text-cyan-400 transition-colors duration-200 cursor-pointer" title="图片">
            <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </button>
          <button onClick={() => insertText('> ')} className="w-8 h-8 rounded hover:bg-white/10 text-cyan-400/60 hover:text-cyan-400 transition-colors duration-200 cursor-pointer" title="引用">
            <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </button>
          <button onClick={() => insertText('- ')} className="w-8 h-8 rounded hover:bg-white/10 text-cyan-400/60 hover:text-cyan-400 transition-colors duration-200 cursor-pointer" title="列表">
            <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
          </button>
          <div className="flex-1" />
          <button
                onClick={() => setShowShortcutModal(true)}
                className="text-xs text-cyan-400/30 mr-4 hover:text-cyan-400/50 transition-colors duration-200 cursor-pointer"
              >
                快捷键说明
              </button>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Write Mode */}
          {view === 'write' && (
            <div className="flex-1 flex flex-col items-center overflow-hidden">
              <div className="w-full max-w-2xl h-full px-8 py-12">
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  onFocus={() => setShowToolbar(true)}
                  onBlur={(e) => {
                    if (!toolbarRef.current?.contains(e.relatedTarget as Node)) {
                      setShowToolbar(false)
                    }
                  }}
                  placeholder="开始书写..."
                  className="w-full h-full bg-transparent text-white/90 placeholder:text-white/20 outline-none resize-none font-mono text-[16px] leading-[1.9] tracking-wide"
                  style={{ tabSize: 2 }}
                />
              </div>
            </div>
          )}

          {/* Split Mode */}
          {view === 'split' && (
            <>
              <div className="flex-1 flex flex-col border-r border-white/5">
                <div className="px-8 py-6 h-full overflow-hidden">
                  <textarea
                    ref={textareaRef}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onFocus={() => setShowToolbar(true)}
                    onBlur={(e) => {
                      if (!toolbarRef.current?.contains(e.relatedTarget as Node)) {
                        setShowToolbar(false)
                      }
                    }}
                    placeholder="开始书写..."
                    className="w-full h-full bg-transparent text-white/90 placeholder:text-white/20 outline-none resize-none font-mono text-[15px] leading-[1.8]"
                    style={{ tabSize: 2 }}
                  />
                </div>
              </div>
              <div className="flex-1 overflow-auto bg-black/20">
                <div className="px-8 py-6">
                  <MarkdownPreview content={content} />
                </div>
              </div>
            </>
          )}

          {/* Preview Mode */}
          {view === 'preview' && (
            <div className="flex-1 overflow-auto bg-black/20">
              <div className="max-w-3xl mx-auto px-8 py-6">
                <MarkdownPreview content={content} />
              </div>
            </div>
          )}
        </div>

        {/* Bottom Action Bar */}
        <div className="px-6 py-4 border-t border-white/5 flex items-center justify-end">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push('/admin/dashboard')}
              className="px-5 py-2.5 rounded-lg text-sm text-cyan-400/60 hover:text-cyan-400 hover:bg-white/5 transition-all duration-200 cursor-pointer"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => handleSubmit()}
              disabled={loading}
              className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-pink-500 hover:from-cyan-400 hover:to-pink-400 text-white text-sm font-medium rounded-lg transition-all duration-200 disabled:opacity-50 cursor-pointer shadow-lg shadow-cyan-500/20"
            >
              {loading ? '保存中...' : '保存'}
            </button>
          </div>
        </div>
      </div>

      {/* Shortcut Modal */}
      {showShortcutModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
          onClick={() => setShowShortcutModal(false)}
        >
          <div
            className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1a] border border-cyan-500/30 rounded-xl p-6 w-80 shadow-xl shadow-cyan-500/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-cyan-400">键盘快捷键</h3>
              <button
                onClick={() => setShowShortcutModal(false)}
                className="w-6 h-6 rounded hover:bg-white/10 flex items-center justify-center text-cyan-400/50 hover:text-cyan-400 transition-colors duration-200 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-2">
              {shortcuts.map((s) => (
                <div key={s.key} className="flex items-center justify-between py-2 border-b border-white/5">
                  <span className="text-xs text-cyan-400/70">{s.action}</span>
                  <kbd className="px-2 py-1 text-xs bg-white/10 rounded text-cyan-300 font-mono">{s.key}</kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Print Content */}
      <div className="print-content p-8">
        <h1 className="text-2xl font-bold mb-6">{title}</h1>
        <MarkdownPreview content={content} />
      </div>
    </>
  )
}
