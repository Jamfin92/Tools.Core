import path from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      // Same relative /api URLs in dev and prod: dev proxies to the API,
      // prod serves the built app from the API's wwwroot.
      "/api": "http://localhost:5245",
    },
  },
  build: {
    outDir: "../backend/LayoutLab.Api/wwwroot",
    emptyOutDir: true,
  },
})
