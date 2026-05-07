# Agents 配置

本目录包含项目专用子 agent 配置。

## 可用 Agents

| Agent | 描述 | 使用场景 |
|-------|------|----------|
| `code-reviewer` | 代码审查 | 审查代码质量、安全性、性能 |
| `document-reviewer` | 文档评审 | 评审文档完整性、准确性 |
| `ui-ux-designer` | UI/UX 设计 | 界面设计、用户体验优化 |
| `code-developer` | 代码开发 | 功能开发、bug 修复、重构 |
| `software-tester` | 软件测试 | 测试用例、测试执行、缺陷报告 |

## 使用方法

使用 Agent 工具调用这些 agent：

```
Agent with:
  description: "执行代码审查"
  prompt: "使用 code-reviewer agent 审查以下代码变更..."
  subagent_type: "general-purpose"
```

或使用 Skill 工具调用：

```
Skill with:
  skill: "code-reviewer"
  args: "审查 src/utils/auth.ts 的安全性"
```

## 目录结构

```
agents/
├── AGENTS.md          # 本文件
├── code-reviewer/     # 代码审查 agent
├── document-reviewer/ # 文档评审 agent
├── ui-ux-designer/    # UI/UX 设计 agent
├── code-developer/    # 代码开发 agent
└── software-tester/   # 软件测试 agent
```
