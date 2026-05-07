# 个人博客规格说明书

## 概述

全栈个人博客系统，使用 Next.js App Router + SQLite + Prisma + shadcn/ui。

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Next.js 14 (App Router) |
| UI | Tailwind CSS + shadcn/ui |
| 数据库 | SQLite + Prisma ORM |
| 认证 | 用户名密码 (bcrypt + JWT) |
| API | Route Handlers + Zod 验证 |
| 部署 | Railway |

## 项目结构

```
personal-blog/
├── src/
│   ├── app/
│   │   ├── page.tsx            # 首页 - 文章列表
│   │   ├── posts/[slug]/       # 文章详情页
│   │   ├── about/              # 关于页面
│   │   ├── admin/
│   │   │   ├── login/          # 登录页
│   │   │   ├── dashboard/      # 管理面板
│   │   │   ├── new/            # 新建文章
│   │   │   └── edit/[id]/      # 编辑文章
│   │   └── api/
│   │       ├── auth/
│   │       │   ├── login/route.ts
│   │       │   └── logout/route.ts
│   │       └── posts/
│   │           ├── route.ts
│   │           └── [id]/route.ts
│   ├── components/
│   │   ├── ui/                 # shadcn/ui 组件
│   │   ├── blog/
│   │   │   ├── PostCard.tsx
│   │   │   └── PostContent.tsx
│   │   └── layout/
│   │       ├── Header.tsx
│   │       └── Footer.tsx
│   └── lib/
│       ├── prisma.ts
│       ├── auth.ts
│       ├── jwt.ts
│       └── utils.ts
├── prisma/
│   └── schema.prisma
└── components.json
```

## 数据模型

### User

```prisma
model User {
  id        String   @id @default(cuid())
  username  String   @unique
  password  String
  createdAt DateTime @default(now())
}
```

### Post

```prisma
model Post {
  id        String   @id @default(cuid())
  title     String
  slug      String   @unique
  content   String
  excerpt   String?
  published Boolean  @default(false)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

## 页面规格

### 首页 `/`

- 展示已发布文章列表
- 每篇文章显示：标题、摘要、发布日期
- 响应式布局，移动端单列，桌面端多列
- shadcn/ui Card 组件展示文章

### 文章详情 `/posts/[slug]`

- Markdown 内容渲染（使用 react-markdown）
- 代码高亮（使用 Prism.js 或 rehype-prism-plus）
- 返回首页链接

### 关于页 `/about`

- 静态页面
- 展示个人信息（可配置）

### 登录页 `/admin/login`

- 用户名输入框
- 密码输入框
- 登录按钮
- 错误提示

### 管理后台 `/admin/dashboard`

- 文章列表（Table 组件）
- 新建文章按钮
- 编辑/删除操作
- 登出按钮

### 新建/编辑文章 `/admin/new` `/admin/edit/[id]`

- 标题输入框
- Slug 输入框（自动生成或手动）
- 摘要输入框
- 内容 Textarea（Markdown）
- 发布开关
- 保存按钮

## API 规格

### 认证

#### POST `/api/auth/login`

**请求体：**
```json
{
  "username": "string",
  "password": "string"
}
```

**响应（成功）：**
```json
{
  "message": "登录成功"
}
```
Set-Cookie: `token=<jwt>`

**响应（失败）：**
```json
{
  "error": "用户名或密码错误"
}
```

#### POST `/api/auth/logout`

**响应：**
```json
{
  "message": "登出成功"
}
```
Clear-Cookie: `token`

### 文章

#### GET `/api/posts`

**查询参数：**
- `page` (optional): 页码，默认 1
- `limit` (optional): 每页数量，默认 10

**响应：**
```json
{
  "posts": [
    {
      "id": "string",
      "title": "string",
      "slug": "string",
      "excerpt": "string",
      "createdAt": "ISO8601"
    }
  ],
  "total": "number",
  "page": "number",
  "totalPages": "number"
}
```

#### POST `/api/posts`

**需要认证：** 是 (Cookie)

**请求体：**
```json
{
  "title": "string (1-200)",
  "slug": "string (小写字母、数字、连字符)",
  "content": "string",
  "excerpt": "string (optional)",
  "published": "boolean"
}
```

**验证 (Zod)：**
```typescript
z.object({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  content: z.string().min(1),
  excerpt: z.string().optional(),
  published: z.boolean().default(false),
})
```

**响应：**
```json
{
  "id": "string",
  "title": "string",
  "slug": "string"
}
```

#### PUT `/api/posts/[id]`

**需要认证：** 是

**请求体：** 同 POST

**响应：** 更新后的文章

#### DELETE `/api/posts/[id]`

**需要认证：** 是

**响应：**
```json
{
  "message": "删除成功"
}
```

## 认证机制

1. 登录时验证用户名密码
2. 验证成功生成 JWT token
3. Token 存储在 HTTPOnly Cookie 中
4. API 路由通过 Cookie 验证身份
5. Token 有效期：7 天

## 错误处理

- 所有 API 错误返回统一格式：
```json
{
  "error": "错误信息"
}
```

- HTTP 状态码：
  - 400: 请求参数错误
  - 401: 未认证
  - 403: 无权限
  - 404: 资源不存在
  - 500: 服务器错误

## 部署

### Railway

1. 创建 Railway 项目
2. 连接 GitHub 仓库
3. Railway 自动检测 Next.js
4. 环境变量：
   - `DATABASE_URL`: SQLite 文件路径
   - `JWT_SECRET`: JWT 密钥

### 本地开发

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```
