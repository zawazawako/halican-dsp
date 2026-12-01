import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: false,
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:4173/halican-dsp/', browserName: 'chromium' },
  webServer: [{
    command: 'node scripts/preview-test.mjs . 4173',
    url: 'http://127.0.0.1:4173/halican-dsp/',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  }, {
    command: 'node scripts/preview-test.mjs .verification/release-site 4174',
    url: 'http://127.0.0.1:4174/halican-dsp/',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  }],
});
