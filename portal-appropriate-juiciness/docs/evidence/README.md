# portal-appropriate-juiciness 証跡

SCRUM-86 のビルド・計測・画面確認の置き場です。

## 仕様判断（レビュー nit）

- カルーセル方向スライドは `translateX(16px)` に統一した。`8px` は採用していない。
- S5 の計測区間は **機能完了まで**。記事詳細の 180ms 入室アニメ完了待ちは含めない。Playwright の可視判定はレイアウト上の表示時点で成立する。

## ファイル

| ファイル | 内容 |
| --- | --- |
| `shared-diff.log` | `portal-shared` 正本 3 ファイルとの差分 0 |
| `npm-ci.log` / `build.log` / `lint.log` | 依存導入・ビルド・lint |
| `e2e.log` | Playwright e2e |
| `measurements.json` / `measurements.md` | S1〜S5 互換 + S1-scroll + S6 分離計測（各 5 回中央値） |
| `screenshots/` | 1280×800 実画面 |

## 計測条件

- Playwright Chromium headless、1280×800、`colorScheme: 'dark'`
- preview: appropriate `4178` / baseline `4176` / max `4173`
- 各シナリオ新規コンテキストで 5 回、中央値
- appropriate の操作は `{ force: true }` なし
- max のショートカットだけ、既存標本どおり `{ force: true }` が必要だった
