import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
    environmentOptions: {
      jsdom: {
        url: "http://localhost:3000",
      },
    },
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    exclude: ["node_modules", ".next", "coverage"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary"],
      reportsDirectory: "./coverage",
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/**/*.spec.{ts,tsx}",
        "src/**/*.types.ts",
        "src/**/*.mocks.ts",
        "src/**/index.ts",
        "src/app/**",
        "src/proxy.ts",
        "src/types/**",
        "src/providers/**",
      ],
      thresholds: {
        statements: Number(process.env.COVERAGE_STATEMENTS ?? 80),
        lines: Number(process.env.COVERAGE_LINES ?? 80),
        functions: Number(process.env.COVERAGE_FUNCTIONS ?? 80),
        branches: Number(process.env.COVERAGE_BRANCHES ?? 75),
      },
    },
  },
});
