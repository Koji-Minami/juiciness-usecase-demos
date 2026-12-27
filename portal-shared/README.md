# portal-shared

社内ポータル（`portal-baseline` / `portal-max-juiciness`）の **共通初期データ**置き場。派生時に `types/` と `data/` を各アプリの `src/` へコピーして利用する。

- 記事: `data/initialPortalArticles.ts`
- カルーセル掲載: `data/portalCarouselFeatured.ts`（記事本文は変更しない）

```bash
cd portal-shared
npx tsc --noEmit
```