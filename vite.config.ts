import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import cssInjectedByJs from "vite-plugin-css-injected-by-js"; // <- the adult in the room

export default defineConfig({
  plugins: [
    react(),
    cssInjectedByJs({
      // First in <head>, so user styles win.
      injectCodeFunction: (cssCode) => {
        if (typeof document === "undefined") return;
        const style = document.createElement("style");
        style.appendChild(document.createTextNode(cssCode));
        document.head.prepend(style);
      },
    }),
  ],
  build: {
    copyPublicDir: false,
    lib: {
      entry: "src/index.ts",
      name: "chronon-timeline",
      fileName: (format) =>
        format === "cjs" ? "chronon-timeline.cjs" : "chronon-timeline.js",
      formats: ["es", "cjs"],
    },
    rollupOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/, "react-virtuoso"],
    },
  },
});
