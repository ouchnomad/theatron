import { networkInterfaces } from "node:os";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

function lanAddress() {
  return Object.entries(networkInterfaces())
    .filter(([name]) => !/^(utun|docker|veth)/.test(name))
    .flatMap(([, addresses]) => addresses ?? [])
    .find(ip => ip.family === "IPv4" && !ip.internal &&
      /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(ip.address))?.address ?? "";
}

export default defineConfig(({ command }) => ({
  // GitHub Pages обслуживает проект из подпапки /<repo>/
  base: process.env.GITHUB_ACTIONS ? "/theatron/" : "/",
  plugins: [tailwindcss(), react()],
  define: {
    "import.meta.env.VITE_PREVIEW_HOST": JSON.stringify(command === "serve" ? lanAddress() : ""),
  },
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    open: "/",
  },
}));
