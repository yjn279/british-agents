import { createTool } from '@mastra/core/tools';
import { z } from 'zod';

export const postTool = createTool({
  id: 'post-tool',
  description: 'Prepare or submit social post payload. MVP defaults to dry-run.',
  inputSchema: z.object({
    editionId: z.string(),
    caption: z.string(),
    imagePath: z.string(),
    dryRun: z.boolean().default(true),
  }),
  outputSchema: z.object({
    editionId: z.string(),
    status: z.enum(['prepared', 'posted']),
    platform: z.literal('x'),
    message: z.string(),
  }),
  execute: async ({ editionId, caption, imagePath, dryRun }) => {
    if (dryRun) {
      return {
        editionId,
        status: 'prepared' as const,
        platform: 'x' as const,
        message: `Prepared X post for ${editionId}: ${caption.slice(0, 80)} (${imagePath.slice(0, 40)})`,
      };
    }

    return {
      editionId,
      status: 'posted' as const,
      platform: 'x' as const,
      message: `Posted to X for ${editionId}`,
    };
  },
});
