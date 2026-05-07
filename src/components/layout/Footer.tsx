export function Footer() {
  return (
    <footer className="border-t border-cyan-500/20 py-8">
      <div className="container mx-auto px-4 text-center">
        <p className="text-sm text-cyan-400/70 neon-glow-cyan">
          &copy; {new Date().getFullYear()} CYBER.BLOG. All rights reserved.
        </p>
        <p className="text-xs text-pink-400/50 mt-2">
          Built with Next.js + Tailwind CSS
        </p>
      </div>
    </footer>
  )
}