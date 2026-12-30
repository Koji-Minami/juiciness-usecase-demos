# 製造業 部品発注システム（Appropriate Juiciness）

東洋精機製作所向けの部品発注・承認ワークフローデモ（React + TypeScript + Vite + Tailwind CSS）。

このディレクトリは [`juiciness-usecase-demos`](https://github.com/Koji-Minami/juiciness-usecase-demos) モノレポ内の **Appropriate Juiciness 版** です。業務フロー・データ・バリデーションは [`parts-order-baseline`](../parts-order-baseline/) と同一で、**意味のある機能的 Juiciness だけ** を足しています。

## baseline からの差分方針

- **変えないもの:** `src/types/`・`src/data/`・`src/utils/` の意味と入出力（`storage.ts` のキーを除く）、画面一覧、`data-testid`、ライトモード固定、サンプル6件のストーリー。
- **足すもの:** フロー現在地の静的強調、未入力必須項目の単発ナッジ、150〜200ms の割り込み可能な遷移、確定系4操作の 350ms Now Loading カットインと静かなインライン完了チェック。
- **入れないもの:** 紙吹雪（`canvas-confetti`）、常時無限アニメ、入力ロック、オーバーシュート、レイアウトシフト。
- **localStorage キー:** `toyoseiki-parts-order-demo-v2-appropriate`（他版と混ざらないよう分離）。
- **開発ポート:** `5175`（baseline の 5173 / max の 5174 と同時起動可）。
- **e2e preview ポート:** `4175`（baseline / max の 4173 と分離。同一ポートを使う場合は逐次実行）。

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

`motion` とその内部依存（`framer-motion` / `motion-dom` / `motion-utils`）は `package.json` で固定しています。

```bash
npm run build
npm run test:e2e
```

計測エビデンスは [`docs/evidence/`](./docs/evidence/) に置きます。

## 構成

- `src/types/` — 型定義（baseline と同一）
- `src/data/` — サンプルデータ・マスタ（baseline と同一）
- `src/utils/` — 計算・承認ルート・ストレージ（キー名のみ Appropriate 用）
- `src/lib/ui/` — Appropriate 専用 UI ヘルパー（遷移・ナッジ・カットイン）
- `src/components/` — UI コンポーネント
- `src/pages/` — 画面
