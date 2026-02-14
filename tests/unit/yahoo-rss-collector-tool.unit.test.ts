import { describe, expect, it } from 'vitest';
import {
  dedupeByLink,
  itemDateJst,
  parseRssItems,
  previousDayJst,
} from '../../src/mastra/tools/yahoo-rss-collector-tool';

describe('yahooRssCollector helpers', () => {
  it('returns empty items when xml has no item tag', () => {
    expect(parseRssItems('<rss></rss>', 'world')).toEqual([]);
  });

  it('filters out invalid pubDate entries during parsing', () => {
    const xml = `
      <rss>
        <channel>
          <item>
            <title>Valid</title>
            <link>https://example.com/1</link>
            <pubDate>Wed, 12 Feb 2026 12:00:00 GMT</pubDate>
            <description><![CDATA[Hello &amp; welcome]]></description>
            <source>Yahoo</source>
          </item>
          <item>
            <title>Invalid</title>
            <link>https://example.com/2</link>
            <pubDate>not-a-date</pubDate>
            <description>Ignore me</description>
            <source>Yahoo</source>
          </item>
        </channel>
      </rss>
    `;

    const parsed = parseRssItems(xml, 'world');

    expect(parsed).toHaveLength(1);
    expect(parsed[0]?.summary).toContain('Hello & welcome');
  });

  it('computes previous day in JST', () => {
    const nowUtc = new Date('2026-02-14T00:30:00.000Z');
    expect(previousDayJst(nowUtc)).toBe('2026-02-13');
  });

  it('converts ISO date to JST date string', () => {
    expect(itemDateJst('2026-02-13T15:30:00.000Z')).toBe('2026-02-14');
  });

  it('dedupes by link preserving first occurrence', () => {
    const deduped = dedupeByLink([
      {
        id: '1',
        title: 'A',
        link: 'https://example.com/dup',
        publishedAt: '2026-02-13T00:00:00.000Z',
        category: 'world',
        source: 'Yahoo',
        licenseTag: 'personal_only',
      },
      {
        id: '2',
        title: 'B',
        link: 'https://example.com/dup',
        publishedAt: '2026-02-13T01:00:00.000Z',
        category: 'business',
        source: 'Yahoo',
        licenseTag: 'personal_only',
      },
    ]);

    expect(deduped).toHaveLength(1);
    expect(deduped[0]?.id).toBe('1');
  });
});
