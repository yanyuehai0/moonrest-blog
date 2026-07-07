# AI Chat Website - 项目规格书

> AI 对话网站，支持多模型切换、流式输出、聊天历史管理

## 1. 主题 Theme

**主题名称**：Lumina AI

**定位**：优雅简约的 AI 对话平台，融合温暖琥珀色调与现代 SaaS 美学，营造专业而亲切的对话氛围。

**核心特性**：
- 多模型支持（Claude / GPT / DeepSeek / 本地 Ollama）
- 流式输出，实时显示 AI 思考过程
- 聊天历史持久化，跨设备同步
- 积分系统，公开部署运营

---

## 2. 视觉设计 Visual Design

### 2.1 设计风格 Design Style

| 维度 | 描述 |
|------|------|
| 风格 | 现代 SaaS + 温暖简约主义 |
| 主色调 | 琥珀金 `#F59E0B`、柔和金 `#FBBF24` |
| 辅助色 | 深空灰 `#111827`、中性灰 `#374151` |
| 强调色 | 暖白 `#F9FAFB`、薄荷绿 `#10B981` |
| 字体 | 主字体 Inter / Noto Sans SC，代码 JetBrains Mono |
| 圆角 | 8px（小）/ 12px（中）/ 16px（大） |
| 模式 | 深色模式为主，浅色模式可选 |

### 2.2 UI/UX 预览

| 页面 | 预览 |
|------|------|
| 主聊天界面 | ![主聊天界面](chat-new-theme.jpg) |
| 登录页面 | ![登录页面](chat-login.jpg) |
| 用户仪表盘 | ![用户仪表盘](chat-dashboard.jpg) |

**主要页面**：
- **聊天界面**：左侧历史列表 + 中间对话区 + 右侧模型设置
- **登录/注册**：极简卡片，居中展示
- **用户仪表盘**：积分余额、使用统计、订阅管理

### 2.3 布局结构 Layout

```
┌─────────────────────────────────────────────────────────┐
│ Header: Logo | 搜索 | 模型切换 | 用户菜单              │
├──────────┬──────────────────────────────┬──────────────┤
│ Sidebar  │ Main Chat Area               │ Settings     │
│          │                              │ (optional)   │
│ - New    │ ┌────────────────────────┐  │              │
│ - Hist   │ │ AI Message             │  │ - Model      │
│ - Star   │ │ ═══════════════════════│  │ - Temp      │
│          │ │ User Message          │  │ - Max Tokens │
│          │ │ ═══════════════════════│  │              │
│          │ │                        │  │              │
│          │ └────────────────────────┘  │              │
│          │ ┌────────────────────────┐  │              │
│          │ │ Input Area              │  │              │
│          │ └────────────────────────┘  │              │
└──────────┴──────────────────────────────┴──────────────┘
```

### 2.4 组件清单 Components

| 组件 | 状态 |
|------|------|
| MessageBubble | user / assistant / system |
| ChatInput | default / streaming / disabled |
| ModelSelector | collapsed / expanded |
| Sidebar | expanded / collapsed |
| HistoryItem | default / active / starred |
| TokenCounter | default / warning / exceeded |
| StreamingIndicator | animating |

---

## 3. 架构设计 Architecture

### 3.1 系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend                              │
│  Next.js 15 (App Router) + React 19 + TypeScript + Tailwind  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      API Layer                                │
│  Next.js API Routes (/app/api/chat, /app/api/auth, etc.)     │
│  └── Unified AI Adapter (支持多模型)                         │
└─────────────────────────────────────────────────────────────┘
                              │
         ┌────────────────────┼────────────────────┐
         ▼                    ▼                    ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│  PostgreSQL  │   │  AI Gateway  │   │  Redis       │
│  (Prisma)   │   │  (多模型聚合) │   │  (缓存/会话)  │
└──────────────┘   └──────────────┘   └──────────────┘
```

### 3.2 数据模型 Data Model

```
User
├── id: string (cuid)
├── username: string (unique)
├── email: string (unique)
├── password: string (hashed)
├── credits: number (default: 100)
├── role: enum (user / admin)
├── createdAt: datetime
└── updatedAt: datetime

ChatSession
├── id: string (cuid)
├── userId: string (FK)
├── title: string (auto-generated)
├── model: string (provider/model)
├── createdAt: datetime
└── updatedAt: datetime

