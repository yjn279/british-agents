import { describe, expect, it } from 'vitest';
import { postTool } from '../../src/mastra/tools/post-tool';

describe('postTool', () => {
  it('returns prepared status in dry-run mode', async () => {
    const output = await postTool.execute({
      editionId: '2026-02-13',
      caption: 'hello world',
      imagePath: '/tmp/image.png',
      dryRun: true,
    });

    expect(output.status).toBe('prepared');
    expect(output.platform).toBe('x');
  });

  it('returns posted status when dryRun is false', async () => {
    const output = await postTool.execute({
      editionId: '2026-02-13',
      caption: 'hello world',
      imagePath: '/tmp/image.png',
      dryRun: false,
    });

    expect(output.status).toBe('posted');
    expect(output.message).toContain('Posted to X');
  });
});
