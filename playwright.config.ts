import { defineConfig } from '@playwright/test';

export default defineConfig({
  workers: 1,
  testDir: './tests',
  timeout: 60_000,
  use: { baseURL: 'http://localhost:4173' },
  projects: [
    { name: 'desktop', use: { browserName: 'chromium', channel: 'chrome' } },
    {
      name: 'mobile',
      use: {
        browserName: 'webkit',
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: 'npm run build && npm run start -- --port 4173',
    url: 'http://localhost:4173',
    reuseExistingServer: false,
  },
});
