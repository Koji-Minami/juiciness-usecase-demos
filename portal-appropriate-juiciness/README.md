# portal-appropriate-juiciness

株式会社東洋精機製作所の **社内ポータル（Appropriate Juiciness）** デモ。`portal-baseline` と同じ機能・同じデータで、業務文脈に過不足ない演出だけを足しています。

## baseline からの差分方針

業務ロジック・記事20件・検索／既読／ショートカットの機能は baseline と同一です。変えるのは見た目と手触りだけで、緊急連絡の sticky 静止バナー（既読後はコンパクト帯として常時残す）、ショートカット起動時の 350ms Now Loading カットイン、カルーセル／詳細／絞り込みの 150〜200ms 遷移に絞ります。`motion` と `canvas-confetti` は使わず、Pure CSS で実装しています。`localStorage` キーは `toyoseiki-portal-demo-appropriate` です。

カルーセルの方向付きスライド量は、仕様レビューの nit（`translateX(16px)` と `8px`）を **16px に統一**しています。S5 の計測区間は **機能完了まで**とし、記事詳細の 180ms 入室アニメ完了待ちは含めません。

## 起動

```bash
npm install
npm run dev    # http://127.0.0.1:5178
```

## 品質ゲート

```bash
npm ci
npm run build
npm run lint
npm run test:e2e
```

計測（preview 起動後）:

```bash
# 別ターミナルで baseline / max / appropriate の preview を上げてから
node scripts/measure-scenarios.mjs
```

- 開発ポート: `5178`
- preview ポート: `4178`
- デモ上の「今日」は 2026-12-21（鮮度ラベル用）
