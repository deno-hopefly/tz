import { defineConfig, loadEnv } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import path from "node:path"

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "")
  const proxy = env.VITE_BACKEND_URL
    ? {
        "/api": {
          target: env.VITE_BACKEND_URL,
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api/, ""),
        },
      }
    : undefined

  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
    // CJS deps used by recharts - pre-bundle so named imports (isFragment...) work in dev
    optimizeDeps: { include: ["react-is", "recharts"] },
    server: { host: "0.0.0.0", port: 5174, proxy },
    preview: { host: "0.0.0.0", port: 5174, proxy },
  }
})
