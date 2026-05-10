# 构建阶段
FROM node:22-alpine AS builder
WORKDIR /app

# 安装系统依赖（prisma / sharp / bcrypt 需要）
RUN apk add --no-cache libc6-compat python3 make g++

# 只复制依赖文件，利用缓存
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# 安装 pnpm（使用 v10 避免 approve-builds 问题）
RUN npm install -g pnpm@10
RUN pnpm config set ignore-scripts false
RUN pnpm config set unsafe-perm true

# 安装依赖
RUN pnpm install

# 复制源码
COPY . .

# 生成 Prisma 客户端 + 构建
RUN pnpm db:generate
RUN pnpm build

# 运行阶段（极小生产镜像）
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# 从构建阶段复制必要文件（最小化）
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/.env ./

EXPOSE 3000

# 启动 Next.js 独立服务
CMD ["node", "server.js"]
