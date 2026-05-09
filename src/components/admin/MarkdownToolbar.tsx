'use client'

import { useRef } from 'react'
import { cn } from '@/lib/utils'

interface MarkdownToolbarProps {
  content: string
  onContentChange: (content: string) => void
  title: string
  slug: string
  excerpt: string
  published: boolean
}

interface FormatButton {
  label: string
  icon: string
  prefix: string
  suffix: string
  tooltip: string
}

const formatButtons: FormatButton[] = [
  { label: 'B', icon: 'B', prefix: '**', suffix: '**', tooltip: '粗体' },
  { label: 'I', icon: 'I', prefix: '*', suffix: '*', tooltip: '斜体' },
  { label: 'H1', icon: 'H1', prefix: '# ', suffix: '', tooltip: '标题1' },
  { label: 'H2', icon: 'H2', prefix: '## ', suffix: '', tooltip: '标题2' },
  { label: '</>', icon: '</>', prefix: '`', suffix: '`', tooltip: '行内代码' },
  { label: '{}', icon: '{}', prefix: '\n```\n', suffix: '\n```\n', tooltip: '代码块' },
  { label: 'Link', icon: '🔗', prefix: '[', suffix: '](url)', tooltip: '链接' },
  { label: 'Image', icon: 'Img', prefix: '![', suffix: '](url)', tooltip: '图片' },
  { label: 'Quote', icon: '"', prefix: '> ', suffix: '', tooltip: '引用' },
  { label: 'List', icon: '•', prefix: '- ', suffix: '', tooltip: '列表' },
]

export function MarkdownToolbar({
  content,
  onContentChange,
  title,
  slug,
  excerpt,
  published,
}: MarkdownToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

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
    reader.readAsText(file)

    // Reset input so same file can be selected again
    e.target.value = ''
  }

  const handleExportMD = () => {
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
    a.download = `${slug || 'untitled'}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleExportPDF = () => {
    window.print()
  }

  const insertFormat = (prefix: string, suffix: string) => {
    const textarea = document.querySelector('textarea[data-markdown-editor]') as HTMLTextAreaElement
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = content.substring(start, end)
    const beforeText = content.substring(0, start)
    const afterText = content.substring(end)

    const newText = beforeText + prefix + selectedText + suffix + afterText
    onContentChange(newText)

    // Restore cursor position after state update
    setTimeout(() => {
      textarea.focus()
      const newCursorPos = start + prefix.length + selectedText.length
      textarea.setSelectionRange(newCursorPos, newCursorPos)
    }, 0)
  }

  const charCount = content.length

  return (
    <div className="flex flex-wrap items-center gap-1 p-3 rounded-lg bg-white/5 backdrop-blur-xl border border-cyan-500/20">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".md,text/markdown"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Import/Export buttons */}
      <div className="flex items-center gap-1 pr-3 border-r border-cyan-500/30">
        <button
          type="button"
          onClick={handleImport}
          className="px-3 py-1.5 text-sm rounded-md bg-white/5 hover:bg-cyan-500/20 text-cyan-400/80 hover:text-cyan-400 transition-all duration-200 flex items-center gap-1.5"
          title="导入 Markdown 文件"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          导入
        </button>
        <button
          type="button"
          onClick={handleExportMD}
          className="px-3 py-1.5 text-sm rounded-md bg-white/5 hover:bg-cyan-500/20 text-cyan-400/80 hover:text-cyan-400 transition-all duration-200 flex items-center gap-1.5"
          title="导出 Markdown 文件"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          MD
        </button>
        <button
          type="button"
          onClick={handleExportPDF}
          className="px-3 py-1.5 text-sm rounded-md bg-white/5 hover:bg-cyan-500/20 text-cyan-400/80 hover:text-cyan-400 transition-all duration-200 flex items-center gap-1.5"
          title="打印/导出 PDF"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
          PDF
        </button>
      </div>

      {/* Format buttons */}
      <div className="flex items-center gap-0.5">
        {formatButtons.map((btn) => (
          <button
            key={btn.label}
            type="button"
            onClick={() => insertFormat(btn.prefix, btn.suffix)}
            className={cn(
              'w-8 h-8 flex items-center justify-center rounded-md text-sm font-medium',
              'bg-white/5 hover:bg-cyan-500/30 text-cyan-400/70 hover:text-cyan-300',
              'transition-all duration-200',
              btn.label === 'B' && 'font-bold',
              btn.label === 'I' && 'italic'
            )}
            title={btn.tooltip}
          >
            {btn.icon}
          </button>
        ))}
      </div>

      {/* Divider */}
      <div className="flex-1 min-w-[1px]" />

      {/* Character count */}
      <div className="pl-3 text-sm text-cyan-400/50 font-mono">
        {charCount.toLocaleString()} 字符
      </div>
    </div>
  )
}
