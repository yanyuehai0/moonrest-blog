'use client'

import { useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

interface Shortcut {
  key: string
  action: () => void
  description: string
}

export function useKeyboardShortcuts(customShortcuts: Shortcut[] = []) {
  const router = useRouter()

  const defaultShortcuts: Shortcut[] = [
    { key: 'h', action: () => router.push('/'), description: '首页' },
    { key: 'p', action: () => router.push('/posts'), description: '文章' },
    { key: 'o', action: () => router.push('/portfolio'), description: '作品集' },
    { key: 'a', action: () => router.push('/about'), description: '关于' },
    { key: 'g', action: () => window.open('https://github.com', '_blank'), description: 'GitHub' },
    { key: '?', action: () => window.dispatchEvent(new CustomEvent('toggle-shortcuts-dialog')), description: '快捷键帮助' },
  ]

  const shortcuts = [...defaultShortcuts, ...customShortcuts]

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
      return
    }

    const key = e.key.toLowerCase()
    const shortcut = shortcuts.find(s => s.key.toLowerCase() === key)

    if (shortcut) {
      e.preventDefault()
      shortcut.action()
    }
  }, [shortcuts])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  return { shortcuts }
}