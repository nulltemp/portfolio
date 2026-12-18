import { test, expect, gotoNotFound } from "./fixtures.js";
import services from "../../src/data/services.js";
import links from "../../src/data/links.js";

const sections = ["profile", "link", "skill", "work", "service", "contact"];

test.describe("トップページ", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("タイトルと canonical が設定されている", async ({ page }) => {
    await expect(page).toHaveTitle(/nulltemp's portfolio/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://nulltemp.com/"
    );
  });

  test("サイト名が h1 になっている", async ({ page }) => {
    await expect(
      page.getByRole("heading", { level: 1, name: "nulltemp's Portfolio" })
    ).toBeVisible();
  });

  test("見出しのレベルが飛んでいない", async ({ page }) => {
    const levels = await page
      .locator("h1, h2, h3, h4, h5, h6")
      .evaluateAll(els => els.map(el => Number(el.tagName.slice(1))));
    expect(levels.length).toBeGreaterThan(0);
    let previous = 0;
    for (const level of levels) {
      expect(level, `h${previous} の次が h${level}`).toBeLessThanOrEqual(
        previous + 1
      );
      previous = level;
    }
  });

  test("Skill・Works 欄の小見出しが見出しの要素になっている", async ({
    page
  }) => {
    // 見た目だけの小見出しにせず、見出しジャンプでたどれるようにする（#148）
    const skill = page.locator("#skill");
    for (const name of ["使用技術", "IT資格"]) {
      await expect(
        skill.getByRole("heading", { level: 3, name, exact: true })
      ).toBeVisible();
    }
    for (const name of [
      "その他（バックエンド）",
      "その他（フロントエンド）",
      "その他資格"
    ]) {
      await expect(
        skill.getByRole("heading", { level: 4, name, exact: true })
      ).toBeVisible();
    }
    for (const name of ["DB", "Framework", "Others"]) {
      await expect(
        skill.getByRole("heading", { level: 5, name, exact: true })
      ).toBeVisible();
    }

    const work = page.locator("#work");
    const workCount = await work.getByRole("heading", { level: 3 }).count();
    expect(workCount).toBeGreaterThan(0);
    for (const name of ["主な担当内容", "期間", "主な使用技術"]) {
      await expect(
        work.getByRole("heading", { level: 4, name, exact: true })
      ).toHaveCount(workCount);
    }
  });

  test("ナビゲーションの各セクションが存在する", async ({ page }) => {
    for (const id of sections) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
  });

  test("Service 欄に全サービスが表示される", async ({ page }) => {
    const serviceSection = page.locator("#service");
    for (const service of services) {
      await expect(
        serviceSection.getByRole("heading", { name: service.title })
      ).toBeVisible();
      await expect(
        serviceSection.locator(`a[href="${service.url}"][target="_blank"]`)
      ).toBeVisible();
    }
    // サービスごとの紹介ページは廃止した（#97）
    await expect(serviceSection.locator('a[href^="/services/"]')).toHaveCount(
      0
    );
  });

  test("Works 欄の使用技術がすべて Skill 欄に同じ表記で載っている", async ({
    page
  }) => {
    // 社外に名前のない「自社フレームワーク」は Skill 欄に載せない（#45）
    const notInSkill = ["自社フレームワーク"];
    const skillChips = (
      await page
        .locator("#skill .v-chip, #skill .v-list-item-title")
        .allTextContents()
    ).map(text => text.trim());
    const workChips = (await page.locator("#work .v-chip").allTextContents())
      .map(text => text.trim())
      .filter(text => !notInSkill.includes(text));
    expect(workChips.length).toBeGreaterThan(0);
    const missing = [...new Set(workChips)].filter(
      tech => !skillChips.includes(tech)
    );
    expect(missing).toEqual([]);
  });

  test("Link 欄のリンクが構造化データの sameAs と同じ順に並ぶ", async ({
    page
  }) => {
    const hrefs = await page
      .locator("#link a")
      .evaluateAll(els => els.map(el => el.getAttribute("href")));
    const urls = links.map(link => link.url);
    expect(hrefs).toEqual(urls);
    const json = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    expect(JSON.parse(json).mainEntity.sameAs).toEqual(urls);
  });
});

