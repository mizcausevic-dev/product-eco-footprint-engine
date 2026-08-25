import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import path from "node:path";

export default defineConfig({
  root: path.resolve(__dirname, "preview"),
  base: process.env.GITHUB_ACTIONS ? "/product-eco-footprint-engine/" : "/",
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname)
    }
  },
  define: {
    "process.env.NEXT_PUBLIC_STATIC_DEMO": JSON.stringify("true")
  },
  build: {
    outDir: path.resolve(__dirname, "dist-preview"),
    emptyOutDir: true,
    sourcemap: true
  }
});
