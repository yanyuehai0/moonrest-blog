# Moonrest Blog

一个使用 Next.js 16 构建的个人博客，采用赛博朋克风格深色主题，支持 Markdown 编辑和后台管理。

## 技术栈

- **框架**: Next.js 16 (App Router, Turbopack)
- **样式**: Tailwind CSS 4
- **数据库**: SQLite (Prisma ORM 7)
- **认证**: JWT (jose)
- **Markdown**: react-markdown + react-syntax-highlighter + rehype-prism-plus
- **UI 组件**: Radix UI + 自定义组件

## 功能特性

- **博客**: 文章列表、Markdown 支持、代码高亮、阅读时间
- **作品集**: 项目展示，支持分类/标签筛选
- **后台管理**: 受保护的创作管理后台
- **Markdown 编辑器**: 分栏编辑、实时预览、键盘快捷键
- **深色主题**: 赛博朋克风格，青色/粉色渐变
- **动效**: 滚动进度条、视差效果、鼠标跟随
- **API 文档**: Swagger UI 在线预览 (http://localhost:8888/api/docs)

## 快速开始

### 环境要求

- Node.js 18+
- npm / yarn / pnpm

### 安装

```bash
# 安装依赖
npm install

# 生成 Prisma 客户端
npm run db:generate

# 推送数据库结构
npm run db:push

# 创建管理员账户
npm run create-admin
```

### 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:8888](http://localhost:8888)

## 项目结构

```
src/
├── app/                    # Next.js App Router 页面
│   ├── admin/             # 后台管理（需登录）
│   ├── api/               # API 接口
│   ├── posts/             # 博客文章页面
│   └── portfolio/          # 作品集页面
├── components/
│   ├── admin/             # 后台组件（PostForm、MarkdownEditor）
│   ├── blog/              # 博客组件（PostCard、PostContent）
│   ├── effects/           # 视觉效果（MouseTracker、Parallax）
│   ├── layout/            # 布局组件（Header、Footer）
│   ├── portfolio/         # 作品集组件
│   └── ui/                # 基础 UI 组件
└── lib/                   # 工具函数（prisma、utils、jwt）
```

## 后台管理

访问 `/admin/login`

功能：
- 文章管理（创建、编辑、删除）
- Markdown 编辑器，支持实时预览
- 导入/导出 Markdown 文件
- 打印导出 PDF

键盘快捷键：
| 快捷键 | 功能 |
|--------|------|
| Ctrl+B | 加粗 |
| Ctrl+I | 斜体 |
| Ctrl+K | 链接 |
| Ctrl+S | 保存 |
| Ctrl+Shift+E | 导出 MD |

## 数据库

使用 SQLite + Prisma ORM。数据库文件：`prisma/dev.db`

### 可视化工具

推荐使用 [DB Browser for SQLite](https://sqlitebrowser.org/) 可视化查看和编辑数据。

1. 下载安装：https://sqlitebrowser.org/dl/
2. 打开软件，点击"打开数据库"
3. 选择项目中的 `prisma/dev.db` 文件
4. 即可查看和编辑 User、Post、PortfolioItem 等表数据

## 可用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run start` | 启动生产服务器 |
| `npm run lint` | 运行 ESLint |
| `npm run db:generate` | 生成 Prisma 客户端 |
| `npm run db:push` | 推送数据库结构变更 |
| `npm run db:studio` | 打开 Prisma Studio |
| `npm run create-admin` | 创建管理员账户 |

## License

Private - All rights reserved.
