import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// `base` is configurable via VITE_BASE_PATH for project-site deploys
// (e.g. GitHub Pages at /kilometro/). Local dev and root-level deploys
// (Cloudflare Pages, Vercel, custom domain) use "/".
export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? "/",
  plugins: [react(), tailwindcss()],
});
