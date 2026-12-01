# portfolio

nulltemp のポートフォリオサイト（https://nulltemp.com/ ）。Vue 3・Vuetify 4・vue-router・Vite で作り、`vite-ssg` で全ページを静的な HTML に書き出して Cloudflare Pages で配信しています。

## 必要なもの

- Node.js 24 以上（`.node-version`）
- npm

## 開発

```
npm install       # 依存パッケージのインストール
npm run dev       # 開発サーバー（HMR あり）
npm run build     # 全ページを静的 HTML に書き出して dist/ に出力
npm run serve     # ビルド結果のプレビュー（http://localhost:4173）
npm run lint      # ESLint と Prettier（--fix 付き）
```

## テスト

UI テストは Playwright です（`tests/e2e/`）。テストのたびに `npm run build` と `npm run serve` が走り、書き出した `dist/` に対してデスクトップとモバイル（Pixel 7）で実行します。アクセシビリティの自動テスト（axe-core）も含みます。

```
npx playwright install chromium   # 初回だけ。ブラウザをダウンロードする
npm test                          # テストを実行
npm run test:ui                   # Playwright の UI モードで実行
```

GitHub Actions（`.github/workflows/ci.yml`）が PR と `master` への push のたびに Lint とテストを実行します。

## デプロイ

Cloudflare Pages で配信しています。

- ビルドコマンド: `npm run build`
- 出力ディレクトリ: `dist/`

レスポンスヘッダーは `public/_headers`、リダイレクトは `public/_redirects` で指定しています。
