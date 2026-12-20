# portal-shared

社内ポータル（`portal-baseline` / `portal-max-juiciness`）の **共通初期データ**置き場。アプリ本体は未作成。派生時に `types/` と `data/` を各アプリの `src/` へコピーして利用する。

```bash
cd portal-shared
npx tsc --noEmit
```