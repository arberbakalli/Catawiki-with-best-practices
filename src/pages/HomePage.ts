import type { Locator, Page } from '@playwright/test';

import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  private readonly searchInput: Locator;
  private readonly searchButton: Locator;

  constructor(page: Page) {
    super(page);

    // Selector intentionally preserved (known working)
    this.searchInput = this.page.locator('[data-testid="search-field"]').first();
    this.searchButton = this.page.getByRole('button', { name: /search/i });
  }

  /**
   * Executes a keyword search using the UI.
   *
   * @param keyword - The search term (e.g., "train")
   */
  async search(keyword: string): Promise<void> {
    await this.searchInput.waitFor({ state: 'visible', timeout: 10_000 });
    await this.searchInput.click();
    await this.searchInput.fill(keyword);

    await this.searchButton.click();
    await this.waitForDomContentLoaded();

    console.log(`[HomePage] Searched for: "${keyword}" using UI`);
  }
}
