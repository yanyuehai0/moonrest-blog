'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'

export function AdminHeader() {
  const router = useRouter()

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/admin/login')
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16">
      <div className="relative h-full">
        {/* Top accent line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-pink-500 to-purple-500" />

        {/* Background */}
        <div
          className="absolute inset-0"
          style={{
            background: 'rgba(10, 10, 15, 0.95)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(0, 255, 255, 0.1)',
          }}
        />

        {/* Content */}
        <div className="relative z-10 flex h-full items-center justify-between px-6">
          {/* Logo */}
          <Link href="/admin/dashboard" className="flex items-center gap-3 cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-pink-500/20 border border-cyan-500/30 flex items-center justify-center">
              <span className="text-sm font-bold bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text text-transparent">
                M
              </span>
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text text-transparent">
              管理后台
            </span>
          </Link>

          {/* Right side */}
          <div className="flex items-center gap-4">
            {/* View site link */}
            <Link href="/">
              <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-cyan-400/70 hover:text-cyan-400 hover:bg-cyan-500/10 transition-all duration-200 cursor-pointer text-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                查看网站
              </button>
            </Link>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-pink-400/70 hover:text-pink-400 hover:bg-pink-500/10 transition-all duration-200 cursor-pointer text-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              退出
            </button>
          </div>
        </div>

        {/* Corner accents */}
        <div className="absolute top-0 left-0 w-6 h-6 border-l-2 border-t-2 rounded-tl-lg" style={{ borderColor: 'rgba(0, 255, 255, 0.3)' }} />
        <div className="absolute top-0 right-0 w-6 h-6 border-r-2 border-t-2 rounded-tr-lg" style={{ borderColor: 'rgba(255, 0, 255, 0.3)' }} />
      </div>
    </header>
  )
}
