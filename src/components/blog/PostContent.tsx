'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'

interface PostContentProps {
  content: string
}

export function PostContent({ content }: PostContentProps) {
  return (
    <ReactMarkdown
      className="prose prose-slate dark:prose-invert max-w-none prose-headings:bg-gradient-to-r prose-headings:from-cyan-400 prose-headings:to-pink-500 prose-headings:bg-clip-text prose-headings:text-transparent prose-code:text-cyan-400 prose-code:bg-white/10 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-a:text-cyan-400 prose-a:no-underline hover:prose-a:underline prose-blockquote:border-l-cyan-500 prose-blockquote:bg-white/5 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r prose-li:text-cyan-300/80"
      remarkPlugins={[remarkGfm]}
      components={{
        code({ node, className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || '')
          const isInline = !match && !className

          if (isInline) {
            return (
              <code className="bg-white/10 px-1.5 py-0.5 rounded text-sm text-cyan-400 font-mono" {...props}>
                {children}
              </code>
            )
          }

          return (
            <SyntaxHighlighter
              style={vscDarkPlus}
              language={match ? match[1] : 'text'}
              PreTag="div"
              className="rounded-lg !bg-[#1a1a2e] border border-white/10"
            >
              {String(children).replace(/\n$/, '')}
            </SyntaxHighlighter>
          )
        },
        pre({ children }) {
          return <pre className="not-prose rounded-lg overflow-auto my-6 bg-[#1a1a2e] border border-white/10 p-4">{children}</pre>
        },
        h1({ children }) {
          return <h1 className="text-2xl md:text-3xl font-bold mb-4 mt-8 first:mt-0">{children}</h1>
        },
        h2({ children }) {
          return <h2 className="text-xl md:text-2xl font-bold mb-3 mt-8">{children}</h2>
        },
        h3({ children }) {
          return <h3 className="text-lg md:text-xl font-semibold mb-2 mt-6">{children}</h3>
        },
        p({ children }) {
          return <p className="text-cyan-300/80 leading-relaxed mb-4">{children}</p>
        },
        a({ children, href }) {
          return (
            <a href={href} className="text-cyan-400 hover:text-cyan-300 hover:underline transition-colors duration-200" target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          )
        },
        ul({ children }) {
          return <ul className="list-disc list-inside space-y-2 mb-4 text-cyan-300/80">{children}</ul>
        },
        ol({ children }) {
          return <ol className="list-decimal list-inside space-y-2 mb-4 text-cyan-300/80">{children}</ol>
        },
        blockquote({ children }) {
          return <blockquote className="border-l-4 border-cyan-500 bg-white/5 py-3 px-4 rounded-r-lg my-4 italic text-cyan-300/70">{children}</blockquote>
        },
      }}
    >
      {content}
    </ReactMarkdown>
  )
}
