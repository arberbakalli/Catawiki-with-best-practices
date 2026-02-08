import { Page } from '@playwright/test';

export abstract class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Waits for a minimal “page is ready” signal without hard sleeps.
   */
  protected async waitForDomContentLoaded(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Returns the current page URL.
   */
  protected getCurrentUrl(): string {
    return this.page.url();
  }
}
