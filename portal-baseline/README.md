# portal-baseline

株式会社東洋精機製作所の **社内ポータル（通常版）** デモ。`portal-shared` の初期記事20件を用い、Max 版と同一機能範囲・同一データで UI だけ控えめにしています。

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

演出・アニメーション・効果音は入れず、緊急記事の帯表示と表形式に近い一覧で情報の優先度と既読を読み取りやすくしています。