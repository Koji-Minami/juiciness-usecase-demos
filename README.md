# Juiciness ユースケース デモ

UI **Juiciness**（操作感・リッチさ）を **通常版 / Max / Appropriate** の3方向で比較するためのモノレポです。

**運用ルール:** [`docs/MONOREPO_RULES.md`](./docs/MONOREPO_RULES.md)  
**Agent 向け:** [`AGENTS.md`](./AGENTS.md)

## ディレクトリ命名規則（要約）

```
{ユースケース}-{バリアント}/
```

バリアントは次の3つのみ（スラッグ固定）:

| スラッグ | 意味 |
|----------|------|
| `baseline` | 通常版・業務ロジックの基準 |
| `max-juiciness` | 演出・インタラクション最大 |
| `appropriate-juiciness` | 業務に適切な Juiciness |

共通の初期データ置き場は `{ユースケース}-shared/` です（ポータルは `portal-shared/`）。

## プロジェクト一覧

### 社内ポータル（`portal-*`）

| ディレクトリ | 版 | 状態 |
|-------------|-----|------|
| [`portal-shared/`](./portal-shared/) | 共通データ | 記事20件・型・会社要約の正本 |
| [`portal-baseline/`](./portal-baseline/) | 通常版 | 実装済み |
| [`portal-max-juiciness/`](./portal-max-juiciness/) | Max Juiciness | 実装済み（悪いジューシーさの標本） |
| `portal-appropriate-juiciness/` | Appropriate Juiciness | **未作成** |

開発ポート: baseline `5176` / max `5177`。

#### 起動・ビルド

各アプリは独立した Vite プロジェクトです。対象ディレクトリで実行します。

```bash
# 通常版
cd portal-baseline
npm install
npm run dev      # http://127.0.0.1:5176
npm run build
npm run test:e2e

# Max Juiciness
cd portal-max-juiciness
npm install
npm run dev      # http://127.0.0.1:5177
npm run build
npm run test:e2e
```

#### 共通データと `portalCarouselFeatured.ts`

記事・会社・型の正本は次の3ファイルです。派生時に各アプリの `src/` へコピーし、内容を揃えます。

| 正本（`portal-shared/`） | コピー先 |
|--------------------------|----------|
| `data/initialPortalArticles.ts` | `portal-baseline/src/data/` と `portal-max-juiciness/src/data/` |
| `data/portalCompanyProfile.ts` | 同上 |
| `types/portalArticle.ts` | `portal-baseline/src/types/` と `portal-max-juiciness/src/types/` |

`portal-shared/data/portalCarouselFeatured.ts` は **baseline 固有のカルーセル掲載定義** です。記事本文の正本ではなく、通常版トップのヒーローに載せる記事IDと画像パスを持ちます。`portal-baseline/src/data/portalCarouselFeatured.ts` へコピーして使います。

Max 版はこのファイルを使いません。緊急記事 `pa-2026-021` をカルーセルから外すなど、標本用の掲載セットは `portal-max-juiciness/src/data/carouselConfig.ts` に閉じます。

緊急記事 `pa-2026-021` のタイトルに全角 `【緊急】` 接頭辞は付けません。重要度は `importance: '緊急'` で表し、baseline では緊急バナー・赤枠・`緊急` ラベルで示します。

#### Max 版の視認性（標本上の欠陥）

`portal-max-juiciness` はより良い UX ではなく、**悪いジューシーさの標本**です。`JuicyHeroCarousel` のピルバッジ（`bg-yellow-300/90 text-yellow-50`、文言「注目ピックアップ」）は黄地に白系文字でコントラストが低く、読みにくい状態を意図して残しています。修正対象ではありません。

### 製造業・部品発注システム（`parts-order-*`）

| ディレクトリ | 版 | 状態 |
|-------------|-----|------|
| [`parts-order-baseline/`](./parts-order-baseline/) | 通常版 | 実装済み |
| [`parts-order-max-juiciness/`](./parts-order-max-juiciness/) | Max Juiciness | 実装済み（baseline から派生） |
| `parts-order-appropriate-juiciness/` | Appropriate Juiciness | **未作成**（baseline から派生） |

```bash
cd parts-order-baseline   # または各バリアントディレクトリ
npm install
npm run dev
```

複数版を同時に動かすときは、推奨ポート（部品発注: 5173〜5175、ポータル: 5176〜5177）を使います。

## リポジトリの目的（実験）

- **同じ機能・同じデータ**で UI だけを変え、ユーザー評価やデモで差を見せる。
- baseline は「実務でそのまま使えそう」な控えめ UI。Juiciness 版は **見た目と操作感のみ** 厚くする。
