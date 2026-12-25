import { defineConfig } from '@playwright/test'

/** API giả ở `e2e/fake.ts`: không cần backend, không chạm OnePay. `PW_CHROMIUM`: dùng trình duyệt có sẵn trên máy. */
export default defineConfig({
  testDir: 'e2e',
  timeout: 20_000,
  workers: 2,
  use: { baseURL: 'http://localhost:4191', locale: 'vi-VN', launchOptions: { executablePath: process.env.PW_CHROMIUM || undefined } },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
  // Bản dựng riêng cho test, bật chế độ xem trước cho một WIS giả
  webServer: [
    { command: 'npx vite build --outDir node_modules/.e2e-dist --emptyOutDir --logLevel error && npx vite preview --outDir node_modules/.e2e-dist --port 4191 --strictPort', env: { VITE_WIS_ORIGINS: 'http://localhost:4999' }, url: 'http://localhost:4191', reuseExistingServer: false },
    { command: 'node e2e/host.mjs', url: 'http://localhost:4999', reuseExistingServer: false },
  ],
})
