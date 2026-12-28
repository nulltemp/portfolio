# portfolio

> [!IMPORTANT]
> **このリポジトリは更新を終了しました。** https://nulltemp.com/ は、ポートフォリオとブログを合わせた新しいサイトに切り替わりました。今後の更新は [nulltemp/portal](https://github.com/nulltemp/portal) で行います。
>
> 以下は、更新を終えた時点の内容です。

nulltemp のポートフォリオサイト（https://nulltemp.com/ ）。Vue 3・Vuetify 4・vue-router・Vite で作り、`vite-ssg` で全ページを静的な HTML に書き出して Cloudflare Pages で配信しています。

## 必要なもの

- Node.js 24 以上（`.node-version`）
- npm

## 開発

```
npm install       # 依存パッケージのインストール
npm run dev       # 開発サーバー（HMR あり）
npm run build     # 全ページを静的 HTML に書き出して dist/ に出力
npm run serve     # ビルド結果のプレビュー（http://127.0.0.1:4223）
npm run lint      # ESLint と Prettier（--fix 付き。リポジトリ全体が対象）
```

## テスト

UI テストは Playwright です（`tests/e2e/`）。テストのたびに `npm run build` と `npm run serve` が走り、書き出した `dist/` に対してデスクトップとモバイル（Pixel 7）で実行します。ポートは兄弟サイトの E2E と重ならない 4223 です。テストは `tests/e2e/fixtures.js` の `test`・`expect` を使い、外部への通信を止め、ページのエラー（ハイドレーションの不一致を含む）があれば失敗にします。アクセシビリティの自動テスト（axe-core）も含みます。

```
npx playwright install chromium   # 初回と、@playwright/test の版を上げたとき。ブラウザをダウンロードする
npm test                          # テストを実行
npm run test:ui                   # Playwright の UI モードで実行
```

GitHub Actions（`.github/workflows/ci.yml`）が PR と、`develop`・`master` への push のたびに Lint（警告も失敗にする）とテストを実行します。

`@playwright/test` は入れたブラウザと版を合わせるため、正確な版で固定しています。

## ブランチ

- `develop` がデフォルトブランチです。作業の PR と Dependabot の更新 PR は `develop` に向けて出し、CI が通ってからマージします。
- `master` へは `develop` から PR を出してマージします。
- 本番（Cloudflare Pages の Production branch）として配信されるのは `master` です（2026-12-21 に Cloudflare の API で確認、#129）。`master` にマージすると https://nulltemp.com/ に反映されます。

## デプロイ

Cloudflare Pages で配信しています。

- ビルドコマンド: `npm run build`
- 出力ディレクトリ: `dist/`

レスポンスヘッダーは `public/_headers`、リダイレクトは `public/_redirects` で指定しています。
