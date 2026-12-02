import { expect, test } from "@playwright/test";

const open = (page: import("@playwright/test").Page, label = "Open the portfolio guide") => page.getByRole("button", { name: label }).click();

test.describe("portfolio guide", () => {
  test("answers from site content and links to projects and sections", async ({ page }) => {
    const external: string[] = [];
    page.on("request", (r) => !r.url().startsWith("http://localhost") && external.push(r.url()));
    await page.goto("/en");
    await open(page);
    const guide = page.getByRole("dialog", { name: "Mini Erenza" });
    await expect(guide).toContainText("Hi! Want to explore my work?");
    await expect(guide.getByRole("button", { name: "Tell me about Erenza." })).toBeFocused();

    await guide.getByRole("button", { name: "Show AI projects." }).click();
    const log = guide.getByRole("log");
    await expect(log.getByRole("link", { name: /Open SCH International Student Hub/ })).toBeVisible();
    await expect(log.getByRole("link", { name: /Open Meogeobojo/ })).toBeVisible();
    await expect(log.getByRole("link", { name: /UCF-Crime/ })).toHaveCount(0);

    await guide.getByRole("button", { name: "Tell me about Erenza." }).click();
    await expect(log).toContainText("Soonchunhyang University");
    await expect(log).toContainText("4.37 / 4.50");

    await guide.getByRole("button", { name: "Download the CV." }).click();
    await expect(log.getByRole("link", { name: /Open CV/ })).toHaveAttribute("href", /drive\.google\.com\/drive\/folders\/1SkqI5gcxWDxuTFfCPOxMMeLW97RBop14/);

    // a project link opens the project window and tucks the guide away
    await log.getByRole("link", { name: /Open Meogeobojo/ }).click();
    await expect(page.getByRole("dialog", { name: /meogeobojo/i })).toBeVisible();
    await expect(page).toHaveURL(/\/en\/projects\/meogeobojo$/);
    await expect(page.getByRole("dialog", { name: "Mini Erenza" })).toHaveCount(0);
    expect(external, "no external requests (no AI service)").toEqual([]);
  });

  test("minimize keeps the conversation, close resets it, Escape returns focus", async ({ page }) => {
    await page.goto("/en");
    await open(page);
    const guide = page.getByRole("dialog", { name: "Mini Erenza" });
    await guide.getByRole("button", { name: "See work experience." }).click();
    await expect(guide.getByRole("log")).toContainText("Global Supporter");
    await page.keyboard.press("Escape");
    await expect(guide).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Open the portfolio guide" })).toBeFocused();
    await open(page);
    await expect(page.getByRole("dialog", { name: "Mini Erenza" }).getByRole("log")).toContainText("Global Supporter");
    await page.getByRole("button", { name: "Close guide" }).click();
    await open(page);
    await expect(page.getByRole("dialog", { name: "Mini Erenza" }).getByRole("log")).not.toContainText("Global Supporter");
  });

  test("speaks every language and fits on phones", async ({ page }) => {
    await page.goto("/ko");
    await open(page, "포트폴리오 가이드 열기");
    const guide = page.getByRole("dialog", { name: "미니 에렌자" });
    await guide.getByRole("button", { name: "컴퓨터 비전 프로젝트 보기" }).click();
    await expect(guide.getByRole("log").getByRole("link", { name: /RE:POSTURE/ })).toBeVisible();
    const box = (await guide.boundingBox())!;
    const vp = page.viewportSize()!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
    expect(box.y).toBeGreaterThanOrEqual(64); // below the site header
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
});
