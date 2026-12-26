import { test, expect } from "./fixtures.js";
import AxeBuilder from "@axe-core/playwright";
import { pages } from "../../src/data/pages.js";

// axe-core でアクセシビリティの問題（名前のないボタン、コントラスト不足など）を一般的に検出する（#63）。
// WCAG 2.x の A・AA に当たるルールだけを使う。
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// Vue のページが colorScheme のテーマで表示されていること。v-app の class と、テーマの外の色で塗っていた
// アプリバーの背景（ライトは明るく、ダークは暗い）を見る
async function expectTheme(page, colorScheme) {
  const other = colorScheme === "dark" ? "light" : "dark";
  const app = page.locator(".v-application");
  await expect(app).toHaveClass(new RegExp(`\\bv-theme--${colorScheme}\\b`));
  await expect(page.locator(`.v-theme--${other}`)).toHaveCount(0);
  const luma = await page.locator(".v-app-bar").evaluate(el => {
    const [r, g, b] = getComputedStyle(el)
      .backgroundColor.match(/\d+/g)
      .map(Number);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  });
  if (colorScheme === "dark") expect(luma).toBeLessThan(0.3);
  else expect(luma).toBeGreaterThan(0.7);
}

test.describe("アクセシビリティ（axe）", () => {
  // Vuetify 4 の既定のテーマは OS の設定に従うので、ライト・ダークの両方で調べる。
  // 事前描画した HTML はライトのテーマで、ダークへの置き換えは index.html のスクリプトに頼っているので、
  // axe を流す前に、ページが本当にそのテーマになっていることを確かめる（#146）
  for (const colorScheme of ["light", "dark"]) {
    for (const path of [...pages, "/privacy/", "/404.html"]) {
      test(`${path}（${colorScheme}）に axe の違反がない`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        // /privacy/ は Vue のアプリの外の静的なページ（自前の CSS でダークモードに対応している）
        if (path !== "/privacy/") {
          await expectTheme(page, colorScheme);
        }
        const results = await new AxeBuilder({ page })
          .withTags(WCAG_TAGS)
          .analyze();
        // 失敗したときにどの要素かわかるよう、ルール ID と対象のセレクターだけにまとめて比べる
        const violations = results.violations.map(v => ({
          id: v.id,
          targets: v.nodes.map(node => node.target.join(" "))
        }));
        expect(violations).toEqual([]);
      });
    }
    // スマホ幅でメニューを開いた状態（#150）
    test(`/ のメニューを開いた状態（${colorScheme}）に axe の違反がない`, async ({
      page,
      isMobile
    }) => {
      test.skip(!isMobile, "モバイル幅のみ");
      await page.emulateMedia({ colorScheme });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await expectTheme(page, colorScheme);
      await page.getByRole("button", { name: "メニュー", exact: true }).click();
      await expect(
        page.locator("#nav-drawer").getByRole("link", { name: "Profile" })
      ).toBeFocused();
      const results = await new AxeBuilder({ page })
        .withTags(WCAG_TAGS)
        .analyze();
      const violations = results.violations.map(v => ({
        id: v.id,
        targets: v.nodes.map(node => node.target.join(" "))
      }));
      expect(violations).toEqual([]);
    });
  }
});
