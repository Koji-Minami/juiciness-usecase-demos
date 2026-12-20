# 製造業 部品発注システム（Max Juiciness）

東洋精機製作所向けの部品発注・承認ワークフローデモ（React + TypeScript + Vite + Tailwind CSS）。

このディレクトリは [`juiciness-usecase-demos`](https://github.com/Koji-Minami/juiciness-usecase-demos) モノレポ内の **Max Juiciness 版** です。業務フロー・データ・バリデーションは [`parts-order-baseline`](../parts-order-baseline/) と同一で、**UI の演出とフィードバックのみ** を最大化しています。

## baseline からの差分方針

- **変えないもの:** `src/types/`・`src/data/`・`src/utils/` の意味と入出力、画面一覧、`data-testid`、ライトモード固定、サンプル6件のストーリー。
- **盛るもの:** `motion` によるスプリングアニメーション、`canvas-confetti` による申請・承認完了・検収完了の祝福演出、金額のカウントアップ、ウィザードのスライド遷移と進捗バー、一覧行・カードのホバー浮き上がり、承認タイムラインの順次ハイライト、添付ドロップ時のバウンド。
- **localStorage キー:** `toyoseiki-parts-order-demo-v2-max`（baseline と混ざらないよう分離）。
- **開発ポート:** `5174`（baseline の 5173 と同時起動可）。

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

- `src/types/` — 型定義（baseline と同一）
- `src/data/` — サンプルデータ・マスタ（baseline と同一）
- `src/utils/` — 計算・承認ルート・ストレージ（キー名のみ Max 用）
- `src/lib/ui/` — Juiciness 専用 UI ヘルパー（演出）
- `src/components/` — UI コンポーネント（演出の主戦場）
- `src/pages/` — 画面