Message
├── id: string (cuid)
├── sessionId: string (FK)
├── role: enum (user / assistant / system)
├── content: text
├── tokens: number
├── model: string
├── createdAt: datetime
└── updatedAt: datetime

CreditTransaction
├── id: string (cuid)
├── userId: string (FK)
├── amount: number (+/-)
├── type: enum (grant / consume / refund)
├── description: string
├── createdAt: datetime
```

### 3.3 核心流程 Flows

**对话流程**：
```
User Input → 积分检查 → 保存 Message(user) →
  → 调用 AI Adapter → 流式返回 → 保存 Message(assistant) →
  → 扣除积分 → 更新会话时间
```

**流式输出**：
- 后端：SSE (Server-Sent Events)
- 前端：EventSource / fetch stream
- token 计数器实时更新

---

## 4. 技术栈 Tech Stack

### 4.1 前端 Frontend

| 技术 | 版本 | 用途 |
|------|------|------|
| Next.js | 15+ | React 框架，App Router |
| React | 19+ | UI 库 |
| TypeScript | 6+ | 类型安全 |
| Tailwind CSS | 4+ | 样式 |
| shadcn/ui | latest | 组件库 |
| Zustand | 5+ | 状态管理 |
| react-markdown | 10+ | Markdown 渲染 |
| zustand | 5+ | 全局状态 |

### 4.2 后端 Backend

| 技术 | 版本 | 用途 |
|------|------|------|
| Next.js | 15+ | API + SSR |
| Prisma | 7+ | ORM |
| PostgreSQL | 15+ | 主数据库 |
| SQLite | - | 开发数据库 |
| Redis | 7+ | 会话缓存、积分计数 |
| Zod | 3+ | 输入验证 |
| bcryptjs | 3+ | 密码哈希 |
| jose | 6+ | JWT |

### 4.3 AI 集成 AI Integration

**统一抽象层设计**：

```typescript
interface AIProvider {
  provider: 'anthropic' | 'openai' | 'deepseek' | 'ollama'

  chat(options: ChatOptions): Promise<ChatResponse>

  chatStream(options: ChatOptions): AsyncIterable<StreamChunk>

  getModels(): Promise<Model[]>
}

interface ChatOptions {
  model: string
  messages: Message[]
  temperature?: number
  maxTokens?: number
  system?: string
}
```

**支持模型**：

| Provider | 模型 | 备注 |
|----------|------|------|
| Anthropic | claude-sonnet-4-7-20250514 | API Key 配置 |
| OpenAI | gpt-4o, gpt-4o-mini | API Key 配置 |
| DeepSeek | deepseek-chat | API Key 配置 |
| Ollama | llama3, qwen2, etc. | 本地部署 |

### 4.4 部署 DevOps

| 技术 | 用途 |
|------|------|
| Docker | 容器化 |
| Docker Compose | 本地开发环境 |
| Nginx | 反向代理 |
| Cloudflare | CDN + SSL |

---

## 5. 安全设计 Security

| 机制 | 实现 |
|------|------|
| 认证 | JWT Access Token (15min) + Refresh Token (7d) |
| 密码 | bcrypt 12 轮哈希 |
| 积分 | 服务端校验，禁止前端扣除 |
| 限流 | IP + User ID 双重限制 |
| 内容过滤 | 敏感词 + AI 审核 |

---

## 6. 里程碑 Milestones

| 阶段 | 内容 | 优先级 |
|------|------|--------|
| M1 | 项目初始化，基础架构搭建 | P0 |
| M2 | 用户认证（注册/登录/JWT） | P0 |
| M3 | AI Adapter 统一抽象层 | P0 |
| M4 | 基础聊天功能 + 流式输出 | P0 |
| M5 | 聊天历史（CRUD） | P1 |
| M6 | 多模型切换 UI | P1 |
| M7 | 积分系统 | P1 |
| M8 | 部署上线 | P2 |

---

## 7. 附录 Appendix

### 7.1 环境变量

```bash
# .env
DATABASE_URL="postgresql://user:pass@localhost:5432/chatdb"
REDIS_URL="redis://localhost:6379"

# AI API Keys
ANTHROPIC_API_KEY=""
OPENAI_API_KEY=""
DEEPSEEK_API_KEY=""

# JWT
JWT_SECRET="your-secret-key"
```

### 7.2 参考资料

- [Next.js 15 Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://prisma.io/docs)
- [Tailwind CSS v4](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com/)
- [Anthropic API](https://docs.anthropic.com/)
- [OpenAI API](https://platform.openai.com/docs/)