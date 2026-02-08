import { test, expect } from '../baseTest';
import type { Response } from '@playwright/test';
import { createLogger } from '../../src/utils/Logger';

const logger = createLogger('PERF');

type ApiMetric = Readonly<{
  endpoint: string;
  method: string;
  status: number;
  responseTime: number;
  timestamp: string;
}>;

test('Search API - Performance Benchmarks', async ({ consentedPage: page }) => {
  const apiMetrics: ApiMetric[] = [];

  // Perform search flow
  const searchBox = page.getByRole('combobox', { name: /search/i });
  await searchBox.click();
  await searchBox.fill('train');

  const searchButton = page.getByRole('button', { name: /search/i });

  const searchResponsePromise = page.waitForResponse((response) =>
    response.url().includes('/buyer/api/v1/search/')
  );

  await searchButton.click();

  const response: Response = await searchResponsePromise;
  const request = response.request();
  const timing = request.timing();

  apiMetrics.push({
    endpoint: new URL(response.url()).pathname,
    method: request.method(),
    status: response.status(),
    responseTime: timing.responseEnd - timing.requestStart,
    timestamp: new Date().toISOString(),
  });

  await page.waitForLoadState('domcontentloaded');

  // Attach performance report

  await Promise.resolve().then(() =>
    test.step('Performance Report', async () => {
      const report = apiMetrics
        .map(
          (m) => `${m.endpoint} (${m.method}): ${m.responseTime.toFixed(2)}ms - Status: ${m.status}`
        )
        .join('\n');

      test.info().attach('API Performance Metrics', {
        body: report,
        contentType: 'text/plain',
      });
    })
  );

  await Promise.resolve().then(() =>
    test.step('Validate Performance Thresholds', async () => {
      expect(apiMetrics.length, 'Should have captured API metrics').toBeGreaterThan(0);

      for (const metric of apiMetrics) {
        expect(metric.responseTime, `${metric.endpoint} should respond within 2s`).toBeLessThan(
          2000
        );
        expect(metric.status, `${metric.endpoint} should return success status`).toBeLessThan(400);

        logger.info('Request completed', {
          endpoint: metric.endpoint,
          method: metric.method,
          status: metric.status,
          responseTime: `${metric.responseTime.toFixed(2)}ms`,
          timestamp: metric.timestamp,
        });
      }

      const avgResponseTime =
        apiMetrics.reduce((sum, m) => sum + m.responseTime, 0) / apiMetrics.length;

      logger.info('Average API response time', {
        averageResponseTime: `${avgResponseTime.toFixed(2)}ms`,
        samples: apiMetrics.length,
      });

      expect(avgResponseTime, 'Average response time should be under 1.5s').toBeLessThan(1500);
    })
  );
});
