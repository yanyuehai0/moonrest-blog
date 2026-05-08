import type { Metadata } from 'next'
import './globals.css'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CyberBackground } from '@/components/effects/CyberBackground'
import { MouseTracker } from '@/components/effects/MouseTracker'
import { ClickBurst } from '@/components/effects/ClickBurst'

export const metadata: Metadata = {
  title: 'Personal Blog',
  description: 'A personal blog built with Next.js',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh">
      <body className="min-h-screen bg-background font-sans antialiased flex flex-col">
        <CyberBackground />
        <MouseTracker />
        <ClickBurst />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
