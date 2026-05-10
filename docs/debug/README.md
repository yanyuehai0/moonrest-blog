# AI 调试记录

记录 AI 编程过程中遇到的问题和解决方案。

## 格式

```markdown
## [日期] 问题描述

**问题**：xxx
**原因**：xxx
**解决方案**：xxx
**标签**：#debug #pnpm #docker #nextjs
```

---

## 2026-05-10

### Docker 构建失败 - pnpm v11 approve-builds

**问题**：使用 pnpm v11 构建时，依赖安装报错 `ERR_PNPM_IGNORED_BUILDS`

**原因**：pnpm v11 引入了新的安全机制 `approve-builds`，默认阻止某些需要原生编译的包（如 `@prisma/engines`、`sharp`、`esbuild` 等）的 postinstall 脚本

**解决方案**：
1. 降级到 pnpm v10（`npm install -g pnpm@10`）
2. 或配置 `pnpm-workspace.yaml`：
   ```yaml
   onlyBuiltDependencies:
     - "@prisma/engines"
     - "better-sqlite3"
     - "esbuild"
     - "prisma"
     - "sharp"
   ```

**标签**：#docker #pnpm

---

### Docker 镜像源 403 Forbidden

**问题**：Docker 构建时报错 `unexpected status from HEAD request to https://docker.1panel.live/v2/library/node/manifests/22-alpine: 403 Forbidden`

**原因**：Docker 配置的镜像代理 `docker.1panel.live` 临时不可用或限流

**解决方案**：先手动 `docker pull node:22-alpine` 预拉取镜像，再进行构建

**标签**：#docker #network

---

### Docker RPC 通信错误

**问题**：构建过程中报错 `failed to receive status: rpc error: code = Unavailable desc = error reading from server: EOF`

**原因**：Docker BuildKit 与镜像仓库通信时的网络中断，通常是网络波动导致

**解决方案**：重试构建命令，网络问题通常是临时的

**标签**：#docker #network

---

### Docker 构建成功

**总结**：最终使用 pnpm v10 + pnpm-workspace.yaml 配置成功构建

**关键配置**：
- `pnpm-workspace.yaml` 配置 `onlyBuiltDependencies`
- Dockerfile 使用 `pnpm@10`
- 设置 `ignore-scripts false` 和 `unsafe-perm true`

**标签**：#docker
