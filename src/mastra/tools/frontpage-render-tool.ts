import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { frontPageLayoutSchema } from '../types/project007';

export const frontpageRenderTool = createTool({
  id: 'frontpage-render-tool',
  description: 'Render a Times-inspired frontpage layout into SVG data URL',
  inputSchema: z.object({
    editionId: z.string(),
    layout: frontPageLayoutSchema,
  }),
  outputSchema: z.object({
    frontPageImagePath: z.string(),
    svg: z.string(),
  }),
  execute: async ({ editionId, layout }) => {
    const svg = buildFrontPageSvg({
      ...layout,
      style: {
        ...layout.style,
        masthead: `${layout.style.masthead} #${editionId}`,
      },
    });
    const encoded = encodeURIComponent(svg);

    return {
      frontPageImagePath: `data:image/svg+xml;charset=utf-8,${encoded}`,
      svg,
    };
  },
});

export function buildFrontPageSvg(layout: z.infer<typeof frontPageLayoutSchema>): string {
  const sections = layout.sections
    .slice(0, 4)
    .map((section, index) => {
      const y = 430 + index * 95;
      return `
      <text x="50" y="${y}" font-size="28" font-family="Georgia, serif" font-weight="700">${escapeXml(section.headline)}</text>
      <text x="50" y="${y + 36}" font-size="18" font-family="Georgia, serif">${escapeXml(shorten(section.body, 80))}</text>
      `;
    })
    .join('');

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1700" viewBox="0 0 1200 1700">
  <rect width="1200" height="1700" fill="#f9f4e8" />
  <rect x="0" y="0" width="1200" height="20" fill="${escapeXml(layout.style.accent)}" />
  <text x="600" y="95" text-anchor="middle" font-size="60" font-family="Georgia, serif" font-weight="700">${escapeXml(layout.style.masthead)}</text>
  <text x="600" y="128" text-anchor="middle" font-size="18" font-family="Georgia, serif">Edition ${escapeXml(layout.editionDate)}</text>

  <line x1="50" y1="150" x2="1150" y2="150" stroke="#222" stroke-width="2"/>

  <text x="50" y="220" font-size="54" font-family="Georgia, serif" font-weight="700">${escapeXml(layout.lead.headline)}</text>
  <text x="50" y="270" font-size="24" font-family="Georgia, serif">${escapeXml(shorten(layout.lead.body, 120))}</text>

  <rect x="50" y="300" width="1100" height="100" fill="#e8dfcb" rx="4"/>
  <text x="70" y="360" font-size="22" font-family="Georgia, serif">Image: ${escapeXml(layout.lead.imagePath)}</text>

  <line x1="50" y1="410" x2="1150" y2="410" stroke="#444" stroke-width="1"/>
  ${sections}
</svg>
  `.trim();
}

export function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function shorten(value: string, max: number): string {
  if (value.length <= max) {
    return value;
  }
  return `${value.slice(0, max - 1)}…`;
}
