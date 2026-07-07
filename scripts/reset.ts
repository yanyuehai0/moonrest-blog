import path from "path";
import { env } from "process";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "@prisma/client";

const dbUrl = `file:///${path.resolve(env.DATABASE_URL ?? "./prisma/dev.db").replace(/\\/g, "/")}`;
const adapter = new PrismaLibSql({ url: dbUrl });
const prisma = new PrismaClient({ adapter });

function isValidJsonArray(str: unknown): boolean {
  if (typeof str !== "string") return false;
  try {
    const parsed = JSON.parse(str);
    return Array.isArray(parsed);
  } catch {
    return false;
  }
}

function toJsonArray(str: string): string {
  if (isValidJsonArray(str)) return str;
  return JSON.stringify(str.split(",").map(t => t.trim()).filter(Boolean));
}

async function main() {
  console.log("[Reset] 开始数据清洗校验...");
  console.log("[Reset] Database URL:", dbUrl);

  const results: string[] = [];

  // ========== Post ==========
  const posts = await prisma.post.findMany();
  for (const post of posts) {
    const updates: Record<string, unknown> = {};

    if (!isValidJsonArray(post.tags)) {
      updates.tags = toJsonArray(post.tags || "");
    }
    if (typeof post.published !== "boolean") {
      updates.published = Boolean(post.published);
    }
    if (!post.title) updates.title = "(无标题)";
    if (!post.slug) updates.slug = `post_${post.id.slice(0, 8)}`;

    if (Object.keys(updates).length > 0) {
      await prisma.post.update({ where: { id: post.id }, data: updates });
      results.push(`Post:${post.id.slice(0, 8)}`);
    }
  }
  if (posts.length > 0) console.log(`[Reset] Post: ${posts.length} 条记录已校验`);

  // ========== PortfolioItem ==========
  const items = await prisma.portfolioItem.findMany();
  for (const item of items) {
    const updates: Record<string, unknown> = {};

    if (!isValidJsonArray(item.images)) {
      updates.images = "[]";
    }
    if (!isValidJsonArray(item.tags)) {
      updates.tags = toJsonArray(item.tags || "");
    }
    if (item.techStack && !isValidJsonArray(item.techStack)) {
      updates.techStack = toJsonArray(item.techStack);
    }
    if (typeof item.featured !== "boolean") {
      updates.featured = Boolean(item.featured);
    }
    if (!item.title) updates.title = "(无标题)";
    if (!item.slug) updates.slug = `item_${item.id.slice(0, 8)}`;
    if (!item.type) updates.type = "other";

    if (Object.keys(updates).length > 0) {
      await prisma.portfolioItem.update({ where: { id: item.id }, data: updates });
      results.push(`PortfolioItem:${item.id.slice(0, 8)}`);
    }
  }
  if (items.length > 0) console.log(`[Reset] PortfolioItem: ${items.length} 条记录已校验`);

  // ========== User ==========
  const users = await prisma.user.findMany();
  for (const user of users) {
    const updates: Record<string, unknown> = {};

    if (!user.username) {
      updates.username = `user_${user.id.slice(0, 8)}`;
    }

    if (Object.keys(updates).length > 0) {
      await prisma.user.update({ where: { id: user.id }, data: updates });
      results.push(`User:${user.id.slice(0, 8)}`);
    }
  }
  if (users.length > 0) console.log(`[Reset] User: ${users.length} 条记录已校验`);

  // ========== UserPostRead ==========
  const reads = await prisma.userPostRead.findMany();
  for (const read of reads) {
    const updates: Record<string, unknown> = {};
    let del = false;

    const dateVal = new Date(read.readAt);
    if (isNaN(dateVal.getTime())) {
      updates.readAt = new Date();
    }

    if (!read.userId || !(await prisma.user.findUnique({ where: { id: read.userId } }))) {
      del = true;
    }
    if (!read.postId || !(await prisma.post.findUnique({ where: { id: read.postId } }))) {
      del = true;
    }

    if (del) {
      await prisma.userPostRead.delete({ where: { id: read.id } });
      results.push(`UserPostRead:${read.id.slice(0, 8)}(删除)`);
    } else if (Object.keys(updates).length > 0) {
      await prisma.userPostRead.update({ where: { id: read.id }, data: updates });
      results.push(`UserPostRead:${read.id.slice(0, 8)}`);
    }
  }
  if (reads.length > 0) console.log(`[Reset] UserPostRead: ${reads.length} 条记录已校验`);

  console.log(`[Reset] 清洗完成! ${results.length > 0 ? results.join(", ") : "无修复"}`);
}

main()
  .catch((e) => {
    console.error("[Reset] 错误:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });