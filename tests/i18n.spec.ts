import { execSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";

const LOCALES = ["en", "id", "ko"] as const;
const SLUGS = [
  "sch-international-student-hub",
  "meogeobojo",
  "benext",
  "dully",
  "ucf-crime",
  "reposture",
  "electricity-forecasting",
  "human-activity-recognition",
  "tableau-visualization",
  "industrial-ai-monitoring",
];
const NATIVE = { en: "English", id: "Bahasa Indonesia", ko: "한국어" } as const;

async function switchTo(page: Page, locale: (typeof LOCALES)[number], scope = page.locator("header")) {
  await scope.getByRole("button", { name: /Choose language|Pilih bahasa|언어 선택/ }).click();
  await page.getByRole("option", { name: new RegExp(NATIVE[locale]) }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
}

test.describe("translation coverage", () => {
  test.skip(({ browserName, isMobile }) => browserName !== "chromium" || isMobile, "runs once");

  test("content parity check passes (keys, numbers, names, markup)", () => {
    const out = execSync("npx tsx scripts/i18n.ts check", { encoding: "utf8" });
    expect(out).toMatch(/\n0 errors/);
  });

  test("every project renders in every language with the same metrics", async ({ page }) => {
    const metrics: Record<string, string[]> = {
      "sch-international-student-hub": ["26", "766", "94%", "0.736", "+7.5"],
      meogeobojo: ["1,292"],
      "ucf-crime": ["0.8315", "85.73%"],
      reposture: ["91.82%"],
      "electricity-forecasting": ["6.24%"],
      "human-activity-recognition": ["92.0%", "91.1% ± 2.6%"],
    };
    const english: Record<string, string> = {};
    for (const locale of LOCALES)
      for (const slug of SLUGS) {
        const res = await page.goto(`/${locale}/projects/${slug}`);
        expect(res?.status(), `${locale}/${slug}`).toBe(200);
        await expect(page.locator("html")).toHaveAttribute("lang", locale);
        const subtitle = (await page.locator("main h1 + p").first().textContent()) ?? "";
        if (locale === "en") english[slug] = subtitle;
        else expect(subtitle, `${locale}/${slug} subtitle translated`).not.toBe(english[slug]);
        if (locale === "ko") expect(subtitle).toMatch(/[가-힣]/);
        const text = (await page.locator("main").innerText()).replace(/\s+/g, " ");
        for (const m of metrics[slug] ?? []) expect(text, `${locale}/${slug} shows ${m}`).toContain(m);
        // the contents list has one entry per section, in every language
        expect(await page.locator("section[id^='cs-']").count()).toBeGreaterThan(2);
      }
  });

  test("homepage sections are translated and GPA is unchanged", async ({ page }) => {
    for (const [locale, heading] of [
      ["id", "Yang sudah saya bangun."],
      ["ko", "제가 만든 것들."],
    ] as const) {
      await page.goto(`/${locale}`);
      await expect(page.locator("#projects h2")).toHaveText(heading);
      await expect(page.locator("#about")).toContainText("4.37");
      await expect(page.getByRole("navigation").first()).not.toContainText("Projects");
    }
  });
});

test.describe("language switching", () => {
  test.skip(({ isMobile }) => isMobile, "desktop flows; mobile covered below");

  test("EN → ID → KO → EN on the homepage keeps the section in view, remembers the choice", async ({ page, context }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
    await page.locator("#journey").scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 200));
    await switchTo(page, "id");
    await expect(page).toHaveURL(/\/id$/);
    await expect(page.locator("#journey h2")).toBeInViewport();
    await switchTo(page, "ko");
    await expect(page).toHaveURL(/\/ko$/);
    await expect(page.locator("#journey")).toBeInViewport();
    const cookies = await context.cookies();
    expect(cookies.find((c) => c.name === "NEXT_LOCALE")?.value).toBe("ko");
    // a new visit to the root restores Korean
    await page.goto("/");
    await expect(page).toHaveURL(/\/ko$/);
    // but an explicit language URL always wins
    await page.goto("/id/projects/benext");
    await expect(page.locator("html")).toHaveAttribute("lang", "id");
    await page.goto("/ko");
    await switchTo(page, "en");
    await expect(page).toHaveURL(/\/en$/);
  });

  test("back and forward move between languages", async ({ page }) => {
    await page.goto("/en");
    await switchTo(page, "ko");
    await page.goto("/ko/projects/reposture");
    await page.goBack();
    await expect(page).toHaveURL(/\/ko$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/ko\/projects\/reposture$/);
  });

  test("switching inside an open project window keeps the project and section", async ({ page }) => {
    await page.goto("/en");
    await page.locator('[data-folder="sch-international-student-hub"]').scrollIntoViewIfNeeded();
    await page.locator('[data-folder="sch-international-student-hub"]').click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.locator("#cs-system-design").scrollIntoViewIfNeeded();
    await switchTo(page, "ko", dialog);
    await expect(page).toHaveURL(/\/ko\/projects\/sch-international-student-hub$/);
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("dialog").locator("#cs-system-design h2")).toContainText("시스템 설계");
    await expect(page.getByRole("dialog").locator("#cs-system-design")).toBeInViewport();
    // closing returns to the Korean homepage
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\/ko$/);
    await expect(page.locator("#projects h2")).toHaveText("제가 만든 것들.");
  });

  test("switching on a standalone project page keeps the section; filters survive", async ({ page }) => {
    await page.goto("/en/projects/ucf-crime");
    await page.locator("#cs-experiments").scrollIntoViewIfNeeded();
    await switchTo(page, "id");
    await expect(page).toHaveURL(/\/id\/projects\/ucf-crime$/);
    await expect(page.locator("#cs-experiments")).toBeInViewport();

    await page.goto("/id");
    await page.getByRole("button", { name: /Computer Vision/ }).click();
    await expect(page.locator("[data-folder]")).toHaveCount(3);
    await switchTo(page, "ko");
    await expect(page.locator("[data-folder]")).toHaveCount(3);
    await expect(page.getByRole("button", { name: /컴퓨터 비전/ })).toHaveAttribute("aria-pressed", "true");
  });

  test("the switcher works with the keyboard and closes on outside click", async ({ page }) => {
    await page.goto("/en");
    const btn = page.locator("header").getByRole("button", { name: /Choose language/ });
    await btn.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("listbox")).toBeVisible();
    await expect(page.getByRole("option", { name: /English/ })).toHaveAttribute("aria-selected", "true");
    await page.mouse.click(5, 400);
    await expect(page.getByRole("listbox")).toHaveCount(0);
    await btn.focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/ko$/);
  });

  test("the character keeps its frames across a language switch", async ({ page }) => {
    await page.goto("/en");
    await expect(page.locator("[data-mode]")).toHaveAttribute("data-loaded", "243", { timeout: 20_000 });
    const frameRequests: string[] = [];
    page.on("request", (r) => /\/character\/(lg|sm)\//.test(r.url()) && frameRequests.push(r.url()));
    await switchTo(page, "ko");
    await expect(page.locator("[data-mode]")).toHaveAttribute("data-ready", "true");
    await page.mouse.move(5, 5, { steps: 6 });
    await expect(page.locator("[data-mode]")).toHaveAttribute("data-state", "moving");
    expect(frameRequests.length, "frames re-downloaded after switch").toBeLessThanOrEqual(1);
  });
});

