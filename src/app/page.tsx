import { prisma } from '@/lib/prisma'
import { PostCard } from '@/components/blog/PostCard'
import { HeroSection } from '@/components/HeroSection'
import { StaggeredItem, Card3D, AnimatedItem } from '@/components/AnimatedSection'

export default async function HomePage() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 6,
  })

  const skills = [
    { name: 'Frontend', items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'] },
    { name: 'Backend', items: ['Node.js', 'Python', 'PostgreSQL', 'Redis'] },
    { name: 'DevOps', items: ['Docker', 'AWS', 'CI/CD', 'Linux'] },
    { name: 'Design', items: ['Figma', 'UI/UX', 'Motion', '3D'] },
  ]

  return (
    <div className="min-h-screen">
      <HeroSection />

      {/* About Section */}
      <section className="min-h-screen flex items-center py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-10">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-pink-500/50" />
              <h2 className="text-2xl md:text-3xl font-bold neon-glow text-pink-500">关于我</h2>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-pink-500/50" />
            </div>

            <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-start">
              <AnimatedItem delay={100} className="space-y-5">
                <p className="text-white/70 leading-relaxed text-base md:text-lg">
                  你好！我是一名热爱技术的全栈开发者，专注于构建现代 Web 应用。
                  喜欢探索前沿技术，追求代码艺术。
                </p>
                <p className="text-white/70 leading-relaxed text-base md:text-lg">
                  从前端的交互设计到后端架构，我享受端到端的开发体验。
                  每一个项目都是将创意转化为现实的旅程。
                </p>
              </AnimatedItem>

              <div className="grid grid-cols-2 gap-3 md:gap-4">
                {skills.map((skill, i) => (
                  <StaggeredItem key={i} index={i} baseDelay={200}>
                    <div
                      className="glass p-4 md:p-5 rounded-xl transition-all duration-200 hover:bg-white/5"
                    >
                      <h3 className="text-cyan-400 font-semibold mb-2 text-sm">{skill.name}</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {skill.items.map((item, j) => (
                          <span key={j} className="text-xs text-white/50">{item}</span>
                        ))}
                      </div>
                    </div>
                  </StaggeredItem>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="min-h-screen py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-bold neon-glow text-pink-500 mb-4">专业领域</h2>
            <p className="text-white/50 max-w-lg mx-auto text-sm md:text-base">专注于构建高质量、可扩展的现代应用</p>
          </div>

          <div className="grid md:grid-cols-3 gap-5 md:gap-6 max-w-5xl mx-auto">
            <StaggeredItem index={0} baseDelay={100}>
              <Card3D className="glass p-6 md:p-8 rounded-xl transition-all duration-200 hover:bg-white/5 hover:border-cyan-500/30 border border-transparent cursor-pointer h-full">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500/20 to-cyan-500/5 flex items-center justify-center mb-5">
                  <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-white/90 mb-2">前端开发</h3>
                <p className="text-white/50 text-sm leading-relaxed">React/Next.js 专家，打造流畅的用户界面和交互体验</p>
              </Card3D>
            </StaggeredItem>

            <StaggeredItem index={1} baseDelay={200}>
              <Card3D className="glass p-6 md:p-8 rounded-xl transition-all duration-200 hover:bg-white/5 hover:border-pink-500/30 border border-transparent cursor-pointer h-full">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-pink-500/20 to-pink-500/5 flex items-center justify-center mb-5">
                  <svg className="w-6 h-6 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-white/90 mb-2">后端架构</h3>
                <p className="text-white/50 text-sm leading-relaxed">Node.js/Python，构建高效可靠的 API 和微服务</p>
              </Card3D>
            </StaggeredItem>

            <StaggeredItem index={2} baseDelay={300}>
              <Card3D className="glass p-6 md:p-8 rounded-xl transition-all duration-200 hover:bg-white/5 hover:border-purple-500/30 border border-transparent cursor-pointer h-full">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500/20 to-purple-500/5 flex items-center justify-center mb-5">
                  <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-white/90 mb-2">DevOps</h3>
                <p className="text-white/50 text-sm leading-relaxed">Docker/K8s，自动化部署和云原生架构</p>
              </Card3D>
            </StaggeredItem>
          </div>
        </div>
      </section>

      {/* Posts Grid Section */}
      <section className="min-h-screen py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="flex items-center gap-4 mb-10 md:mb-12">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-pink-500/50" />
            <h2 className="text-2xl md:text-3xl font-bold neon-glow text-pink-500">最新文章</h2>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-pink-500/50" />
          </div>

          {posts.length === 0 ? (
            <p className="text-center text-cyan-400/50 py-16">暂无文章</p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}

          {posts.length > 0 && (
            <div className="text-center mt-10 md:mt-12">
              <a
                href="/posts"
                className="inline-flex items-center gap-2.5 px-6 py-3 border border-cyan-500/50 rounded-lg text-cyan-400 hover:bg-cyan-500/10 hover:border-cyan-400 transition-all duration-200 cursor-pointer"
              >
                查看全部
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </a>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <AnimatedItem className="max-w-xl mx-auto text-center glass p-8 md:p-12 rounded-2xl relative overflow-hidden">
            {/* Pulsing glow background */}
            <div className="absolute inset-0 -z-10">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 via-pink-500/20 to-cyan-500/20 rounded-2xl animate-ctaPulse" />
              <div className="absolute inset-0 blur-2xl opacity-50" style={{
                background: 'radial-gradient(circle at 50% 50%, rgba(0,255,255,0.3) 0%, rgba(255,0,255,0.2) 50%, transparent 70%)',
                animation: 'ctaGlow 3s ease-in-out infinite',
              }} />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white/90 mb-4">开始合作</h2>
            <p className="text-white/50 mb-8 text-sm md:text-base">有想法或项目？让我们一起创造精彩</p>
            <a
              href="/about"
              className="group relative inline-flex items-center gap-2.5 px-8 py-4 bg-gradient-to-r from-cyan-500 to-pink-500 rounded-lg font-semibold text-white transition-all duration-300 cursor-pointer overflow-hidden"
              style={{
                animation: 'buttonGlow 2s ease-in-out infinite',
              }}
            >
              {/* Burst effect on hover */}
              <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{
                background: 'radial-gradient(circle at center, rgba(255,255,255,0.3) 0%, transparent 70%)',
                animation: 'burstIn 0.5s ease-out forwards',
              }} />
              {/* Arrow burst particles */}
              <span className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full opacity-0 group-hover:opacity-100 group-hover:translate-x-8 transition-all duration-300" style={{ animationDelay: '0.1s' }} />
              <span className="absolute -right-1 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-cyan-400 rounded-full opacity-0 group-hover:opacity-100 group-hover:translate-x-10 transition-all duration-300" style={{ animationDelay: '0.15s' }} />
              <span className="absolute -right-1 top-1/2 -translate-y-1/2 w-1 h-1 bg-pink-400 rounded-full opacity-0 group-hover:opacity-100 group-hover:translate-x-6 transition-all duration-300" style={{ animationDelay: '0.2s' }} />
              <span className="relative z-10">联系我</span>
              <svg className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
          </AnimatedItem>
        </div>
      </section>
    </div>
  )
}
