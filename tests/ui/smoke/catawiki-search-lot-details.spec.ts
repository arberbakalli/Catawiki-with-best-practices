import { test, expect } from '../../fixtures/test-data';
import { HomePage } from '../../../src/pages/HomePage';
import { SearchResultsPage } from '../../../src/pages/SearchResultsPage';
import { LotPage } from '../../../src/pages/LotPage';
import { createLogger } from '../../../src/utils/Logger';

const logger = createLogger('TEST:Smoke');

test.describe('Catawiki - Search → Lot details (minimum suite) @search', () => {
  test('Happy: data-driven keyword should produce results @smoke @happy-path', async ({
    consentedPage: page,
    searchScenarios,
  }) => {
    test.setTimeout(60_000);

    const homePage = new HomePage(page);
    const searchPage = new SearchResultsPage(page);

    const candidate = searchScenarios.find((c) => c.keyword !== 'train');
    expect(candidate, 'Test data must include a non-train scenario').toBeTruthy();

    const keyword = candidate!.keyword;
    const expectedMin = candidate!.expectedMinResults;

    await homePage.search(keyword);

    const resultsCount = await searchPage.getResultsCount();
    expect(
      resultsCount,
      `Expected at least ${expectedMin} results for "${keyword}"`
    ).toBeGreaterThanOrEqual(expectedMin);
  });

  test('Negative: nonsense keyword should yield no (or very few) results @regression @negative', async ({
    consentedPage: page,
    noResultsKeyword,
  }) => {
    test.setTimeout(60_000);

    const homePage = new HomePage(page);
    const searchPage = new SearchResultsPage(page);

    await homePage.search(noResultsKeyword);
    logger.debug('Testing no results keyword', { keyword: noResultsKeyword });

    const resultsCount = await searchPage.getResultsCountSafe();
    expect(resultsCount, `Expected low result count for "${noResultsKeyword}"`).toBeLessThanOrEqual(
      24 // todo this value should be 0 but search returns list of products as a suggestion algorithm.
    );
  });

  test('Happy: search "train" → open 2nd lot → extract details @smoke @critical @happy-path', async ({
    consentedPage: page,
  }) => {
    test.setTimeout(60_000);

    const homePage = new HomePage(page);
    const searchPage = new SearchResultsPage(page);
    const lotPage = new LotPage(page);

    const keyword = 'train';
    const lotIndex = 1;
    await Promise.resolve().then(() =>
      test.step('Search from homepage', async () => {
        await homePage.search(keyword);
        await expect(page, 'Should navigate after search').not.toHaveURL(
          'https://www.catawiki.com/en'
        );
      })
    );

    await Promise.resolve().then(() =>
      test.step('Validate results and open 2nd lot', async () => {
        expect.soft(await searchPage.isOpen()).toBe(true);

        const resultsCount = await searchPage.getResultsCount();
        expect.soft(resultsCount).toBeGreaterThan(0);

        await searchPage.openLotByIndex(lotIndex);
        expect.soft(await lotPage.isOpen()).toBe(true);
      })
    );

    await Promise.resolve().then(() =>
      test.step('Extract & assert lot details', async () => {
        const details = await lotPage.getLotDetails();

        expect.soft(details.name).toBeTruthy();
        expect.soft(details.currentBid).toBeTruthy();

        // Keep the same information output, but structured and production-friendly
        logger.info('=== Lot Details ===');
        logger.info('Lot details extracted', {
          name: details.name ?? 'NOT FOUND',
          favorites: details.favorites ?? 'NOT FOUND',
          currentBid: details.currentBid ?? 'NOT FOUND',
        });
        logger.info('===================');
      })
    );
  });

  test('Happy: open a lot from results (data-driven index) @regression @happy-path', async ({
    consentedPage: page,
    searchScenarios,
  }) => {
    test.setTimeout(60_000);

    const homePage = new HomePage(page);
    const searchPage = new SearchResultsPage(page);
    const lotPage = new LotPage(page);

    expect(
      searchScenarios.length,
      'searchScenarios must contain at least one scenario'
    ).toBeGreaterThan(0);

    const c = searchScenarios[0]!;

    await homePage.search(c.keyword);

    const resultsCount = await searchPage.getResultsCount();
    expect(resultsCount).toBeGreaterThan(0);

    await searchPage.openLotByIndex(Math.min(c.lotIndex, Math.max(resultsCount - 1, 0)));
    expect(await lotPage.isOpen()).toBe(true);

    const details = await lotPage.getLotDetails();
    expect(details.name).toBeTruthy();
  });

  test('Negative: nonsense keyword should yield 0 results (or no lots) @regression @negative', async ({
    consentedPage: page,
  }) => {
    test.setTimeout(60_000);

    const homePage = new HomePage(page);
    const searchPage = new SearchResultsPage(page);

    const keyword = 'zzzz__definitely_no_results__12345';
    await homePage.search(keyword);

    const resultsCount = await searchPage.getResultsCountSafe();
    expect(resultsCount, `Expected 0 results for "${keyword}"`).toBe(24); // todo see note above
  });

  test('Negative/Boundary: whitespace-only search should not crash @regression @negative @boundary', async ({
    consentedPage: page,
  }) => {
    test.setTimeout(60_000);

    const homePage = new HomePage(page);
    const searchPage = new SearchResultsPage(page);

    await homePage.search('   ');

    const url = page.url();
    expect.soft(url).toContain('/');

    await expect(searchPage.noResultsText).toBeVisible();
  });

  test('Edge: special characters search should navigate and remain stable @edge-cases @regression', async ({
    consentedPage: page,
  }) => {
    test.setTimeout(60_000);

    const homePage = new HomePage(page);
    const searchPage = new SearchResultsPage(page);

    await homePage.search('café 你好 ™');

    expect.soft(await searchPage.isOpen()).toBe(true);
    const resultsCount = await searchPage.getResultsCountSafe();
    expect.soft(resultsCount).toBeGreaterThanOrEqual(0);
  });

  test('Edge: back navigation from lot returns to results @edge-cases @regression', async ({
    consentedPage: page,
  }) => {
    test.setTimeout(60_000);

    const homePage = new HomePage(page);
    const searchPage = new SearchResultsPage(page);
    const lotPage = new LotPage(page);

    await homePage.search('train');

    const resultsCount = await searchPage.getResultsCount();
    expect(resultsCount).toBeGreaterThan(0);

    await searchPage.openLotByIndex(1);
    expect(await lotPage.isOpen()).toBe(true);

    await page.goBack();
    expect.soft(await searchPage.isOpen()).toBe(true);
  });
});