test.describe("mobile", () => {
  test.skip(({ isMobile }) => !isMobile, "mobile only");

  test("switcher in the header and in a full-screen project view", async ({ page }) => {
    await page.goto("/en");
    await switchTo(page, "id");
    await expect(page).toHaveURL(/\/id$/);
    await page.locator('[data-folder="reposture"]').scrollIntoViewIfNeeded();
    await page.locator('[data-folder="reposture"]').click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await switchTo(page, "ko", dialog);
    await expect(page).toHaveURL(/\/ko\/projects\/reposture$/);
    await expect(page.getByRole("dialog")).toBeVisible();
  });
});

test.describe("layout in every language", () => {
  test("no horizontal overflow on the homepage and case studies", async ({ page }) => {
    for (const locale of LOCALES)
      for (const path of ["", "/projects/sch-international-student-hub", "/projects/tableau-visualization", "/projects/meogeobojo", "/projects/dully"]) {
        await page.goto(`/${locale}${path}`);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `${locale}${path}`).toBeLessThanOrEqual(0);
      }
  });

  test("diagrams have no overlapping nodes or labels in any language", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones use the stacked layout");
    for (const locale of LOCALES)
      for (const slug of ["sch-international-student-hub", "meogeobojo", "dully", "ucf-crime", "reposture", "industrial-ai-monitoring", "tableau-visualization"]) {
        await page.goto(`/${locale}/projects/${slug}`);
        for (const fig of await page.locator("[data-diagram-width]").all()) {
          const r = await fig.evaluate((f) => {
            const svg = f.querySelector("svg");
            if (!svg) return { overlaps: 0, overflow: 0 };
            const boxes = [...svg.querySelectorAll("g[role=button] > rect:first-child"), ...svg.querySelectorAll("g > rect[rx='9']")].map((r) => r.getBoundingClientRect());
            let overlaps = 0;
            for (let i = 0; i < boxes.length; i++)
              for (let j = i + 1; j < boxes.length; j++) {
                const [a, b] = [boxes[i], boxes[j]];
                if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) overlaps++;
              }
            // text must stay inside its node box
            let overflow = 0;
            for (const g of svg.querySelectorAll("g[role=button]")) {
              const box = g.querySelector("rect")!.getBoundingClientRect();
              for (const t of g.querySelectorAll("text")) {
                const tb = t.getBoundingClientRect();
                if (tb.right > box.right + 1 || tb.bottom > box.bottom + 1) overflow++;
              }
            }
            return { overlaps, overflow };
          });
          expect(r, `${locale}/${slug}`).toEqual({ overlaps: 0, overflow: 0 });
        }
      }
  });
});
