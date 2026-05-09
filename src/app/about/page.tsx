import { Card, CardContent } from '@/components/ui/card'
import { AnimatedItem, StaggeredItem } from '@/components/AnimatedSection'
import { AnimatedCounter } from '@/components/AnimatedCounter'

const skills = [
  {
    category: 'Frontend',
    icon: '💻',
    items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Vue'],
    color: 'cyan',
  },
  {
    category: 'Backend',
    icon: '⚙️',
    items: ['Node.js', 'Python', 'PostgreSQL', 'Redis', 'GraphQL'],
    color: 'pink',
  },
  {
    category: 'DevOps',
    icon: '🚀',
    items: ['Docker', 'AWS', 'CI/CD', 'Linux', 'Kubernetes'],
    color: 'purple',
  },
  {
    category: 'Design',
    icon: '🎨',
    items: ['Figma', 'UI/UX', 'Motion Design', '3D', 'Blender'],
    color: 'cyan',
  },
]

const experiences = [
  {
    year: '2024',
    title: '全栈开发工程师',
    company: '科技公司',
    description: '负责 Web 应用开发，负责前端架构设计和后端 API 开发',
  },
  {
    year: '2022',
    title: '前端开发工程师',
    company: '互联网公司',
    description: '参与多个大型项目的前端开发，负责性能优化和组件库建设',
  },
  {
    year: '2020',
    title: '初级开发工程师',
    company: '创业公司',
    description: '学习并实践全栈开发技能，参与产品从零到一的构建',
  },
]

const stats = [
  { value: 3, label: '年经验', color: 'pink' },
  { value: 20, label: '项目', color: 'cyan' },
  { value: 10, label: '技术栈', color: 'purple' },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-24 pb-16">
      {/* Hero Section */}
      <section className="container mx-auto px-6 mb-16">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row items-center gap-10">
            {/* Avatar */}
            <AnimatedItem className="flex-shrink-0">
              <div className="relative w-48 h-48">
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-500 via-pink-500 to-purple-500 animate-spin-slow" />
                <div className="absolute inset-[4px] rounded-full bg-[#0a0a0f]" />
                <div className="absolute inset-[8px] rounded-full bg-gradient-to-br from-cyan-500/20 to-pink-500/20 flex items-center justify-center">
                  <span className="text-5xl font-bold bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text text-transparent">M</span>
                </div>
              </div>
            </AnimatedItem>

            {/* Bio */}
            <div className="flex-1 text-center md:text-left">
              <AnimatedItem delay={100}>
                <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                  Moonrest
                </h1>
              </AnimatedItem>
              <AnimatedItem delay={200}>
                <p className="text-xl text-cyan-400/70 mb-4">全栈开发工程师</p>
              </AnimatedItem>
              <AnimatedItem delay={300}>
                <p className="text-white/60 leading-relaxed mb-6">
                  热爱技术，专注于构建现代 Web 应用。从前端的交互设计到后端架构，
                  享受端到端的开发体验。喜欢探索前沿技术，追求代码艺术。
                </p>
              </AnimatedItem>
              <AnimatedItem delay={400}>
                <div className="flex gap-3 justify-center md:justify-start">
                  <a href="https://github.com" target="_blank" rel="noopener noreferrer"
                     className="px-4 py-2 rounded-lg bg-white/5 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 hover:border-cyan-400 transition-all duration-300 cursor-pointer">
                    GitHub
                  </a>
                  <a href="mailto:hello@example.com"
                     className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-pink-500 text-white hover:opacity-90 transition-all duration-300 cursor-pointer">
                    联系我
                  </a>
                </div>
              </AnimatedItem>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-6 mb-16">
        <div className="max-w-2xl mx-auto">
          <div className="relative p-6 rounded-2xl bg-gradient-to-r from-cyan-500/5 via-pink-500/5 to-purple-500/5 border border-cyan-500/20">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-500/10 to-pink-500/10 blur-xl -z-10" />
            <div className="flex justify-center items-center gap-6 md:gap-16">
              {stats.map((stat, index) => (
                <div key={stat.label} className="text-center group">
                  <div className={`text-5xl md:text-6xl font-bold text-${stat.color}-400 mb-1 group-hover:scale-110 transition-transform duration-300`}>
                    <AnimatedCounter value={stat.value} />
                  </div>
                  <div className="text-cyan-400/50 text-sm tracking-wider">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section className="container mx-auto px-6 mb-16">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-cyan-500/50" />
            <h2 className="text-2xl font-bold text-cyan-400 flex items-center gap-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              技能栈
            </h2>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-cyan-500/50" />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {skills.map((skill, index) => (
              <StaggeredItem key={skill.category} index={index} baseDelay={100}>
                <Card className="bg-card/50 border-cyan-500/20 hover:border-cyan-500/40 transition-all duration-300 group">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-2xl">{skill.icon}</span>
                      <h3 className={`text-lg font-bold text-${skill.color}-400 group-hover:text-${skill.color}-300 transition-colors`}>
                        {skill.category}
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {skill.items.map((item) => (
                        <span key={item} className="text-sm px-3 py-1 rounded-full bg-white/5 text-cyan-400/70 border border-cyan-500/20">
                          {item}
                        </span>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </StaggeredItem>
            ))}
          </div>
        </div>
      </section>

      {/* Experience Section */}
      <section className="container mx-auto px-6 mb-16">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-pink-500/50" />
            <h2 className="text-2xl font-bold text-pink-400 flex items-center gap-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              经历
            </h2>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-pink-500/50" />
          </div>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-cyan-500/50 via-pink-500/50 to-purple-500/50" />

            <div className="space-y-8">
              {experiences.map((exp, index) => (
                <StaggeredItem key={exp.year} index={index} baseDelay={150}>
                  <div className={`relative flex flex-col md:flex-row gap-4 ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
                    {/* Timeline dot */}
                    <div className="absolute left-4 md:left-1/2 w-4 h-4 -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-500 to-pink-500 shadow-lg shadow-cyan-500/50" />

                    {/* Content */}
                    <div className={`ml-10 md:ml-0 md:w-1/2 ${index % 2 === 0 ? 'md:text-right md:pr-8' : 'md:pl-8'}`}>
                      <div className="p-6 rounded-xl bg-card/50 border border-cyan-500/20 hover:border-pink-500/40 transition-all duration-300">
                        <span className="text-pink-400 text-sm font-bold">{exp.year}</span>
                        <h3 className="text-xl font-bold text-white/90 mt-1 mb-2">{exp.title}</h3>
                        <p className="text-cyan-400/60 text-sm mb-2">{exp.company}</p>
                        <p className="text-white/50 text-sm">{exp.description}</p>
                      </div>
                    </div>
                  </div>
                </StaggeredItem>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="container mx-auto px-6">
        <div className="max-w-2xl mx-auto">
          <AnimatedItem>
            <div className="text-center p-8 rounded-2xl bg-gradient-to-r from-cyan-500/10 via-pink-500/10 to-purple-500/10 border border-cyan-500/20">
              <h2 className="text-2xl font-bold text-white/90 mb-4">获取联系</h2>
              <p className="text-white/50 mb-6">有问题或合作意向？随时与我联系</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a href="mailto:hello@example.com"
                   className="px-6 py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-semibold hover:opacity-90 transition-all duration-300 cursor-pointer">
                  发送邮件
                </a>
                <a href="https://github.com" target="_blank" rel="noopener noreferrer"
                   className="px-6 py-3 rounded-lg border border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 transition-all duration-300 cursor-pointer">
                  GitHub
                </a>
              </div>
            </div>
          </AnimatedItem>
        </div>
      </section>
    </div>
  )
}