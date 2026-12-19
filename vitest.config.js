import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const coreSrc = fileURLToPath(new URL("./packages/core/src/", import.meta.url));

// One project per test layer (docs/TESTING.md). Empty layers pass until their milestone adds tests.
export default defineConfig({
  resolve: {
    // Tests import core source directly (mirrors `paths` in tests/tsconfig.json).
    alias: [{ find: /^@atm\/core\/(.*)\.js$/, replacement: `${coreSrc}$1.ts` }],
  },
  test: {
    passWithNoTests: true,
    coverage: { provider: "v8", include: ["packages/*/src/**/*.ts"] },
    projects: [
      {
        test: {
          name: "unit",
          include: [
            "packages/*/src/**/*.test.ts",
            "tests/helpers/**/*.test.ts",
            "tests/factories/**/*.test.ts",
            "scripts/**/*.test.ts",
          ],
        },
      },
      {
        test: {
          name: "integration",
          include: ["packages/*/test/integration/**/*.test.ts", "tests/integration/**/*.test.ts"],
          globalSetup: ["tests/harness/global-setup.ts"],
          testTimeout: 60_000,
          hookTimeout: 180_000,
        },
      },
      {
        test: { name: "contract", include: ["packages/sdk/test/contract/**/*.test.ts"] },
      },
      {
        test: {
          name: "invariant",
          include: ["tests/invariants/**/*.test.ts"],
          globalSetup: ["tests/harness/global-setup.ts"],
          testTimeout: 60_000,
          hookTimeout: 180_000,
        },
      },
    ],
  },
});
