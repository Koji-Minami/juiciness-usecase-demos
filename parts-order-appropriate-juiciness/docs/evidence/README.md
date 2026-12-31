# SCRUM-85 計測エビデンス

計測日: 2026-12-30（初回）、2026-12-31（rework 1: 行全体クリック）  
対象: `parts-order-appropriate-juiciness`  
条件: Playwright Chromium、`1280×800`、`locale: ja-JP`、`colorScheme: dark`（アプリはライト固定）

## ビルド

`npm ci && npm run build` はエラー 0 件。ログは [`build.log`](./build.log)。

| 版 | JS raw | JS gzip | CSS raw | CSS gzip |
| --- | ---: | ---: | ---: | ---: |
| baseline | 353.22 kB | 104.96 kB | 22.28 kB | 5.22 kB |
| **appropriate（rework 1）** | **490.03 kB** | **148.55 kB** | **28.63 kB** | **6.56 kB** |
| max | 529.85 kB | 164.31 kB | 57.29 kB | 9.99 kB |

appropriate の JS gzip `148.55 kB` は目標 `≦ 150 kB` を満たす。CSS gzip `6.56 kB` は目標 `≦ 8.0 kB` を満たす。初回提出時は JS gzip `148.33 kB`。

## E2E

初回（8 件）:

- 1回目: [`e2e-run1.log`](./e2e-run1.log) — 8 passed、全体 34427 ms
- 2回目: [`e2e-run2.log`](./e2e-run2.log) — 8 passed、全体 31712 ms

rework 1（行全体クリック / Enter を追加、10 件）:

- 1回目: [`e2e-rework1-run1.log`](./e2e-rework1-run1.log) — 10 passed、全体 18.9 s
- 2回目: [`e2e-rework1-run2.log`](./e2e-rework1-run2.log) — 10 passed、全体 19.1 s
- 追加ケース: 発注一覧のタイトルクリックと Enter、検収一覧の行クリックと操作ボタンの単回遷移
- `{ force: true }` 使用回数: 0
- preview ポート: appropriate `4175`（baseline / max の `4173` と分離）

共通 3 本の目標 `≦ 6.0 s` は、確定系カットイン込みの初回実測では未達。rework 1 の共通 3 本本体は 1回目 `3.8 + 1.4 + 1.5 = 6.7 s`、2回目 `3.9 + 1.4 + 1.5 = 6.8 s`。

## 遷移時間（ページ内計測、5回）

クリックから対象ノードが DOM に現れるまで。詳細は [`in-page-metrics.json`](./in-page-metrics.json)。この計測は初回提出時のもので、行クリック追加後は再計測していない。

| 指標 | baseline 中央値 | appropriate 中央値 | max 中央値 | appropriate 目標 |
| --- | ---: | ---: | ---: | --- |
| list→detail DOM | 31 ms | **93 ms** | 623 ms | ≦ 100 ms |
| Step 1→2 DOM | 16 ms | **40 ms** | 919 ms | ≦ 100 ms |
| 承認確定（appropriate は擬似ロード 350 ms 込み） | 7 ms | **369 ms** | 124 ms（判定条件が異なる） | 350〜480 ms |

Playwright の click / visible 待ちを含む計測は [`metrics.json`](./metrics.json)、[`metrics-baseline.json`](./metrics-baseline.json)、[`metrics-max.json`](./metrics-max.json)。

## 無限アニメ

appropriate は list / detail / wizard / カットイン中 / inspection のいずれも `iterations === Infinity` が **0**。max は list / detail で **15**。

## スクリーンショット

1. [`01-order-list.png`](./01-order-list.png) — 発注一覧 `/`
2. [`02-wizard-nudge.png`](./02-wizard-nudge.png) — ウィザード Step 1 の未入力ヒント
3. [`03-now-loading-cutin.png`](./03-now-loading-cutin.png) — Now Loading カットイン表示中
4. [`04-detail-timeline-completion.png`](./04-detail-timeline-completion.png) — 承認完了後のタイムラインとインライン完了チェック
5. [`05-reject-reason-alert.png`](./05-reject-reason-alert.png) — 差し戻し理由未入力の `role="alert"` インライン表示
6. [`06-order-row-hover.png`](./06-order-row-hover.png) — 発注一覧で件名セルをホバーした行全体のハイライト
7. [`07-order-row-focus.png`](./07-order-row-focus.png) — 発注一覧の行フォーカスリング
8. [`08-order-detail-from-title-click.png`](./08-order-detail-from-title-click.png) — 件名クリックで開いた発注詳細
9. [`09-order-detail-from-enter.png`](./09-order-detail-from-enter.png) — 行フォーカス後 Enter で開いた発注詳細
10. [`10-inspection-row-hover.png`](./10-inspection-row-hover.png) — 検収一覧の行ホバー
11. [`11-inspection-detail-from-row-click.png`](./11-inspection-detail-from-row-click.png) — 検収一覧の件名クリックで開いた検収詳細
