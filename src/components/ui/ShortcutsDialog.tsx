'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useState } from 'react'

const defaultShortcuts = [
  { key: 'H', description: '首页' },
  { key: 'A', description: '关于' },
  { key: 'P', description: '作品集' },
  { key: 'G', description: 'GitHub' },
  { key: '/', description: '搜索' },
  { key: '?', description: '快捷键帮助' },
  { key: 'Esc', description: '关闭弹窗' },
]

interface ShortcutsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ShortcutsDialog({ open, onOpenChange }: ShortcutsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-pink-500/30">
        <DialogHeader>
          <DialogTitle className="text-xl" style={{ textShadow: '0 0 10px #ec4899' }}>键盘快捷键</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2 mt-4">
          {defaultShortcuts.map(shortcut => (
            <div key={shortcut.key} className="flex items-center justify-between p-2 rounded bg-cyan-500/10">
              <span className="text-cyan-400/70">{shortcut.description}</span>
              <kbd className="px-2 py-1 text-xs font-mono bg-pink-500/20 text-pink-400 rounded border border-pink-500/30">
                {shortcut.key}
              </kbd>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}