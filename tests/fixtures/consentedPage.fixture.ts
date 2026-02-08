import { Page } from '@playwright/test';
import { Logger } from '../../src/utils/Logger';

/**
 * Dismiss the cookie consent overlay if present.
 *
 * Note: Console logs are intentionally included for assignment visibility.
 * In production, these would be replaced with a proper logging service
 * (e.g., Winston, Pino) with configurable log levels.
 *
 * The conditional logic and error handling would remain unchanged.
 */
export async function consentPageIfNeeded(page: Page, logger?: Logger): Promise<void> {
  logger?.debug('Checking for cookie consent overlay');

  try {
    await page.waitForLoadState('domcontentloaded');

    const cookieBar = page.locator('aside[class*="CookiesBar"]').first();
    const agreeButton = page.locator('#cookie_bar_agree_button');

    // Wait for cookie bar to appear (if it will)
    await cookieBar.waitFor({ state: 'visible', timeout: 5000 }).catch(() => null);

    const isVisible = await cookieBar.isVisible().catch(() => false);

    if (isVisible) {
      logger?.info('Cookie bar detected, dismissing');
      await agreeButton.click({ timeout: 5000 });
      await cookieBar.waitFor({ state: 'hidden', timeout: 10000 });
      logger?.info('Cookie bar dismissed successfully');
    } else {
      logger?.debug('Cookie bar not present');
    }
  } catch (error) {
    logger?.warn('Error handling cookie consent', { error });
    // Non-critical failure - continue test execution
  }
}
