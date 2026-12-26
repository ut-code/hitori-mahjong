import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { defineConfig } from "drizzle-kit";

const LOCAL_D1_DIR = ".wrangler/state/v3/d1/miniflare-D1DatabaseObject";

function findLocalD1Database(): string {
  const files = readdirSync(LOCAL_D1_DIR)
    .filter((file) => file.endsWith(".sqlite") && file !== "metadata.sqlite")
    .map((file) => join(LOCAL_D1_DIR, file))
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  if (files.length === 0) throw new Error("Local D1 database not found. Run `bun dev` first.");
  return files[0];
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "sqlite",
  dbCredentials: {
    url: findLocalD1Database(),
  },
});
