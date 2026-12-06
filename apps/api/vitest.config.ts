import { fileURLToPath } from "node:url";
import swc from "unplugin-swc";
import { defineConfig } from "vitest/config";

// NestJS внедряет зависимости по метаданным типов из декораторов. esbuild,
// которым vitest собирает тесты, их не выпускает, поэтому собираем через SWC.
export default defineConfig({
  plugins: [swc.vite({ module: { type: "es6" } })],
  resolve: {
    alias: {
      "@santaswipe/contracts": fileURLToPath(new URL("../../packages/contracts/src/index.ts", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // PGlite запускает Postgres в WASM: первый старт занимает пару секунд.
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
