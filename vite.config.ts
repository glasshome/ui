import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";

/** npm leaves a folder named node_modules out of the tarball, so bundled packages stand under another name. */
const distName = (name: string) =>
  name
    .replace(/^.*?(?:node_modules|packages\/public)\//, "bundled/")
    .replaceAll("node_modules", "bundled");

export default defineConfig({
  plugins: [solid()],
  build: {
    // tsc emits the .d.ts files into dist as a separate step, and a watch
    // rebuild must not delete them. `build` cleans dist itself instead.
    emptyOutDir: false,
    lib: {
      entry: {
        index: "src/index.ts",
        "solid/index": "src/solid/index.ts",
        "tokens/index": "src/tokens/index.ts",
        "testing/index": "src/testing/index.ts",
      },
      formats: ["es"],
    },
    rollupOptions: {
      external: ["vitest", "solid-js", "@solidjs/web"],
      output: {
        // One file per module: in one flat file a bundler keeps the top-level statements of every part it drops.
        preserveModules: true,
        preserveModulesRoot: "src",
        entryFileNames: ({ name }) => `${distName(name)}.js`,
      },
    },
    target: "es2022",
  },
});
