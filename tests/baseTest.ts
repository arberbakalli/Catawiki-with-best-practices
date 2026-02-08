import { test as base, expect, Page } from '@playwright/test';
import { consentPageIfNeeded } from './fixtures/consentedPage.fixture';

export type Fixtures = {
  consentedPage: Page;
};

export const test = base.extend<Fixtures>({
  consentedPage: async ({ page }, use) => {
    // Navigate using baseURL from playwright.config.ts
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    // Ensure cookie banner is dismissed
    await consentPageIfNeeded(page);

    // Hand over a usable page to the test
    await use(page);
  },
});

export { expect };
