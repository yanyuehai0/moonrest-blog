'use client'

export function AnimatedDivider() {
  return (
    <div className="relative h-px w-full overflow-hidden">
      {/* Subtle glow line with shimmer */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, rgba(0,255,255,0.3) 20%, rgba(0,255,255,0.5) 50%, rgba(0,255,255,0.3) 80%, transparent 100%)',
          animation: 'dividerShimmer 4s ease-in-out infinite',
        }}
      />
      {/* Secondary subtle line */}
      <div
        className="absolute inset-0 blur-sm"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,0,255,0.2) 50%, transparent 100%)',
          animation: 'dividerShimmer 4s ease-in-out infinite',
          animationDelay: '2s',
        }}
      />
      <style jsx>{`
        @keyframes dividerShimmer {
          0%, 100% {
            opacity: 0.5;
            transform: scaleX(0.8);
          }
          50% {
            opacity: 1;
            transform: scaleX(1);
          }
        }
      `}</style>
    </div>
  )
}
