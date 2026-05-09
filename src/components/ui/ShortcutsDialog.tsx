'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

const shortcuts = [
  { key: '/', description: '打开搜索', category: '通用' },
  { key: 'Esc', description: '关闭弹窗', category: '通用' },
  { key: 'H', description: '首页', category: '导航' },
  { key: 'P', description: '文章', category: '导航' },
  { key: 'O', description: '作品集', category: '导航' },
  { key: 'A', description: '关于', category: '导航' },
  { key: '?', description: '显示帮助', category: '其他' },
]

const categories = ['通用', '导航', '其他']

interface ShortcutsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ShortcutsDialog({ open, onOpenChange }: ShortcutsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 gap-0 max-w-md overflow-hidden" id="shortcuts-dialog">
        {/* Visually hidden title for screen readers */}
        <DialogTitle className="sr-only">键盘快捷键</DialogTitle>

        {/* Header */}
        <div className="px-6 py-4 border-b border-cyan-500/20 bg-gradient-to-r from-cyan-500/5 to-pink-500/5">
          <DialogTitle className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text text-transparent">
            键盘快捷键
          </DialogTitle>
        </div>

        {/* Content */}
        <div className="p-4">
          {categories.map(category => {
            const categoryShortcuts = shortcuts.filter(s => s.category === category)
            return (
              <div key={category} className="mb-4 last:mb-0">
                <h3 className="text-xs font-bold text-cyan-400/50 uppercase tracking-wider mb-2">{category}</h3>
                <div className="space-y-1">
                  {categoryShortcuts.map(shortcut => (
                    <div
                      key={shortcut.key}
                      className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-white/5 transition-colors"
                    >
                      <span className="text-white/70">{shortcut.description}</span>
                      <kbd className="px-3 py-1.5 text-sm font-mono bg-gradient-to-r from-cyan-500/20 to-pink-500/20 text-cyan-400 rounded-lg border border-cyan-500/30 shadow-sm">
                        {shortcut.key}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-cyan-500/10 bg-white/2">
          <p className="text-xs text-center text-cyan-400/30">
            按 <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 mx-1">?</kbd> 随时打开帮助
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}