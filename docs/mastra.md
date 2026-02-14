# Mastra 実装メモ（現行）

## 実行モデル

- 本プロジェクトは **workflow 不使用**。
- `src/mastra/batch/run-daily-edition-batch.ts` から `directorAgent` を1回呼び出して日次処理を進める。
- `directorAgent` は agent-as-tools で `journalist` / `photographer` / `editor` を呼び出す。

## エージェント

- `directorAgent`
  - 役割: オーケストレーション、トピック順位判断、最終投稿判断
  - ツール: `yahooRssCollectorTool`, `postTool`
  - サブエージェント: `journalist`, `photographer`, `editor`
- `journalistAgent`
  - 役割: 記事下書き
- `photographerAgent`
  - 役割: キービジュアル案
- `editorAgent`
  - 役割: 紙面構成とレンダリング
  - ツール: `frontpageRenderTool`

## ツール

- `yahooRssCollectorTool`
  - Yahoo!ニュースRSS収集、前日JSTフィルタ、重複除去
- `frontpageRenderTool`
  - 紙面レイアウトJSONをSVG data URLへ変換
- `postTool`
  - SNS投稿の準備/投稿（MVPは `dryRun` 中心）

## 開発コマンド

```bash
pnpm install
pnpm dev
pnpm build
```
