# Juiciness ユースケース デモ

UI **Juiciness**（操作感・リッチさ）を **通常版 / Max / Appropriate** の3方向で比較するためのモノレポです。

**運用ルール:** [`docs/MONOREPO_RULES.md`](./docs/MONOREPO_RULES.md)  
**Agent 向け:** [`AGENTS.md`](./AGENTS.md)

## ディレクトリ命名規則（要約）

```
{ユースケース}-{バリアント}/
```

バリアントは次の3つのみ（スラッグ固定）:

| スラッグ | 意味 |
|----------|------|
| `baseline` | 通常版・業務ロジックの基準 |
| `max-juiciness` | 演出・インタラクション最大 |
| `appropriate-juiciness` | 業務に適切な Juiciness |

## プロジェクト一覧

### 社内ポータル（`portal-*`）

| ディレクトリ | 版 | 状態 |
|-------------|-----|------|
| `portal-baseline/` | 通常版 | 作成中（別作業） |
| [`portal-max-juiciness/`](./portal-max-juiciness/) | Max Juiciness | 実装済み（`portal-shared` から派生） |

開発ポートの推奨: baseline `5176` / max `5177`（実装時に `vite.config.ts` で指定）。

### 製造業・部品発注システム（`parts-order-*`）

| ディレクトリ | 版 | 状態 |
|-------------|-----|------|
| [`parts-order-baseline/`](./parts-order-baseline/) | 通常版 | 実装済み |
| [`parts-order-max-juiciness/`](./parts-order-max-juiciness/) | Max Juiciness | 実装済み（baseline から派生） |
| `parts-order-appropriate-juiciness/` | Appropriate Juiciness | **未作成**（baseline から派生） |

### 社内ポータル（`portal-*`）

| ディレクトリ | 版 | 状態 |
|-------------|-----|------|
| [`portal-baseline/`](./portal-baseline/) | 通常版 | 実装済み |
| `portal-max-juiciness/` | Max Juiciness | **別ブランチで実装中** |
| `portal-appropriate-juiciness/` | Appropriate Juiciness | **未作成** |

共通データ: [`portal-shared/`](./portal-shared/)

## 開発の始め方

```bash
cd parts-order-baseline   # または各バリアントディレクトリ
npm install
npm run dev
```

複数版を同時に動かすときは、ルール文書の推奨ポート（部品発注: 5173〜5175、ポータル baseline: 5176）を使います。

## リポジトリの目的（実験）

- **同じ機能・同じデータ**で UI だけを変え、ユーザー評価やデモで差を見せる。
- baseline は「実務でそのまま使えそう」な控えめ UI。Juiciness 版は **見た目と操作感のみ** 厚くする。