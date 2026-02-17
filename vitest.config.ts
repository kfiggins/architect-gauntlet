import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Run test files sequentially to avoid shared filesystem conflicts
    sequence: {
      concurrent: false,
    },
    // Pre-create shared directories before each test file
    setupFiles: ["./tests/setup.ts"],
  },
});
