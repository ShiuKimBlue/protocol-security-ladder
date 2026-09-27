import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Prefer migrated TypeScript modules over legacy .js files until cleanup is approved.
    extensions: [".tsx", ".ts", ".mts", ".mjs", ".jsx", ".js", ".json"]
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    target: "es2022"
  }
})
