// The Lite gallery: a page for developing OTTY Lite, never shipped (the
// package ships `src` only). `npm run gallery` serves it, `npm run
// gallery:build` writes static files to gallery/dist.
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  root,
  base: "./",
  plugins: [react()],
  build: { outDir: "dist", emptyOutDir: true },
  server: {
    // GALLERY_POLLING=1 watches by polling, for machines out of inotify instances (EMFILE).
    watch: process.env.GALLERY_POLLING ? { usePolling: true, interval: 300 } : undefined,
  },
});
