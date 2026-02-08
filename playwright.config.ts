import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,

  use: {
    baseURL: 'https://www.catawiki.com/en',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Catawiki requires headed mode to render the page properly
        // Headless browsers get Access Denied or different rendering
        headless: false,
      },
    },
    // If we had multiple environments we could use this approach or .env file (this is for demonstration purpose only)
    // {
    //   name: 'dev',
    //   use: { baseURL: 'https://www.dev.catawiki.com/en' },
    // },
    // {
    //   name: 'test',
    //   use: { baseURL: 'https://www.test.catawiki.com/en' },
    // },
    // {
    //   name: 'uat',
    //   use: { baseURL: 'https://www.uat.catawiki.com/en' },
    // },
    // {
    //   name: 'prod',
    //   use: { baseURL: 'https://www.prod.catawiki.com/en' },
    // },
  ],

  reporter: [['list'], ['html', { open: 'never' }]],
});
