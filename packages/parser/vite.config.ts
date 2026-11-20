import { defineConfig } from "vitest/config";
import dts from "vite-plugin-dts";
import { resolve } from "path";

export default defineConfig(({ mode }) => ({
  plugins: mode === "standalone" ? [] : [dts({ rollupTypes: true })],
  build: {
    sourcemap: "inline",
    emptyOutDir: mode !== "standalone",
    lib: {
      name: "@beancount-js/parser",
      fileName: "index",
      entry: resolve(__dirname, "src/index.ts"),
      formats: mode === "standalone" ? ["umd"] : ["es"],
    },
    rollupOptions: {
      external:
        mode === "standalone"
          ? []
          : ["@beancount-js/codemirror-lang-beancount", "@lezer/common"],
    },
  },
}));
