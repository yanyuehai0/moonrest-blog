import path from "path";
import { env } from "process";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "@prisma/client";

const dbUrl = `file:///${path.resolve(env.DATABASE_URL ?? "./prisma/dev.db").replace(/\\/g, "/")}`;
const adapter = new PrismaLibSql({ url: dbUrl });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("[Seed] 开始初始化数据...");
  console.log("[Seed] Database URL:", dbUrl);

  // 创建管理员用户
  const admin = await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      password: "admin123",
    },
  });
  console.log(`[Seed] 用户: ${admin.username}`);

  // 创建示例文章
  const posts = [
    {
      title: "欢迎阅读我的博客",
      slug: "welcome",
      content: "这是博客的第一篇文章。作为一名全栈开发者，我在这里分享技术见解和项目经验。",
      excerpt: "博客开篇，介绍博客的定位和内容方向",
      tags: '["随笔","开篇"]',
      published: true,
    },
    {
      title: "Next.js 15 App Router 实战指南",
      slug: "nextjs-15-app-router",
      content: "深入探索 Next.js 15 的 App Router 新特性，包括服务端组件、流式渲染等...",
      excerpt: "Next.js 15 App Router 完全指南",
      tags: '["Next.js","React","全栈"]',
      published: true,
    },
    {
      title: "Docker 容器化部署最佳实践",
      slug: "docker-deployment",
      content: "探讨如何使用 Docker 和 Docker Compose 进行生产环境部署...",
      excerpt: "Docker 部署实战经验总结",
      tags: '["Docker","DevOps","部署"]',
      published: false,
    },
  ];

  for (const post of posts) {
    await prisma.post.upsert({
      where: { slug: post.slug },
      update: {},
      create: post,
    });
  }
  console.log(`[Seed] 文章: ${posts.length} 篇`);

  // 创建示例作品集
  const portfolios = [
    {
      title: "个人博客系统",
      slug: "personal-blog",
      description: "基于 Next.js 15、TypeScript、Prisma 的全栈博客项目，支持 Markdown 写作和响应式设计。",
      type: "web",
      images: "[]",
      techStack: '["Next.js 15","TypeScript","Prisma","SQLite","TailwindCSS"]',
      demoUrl: "https://blog.example.com",
      repoUrl: "https://github.com/example/blog",
      tags: '["全栈","博客","Next.js"]',
      featured: true,
    },
    {
      title: "任务管理工具",
      slug: "task-manager",
      description: "简洁高效的个人任务管理应用，支持看板视图和标签筛选。",
      type: "web",
      images: "[]",
      techStack: '["React","Node.js","PostgreSQL","GraphQL"]',
      demoUrl: "https://tasks.example.com",
      tags: '["工具","效率"]',
      featured: false,
    },
  ];

  for (const item of portfolios) {
    await prisma.portfolioItem.upsert({
      where: { slug: item.slug },
      update: {},
      create: item,
    });
  }
  console.log(`[Seed] 作品集: ${portfolios.length} 项`);

  console.log("[Seed] 数据初始化完成!");
}

main()
  .catch((e) => {
    console.error("[Seed] 错误:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });