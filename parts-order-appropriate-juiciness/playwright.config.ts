import { defineConfig, devices } from '@playwright/test';

/**
 * preview ポートは 4175。baseline / max の 4173 と分離しているため、
 * 3 版の e2e を同時実行しても衝突しない。同一ポートを使う場合は逐次実行すること。
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'list',
  timeout: 60_000,
  use: {
    baseURL: 'http://127.0.0.1:4175',
    trace: 'on-first-retry',
    colorScheme: 'dark',
    locale: 'ja-JP',
    viewport: { width: 1280, height: 800 },
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4175',
    port: 4175,
    reuseExistingServer: !process.env.CI,
  },
});
