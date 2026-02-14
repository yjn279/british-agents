import { describe, expect, it } from 'vitest';
import { dailyEditionResultSchema } from '../../src/mastra/types/project007';

describe('dailyEditionResultSchema', () => {
  it('rejects missing required editionId', () => {
    expect(() => dailyEditionResultSchema.parse({})).toThrow();
  });

  it('applies defaults for arrays and status/logs', () => {
    const parsed = dailyEditionResultSchema.parse({
      editionId: '2026-02-13',
    });

    expect(parsed.rankedTopics).toEqual([]);
    expect(parsed.articleDrafts).toEqual([]);
    expect(parsed.visualDrafts).toEqual([]);
    expect(parsed.status).toBe('pending_approval');
    expect(parsed.logs).toEqual([]);
  });
});
