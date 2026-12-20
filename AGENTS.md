# Agent 向けガイド

このリポジトリは **Juiciness 3方向比較**用モノレポです。作業前に必ず読んでください。

## 必読

- [`docs/MONOREPO_RULES.md`](./docs/MONOREPO_RULES.md) — ディレクトリ命名・変更可能範囲・品質ゲート

## クイックリファレンス

| 目的 | 作業ディレクトリ |
|------|------------------|
| 通常版・業務ロジック | `parts-order-baseline/` |
| Max Juiciness | `parts-order-max-juiciness/`（未作成時は baseline をコピーして作成） |
| Appropriate Juiciness | `parts-order-appropriate-juiciness/`（同上） |

## コマンド（いずれも対象ディレクトリで実行）

```bash
npm install
npm run build
npm run test:e2e
```

## 禁止・注意

- baseline に過剰なアニメ・パーティクル・サウンドを足さない（Juiciness 版の役割）。
- `src/types/` `src/data/` `src/utils/` の業務仕様を Juiciness 版だけで変えない。
- バリアント間で `localStorage` のキーを共有しない（`storage.ts` を必ず分離）。
- OS ダークモードでアプリを暗くしない（ライトモード固定）。