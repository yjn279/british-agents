import { describe, expect, it } from 'vitest';
import {
  runDailyEditionBatch,
  normalizeDailyEditionResult,
} from '../../src/mastra/batch/run-daily-edition-batch';
import { toTextStream } from '../support/json-stream';

const successPayload = {
  editionId: '2026-02-13',
  rankedTopics: [
    { topicId: 't-1', title: 'Top', score: 9.8, relatedNewsIds: ['n-1'] },
  ],
  articleDrafts: [
    {
      topicId: 't-1',
      headline: 'Headline',
      body: 'Body',
      citations: ['https://example.com/news/1'],
    },
  ],
  visualDrafts: [{ topicId: 't-1', imagePath: '/tmp/a.png', prompt: 'prompt' }],
  layout: {
    editionDate: '2026-02-13',
    lead: { headline: 'Lead', body: 'Lead body', imagePath: '/tmp/a.png' },
    sections: [{ headline: 'Sec', body: 'Sec body' }],
    style: { masthead: 'The 007 Times', accent: '#111111' },
  },
  frontPageImagePath: 'data:image/svg+xml;charset=utf-8,<svg/>',
  postPreview: {
    editionId: '2026-02-13',
    status: 'prepared',
    platform: 'x',
    message: 'Prepared',
  },
  status: 'pending_approval',
  logs: [],
} as const;

describe('runDailyEditionBatch acceptance', () => {
  it('returns structured daily edition result for successful flow', async () => {
    const result = await runDailyEditionBatch(
      { targetDateJst: '2026-02-13' },
      {
        directorStream: async () => ({ textStream: toTextStream(JSON.stringify(successPayload)) }),
      },
    );

    expect(result.editionId).toBe('2026-02-13');
    expect(result.status).toBe('pending_approval');
    expect(result.rankedTopics).toHaveLength(1);
    expect(result.postPreview?.status).toBe('prepared');
  });

  it('marks result as failed when ranked topics are empty', () => {
    const result = normalizeDailyEditionResult(
      JSON.stringify({ ...successPayload, rankedTopics: [] }),
    );

    expect(result.status).toBe('failed');
    expect(result.logs.some((log) => log.includes('no ranked topics'))).toBe(true);
  });

  it('marks result as failed when frontpage image path is missing', () => {
    const { frontPageImagePath: _unused, ...withoutImage } = successPayload;
    const result = normalizeDailyEditionResult(JSON.stringify(withoutImage));

    expect(result.status).toBe('failed');
    expect(result.logs.some((log) => log.includes('rendering output is missing'))).toBe(true);
  });

  it('extracts JSON object from mixed text response', () => {
    const noisy = `summary\n${JSON.stringify(successPayload)}\nend`;
    const result = normalizeDailyEditionResult(noisy);

    expect(result.editionId).toBe('2026-02-13');
    expect(result.status).toBe('pending_approval');
  });
});
