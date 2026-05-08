'use client'

import { useReadingProgress } from '@/hooks/useReadingProgress'

export function ReadingProgress() {
  const progress = useReadingProgress()

  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-background/80">
      <div
        className="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 transition-all duration-100"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
