import { mastra } from '../index';
import {
  dailyEditionResultSchema,
  type DailyEditionResult,
} from '../types/project007';

type DailyBatchOptions = {
  targetDateJst?: string;
};

type DirectorStream = (messages: Array<{ role: 'user'; content: string }>) => Promise<{
  textStream: AsyncIterable<string>;
}>;

type DailyBatchDeps = {
  directorStream?: DirectorStream;
};

const NO_TOPICS_LOG = 'RSS collection yielded no ranked topics. Posting stopped.';
const NO_IMAGE_LOG = 'Frontpage rendering output is missing. Posting stopped.';

export async function runDailyEditionBatch(
  options: DailyBatchOptions = {},
  deps: DailyBatchDeps = {},
): Promise<DailyEditionResult> {
  const stream = deps.directorStream ?? defaultDirectorStream;

  const prompt = buildBatchPrompt(options);
  const response = await stream([
    {
      role: 'user',
      content: prompt,
    },
  ]);

  let text = '';
  for await (const chunk of response.textStream) {
    text += chunk;
  }

  return normalizeDailyEditionResult(text);
}

async function defaultDirectorStream(messages: Array<{ role: 'user'; content: string }>) {
  const director = mastra.getAgent('directorAgent');
  if (!director) {
    throw new Error('directorAgent is not registered');
  }

  return director.stream(messages);
}

export function buildBatchPrompt(options: DailyBatchOptions): string {
  return [
    'Project 007 の日次版を1回分実行してください。',
    `対象日(JST): ${options.targetDateJst || '前日'}`,
    '',
    '実行ルール:',
    '1) yahooRssCollectorTool でRSSを収集する。',
    '2) トピックの順位付けはあなた(編集長)自身で判断する。順位付けツールは禁止。',
    '3) 上位トピックごとに agent-journalist で記事下書きを作る。',
    '4) 上位トピックごとに agent-photographer でビジュアル案を作る。',
    '5) agent-editor で紙面レイアウトを作り、frontpageRenderTool で画像化する。',
    '6) エラー発生時は失敗理由を logs に残し、投稿処理を停止する。',
    '7) postTool は dryRun=true で投稿プレビューを作る。',
    '',
    '最終出力はJSONで返すこと。最低限以下を含める:',
    '{ editionId, rankedTopics, articleDrafts, visualDrafts, layout, frontPageImagePath, postPreview, status, logs }',
  ].join('\n');
}

export function normalizeDailyEditionResult(rawText: string): DailyEditionResult {
  const parsed = parseJsonObject(rawText);
  const base = dailyEditionResultSchema.parse(parsed);

  if (base.status === 'failed') {
    return base;
  }

  const failures: string[] = [];

  if (base.rankedTopics.length === 0) {
    failures.push(NO_TOPICS_LOG);
  }

  if (!base.frontPageImagePath) {
    failures.push(NO_IMAGE_LOG);
  }

  return {
    ...base,
    status: failures.length > 0 ? 'failed' : base.status,
    logs: [...base.logs, ...failures],
  };
}

function parseJsonObject(rawText: string): unknown {
  const trimmed = rawText.trim();

  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');

    if (start < 0 || end < 0 || end <= start) {
      throw new Error('Director response did not contain a JSON object');
    }

    return JSON.parse(trimmed.slice(start, end + 1));
  }
}
