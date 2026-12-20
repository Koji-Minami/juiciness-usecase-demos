# 製造業 部品発注システム（通常版・ベースライン）

東洋精機製作所向けの部品発注・承認ワークフローデモ（React + TypeScript + Vite + Tailwind CSS）。

このディレクトリは [`juiciness-usecase-demos`](https://github.com/Koji-Minami/juiciness-usecase-demos) モノレポ内の **通常版（`baseline`）** です。

- 比較ルール: リポジトリルートの [`docs/MONOREPO_RULES.md`](../docs/MONOREPO_RULES.md)
- Max / Appropriate 版は **このディレクトリのコピー**から派生し、UI のみ変更する

## 機能

- 申請済み発注の一覧・検索・ステータス別タブ
- 発注詳細（明細・添付・承認タイムライン・承認者シミュレーション）
- 新規発注 5 ステップウィザード
- `localStorage` 永続化と「デモデータを初期化」

## 開発

```bash
npm install
npm run dev
```

```bash
npm run build
npm run test:e2e
```

## 構成

- `src/types/` — 型定義
- `src/data/` — サンプルデータ・マスタ
- `src/components/` — UI コンポーネント
- `src/pages/` — 画面
- `src/utils/` — 計算・承認ルート・ストレージ