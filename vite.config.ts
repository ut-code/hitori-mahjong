import { defineConfig } from "vite-plus";

export default defineConfig({
  test: {
    include: ["packages/*/src/**/*.test.ts"],
  },
  fmt: {
    ignorePatterns: [
      "**/node_modules/**",
      "**/dist/**",
      "**/routeTree.gen.ts",
      "**/worker-configuration.d.ts",
    ],
  },
  lint: {
    ignorePatterns: [
      "**/node_modules/**",
      "**/dist/**",
      "**/routeTree.gen.ts",
      "**/worker-configuration.d.ts",
    ],
  },
  staged: {
    "*": "vp check --fix",
  },
});
