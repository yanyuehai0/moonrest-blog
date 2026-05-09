# Markdown 编辑器增强规格说明

## 概述

为管理后台的文章编辑页面增强 Markdown 编辑器，实现分栏布局、实时预览、导入导出功能。

## 设计决策

- **布局**：分栏布局（左侧编辑 + 右侧预览），移动端降级为标签页切换
- **PDF 样式**：保持赛博朋克风格（深色背景 + 渐变装饰）
- **导入行为**：完全覆盖当前内容
- **代码块主题**：深色主题

## 功能清单

### 1. 分栏编辑器
- 左侧 50%：Markdown 编辑区
- 右侧 50%：实时预览区
- 中间可拖动分割线调整宽度
- 移动端（<768px）：标签页切换（编辑/预览）

### 2. 工具栏
位置：编辑区顶部

| 按钮 | 功能 |
|------|------|
| 导入 MD | 打开文件选择器，导入 .md 文件 |
| 导出 MD | 下载当前内容为 .md 文件 |
| 导出 PDF | 生成并下载 PDF |
| 粗体 | 插入 `**text**` |
| 斜体 | 插入 `*text*` |
| H1/H2 | 插入 `# ` / `## ` |
| 代码 | 插入 `` `code` `` 或代码块 |
| 链接 | 插入 `[text](url)` |
| 图片 | 插入 `![alt](url)` |
| 引用 | 插入 `> ` |
| 列表 | 插入 `- ` |

### 3. 实时预览
- 使用 `react-markdown` + `remark-gfm` 渲染
- 代码块使用 `react-syntax-highlighter` 深色主题
- 支持 GFM：表格、任务列表、删除线等

### 4. 导入 Markdown
- 使用 `<input type="file" accept=".md,.markdown">`
- 读取文件内容，完全覆盖当前编辑区内容
- 仅支持 UTF-8 编码文本文件

### 5. 导出 Markdown
- 生成包含 front matter（title, slug, excerpt, published）的 .md 文件
- 文件名：`{slug}.md`
- front matter 格式：
  ```yaml
  ---
  title: xxx
  slug: xxx
  excerpt: xxx
  published: true/false
  ---
  ```

### 6. 导出 PDF
- 使用浏览器 `window.print()` 配合 `@media print` 样式
- PDF 样式：
  - 深色背景（#0a0a0f）
  - 顶部渐变装饰线（青色→粉色→紫色）
  - 标题使用渐变色
  - 代码块深色背景 + 等宽字体
  - 页眉：网站名称 + 文章标题
  - 页脚：页码

### 7. 字数统计
- 位置：工具栏右侧
- 显示：字符数、中文字数、英文单词数

## 组件结构

```
PostForm (主组件)
├── Toolbar (工具栏)
│   ├── ImportButton
│   ├── ExportMdButton
│   ├── ExportPdfButton
│   ├── FormatButtons (粗体、斜体等)
│   └── WordCount
├── Editor (编辑区)
│   └── Textarea
├── Preview (预览区)
│   └── Markdown 渲染内容
└── MobileTabs (移动端标签切换)
```

## 技术依赖

- `react-markdown`: ^9.0.0（已有）
- `remark-gfm`: ^4.0.0（已有）
- `react-syntax-highlighter`: ^16.1.1（已有）
- `@types/react-syntax-highlighter`: ^15.5.13（已有）
- 无需新增依赖，使用原生实现

## 文件变更

- `src/components/admin/PostForm.tsx` - 完全重写，添加分栏编辑器
- `src/components/admin/MarkdownToolbar.tsx` - 新建工具栏组件
- `src/components/admin/MarkdownPreview.tsx` - 新建预览组件
- `src/components/admin/ExportPdf.tsx` - 新建 PDF 导出样式组件

## 响应式断点

- `>= 768px`：分栏布局
- `< 768px`：标签页切换

## 状态管理

- `content`: 编辑内容（string）
- `activeTab`: 当前标签页（'edit' | 'preview'）仅移动端
- `splitRatio`: 分割比例（0-1）仅桌面端

## 待确认

无
