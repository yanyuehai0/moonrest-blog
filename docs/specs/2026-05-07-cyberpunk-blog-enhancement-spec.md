# Cyberpunk Personal Blog Enhancement Spec

> **Date:** 2026-05-07
> **Status:** Approved

---

## 概述

在现有赛博朋克博客基础上，新增 Portfolio 作品集、键盘快捷键、三重视觉特效（动态背景/鼠标特效/卡片动效）、混合搜索 + 标签系统，以及文章详情页增强。

---

## 1. Portfolio 作品集系统

### 1.1 数据模型

```prisma
model PortfolioItem {
  id          String   @id @default(cuid())
  title       String
  slug        String   @unique
  description String
  type        String   // "dev" | "design"
  images      String   // JSON array of image URLs
  techStack   String?  // JSON array of technologies
  demoUrl     String?
  repoUrl     String?
  tags        String   // JSON array of tags
  featured    Boolean  @default(false)
  createdAt   DateTime @default(now())
}
```

### 1.2 页面结构

| 路由 | 功能 |
|------|------|
| `/portfolio` | 作品总览，Masonry 网格混合展示 |
| `/portfolio/dev` | 开发项目专属页 |
| `/portfolio/design` | 设计作品专属页 |
| `/portfolio/[slug]` | 单个作品详情页，带图册画廊 |

### 1.3 卡片效果

- **3D 翻转**：悬停时卡片 Y 轴旋转 180°，背面显示类型图标（代码 / 画笔）
- **霓虹描边**：悬停时 border 变成粉蓝渐变发光
- **标签气泡**：标签以气泡形式显示在卡片底部

---

## 2. 键盘快捷键系统

### 2.1 快捷键映射

| 按键 | 功能 |
|------|------|
| `H` | 首页 |
| `A` | 关于页 |
| `P` | Portfolio 页 |
| `/` 或 `K` | 打开搜索弹窗 |
| `G` | 打开 GitHub 链接（新标签页） |
| `?` | 显示快捷键帮助弹窗 |
| `Escape` | 关闭弹窗 |

### 2.2 实现方式

- 全局 `keydown` 事件监听
- 快捷键帮助弹窗使用 Dialog 组件
- 无终端 widget，保持页面简洁

---

## 3. 视觉特效系统

### 3.1 动态城市背景 (Canvas)

- **城市剪影**：深色建筑轮廓 + 霓虹灯光点缀
- **云层动画**：缓慢漂移的半透明云层
- **视差滚动**：多层级背景随页面滚动不同速度移动
- **模糊光晕**：霓虹招牌样式的模糊发光区域

### 3.2 鼠标特效

- **光标跟随**：霓虹渐变圆形跟随鼠标，渐隐效果
- **点击爆裂**：点击时产生向外扩散的粒子/光点
- **元素发光**：鼠标靠近可交互元素时产生微弱光晕

### 3.3 卡片动效

- **3D 翻转**：CSS `transform: rotateY(180deg)` + `preserve-3d`
- **故障艺术**：悬停时文字/边框产生 RGB 偏移闪烁
- **霓虹描边**：`box-shadow: 0 0 10px var(--primary), 0 0 20px var(--secondary)`
- **渐变进度条**：底部线条从透明到渐变色展开

---

## 4. 搜索 + 标签系统

### 4.1 搜索功能

- **搜索框**：Command Palette 风格弹窗（`/` 或 `K` 触发）
- **搜索范围**：文章标题/内容 + 作品标题/描述
- **实时建议**：输入时显示下拉建议列表
- **标签前缀**：输入 `#` 后显示标签建议

### 4.2 标签系统

- **侧边栏标签云**：所有标签以气泡形式展示
- **颜色区分**：文章标签（粉色系）| 作品标签（青色系）
- **点击筛选**：点击标签筛选对应文章/作品
- **标签详情页**：`/tags/[tag]` 查看该标签下所有内容

---

## 5. 文章详情页增强

### 5.1 视觉效果

- **霓虹标题**：大标题带故障艺术 + 霓虹光晕动画
- **阅读进度条**：页面顶部固定进度条（粉色到青色渐变）

### 5.2 内容推荐

- **相关文章**：按共享标签匹配，显示 3 篇相关文章
- **打字机预告**：底部"你可能还喜欢"区域带打字机效果

---

## 6. API 扩展

### 6.1 Portfolio API

| 方法 | 路由 | 功能 |
|------|------|------|
| GET | `/api/portfolio` | 获取作品列表（支持 type、tags 筛选） |
| GET | `/api/portfolio/[slug]` | 获取单个作品详情 |
| POST | `/api/portfolio` | 创建作品（需认证） |
| PUT | `/api/portfolio/[id]` | 更新作品（需认证） |
| DELETE | `/api/portfolio/[id]` | 删除作品（需认证） |

### 6.2 搜索 API

| 方法 | 路由 | 功能 |
|------|------|------|
| GET | `/api/search?q=` | 搜索文章和作品 |
| GET | `/api/tags` | 获取所有标签 |

---

## 7. 实施优先级

| 优先级 | 功能 | 原因 |
|--------|------|------|
| P0 | Portfolio 数据模型 + CRUD | 核心功能 |
| P0 | Portfolio 页面 | 核心功能 |
| P1 | 键盘快捷键 | 低成本高体验 |
| P1 | 动态城市背景 Canvas | 视觉核心 |
| P2 | 鼠标特效 | 增强体验 |
| P2 | 卡片 3D 翻转 + 故障动效 | 增强体验 |
| P3 | 搜索 + 标签系统 | 增强体验 |
| P3 | 文章详情增强 | 增强体验 |

---

## 8. 技术依赖

- `canvas-confetti` — 点击爆裂效果
- `framer-motion` — 动画（可选，纯 CSS 也可实现）

---

## 9. 验收标准

- [ ] Portfolio 可以正常创建/编辑/删除作品
- [ ] 键盘快捷键 `H`/`A`/`P`/`/`/`?` 正常工作
- [ ] 动态背景在不同页面滚动时保持流畅
- [ ] 搜索可以搜到文章和作品的标题/内容
- [ ] 标签点击可正确筛选内容
- [ ] 卡片悬停有 3D 翻转和霓虹描边效果
- [ ] 文章详情页有阅读进度条
