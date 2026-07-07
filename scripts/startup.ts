import path from "path";
import { env } from "process";
import fs from "fs";

const dbPath = path.resolve(env.DATABASE_URL ?? "./prisma/dev.db");
const exists = fs.existsSync(dbPath);

if (exists) {
  console.log("[Startup] 检测到已有数据库，执行清洗...");
  const { execSync } = require("child_process");
  execSync("npm run db:reset", { stdio: "inherit" });
  execSync("npm run db:seed", { stdio: "inherit" });
} else {
  console.log("[Startup] 未检测到数据库，执行初始化...");
  const { execSync } = require("child_process");
  execSync("npm run db:push", { stdio: "inherit" });
  execSync("npm run db:seed", { stdio: "inherit" });
}