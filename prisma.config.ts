import { defineConfig } from "@prisma/config";
import path from "path";
import { env } from "process";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: path.join(process.cwd(), env.DATABASE_URL ?? "./prisma/dev.db"),
  },
});
