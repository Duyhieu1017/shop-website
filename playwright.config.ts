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
  webServer: { command: 'npx vite preview --port 4191 --strictPort', url: 'http://localhost:4191', reuseExistingServer: false },
})