test.describe("ナビゲーション", () => {
  test("デスクトップではアプリバーのリンクでセクションへ移動する", async ({
    page,
    isMobile
  }) => {
    test.skip(isMobile, "デスクトップ幅のみ");
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "メインナビゲーション" })
      .getByRole("link", { name: "Service" })
      .click();
    await expect(page).toHaveURL(/\/#service$/);
    await expect(page.locator("#service")).toBeInViewport();
  });

  test("モバイルではドロワーからセクションへ移動する", async ({
    page,
    isMobile
  }) => {
    test.skip(!isMobile, "モバイル幅のみ");
    await page.goto("/");
    await page.getByRole("button", { name: "メニュー", exact: true }).click();
    const drawer = page.getByRole("navigation", {
      name: "メインナビゲーション"
    });
    await drawer.getByRole("link", { name: "Contact" }).click();
    await expect(page).toHaveURL(/\/#contact$/);
    await expect(page.locator("#contact")).toBeInViewport();
  });

  test("モバイルのメニューボタンが開閉の状態とドロワーを伝える", async ({
    page,
    isMobile
  }) => {
    test.skip(!isMobile, "モバイル幅のみ");
    await page.goto("/");
    const button = page.getByRole("button", { name: "メニュー", exact: true });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    const controls = await button.getAttribute("aria-controls");
    expect(controls).toBeTruthy();
    const drawer = page.locator(`#${controls}`);
    await expect(drawer).toHaveCount(1);
    await expect(drawer).toHaveAccessibleName("メインナビゲーション");

    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(drawer.getByRole("link", { name: "Contact" })).toBeVisible();

    // ドロワーの外（スクリム）を押して閉じると false に戻る
    const { width } = page.viewportSize();
    await page.mouse.click(width - 10, 300);
    await expect(button).toHaveAttribute("aria-expanded", "false");
  });

  test("モバイルのメニューを開くとフォーカスが中に移り、Escape で閉じてボタンに戻る", async ({
    page,
    isMobile
  }) => {
    test.skip(!isMobile, "モバイル幅のみ");
    await page.goto("/");
    const button = page.getByRole("button", { name: "メニュー", exact: true });
    const drawer = page.locator("#nav-drawer");
    const first = drawer.getByRole("link", { name: "Profile" });
    const last = drawer.getByRole("link", { name: "Contact" });

    // キーボードで開いても、最初の項目にフォーカスが移る（#150）
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(first).toBeFocused();

    // 開いている間、Tab はドロワーの中を巡回し、scrim で覆われた部分に出ない
    await page.keyboard.press("Shift+Tab");
    await expect(last).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(first).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(button).toBeFocused();
  });

  test("モバイルのメニューを scrim で閉じるとボタンにフォーカスが戻る", async ({
    page,
    isMobile
  }) => {
    test.skip(!isMobile, "モバイル幅のみ");
    await page.goto("/");
    const button = page.getByRole("button", { name: "メニュー", exact: true });
    await button.click();
    await expect(
      page.locator("#nav-drawer").getByRole("link", { name: "Profile" })
    ).toBeFocused();
    const { width } = page.viewportSize();
    await page.mouse.click(width - 10, 300);
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(button).toBeFocused();
  });

  test("Contact はフォームを埋め込まず、新しいタブで開くリンクを置く", async ({
    page
  }) => {
    await page.goto("/");
    const link = page
      .locator("#contact")
      .getByRole("link", { name: /お問い合わせフォームを開く/ });
    await expect(link).toHaveAttribute(
      "href",
      /^https:\/\/docs\.google\.com\/forms\/.+\/viewform$/
    );
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(page.locator("iframe")).toHaveCount(0);
  });

  // /privacy/ は Vue アプリの外の静的ページなので、ExternalLink.vue を使わずに同じ印を手で付けている（#115）
  for (const path of ["/", "/about/", "/privacy/"]) {
    test(`${path} の新しいタブで開くリンクは、そのことを名前で知らせる`, async ({
      page
    }) => {
      await page.goto(path);
      const links = page.locator('a[target="_blank"]');
      expect(await links.count()).toBeGreaterThan(0);
      for (const link of await links.all()) {
        await expect(link).toHaveAccessibleName(/新しいタブで開きます/);
        await expect(link).toHaveAttribute("rel", /\bnoopener\b/);
      }
    });
  }

  test("フッターから「このサイトについて」へ移動する", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "このサイトについて" }).click();
    await expect(page).toHaveURL(/\/about\/$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "このサイトについて" })
    ).toBeVisible();
  });
});

test.describe("レイアウト", () => {
  for (const width of [320, 360]) {
    test(`幅 ${width}px でもサイト名が切れずに表示される`, async ({ page }) => {
      await page.setViewportSize({ width, height: 640 });
      await page.goto("/");
      const title = page.locator(".site-title");
      const { scrollWidth, clientWidth } = await title.evaluate(el => ({
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth
      }));
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
    });
  }

  test("中身の少ないページでもフッターが縦に伸びない", async ({ page }) => {
    await gotoNotFound(page, "/this-page-does-not-exist/");
    const box = await page.locator(".v-footer").boundingBox();
    expect(box.height).toBeLessThan(80);
  });
});

test.describe("アイコン", () => {
  test("外部のアイコンフォントに頼らず、ハンバーガーメニューが SVG で表示される", async ({
    page,
    isMobile
  }) => {
    test.skip(!isMobile, "モバイル幅のみ");
    const requested = [];
    page.on("request", req => requested.push(req.url()));
    await page.goto("/");
    await expect(page.locator(".v-app-bar-nav-icon svg path")).toHaveAttribute(
      "d",
      /\S/
    );
    expect(
      requested.filter(url => url.includes("materialdesignicons"))
    ).toEqual([]);
  });

  test("プリレンダリングした HTML にアイコンの SVG が含まれている", async ({
    request
  }) => {
    const html = await (await request.get("/404.html")).text();
    expect(html).toContain("<svg");
    expect(html).not.toContain("materialdesignicons");
  });

  test("favicon と apple-touch-icon が設定され、取得できる", async ({
    page,
    request
  }) => {
    await page.goto("/");
    for (const [rel, contentType] of [
      ["icon", "image/svg+xml"],
      ["apple-touch-icon", "image/png"]
    ]) {
      const href = await page
        .locator(`link[rel="${rel}"]`)
        .getAttribute("href");
      const res = await request.get(href);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toContain(contentType);
    }
  });
});

test.describe("スキップリンク", () => {
  test("最初の Tab で「本文へスキップ」にフォーカスし、押すと本文へ移る", async ({
    page
  }) => {
    await page.goto("/");
    const skipLink = page.getByRole("link", { name: "本文へスキップ" });
    await page.keyboard.press("Tab");
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();
  });
});
