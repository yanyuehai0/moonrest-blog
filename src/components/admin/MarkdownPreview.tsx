'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/cjs/styles/prism'
import type { Components } from 'react-markdown'
import type { Element } from 'hast'
import type { visit } from 'unist-util-visit'
import { visit as visitUtil } from 'unist-util-visit'

interface MarkdownPreviewProps {
  content: string
}

// Custom task list checkbox styling
const TaskCheckbox = ({ checked }: { checked?: boolean }) => (
  <input
    type="checkbox"
    checked={checked}
    readOnly
    className="w-4 h-4 rounded border-cyan-500 bg-cyan-500/20 checked:bg-cyan-500 checked:border-cyan-500 cursor-not-allowed ml-2"
  />
)

export function MarkdownPreview({ content }: MarkdownPreviewProps) {
  const components: Components = {
    h1: ({ children }) => (
      <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text text-transparent mb-6 pb-3 border-b border-cyan-500/20">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-2xl font-semibold text-white mb-4 mt-8">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-xl font-medium text-cyan-400 mb-3 mt-6">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="text-lg font-medium text-cyan-400/80 mb-2 mt-4">
        {children}
      </h4>
    ),
    p: ({ children }) => (
      <p className="text-gray-300 leading-relaxed mb-4">{children}</p>
    ),
    a: ({ href, children }) => (
      <a
        href={href}
        className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2 decoration-cyan-400/50 hover:decoration-cyan-300 transition-colors"
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    ),
    ul: ({ children }) => (
      <ul className="list-disc list-inside text-gray-300 mb-4 space-y-1">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="list-decimal list-inside text-gray-300 mb-4 space-y-1">
        {children}
      </ol>
    ),
    li: ({ children, ...props }) => {
      const pEl = props as Element & { children?: Element[] }
      if (pEl.children?.[0]?.tagName === 'input') {
        return (
          <li className="flex items-center gap-2 text-gray-300 mb-1">
            <span className="ml-5">{children}</span>
          </li>
        )
      }
      return <li className="text-gray-300 mb-1">{children}</li>
    },
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-pink-500 pl-4 py-2 my-4 bg-pink-500/5 text-gray-400 italic rounded-r-lg">
        {children}
      </blockquote>
    ),
    code: ({ className, children, ...props }) => {
      const match = /language-(\w+)/.exec(className || '')
      const inline = !match

      if (inline) {
        return (
          <code className="bg-cyan-500/10 text-cyan-300 px-1.5 py-0.5 rounded text-sm font-mono" {...props}>
            {children}
          </code>
        )
      }

      return (
        <div className="my-4 rounded-lg overflow-hidden border border-cyan-500/20">
          <div className="bg-gray-900/80 px-4 py-1 text-xs text-cyan-400/50 border-b border-cyan-500/20 font-mono">
            {match?.[1] || 'code'}
          </div>
          <SyntaxHighlighter
            style={oneDark}
            language={match?.[1] || 'text'}
            PreTag="div"
            customStyle={{
              margin: 0,
              padding: '1rem',
              background: 'transparent',
              fontSize: '0.875rem',
            }}
          >
            {String(children).replace(/\n$/, '')}
          </SyntaxHighlighter>
        </div>
      )
    },
    pre: ({ children }) => <>{children}</>,
    table: ({ children }) => (
      <div className="overflow-x-auto my-4">
        <table className="w-full border-collapse border border-cyan-500/30 rounded-lg overflow-hidden">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-cyan-500/10">{children}</thead>
    ),
    th: ({ children }) => (
      <th className="border border-cyan-500/30 px-4 py-2 text-left text-cyan-400 font-medium">{children}</th>
    ),
    td: ({ children }) => (
      <td className="border border-cyan-500/30 px-4 py-2 text-gray-300">{children}</td>
    ),
    tr: ({ children }) => (
      <tr className="even:bg-white/5 odd:bg-transparent">{children}</tr>
    ),
    hr: () => (
      <hr className="border-cyan-500/20 my-6" />
    ),
    img: ({ src, alt }) => (
      <img src={src} alt={alt} className="max-w-full h-auto rounded-lg my-4" />
    ),
    del: ({ children }) => (
      <del className="text-gray-500 line-through">{children}</del>
    ),
  }

  return (
    <div className="prose prose-invert max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}