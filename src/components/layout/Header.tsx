'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ShortcutsDialog } from '@/components/ui/ShortcutsDialog'
import { SearchDialog } from '@/components/ui/SearchDialog'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'

export function Header() {
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  useKeyboardShortcuts([{ key: '/', action: () => setShowSearch(true), description: '搜索' }])

  return (
    <>
      <header className="fixed top-4 left-4 right-4 z-50 glass rounded-lg cyber-scanlines">
        <div className="container mx-auto flex h-16 items-center justify-between px-6">
          <Link href="/" className="text-2xl font-bold neon-glow tracking-wider">
            CYBER.BLOG
          </Link>
          <div className="flex items-center gap-4">
            <nav className="flex gap-6">
              <Link href="/" className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors duration-200">
                首页
              </Link>
              <Link href="/portfolio" className="text-sm font-medium text-pink-400 hover:text-pink-300 transition-colors duration-200">
                作品集
              </Link>
              <Link href="/about" className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors duration-200">
                关于
              </Link>
            </nav>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSearch(true)}
                className="text-cyan-400/50 hover:text-cyan-400 text-xs"
              >
                [/]
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowShortcuts(true)}
                className="text-cyan-400/50 hover:text-cyan-400 text-xs"
              >
                [?]
              </Button>
            </div>
            <Link href="/admin/dashboard">
              <Button variant="ghost" size="sm" className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-400/10">
                管理
              </Button>
            </Link>
          </div>
        </div>
      </header>
      <ShortcutsDialog open={showShortcuts} onOpenChange={setShowShortcuts} />
      <SearchDialog open={showSearch} onOpenChange={setShowSearch} />
    </>
  )
}