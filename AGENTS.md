# Project: 007

本プロジェクトは、日々のニュースを新聞の一面風の画像として取り扱うSNSサービスの開発プロジェクトです。

## 開発環境

- パッケージマネージャは `pnpm` を使用する。
- 依存関係のインストールは `pnpm install` を使用する。
- 開発・ビルド実行も `pnpm` 経由（例: `pnpm dev`, `pnpm build`）を使用する。

## サービス概要

- 前日のニュースを対象として、画像をメインにSNSへ自動投稿する。
- 投稿する画像は、英国誌The Timesをオマージュした、パッと目を惹き全体を俯瞰できる一面のようなデザイン。
- 複数のAIエージェントが協調し、ニュースの収集から記事の執筆や編集、SNSの投稿までを自律的に実行する。

## 現在の実装構成

- ワークフローは使用せず、`directorAgent` をバッチで呼び出して実行する。
- `directorAgent` がオーケストレーターとしてサブエージェントを呼び出す（agent-as-tools）。
- トピック順位付けは `directorAgent` の判断で行う（順位付け専用ツールは使わない）。
- 紙面レンダリングは `editorAgent` が `frontpageRenderTool` を使って実行する。

## 要件定義

### 想定する機能

- ニュースAPIからの情報収集
- トピック選定・順位付け
- 記事テキスト生成
- 画像生成
- 紙面レイアウト構築
- 画像出力
- SNS投稿
- 自律的な協調ループ

### 運用面の前提

- 1日1回の定期実行を想定
- 投稿前に人が確認できる余地を残す
- エラー発生時は投稿を停止して通知
- API制限への配慮
- 著作権・利用規約の確認が前提

## エージェント設計

### 編集長エージェント

- 全体進行管理
- トピック選定
- 各成果物のレビュー
- 校了判断

### 記者サブエージェント

- 記事本文作成
- 見出し作成
- 修正対応

### カメラマンサブエージェント

- キービジュアル生成
- 修正対応

### 編集サブエージェント

- 紙面構成検討
- レイアウト調整
- 表現改善提案

## 業務フロー

```mermaid
flowchart LR
    Scheduler[Scheduler]
    YahooRSS[Yahoo News RSS]

    subgraph Orchestrator
        Director[編集長エージェント]
    end

    subgraph Subagents
        Journalist[記者エージェント]
        Photographer[カメラマンエージェント]
        Editor[編集エージェント]
    end

    subgraph Tools
        CollectorTool[yahooRssCollectorTool]
        RenderTool[frontpageRenderTool]
        PostTool[postTool]
    end

    SNS[SNS]

    Scheduler -->|日次実行| Director
    Director -->|RSS取得| CollectorTool
    CollectorTool -->|ニュース一覧| Director

    Director -->|ニュース| Journalist
    Journalist -->|記事| Director
    
    Director -->|記事| Photographer
    Photographer -->|写真| Director
    
    Director -->|記事/写真| Editor
    
    Editor -->|紙面テキスト| RenderTool
    RenderTool -->|紙面画像| Editor
    Editor -->|紙面画像| Director

    Director -->|投稿指示| PostTool
    PostTool -->|投稿| SNS
```
