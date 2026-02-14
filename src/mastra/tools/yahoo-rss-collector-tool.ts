import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import {
  rssNewsItemSchema,
  type RssNewsItem,
} from '../types/project007';

const defaultFeeds = [
  {
    url: 'https://news.yahoo.co.jp/rss/topics/top-picks.xml',
    category: 'top-picks',
  },
  {
    url: 'https://news.yahoo.co.jp/rss/topics/domestic.xml',
    category: 'domestic',
  },
  {
    url: 'https://news.yahoo.co.jp/rss/topics/world.xml',
    category: 'world',
  },
  {
    url: 'https://news.yahoo.co.jp/rss/topics/business.xml',
    category: 'business',
  },
];

const inputSchema = z.object({
  feeds: z
    .array(
      z.object({
        url: z.string().url(),
        category: z.string(),
      }),
    )
    .optional(),
  targetDateJst: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe('YYYY-MM-DD in JST. Defaults to previous day.'),
});

export const yahooRssCollectorTool = createTool({
  id: 'yahoo-rss-collector',
  description: 'Collect Yahoo News RSS items for previous-day editorial workflow',
  inputSchema,
  outputSchema: z.object({
    items: z.array(rssNewsItemSchema),
    logs: z.array(z.string()),
  }),
  execute: async ({ feeds, targetDateJst }) => {
    const selectedFeeds = feeds ?? defaultFeeds;
    const logs: string[] = [];

    const responses = await Promise.all(
      selectedFeeds.map(async (feed) => {
        const response = await fetch(feed.url);
        if (!response.ok) {
          logs.push(`feed fetch failed: ${feed.url} (${response.status})`);
          return { category: feed.category, xml: '' };
        }
        logs.push(`feed fetched: ${feed.url}`);
        return { category: feed.category, xml: await response.text() };
      }),
    );

    const parsed = responses.flatMap((entry) => parseRssItems(entry.xml, entry.category));
    const dateToFilter = targetDateJst ?? previousDayJst();
    const filtered = parsed.filter((item) => itemDateJst(item.publishedAt) === dateToFilter);
    const deduped = dedupeByLink(filtered);

    return {
      items: deduped,
      logs,
    };
  },
});

export function parseRssItems(xml: string, category: string): RssNewsItem[] {
  if (!xml.includes('<item>')) {
    return [];
  }

  const itemBlocks = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
  return itemBlocks.reduce<RssNewsItem[]>((items, block, index) => {
    const title = decodeXml(extractTag(block, 'title'));
    const link = extractTag(block, 'link').trim();
    const pubDateRaw = extractTag(block, 'pubDate').trim();
    const summary = decodeXml(extractTag(block, 'description')).trim();
    const source = decodeXml(extractTag(block, 'source')).trim() || 'Yahoo News';

    const publishedAt = toIsoString(pubDateRaw);
    if (!title || !link || !publishedAt) {
      return items;
    }

    items.push({
      id: `${category}-${index}-${hashCode(link)}`,
      title,
      link,
      publishedAt,
      category,
      source,
      summary: summary || undefined,
      licenseTag: 'personal_only',
    });
    return items;
  }, []);
}

function extractTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}(?: [^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return match?.[1] ?? '';
}

function decodeXml(value: string): string {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .trim();
}

function toIsoString(pubDateRaw: string): string {
  if (!pubDateRaw) {
    return '';
  }
  const dt = new Date(pubDateRaw);
  if (Number.isNaN(dt.getTime())) {
    return '';
  }
  return dt.toISOString();
}

export function previousDayJst(now = new Date()): string {
  const jst = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }));
  jst.setDate(jst.getDate() - 1);
  return `${jst.getFullYear()}-${String(jst.getMonth() + 1).padStart(2, '0')}-${String(jst.getDate()).padStart(2, '0')}`;
}

export function itemDateJst(isoString: string): string {
  const dt = new Date(isoString);
  const jst = new Date(dt.toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }));
  return `${jst.getFullYear()}-${String(jst.getMonth() + 1).padStart(2, '0')}-${String(jst.getDate()).padStart(2, '0')}`;
}

export function dedupeByLink(items: RssNewsItem[]): RssNewsItem[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.link)) {
      return false;
    }
    seen.add(item.link);
    return true;
  });
}

function hashCode(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}
