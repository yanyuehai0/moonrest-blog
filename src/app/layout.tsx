import type { Metadata } from 'next'
import './globals.css'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ParallaxBackground } from '@/components/effects/ParallaxBackground'
import { MouseTracker } from '@/components/effects/MouseTracker'
import { ClickBurst } from '@/components/effects/ClickBurst'
import { ScrollProgress } from '@/components/ScrollProgress'
import { CustomCursor } from '@/components/effects/CustomCursor'

export const metadata: Metadata = {
  title: 'Moonrest',
  description: '全栈开发者的数字世界',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh">
      <body className="min-h-screen bg-background font-sans antialiased flex flex-col">
        {/* Skip to main content link for keyboard users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-cyan-500 focus:text-white focus:rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
        >
          跳转到主要内容
        </a>
        <ParallaxBackground />
        <MouseTracker />
        <ClickBurst />
        <CustomCursor />
        <ScrollProgress />
        <Header />
        <main id="main-content" className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
