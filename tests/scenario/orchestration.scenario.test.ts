import { describe, expect, it, vi } from 'vitest';
import {
  buildBatchPrompt,
  runDailyEditionBatch,
} from '../../src/mastra/batch/run-daily-edition-batch';

function successJson() {
  return JSON.stringify({
    editionId: '2026-02-13',
    rankedTopics: [{ topicId: 't-1', title: 'Top', score: 9.5, relatedNewsIds: ['n-1'] }],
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
  });
}

describe('orchestration scenario', () => {
  it('includes required collaboration instructions in prompt', () => {
    const prompt = buildBatchPrompt({ targetDateJst: '2026-02-13' });

    expect(prompt).toContain('yahooRssCollectorTool');
    expect(prompt).toContain('agent-journalist');
    expect(prompt).toContain('agent-photographer');
    expect(prompt).toContain('agent-editor');
    expect(prompt).toContain('frontpageRenderTool');
    expect(prompt).toContain('postTool は dryRun=true');
    expect(prompt).toContain('エラー発生時は失敗理由を logs に残し、投稿処理を停止');
  });

  it('sends batch prompt to director stream and parses result', async () => {
    const directorStream = vi.fn(async () => ({
      textStream: (async function* stream() {
        yield successJson();
      })(),
    }));

    const result = await runDailyEditionBatch({ targetDateJst: '2026-02-13' }, { directorStream });

    expect(directorStream).toHaveBeenCalledTimes(1);
    expect(directorStream.mock.calls[0]?.[0]?.[0]?.content).toContain('対象日(JST): 2026-02-13');
    expect(result.status).toBe('pending_approval');
  });

  it('preserves explicit failed status from director output', async () => {
    const directorStream = vi.fn(async () => ({
      textStream: (async function* stream() {
        yield JSON.stringify({
          editionId: '2026-02-13',
          rankedTopics: [],
          articleDrafts: [],
          visualDrafts: [],
          status: 'failed',
          logs: ['render failed'],
        });
      })(),
    }));

    const result = await runDailyEditionBatch({}, { directorStream });

    expect(result.status).toBe('failed');
    expect(result.logs).toContain('render failed');
  });
});
