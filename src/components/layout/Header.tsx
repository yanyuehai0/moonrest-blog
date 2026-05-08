'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { ShortcutsDialog } from '@/components/ui/ShortcutsDialog'
import { useState } from 'react'

export function Header() {
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  useKeyboardShortcuts()

  return (
    <>
      <header className="fixed top-4 left-4 right-4 z-50 glass rounded-lg cyber-scanlines">
        <div className="container mx-auto flex h-16 items-center justify-between px-6">
          <Link href="/" className="text-2xl font-bold neon-glow tracking-wider">
            CYBER.BLOG
          </Link>
          <nav className="flex gap-6">
            <Link href="/" className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors duration-200">
              首页
            </Link>
            <Link href="/about" className="text-sm font-medium text-pink-400 hover:text-pink-300 transition-colors duration-200">
              关于
            </Link>
            <Link href="/portfolio" className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors duration-200">
              作品集
            </Link>
            <Link href="/admin/dashboard">
              <Button variant="ghost" size="sm" className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-400/10">
                管理
              </Button>
            </Link>
            <button
              id="shortcuts-dialog"
              onClick={() => setShortcutsOpen(true)}
              className="text-sm font-medium text-pink-400 hover:text-pink-300 transition-colors duration-200"
            >
              [?]
            </button>
          </nav>
        </div>
      </header>
      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
    </>
  )
}