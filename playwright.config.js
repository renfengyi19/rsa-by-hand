import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  use: {
    ...devices['Desktop Chrome'],
    channel: 'chrome',
    contextOptions: { reducedMotion: 'reduce' },
    baseURL: 'http://127.0.0.1:4175',
  },
  webServer: { command: 'python3 -m http.server 4175 --bind 127.0.0.1', port: 4175 },
});
