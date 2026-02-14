import { describe, expect, it } from 'vitest';
import {
  buildFrontPageSvg,
  escapeXml,
  frontpageRenderTool,
  shorten,
} from '../../src/mastra/tools/frontpage-render-tool';

describe('frontpage render tool', () => {
  it('escapes xml-sensitive characters', () => {
    expect(escapeXml(`<a&b>"'`)).toBe('&lt;a&amp;b&gt;&quot;&apos;');
  });

  it('shortens long text with ellipsis', () => {
    expect(shorten('abcdefgh', 5)).toBe('abcd…');
    expect(shorten('abcd', 10)).toBe('abcd');
  });

  it('renders svg that includes escaped content and section limit', () => {
    const svg = buildFrontPageSvg({
      editionDate: '2026-02-13',
      lead: {
        headline: 'Lead <Headline>',
        body: 'Lead body',
        imagePath: '/tmp/image.png',
      },
      sections: [
        { headline: 'S1', body: 'B1' },
        { headline: 'S2', body: 'B2' },
        { headline: 'S3', body: 'B3' },
        { headline: 'S4', body: 'B4' },
        { headline: 'S5', body: 'B5' },
      ],
      style: { masthead: 'The 007', accent: '#123456' },
    });

    expect(svg).toContain('Lead &lt;Headline&gt;');
    expect((svg.match(/font-size="28"/g) ?? []).length).toBe(4);
  });

  it('returns data-url image path from execute', async () => {
    const output = await frontpageRenderTool.execute({
      editionId: 'ed-1',
      layout: {
        editionDate: '2026-02-13',
        lead: { headline: 'Lead', body: 'Body', imagePath: '/tmp/image.png' },
        sections: [{ headline: 'S1', body: 'B1' }],
        style: { masthead: 'The 007', accent: '#123456' },
      },
    });

    expect(output.frontPageImagePath.startsWith('data:image/svg+xml')).toBe(true);
    expect(output.svg).toContain('The 007 #ed-1');
  });
});
