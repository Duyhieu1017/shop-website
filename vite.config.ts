import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Trang gọi đường dẫn TƯƠNG ĐỐI `/api/method/erp.api.erp_sis.shop_website.*`; nginx chuyển tiếp sang backend
 * (xem `nginx.production.conf`). Khi dev, Vite làm việc đó (`VITE_DEV_BACKEND`).
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_DEV_BACKEND || 'http://admin.sis.localhost:8000'
  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: { port: 5191, proxy: { '/api': { target, changeOrigin: true, secure: false } } },
    build: { target: 'es2022', sourcemap: false },
  }
})
