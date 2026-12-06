import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Built into ../site (committed) so the VPS needs no Node. Dev server proxies the AI API to the local backend.
export default defineConfig({
  plugins: [react()],
  build: { outDir: "../site", emptyOutDir: true },
  server: { port: 5174, proxy: { "/api": "http://127.0.0.1:8002" } },
});
