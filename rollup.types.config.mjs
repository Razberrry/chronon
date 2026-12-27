import { copyFileSync } from "node:fs";
import { dts } from "rollup-plugin-dts";

// Bundles the declarations into one file, so they resolve in every
// `moduleResolution` mode, and copies it for `require()` users.
export default {
  input: "dist/types/index.d.ts",
  output: { file: "dist/index.d.ts", format: "es" },
  external: ["react", "react-dom", "react-virtuoso"],
  plugins: [
    {
      name: "ignore-css",
      resolveId: (id) => (id.endsWith(".css") ? { id: "\0css", moduleSideEffects: false } : null),
      load: (id) => (id === "\0css" ? "export {};" : null),
    },
    dts(),
    {
      name: "copy-cts",
      writeBundle: () => copyFileSync("dist/index.d.ts", "dist/index.d.cts"),
    },
  ],
};
