import { z } from 'zod';

export const rssNewsItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  link: z.string().url(),
  publishedAt: z.string(),
  category: z.string(),
  source: z.string(),
  summary: z.string().optional(),
  licenseTag: z.enum(['personal_only', 'unknown']),
});

export const topicCandidateSchema = z.object({
  topicId: z.string(),
  title: z.string(),
  score: z.number(),
  relatedNewsIds: z.array(z.string()),
});

export const articleDraftSchema = z.object({
  topicId: z.string(),
  headline: z.string(),
  body: z.string(),
  citations: z.array(z.string().url()),
});

export const visualDraftSchema = z.object({
  topicId: z.string(),
  imagePath: z.string(),
  prompt: z.string(),
});

export const frontPageLayoutSchema = z.object({
  editionDate: z.string(),
  lead: z.object({
    headline: z.string(),
    body: z.string(),
    imagePath: z.string(),
  }),
  sections: z.array(
    z.object({
      headline: z.string(),
      body: z.string(),
    }),
  ),
  style: z.object({
    masthead: z.string(),
    accent: z.string(),
  }),
});

export const editionStatusSchema = z.enum([
  'pending_approval',
  'approved',
  'rejected',
  'failed',
]);

export const editionDraftSchema = z.object({
  editionId: z.string(),
  status: editionStatusSchema,
  frontPageImagePath: z.string(),
  createdAt: z.string(),
  logs: z.array(z.string()),
});

export const postPreviewSchema = z.object({
  editionId: z.string(),
  status: z.enum(['prepared', 'posted']),
  platform: z.literal('x'),
  message: z.string(),
});

export const dailyEditionResultSchema = z.object({
  editionId: z.string(),
  rankedTopics: z.array(topicCandidateSchema).default([]),
  articleDrafts: z.array(articleDraftSchema).default([]),
  visualDrafts: z.array(visualDraftSchema).default([]),
  layout: frontPageLayoutSchema.optional(),
  frontPageImagePath: z.string().optional(),
  postPreview: postPreviewSchema.optional(),
  status: z.enum(['pending_approval', 'failed']).default('pending_approval'),
  logs: z.array(z.string()).default([]),
});

export type RssNewsItem = z.infer<typeof rssNewsItemSchema>;
export type TopicCandidate = z.infer<typeof topicCandidateSchema>;
export type ArticleDraft = z.infer<typeof articleDraftSchema>;
export type VisualDraft = z.infer<typeof visualDraftSchema>;
export type FrontPageLayout = z.infer<typeof frontPageLayoutSchema>;
export type EditionDraft = z.infer<typeof editionDraftSchema>;
export type PostPreview = z.infer<typeof postPreviewSchema>;
export type DailyEditionResult = z.infer<typeof dailyEditionResultSchema>;
