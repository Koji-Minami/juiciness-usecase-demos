# 東洋精機 社内ポータル（Max Juiciness）

社内のお知らせ一覧・検索・詳細閲覧デモ（React + TypeScript + Vite + Tailwind CSS）。

[`portal-baseline`](../portal-baseline/) と **同一機能・同一データ** で、UI の演出とフィードバックのみを最大化した版です。このディレクトリは **悪いジューシーさの標本** であり、より良い UX の提案ではありません。

## トップ構成（baseline と同一レイアウト）

1. **ヒーローカルーセル** — 注目記事4件（`pa-2026-021` 緊急は除外）、リポジトリ内 SVG、約2.2秒自動切替・矢印・ドット。
2. **社内アプリショートカット** — 8タイル（勤怠・経費・会議室など）。押下で「デモ未実装」モーダル。
3. **ニュースリスト** — 日付・カテゴリ・タイトル、カテゴリ／キーワード／未読フィルタ・未読件数。

カルーセル掲載は `src/data/carouselConfig.ts` で定義します。`portal-shared/data/portalCarouselFeatured.ts` は baseline 固有のため、このアプリでは使いません。

## baseline からの差分方針

- **変えないもの:** `src/types/`・`src/data/` の意味、baseline 揃えの主要 `data-testid`、記事20件の並びと本文、ライトモード固定。
- **盛るもの:** カルーセル高速切替・読みにくいオーバーレイ文字、ショートカットのサイズ／色バラつき常時アニメ、ニュース行のグラデーション・装飾ラベル。
- **意図的なアンチパターン:** 緊急記事にも通常記事にも **同じ視覚的重み** の虹色バッジ・装飾を付与し、一覧9件目の緊急お知らせが食堂・イベント系と同じ「騒がしさ」で埋もれやすくする（緊急専用バナーは付けない）。タイトル先頭の `【緊急】` は付けず、重要度は `importance: '緊急'` と虹色の「緊急」バッジで表す。
- **視認性の欠陥（残す）:** `JuicyHeroCarousel` のピルバッジは `bg-yellow-300/90 text-yellow-50`（黄地×白系文字「注目ピックアップ」）。コントラスト不足の標本として残し、読みやすく直さない。
- **localStorage キー:** `toyoseiki-portal-demo-max`
- **開発ポート:** `5177`

## 開発

```bash
npm install
npm run dev
npm run build
npm run test:e2e
```

## 構成

- `src/data/`・`src/types/` — `portal-shared` からコピーした初期データ（カルーセル定義は `carouselConfig.ts`）
- `src/utils/` — 検索・フィルタ・ストレージ
- `src/lib/ui/` — Juiciness 専用 UI
- `src/components/` — 一覧カード・バッジ
- `src/pages/` — 一覧・詳細
