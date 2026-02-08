import { Locator, Page } from '@playwright/test';

export class SearchResultsPage {
  private readonly lotLinks: Locator;
  public readonly noResultsText: Locator;

  constructor(private page: Page) {
    // Selector intentionally preserved (known working)
    this.lotLinks = this.page.locator('a[href*="/l/"], a[href*="/lot/"]');
    this.noResultsText = this.page.getByText('No matches for “ ”');
  }

  async isOpen(): Promise<boolean> {
    // Wait for page to stabilize
    await this.page.waitForLoadState('domcontentloaded').catch(() => null);

    // Check URL contains search indicator (/s?q= or /search or /l/)
    const currentUrl = this.page.url();
    const isSearchPage =
      currentUrl.includes('/s?q=') || currentUrl.includes('search') || currentUrl.includes('/l/');
    console.log(`[SearchResults] Checking URL: ${currentUrl}, isSearchPage: ${isSearchPage}`);
    return isSearchPage;
  }

  async getResultsCount(): Promise<number> {
    await this.lotLinks.first().waitFor({ state: 'visible', timeout: 10_000 });
    return this.lotLinks.count();
  }

  /**
   * Safe for negative tests where 0 results is a valid outcome.
   * Returns 0 if no visible lot links appear within the timeout.
   */
  async getResultsCountSafe(timeoutMs: number = 3_000): Promise<number> {
    const count = await this.lotLinks.count();
    if (count === 0) return 0;

    await this.lotLinks
      .first()
      .waitFor({ state: 'visible', timeout: timeoutMs })
      .catch(() => null);
    return this.lotLinks.count();
  }

  async openLotByIndex(index: number): Promise<void> {
    // Find lot links - try multiple patterns
    const lotLinks = this.page.locator('a[href*="/l/"], a[href*="/lot/"]');
    const count = await lotLinks.count();

    console.log(`[SearchResults] Found ${count} lots, clicking index ${index}`);

    if (count === 0) {
      throw new Error('No lot links found on search results page');
    }

    if (index >= count) {
      throw new Error(`Lot index ${index} is out of range (0-${count - 1})`);
    }

    await lotLinks.nth(index).click();
    await this.page.waitForLoadState('domcontentloaded');
    console.log(`[SearchResults] Clicked lot at index ${index}`);
  }
}
