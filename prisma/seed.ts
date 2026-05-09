import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Clear existing data
  await prisma.portfolioItem.deleteMany()
  await prisma.post.deleteMany()
  await prisma.user.deleteMany()

  // Create admin user
  const hashedPassword = await bcrypt.hash('123456', 10)
  await prisma.user.create({
    data: {
      username: 'admin',
      password: hashedPassword,
    },
  })
  console.log('Admin user created: admin / 123456')

  // Create mock posts
  const posts = [
    {
      title: 'Next.js 15 App Router 完全指南',
      slug: 'nextjs-15-app-router-guide',
      content: `# Next.js 15 App Router 完全指南

Next.js 15 引入了许多新特性和改进。本文将带你深入了解 App Router 的核心概念和使用方法。

## 服务端组件 vs 客户端组件

App Router 的核心是区分服务端组件和客户端组件。默认情况下，所有组件都是服务端组件，只有在需要交互时才需要客户端组件。

## 布局和页面

布局文件可以嵌套并共享UI，而页面则对应具体的路由。

## 数据获取

使用 async/await 直接在组件中获取数据，无需 useEffect。`,
      excerpt: '深入理解 Next.js 15 App Router 的核心概念，从服务端组件到数据获取的完整指南',
      tags: JSON.stringify(['Next.js', 'React', 'TypeScript']),
      published: true,
    },
    {
      title: 'Tailwind CSS v4 新特性解析',
      slug: 'tailwind-css-v4-features',
      content: `# Tailwind CSS v4 新特性解析

Tailwind CSS v4 带来了性能提升和新的功能。本文介绍最重要的变化。

## 性能改进

v4 版本编译速度提升了 70%，这得益于新的 Rust 编译器。

## CSS-first 配置

不再需要 tailwind.config.js，直接在 CSS 中配置主题。

## 容器查询

内置支持 CSS 容器查询。`,
      excerpt: '探索 Tailwind CSS v4 的性能提升和 CSS-first 配置方式',
      tags: JSON.stringify(['Tailwind', 'CSS', 'Frontend']),
      published: true,
    },
    {
      title: 'TypeScript 5.5 类型推断改进',
      slug: 'typescript-5-5-type-inference',
      content: `# TypeScript 5.5 类型推断改进

TypeScript 5.5 带来了更智能的类型推断，让代码更简洁。

## 改善的类型推断

新版能够更准确地推断出复杂表达式的类型。

## 更好的 JSDoc 支持

对 JSDoc 的支持更加完善。`,
      excerpt: '了解 TypeScript 5.5 带来的类型推断改进和新特性',
      tags: JSON.stringify(['TypeScript', 'JavaScript']),
      published: true,
    },
    {
      title: '打造赛博朋克风格个人博客',
      slug: 'cyberpunk-blog-tutorial',
      content: `# 打造赛博朋克风格个人博客

本文介绍如何构建一个具有赛博朋克美学的个人博客网站。

## 设计理念

使用霓虹色、故障艺术和动态背景营造未来感。

## 技术选型

Next.js + Tailwind CSS + Prisma 的组合提供了优秀的开发体验。`,
      excerpt: '从零开始构建具有赛博朋克美学的现代化个人博客',
      tags: JSON.stringify(['Next.js', 'Design', 'Tutorial']),
      published: true,
    },
    {
      title: 'React Server Components 深入理解',
      slug: 'react-server-components-deep-dive',
      content: `# React Server Components 深入理解

React Server Components 代表了 React 开发的未来方向。

## 什么是 Server Components

服务端组件只在服务器上运行，不会增加客户端 bundle 大小。

## 使用场景

适合数据获取、静态内容展示等场景。`,
      excerpt: '深入探索 React Server Components 的工作原理和应用场景',
      tags: JSON.stringify(['React', 'Architecture', 'Performance']),
      published: true,
    },
  ]

  for (const post of posts) {
    await prisma.post.create({ data: post })
  }

  // Create mock portfolio items
  const portfolioItems = [
    {
      title: 'AI 聊天助手',
      slug: 'ai-chat-assistant',
      description: '基于 GPT-4 构建的智能对话系统，支持多轮对话和上下文记忆',
      type: 'dev',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
        'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800',
      ]),
      techStack: JSON.stringify(['Next.js', 'OpenAI API', 'TypeScript', 'Tailwind']),
      demoUrl: 'https://chat.example.com',
      repoUrl: 'https://github.com/example/ai-chat',
      tags: JSON.stringify(['AI', 'Chatbot', 'GPT-4']),
      featured: true,
    },
    {
      title: '电商后台管理系统',
      slug: 'ecommerce-admin',
      description: '完整的电商解决方案，包含订单管理、库存控制和数据分析',
      type: 'dev',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800',
      ]),
      techStack: JSON.stringify(['React', 'Node.js', 'PostgreSQL', 'GraphQL']),
      demoUrl: 'https://admin.example.com',
      tags: JSON.stringify(['E-commerce', 'Admin', 'Dashboard']),
      featured: true,
    },
    {
      title: '品牌视觉设计系统',
      slug: 'brand-design-system',
      description: '为科技创业公司打造的完整品牌视觉系统，包含 Logo、色彩和排版规范',
      type: 'design',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800',
        'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=800',
      ]),
      techStack: JSON.stringify(['Figma', 'Illustrator']),
      tags: JSON.stringify(['Branding', 'Design System', 'UI']),
      featured: true,
    },
    {
      title: '实时协作白板',
      slug: 'collaborative-whiteboard',
      description: '支持多人实时协作的在线白板工具，集成手绘和图形绘制',
      type: 'dev',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1531403005284-44f7fb43bc3d?w=800',
      ]),
      techStack: JSON.stringify(['Vue3', 'Canvas API', 'WebSocket', 'Redis']),
      repoUrl: 'https://github.com/example/whiteboard',
      tags: JSON.stringify(['Collaboration', 'Real-time', 'Canvas']),
      featured: false,
    },
    {
      title: '音乐播放器 UI',
      slug: 'music-player-ui',
      description: '具有沉浸式视觉体验的音乐播放器界面设计',
      type: 'design',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1614686736572-10c49c4a4c9d?w=800',
        'https://images.unsplash.com/photo-1514525253440-b393452e8d26?w=800',
      ]),
      techStack: JSON.stringify(['Figma', 'After Effects']),
      tags: JSON.stringify(['UI Design', 'Music', 'Animation']),
      featured: false,
    },
    {
      title: '天气应用跨平台开发',
      slug: 'weather-app-crossplatform',
      description: '使用 React Native 开发的一致体验天气应用，支持 iOS 和 Android',
      type: 'dev',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=800',
      ]),
      techStack: JSON.stringify(['React Native', 'REST API', 'Redux']),
      demoUrl: 'https://weather.example.com',
      repoUrl: 'https://github.com/example/weather-app',
      tags: JSON.stringify(['Mobile', 'React Native', 'Weather']),
      featured: false,
    },
  ]

  for (const item of portfolioItems) {
    await prisma.portfolioItem.create({ data: item })
  }

  console.log('Mock data seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })