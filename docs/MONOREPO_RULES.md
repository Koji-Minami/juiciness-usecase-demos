# juiciness-usecase-demos 運用ルール

UI **Juiciness**（操作の気持ちよさ・リッチさ）の3方向比較実験用モノレポです。  
**同じ業務シナリオ・同じ機能範囲**を保ったまま、**見た目とインタラクションだけ**を意図的に変えて比較します。

## 1. ディレクトリ命名

### パターン

```
{ユースケース}-{バリアント}/
```

| 部分 | ルール | 例 |
|------|--------|-----|
| **ユースケース** | 英小文字 + ハイフン。業務ドメインを表す短いスラッグ | `parts-order` |
| **バリアント** | 下表のいずれか **固定スラッグ**（変更しない） | `baseline` |

### バリアント（3種・固定）

| スラッグ | 日本語名 | 役割 |
|--------|----------|------|
| `baseline` | **通常版** | 実務寄りの標準エンタープライズ UI。比較の基準線。**ここだけが「正」の業務実装の参照元**。 |
| `max-juiciness` | **Max Juiciness** | 同一機能を、演出・アニメ・フィードバックを最大限に盛った UI。 |
| `appropriate-juiciness` | **Appropriate Juiciness** | 同一機能を、業務文脈に**過不足ない** Juiciness に調整した UI。 |

### 製造業・部品発注ユースケースの正式パス

| ディレクトリ | 状態 |
|-------------|------|
| `parts-order-baseline/` | 配置済み（ベースライン） |
| `parts-order-max-juiciness/` | Max 版（baseline から派生） |
| `parts-order-appropriate-juiciness/` | Appropriate 版（baseline から派生） |

### 社内ポータルユースケースの正式パス

| ディレクトリ | 状態 |
|-------------|------|
| `portal-shared/` | 共通初期データ（記事・型・会社要約の正本） |
| `portal-baseline/` | 通常版 |
| `portal-max-juiciness/` | Max 版（悪いジューシーさの標本） |
| `portal-appropriate-juiciness/` | Appropriate 版（baseline から派生） |

`portal-shared/data/portalCarouselFeatured.ts` は baseline 固有のカルーセル掲載定義。Max 版は `carouselConfig.ts` を独自に持つ。

将来ユースケースを増やすときは、**必ず上記3バリアントセット**を揃えるか、README に未実装である旨を明記します。

---

## 2. 各アプリの独立性

- **1 ディレクトリ = 1 つの Vite アプリ**（独自の `package.json` / `node_modules` / ビルド出力）。
- ルートに **ワークスペース統合（npm workspaces 等）は入れない** — 比較・単体ビルドを簡単にするため。
- ルートの `README.md` にユースケース一覧を維持し、**新規ディレクトリ追加時は必ず追記**する。

### ローカル開発時のポート（推奨）

| ディレクトリ | `npm run dev` ポート（推奨） |
|-------------|---------------------------|
| `parts-order-baseline` | 5173（Vite 既定） |
| `parts-order-max-juiciness` | 5174 |
| `parts-order-appropriate-juiciness` | 5175 |
| `portal-baseline` | 5176 |
| `portal-max-juiciness` | 5177 |
| `portal-appropriate-juiciness` | 5178 |

`vite.config.ts` で `server.port` を指定し、同時起動できるようにします。

---

## 3. 何を揃え、何を変えてよいか

### 全バリアントで揃える（変更禁止に近い）

| 対象 | 説明 |
|------|------|
| **機能範囲** | 画面一覧・フロー・バリデーション・ステータス遷移（例: 承認 → 検収待ち → 完了） |
| **業務データ** | `src/types/`・`src/data/` の **意味とサンプル内容**（6件の発注、架空社名など） |
| **永続化キー** | 論理データは同一。ただし `localStorage` の **キー名はバリアントごとに分離**（後述） |
| **言語** | UI・サンプルは **自然な日本語** |
| **テーマ** | **ライトモード固定**（OS ダークでも読める。`prefers-color-scheme: dark` でアプリを暗くしない） |
| **技術スタック** | React + TypeScript + Vite + Tailwind（バリアント間でメジャー級の変更はしない） |

### baseline で維持する姿勢

- 標準的な業務 UI（過度なアニメ・パーティクル・効果音・触覚ライブラリは **入れない**）。
- `src/types/` `src/data/` `src/utils/`（業務ロジック）と `src/pages/` の **責務分離**を崩さない。

### max-juiciness / appropriate-juiciness で変えてよいもの

