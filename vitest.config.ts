import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: [
        "src/lib/**/*.ts",
        "src/features/model/**/*.ts",
        "src/features/forecast/nwsParse.ts",
        "src/features/districts/districts.ts",
      ],
      exclude: ["**/*.test.*", "**/types.ts"],
      thresholds: { lines: 90, functions: 90 },
    },
  },
});
