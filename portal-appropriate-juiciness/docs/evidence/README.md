# portal-appropriate-juiciness 証跡

SCRUM-86 のビルド・計測・画面確認の置き場です。差し戻し（rework 1回目）では、カード／行全体のクリック、ホバー、キーボード操作の証跡を追加しています。

## 仕様判断（レビュー nit）

- カルーセル方向スライドは `translateX(16px)` に統一した。`8px` は採用していない。
- S5 の計測区間は **機能完了まで**。記事詳細の 180ms 入室アニメ完了待ちは含めない。Playwright の可視判定はレイアウト上の表示時点で成立する。

## 差し戻し対応（クリック領域）

- お知らせ行、カルーセル面、緊急バナーはカード／行全体がリンク。ホバー、`cursor-pointer`、フォーカス、Enter で詳細を開く。
- カルーセルの左右ボタンとドットは記事遷移しない。水平スワイプはスライド切替のみで、詳細へは進まない。
- 既読後のコンパクト緊急バナー（高さ 36px、`data-read-compact="true"`）、350ms カットイン、Pure CSS は維持。

## ファイル

| ファイル | 内容 |
| --- | --- |
| `shared-diff.log` | `portal-shared` 正本 3 ファイルとの差分 0 |
| `npm-ci.log` / `build.log` / `lint.log` | 依存導入・ビルド・lint |
| `e2e.log` | Playwright e2e（カード全体クリックと Enter を含む） |
| `measurements.json` / `measurements.md` | S1〜S5 互換 + S1-scroll + S6 分離計測（各 5 回中央値。初回提出時） |
| `screenshots/` | 1280×800 実画面。`08`〜`14` が差し戻し対応のホバー／全体クリック／Enter／既読コンパクト帯 |

## 計測条件

- Playwright Chromium headless、1280×800、`colorScheme: 'dark'`
- preview: appropriate `4178` / baseline `4176` / max `4173`
- 各シナリオ新規コンテキストで 5 回、中央値
- appropriate の操作は `{ force: true }` なし
- max のショートカットだけ、既存標本どおり `{ force: true }` が必要だった
- 差し戻し後の再計測（S1〜S6）は未実施。クリック領域の変更は計測シナリオの操作手順を変えていない