| 変更可 | 例 |
|--------|-----|
| `src/components/` の見た目・マイクロインタラクション | トランジション、ホバー、ローディング演出 |
| `src/index.css`・Tailwind のトークン・装飾 | 色の使い方、余白、影、モーション |
| レイアウトの「同じ情報の見せ方」 | カード化、タイムラインのビジュアル強化 |
| デモ用の UI フィードバック | トースト、進捗の強調（**業務結果は baseline と同じ**） |

### 原則として変えないもの（Juiciness 版でも）

- `src/types/` の型定義の **意味**
- `src/utils/` の承認ルート・金額計算・検収ロジックの **入出力仕様**
- `src/data/initialOrders.ts` の **ストーリーとステータス構成**
- E2E が検証する **ユーザージャーニー**（後述）

UI 専用のヘルパーは `src/lib/ui/` など **新規フォルダに追加**し、業務 `utils/` を書き換えないことを推奨します。

---

## 4. 派生の作り方（Max / Appropriate）

1. **`parts-order-baseline/` をコピー**して `parts-order-max-juiciness/` 等を作成する。  
   - `.git` / `node_modules` / `dist` は含めない。
2. **`package.json` の `name`** をディレクトリ名に合わせる（例: `parts-order-max-juiciness`）。
3. **`src/utils/storage.ts` の `STORAGE_KEY`** を必ず変更する。  
   - 例: `toyoseiki-parts-order-demo-v2-baseline` → `...-max` / `...-appropriate`  
   - **同一オリジンで複数バリアントを開いてもデータが混ざらない**ようにする。
4. **ヘッダー・`index.html` のタイトル**にバリアント名を明示（例: `（Max Juiciness）`）。
5. README に「baseline からの差分方針」を1段落書く。

**baseline へのマージ**は、**業務ロジック・バグ修正・データ修正**のみ。UI のみの改善は baseline に入れず、該当バリアントに閉じます。

---

## 5. ソース構成（各アプリ共通）

```
src/
  types/        # ドメイン型（バリアント間で意味を揃える）
  data/         # マスタ・初期サンプル
  utils/        # 業務ロジック（承認・検収・計算・storage）
  context/      # アプリ状態
  pages/        # 画面
  components/   # UI（Juiciness の主戦場）
```

ファイルをルート直下に散らさず、この形を維持します。

---

## 6. 品質ゲート（各ディレクトリで必須）

```bash
cd parts-order-<variant>
npm install
npm run build          # TypeScript・バンドルエラー 0
npm run test:e2e       # Playwright、コンソールエラー 0
```

- E2E は **ライト UI の可読性**を確認するため、`colorScheme: 'dark'` 設定のまま実行してよい（アプリはライトのまま）。
- Juiciness 版は **同じ spec をベース**にし、セレクタ（`data-testid`）は baseline で変えない。

---

## 7. Git・ブランチ（推奨）

| 作業 | ブランチ例 |
|------|------------|
| baseline の業務修正 | `parts-order/baseline/<topic>` |
| Max 版 UI | `parts-order/max/<topic>` |
| Appropriate 版 UI | `parts-order/appropriate/<topic>` |

- **1 PR = 1 バリアント**（3版を1 PRに混ぜない）。
- コミットメッセージにバリアントを含める: `feat(parts-order-max): …`

---

## 8. 比較実験の公平性チェックリスト

レビュー・デモ前に確認:

- [ ] 3版で **同じ操作**で同じステータス終端に到達できる
- [ ] サンプル6件の **件名・仕入先・金額**が baseline と一致
- [ ] ライトモードで **WCAG 的に読めるコントラスト**（特に Appropriate / Max）
- [ ] localStorage キーが **バリアント別**
- [ ] タイトル・ヘッダーで **どの版か一目で分かる**

---

## 9. ドキュメント更新義務

| イベント | 更新先 |
|----------|--------|
| 新ユースケース追加 | ルート `README.md` + 本ファイル §1 |
| 新バリアント追加 | ルート `README.md` の表 |
| 業務フロー変更 | 該当アプリ `README.md` + **全バリアントに反映計画** |

---

## 10. AI / Cloud Agent 向け要約

- **baseline を業務の単一の真実**とする。Juiciness 版は baseline のコピーから **UI レイヤのみ厚く**する。
- モノレポ直下にアプリを並べ、**ディレクトリ名は `{usecase}-{baseline|max-juiciness|appropriate-juiciness}`**。
- 業務ロジック変更は baseline → 必要なら他版へ cherry-pick。UI 変更は各バリアントのみ。