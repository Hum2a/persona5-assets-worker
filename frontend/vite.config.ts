import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const apiProxy = {
  "/health": "http://127.0.0.1:8787",
  "/v1": "http://127.0.0.1:8787",
} as const;

export default defineConfig({
  plugins: [react()],
  server: { proxy: { ...apiProxy } },
  preview: { proxy: { ...apiProxy } },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: true,
  },
});
