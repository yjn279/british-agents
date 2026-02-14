import { mastra } from '../index';

type DailyBatchOptions = {
  targetDateJst?: string;
};

export async function runDailyEditionBatch(options: DailyBatchOptions = {}) {
  const director = mastra.getAgent('directorAgent');
  if (!director) {
    throw new Error('directorAgent is not registered');
  }

  const prompt = buildBatchPrompt(options);
  const response = await director.stream([
    {
      role: 'user',
      content: prompt,
    },
  ]);

  let text = '';
  for await (const chunk of response.textStream) {
    text += chunk;
  }
  return text.trim();
}

function buildBatchPrompt(options: DailyBatchOptions): string {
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
    '7) postTool は dryRun=true で投稿プレビューを作る。',
    '',
    '最終出力はJSONで返すこと。最低限以下を含める:',
    '{ editionId, rankedTopics, articleDrafts, visualDrafts, layout, frontPageImagePath, postPreview }',
  ].join('\n');
}
