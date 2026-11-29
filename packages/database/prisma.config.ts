import { defineConfig } from "prisma/config";

const buildSafeFallbackUrl =
  "postgresql://postgres:postgres@localhost:5432/bakinfy_schema_only";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url:
      process.env.DIRECT_URL ??
      process.env.DATABASE_URL ??
      buildSafeFallbackUrl,
  },
});
