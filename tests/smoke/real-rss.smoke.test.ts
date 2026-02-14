import { describe, expect, it } from 'vitest';
import { yahooRssCollectorTool } from '../../src/mastra/tools/yahoo-rss-collector-tool';

const shouldRun = process.env.RUN_REAL_SMOKE === '1';

(shouldRun ? describe : describe.skip)('real RSS smoke', () => {
  it('fetches at least one feed response from Yahoo RSS', async () => {
    const output = await yahooRssCollectorTool.execute({
      feeds: [
        {
          url: 'https://news.yahoo.co.jp/rss/topics/top-picks.xml',
          category: 'top-picks',
        },
      ],
    });

    expect(output.logs.some((log) => log.includes('feed fetched'))).toBe(true);
    expect(Array.isArray(output.items)).toBe(true);
  }, 30000);
});
