# 東洋精機 社内ポータル（Max Juiciness）

社内のお知らせ一覧・検索・詳細閲覧デモ（React + TypeScript + Vite + Tailwind CSS）。

[`portal-baseline`](../portal-baseline/)（別ブランチで作成中）と **同一機能・同一データ** で、UI の演出とフィードバックのみを最大化した版です。

## baseline からの差分方針

- **変えないもの:** `src/types/`・`src/data/` の意味、`data-testid`、記事20件の並びと本文、ライトモード固定。
- **盛るもの:** グラデーション、脈動バッジ、ホバー拡大、紙吹雪、カウンターアニメ、全カードへの装飾ラベル（HOT/PICK 等）。
- **意図的なアンチパターン:** 緊急記事にも通常記事にも **同じ視覚的重み** の虹色バッジ・装飾を付与し、一覧9件目の【緊急】お知らせが食堂・イベント系と同じ「騒がしさ」で埋もれやすくする（緊急専用バナーは付けない）。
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

- `src/data/`・`src/types/` — `portal-shared` からコピーした初期データ
- `src/utils/` — 検索・フィルタ・ストレージ
- `src/lib/ui/` — Juiciness 専用 UI
- `src/components/` — 一覧カード・バッジ
- `src/pages/` — 一覧・詳細