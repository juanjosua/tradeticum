import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createHash } from "crypto";
import { readFileSync, readdirSync, writeFileSync } from "fs";

// After the build, fill sw.js with the list of built files and a version that changes whenever any of them does,
// so the new service worker precaches the new app and drops the old cache.
const precache = () => ({
  name: "precache", apply: "build",
  closeBundle() {
    const files = [...readdirSync("../site/assets").map(f => "/assets/" + f), "/data/candles.json"];
    const v = createHash("sha256").update(files.join()).update(readFileSync("../site/data/candles.json")).digest("hex").slice(0, 10);
    const sw = readFileSync("../site/sw.js", "utf8").replace('"tt-dev"', `"tt-${v}"`).replace("const PRECACHE = [];", `const PRECACHE = ${JSON.stringify(files)};`);
    writeFileSync("../site/sw.js", sw);
  },
});

// Built into ../site (committed) so the VPS needs no Node. Dev server proxies the AI API to the local backend.
export default defineConfig({
  plugins: [react(), precache()],
  build: { outDir: "../site", emptyOutDir: true },
  server: { port: 5174, proxy: { "/api": "http://127.0.0.1:8002" } },
});
