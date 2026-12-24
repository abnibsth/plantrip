import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// .mts so Vite loads this as ESM instead of warning about CommonJS.
export default defineConfig({
  plugins: [react()],
  resolve: {
    // Resolves the "@/..." aliases straight from tsconfig.json, so module
    // paths have one source of truth. Replaces the vite-tsconfig-paths plugin.
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    // Playwright specs are run by Playwright, not Vitest.
    exclude: ["e2e/**", "node_modules/**"],
    restoreMocks: true,
  },
});
