import { Locator, Page } from '@playwright/test';
import { LotDetails } from './LotDetails.ts';
import { BasePage } from './BasePage.ts';

export class LotPage extends BasePage {
  private readonly lotTitle: Locator;
  private readonly bidStatusSection: Locator;
  private readonly watchersText: Locator;

  constructor(page: Page) {
    super(page);
    this.lotTitle = this.page.getByRole('heading', { level: 1 });
    this.bidStatusSection = this.page.getByTestId('lot-bid-status-section');
    this.watchersText = this.page.getByText(/\d+ other people are watching/i);
  }

  /**
   * Checks if the current page URL looks like a lot details page.
   */
  async isOpen(): Promise<boolean> {
    await this.waitForDomContentLoaded();

    const url = this.getCurrentUrl();
    return url.includes('/l/') || url.includes('/lot/');
  }

  /**
   * Extracts lot details from the lot page.
   *
   * Note: Some fields may legitimately be absent depending on lot state,
   * so values are returned as `string | null`.
   */
  async getLotDetails(): Promise<LotDetails> {
    await this.waitForDomContentLoaded();

    const name = await this.getNullableText(this.lotTitle);
    console.log(`[LotPage] Lot name: ${name ?? 'NOT FOUND'}`);

    const currentBid = await this.getNullableText(this.bidStatusSection);
    console.log(`[LotPage] Current bid: ${currentBid ?? 'NOT FOUND'}`);

    const favorites = await this.getNullableText(this.watchersText);
    console.log(`[LotPage] Favorites: ${favorites ?? 'NOT FOUND'}`);

    return {
      name,
      currentBid,
      favorites,
    };
  }

  private async getNullableText(locator: Locator): Promise<string | null> {
    const text = await locator.textContent();
    const normalized = text?.trim() ?? '';
    return normalized.length > 0 ? normalized : null;
  }
}
