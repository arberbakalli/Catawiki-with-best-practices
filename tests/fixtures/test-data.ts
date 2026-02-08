import { test as base, expect } from '../baseTest';

import searchKeywordsJson from '../config/test-data/search-keywords.json';

export type SearchKeywordsData = {
  smoke: string[];
  regression: string[];
  edgeCases: {
    specialCharacters: string[];
    unicode: string[];
  };
  negative: {
    whitespaceOnly: string[];
    noResultsSeeds: string[];
  };
};

export type SearchScenario = Readonly<{
  description: string;
  keyword: string;
  lotIndex: number;
  expectedMinResults: number;
}>;

export type TestDataFixtures = {
  searchKeywords: SearchKeywordsData;
  searchScenarios: ReadonlyArray<SearchScenario>;
  noResultsKeyword: string;
};

/**
 * Minimal runtime validation to avoid "mystery undefined" when JSON changes.
 * Keeps strict typing honest without adding extra dependencies.
 */
function assertValidSearchKeywordsData(value: unknown): asserts value is SearchKeywordsData {
  if (!value || typeof value !== 'object') {
    throw new Error('search-keywords.json must be an object');
  }

  const v = value as Partial<SearchKeywordsData>;

  const isStringArray = (x: unknown): x is string[] =>
    Array.isArray(x) && x.every((i) => typeof i === 'string');

  if (!isStringArray(v.smoke)) throw new Error('search-keywords.json: "smoke" must be string[]');
  if (!isStringArray(v.regression))
    throw new Error('search-keywords.json: "regression" must be string[]');

  if (!v.edgeCases || typeof v.edgeCases !== 'object') {
    throw new Error('search-keywords.json: "edgeCases" must be an object');
  }
  const edge = v.edgeCases as Partial<SearchKeywordsData['edgeCases']>;
  if (!isStringArray(edge.specialCharacters))
    throw new Error('search-keywords.json: "edgeCases.specialCharacters" must be string[]');
  if (!isStringArray(edge.unicode))
    throw new Error('search-keywords.json: "edgeCases.unicode" must be string[]');

  if (!v.negative || typeof v.negative !== 'object') {
    throw new Error('search-keywords.json: "negative" must be an object');
  }
  const neg = v.negative as Partial<SearchKeywordsData['negative']>;
  if (!isStringArray(neg.whitespaceOnly))
    throw new Error('search-keywords.json: "negative.whitespaceOnly" must be string[]');
  if (!isStringArray(neg.noResultsSeeds))
    throw new Error('search-keywords.json: "negative.noResultsSeeds" must be string[]');
}

/**
 * Generate a "very likely no-results" keyword.
 * Note: no-results is never 100% guaranteed on a marketplace, but this minimizes collisions.
 */
function buildNoResultsKeyword(seed: string): string {
  const nonce = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `no-results__${seed}__${nonce}`;
}

assertValidSearchKeywordsData(searchKeywordsJson);

export const test = base.extend<TestDataFixtures>({
  searchKeywords: async ({}, use) => {
    await use(searchKeywordsJson);
  },

  searchScenarios: async ({ searchKeywords }, use) => {
    // Replaces the old mixed "cases + config" JSON with typed scenarios here.
    // Data-only stays in config/test-data/search-keywords.json
    const scenarios: ReadonlyArray<SearchScenario> = [
      {
        description: 'Train search - First lot',
        keyword: searchKeywords.smoke[0] ?? 'train',
        lotIndex: 0,
        expectedMinResults: 10,
      },
      {
        description: 'Train search - Second lot',
        keyword: searchKeywords.smoke[0] ?? 'train',
        lotIndex: 1,
        expectedMinResults: 10,
      },
      {
        description: 'Watch search - Third lot',
        keyword:
          searchKeywords.regression.find((k) => k !== (searchKeywords.smoke[0] ?? 'train')) ??
          'watch',
        lotIndex: 2,
        expectedMinResults: 10,
      },
      {
        description: 'Art search - First lot',
        keyword: searchKeywords.regression.find((k) => k.toLowerCase() === 'art') ?? 'art',
        lotIndex: 0,
        expectedMinResults: 10,
      },
      {
        description: 'Rolex search - Second lot',
        keyword: searchKeywords.regression.find((k) => k.toLowerCase() === 'rolex') ?? 'rolex',
        lotIndex: 1,
        expectedMinResults: 5,
      },
    ];

    await use(scenarios);
  },

  noResultsKeyword: async ({ searchKeywords }, use) => {
    const seed = searchKeywords.negative.noResultsSeeds[0] ?? 'seed';
    await use(buildNoResultsKeyword(seed));
  },
});

export { expect };
