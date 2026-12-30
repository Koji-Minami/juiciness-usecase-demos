# portal-shared

社内ポータル（`portal-baseline` / `portal-max-juiciness` / `portal-appropriate-juiciness`）の **共通初期データ**置き場。派生時に次を各アプリの `src/` へコピーして利用する。

## 正本（両アプリで同一内容にする）

- 型: `types/portalArticle.ts`
- 記事20件: `data/initialPortalArticles.ts`
- 会社要約: `data/portalCompanyProfile.ts`

緊急記事 `pa-2026-021` のタイトルに `【緊急】` 接頭辞は付けない。重要度は `importance: '緊急'` で表す。

## baseline 固有（共通記事データではない）

- `data/portalCarouselFeatured.ts` — 通常版トップのヒーローカルーセル掲載定義（記事IDと画像パス）。`portal-baseline/src/data/` へコピーする。
- Max 版はこのファイルを使わず、`portal-max-juiciness/src/data/carouselConfig.ts` で独自の掲載セットを持つ。

```bash
cd portal-shared
npx tsc --noEmit
```
