# portal-baseline

株式会社東洋精機製作所の **社内ポータル（通常版）** デモ。`portal-shared` の初期記事20件を用い、Max 版と同一機能範囲・同一データで UI だけ控えめにしています。

ヒーローカルーセルの掲載定義は `portal-shared/data/portalCarouselFeatured.ts`（baseline 固有）を `src/data/` へコピーしたものです。緊急記事のタイトルに `【緊急】` は付けず、未読時は緊急バナー・一覧の赤枠・`緊急` ラベルで示します。

## 起動

```bash
npm install
npm run dev    # http://127.0.0.1:5176
```

## 品質ゲート

```bash
npm run build
npm run test:e2e
```

- `localStorage` キー: `toyoseiki-portal-demo-baseline`
- デモ上の「今日」は 2026-12-21（鮮度ラベル用）

## baseline 方針

トップは業務ポータルらしい **ヒーローカルーセル**・**社内アプリタイル**・**1行お知らせ一覧** の三段構成。緊急帯・未読表示は維持し、過度な演出は入れません。

カルーセル枠はヒーロー SVG と同じ `1200/420` 比にし、画像は `object-cover object-top` で上端を残します。画像内テキスト「東洋精機 情報システムセンター」が見切れないようにしています。