import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // GitHub Pages обслуживает проект из подпапки /<repo>/
  base: process.env.GITHUB_ACTIONS ? "/theatron/" : "/",
  plugins: [tailwindcss(), react()],
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    open: "/",
  },
});