# Mastra 実装メモ（現行）

## 実行モデル

- 本プロジェクトは **workflow 不使用**。
- `src/mastra/batch/run-daily-edition-batch.ts` から `directorAgent` を1回呼び出して日次処理を進める。
- `directorAgent` は agent-as-tools で `journalist` / `photographer` / `designer` / `editor` を呼び出す。

## エージェント

- `directorAgent`
  - 役割: オーケストレーション、トピック順位判断、最終投稿判断
  - ツール: `collectingTool`, `postingTool`
  - サブエージェント: `journalist`, `photographer`, `designer`, `editor`
- `journalistAgent`
  - 役割: 記事下書き
- `photographerAgent`
  - 役割: キービジュアル案
- `designerAgent`
  - 役割: 紙面構成とレイアウト調整
- `editorAgent`
  - 役割: 校正と最終確認
  - ツール: `renderingTool`

## ツール

- `collectingTool`
  - ニュース収集、前日JSTフィルタ、重複除去
- `renderingTool`
  - 紙面レイアウトJSONを画像へ変換
- `postingTool`
  - SNS投稿の準備/投稿（MVPは `dryRun` 中心）

## 開発コマンド

```bash
pnpm install
pnpm dev
pnpm build
```

## 補足

- 本ドキュメントの名称は論理名を優先している。
