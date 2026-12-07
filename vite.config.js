import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vuetify from "vite-plugin-vuetify";
import { fileURLToPath, URL } from "node:url";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { SITE_URL, pages, pageSources } from "./src/data/pages.js";

// ルートと同じページ一覧に、Vue アプリの外にある静的ページを足したもの
const sitemapEntries = [
  ...pages.map(path => ({ path, sources: pageSources(path) })),
  { path: "/privacy/", sources: ["public/privacy/index.html"] }
];

// git を実行して標準出力を返す。失敗したら例外を投げる
function git(args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"]
  }).trim();
}

// 浅いクローンの境界のコミット（.git/shallow に並ぶ）。そのコミットより前の履歴はない
function shallowCommits() {
  const file = git([
    "rev-parse",
    "--path-format=absolute",
    "--git-path",
    "shallow"
  ]);
  if (!existsSync(file)) return new Set();
  return new Set(readFileSync(file, "utf8").split("\n").filter(Boolean));
}

// ファイルが最後に変わったコミットの日付（YYYY-MM-DD）。sitemap.xml の <lastmod> に使う。
// git がない・履歴にない・浅いクローンの境界のコミット（本当の変更日はそれより前かもしれない）のときは
// 正しい日付が分からないので undefined を返し、<lastmod> を省く（#132）
function lastModified(sources) {
  try {
    const [hash, date] = git([
      "log",
      "-1",
      "--format=%H %cs",
      "--",
      ...sources
    ]).split(" ");
    if (!hash || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) return undefined;
    if (shallowCommits().has(hash)) return undefined;
    return date;
  } catch {
    return undefined;
  }
}

function writeSitemap() {
  const urls = sitemapEntries
    .map(({ path, sources }) => {
      const date = lastModified(sources);
      const lastmod = date ? `\n    <lastmod>${date}</lastmod>` : "";
      return `  <url>\n    <loc>${SITE_URL}${path}</loc>${lastmod}\n  </url>`;
    })
    .join("\n");
  writeFileSync(
    fileURLToPath(new URL("./dist/sitemap.xml", import.meta.url)),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
  );
}

// https://vitejs.dev/config/
export default defineConfig({
  base: "/",
  plugins: [vue(), vuetify({ autoImport: true })],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url))
    }
  },
  ssr: {
    noExternal: ["vuetify"]
  },
  // npm run serve（vite preview）と UI テストのサーバー。兄弟サイトの E2E と重ならないポートにする
  // （4173: life-game-vue、4183: proc-quest、4193: coin-catching-game、4203: dev-tools、4213: Itineos）。
  // Playwright は手元では既に動いているサーバーを再利用するため、同じポートだと別のサイトをテストしてしまう（#136）
  preview: {
    port: 4223, // playwright.config.js の port とそろえる
    // 使用中なら別のポートに逃げずに失敗させる
    strictPort: true,
    // localhost が ::1 に解決される環境でも同じアドレスで待ち受ける・接続する
    host: "127.0.0.1"
  },
  ssgOptions: {
    // /about/ を about/index.html として出力する
    dirStyle: "nested",
    // 動的ルート（404 用の catch-all）は除き、代わりに /404 を描画する
    includedRoutes: paths =>
      paths
        .filter(path => !path.includes(":") && !path.includes("*"))
        .concat("/404"),
    // Cloudflare Pages は dist/404.html があると、存在しない URL にステータス 404 で返す
    htmlFileName: filename =>
      filename === "404/index.html" ? "404.html" : undefined,
    // sitemap.xml はページ一覧（src/data/pages.js）から出力する
    onFinished: writeSitemap
  }
});
