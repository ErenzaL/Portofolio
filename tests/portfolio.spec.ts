import { expect, test, type Page } from "@playwright/test";

const SLUG = "sch-international-student-hub";
const folder = (page: Page, slug = SLUG) => page.locator(`[data-folder="${slug}"]`);

test.describe("navigation", () => {
  test.skip(({ isMobile }) => isMobile, "desktop nav");

  test("anchors scroll to sections and the active item follows", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Projects" }).click();
    await expect(page.locator("#projects")).toBeInViewport();
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Projects" })).toHaveAttribute("aria-current", "true");
  });

  test("no placeholder links and no development controls in production", async ({ page }) => {
    await page.goto("/");
    expect(await page.locator('a[href="#"]').count()).toBe(0);
    await expect(page.getByText(/CV link pending/)).toHaveCount(0);
    await expect(page.getByText(/Character debug/)).toHaveCount(0);
    await expect(page.getByRole("link", { name: "GitHub profile" })).toHaveAttribute("href", "https://github.com/ErenzaL");
    await expect(page.getByRole("link", { name: "LinkedIn profile" })).toHaveAttribute("href", "https://www.linkedin.com/in/erenza/");
    await expect(page.getByRole("link", { name: "Instagram profile" })).toHaveAttribute("href", "https://www.instagram.com/linrenza/");
    await expect(page.locator("#home").getByRole("link", { name: /View CV/ })).toHaveAttribute("href", /drive\.google\.com\/drive\/folders\/1SkqI5gcxWDxuTFfCPOxMMeLW97RBop14/);
  });
});

test.describe("project folders and windows", () => {
  test("opening a folder shows the case study in a window over the page", async ({ page, isMobile }) => {
    await page.goto("/");
    await folder(page).scrollIntoViewIfNeeded();
    const scrollBefore = await page.evaluate(() => window.scrollY);
    await folder(page).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`/projects/${SLUG}$`));
    await expect(dialog.getByRole("heading", { level: 1, name: "SCH International Student Hub" })).toBeVisible();
    // background locked, homepage still underneath at the same position
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - scrollBefore)).toBeLessThan(2);
    // the window scrolls independently
    const inner = page.locator("#project-window-scroll");
    await inner.evaluate((el) => el.scrollTo(0, 1500));
    expect(await inner.evaluate((el) => el.scrollTop)).toBeGreaterThan(1000);
    if (!isMobile) await expect(dialog.getByRole("navigation", { name: "Case study sections" }).first()).toBeVisible();

    // Escape closes, restores scroll and focus
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/en$/);
    await expect(folder(page)).toBeFocused();
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - scrollBefore)).toBeLessThan(2);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe("hidden");
  });

  test("browser back closes the window and the close button works", async ({ page }) => {
    await page.goto("/");
    await folder(page, "ucf-crime").scrollIntoViewIfNeeded();
    await folder(page, "ucf-crime").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.goBack();
    await expect(page.getByRole("dialog")).toBeHidden();
    await folder(page, "reposture").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Close project" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("direct URL renders the full case-study page", async ({ page }) => {
    await page.goto(`/projects/${SLUG}`);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1, name: "SCH International Student Hub" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Live site/ })).toHaveAttribute("href", "https://sch-international-students-hub.onrender.com");
    await expect(page.getByRole("link", { name: "All projects" })).toBeVisible();
  });

  test("unknown project returns 404", async ({ page }) => {
    const res = await page.goto("/projects/does-not-exist");
    expect(res?.status()).toBe(404);
  });

  test("category filter narrows the folders", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Computer Vision/ }).click();
    await expect(page.locator("[data-folder]")).toHaveCount(3);
    await expect(folder(page, "ucf-crime")).toBeVisible();
    await expect(folder(page, SLUG)).toHaveCount(0);
    await page.getByRole("button", { name: /All projects/ }).click();
    await expect(page.locator("[data-folder]")).toHaveCount(10);
  });
});

test.describe("case-study components", () => {
  test.skip(({ isMobile }) => isMobile, "desktop interactions");

  test("pipeline, architecture, annotations and lightbox respond to input", async ({ page }) => {
    await page.goto(`/projects/${SLUG}`);
    // pipeline stepper
    await page.getByRole("tab", { name: /Hybrid search/ }).click();
    const answering = page.getByRole("tabpanel").filter({ hasText: "Postgres full-text search" });
    await expect(answering).toContainText("multilingual-e5-small");
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tabpanel").filter({ hasText: "weighted fusion" })).toHaveCount(1);
    // indexing pipeline: chunk sizes
    await page.getByRole("tab", { name: /Chunk/ }).click();
    await expect(page.getByRole("tabpanel").filter({ hasText: "48 tokens" })).toHaveCount(1);
    // architecture node selection (details are tested in the diagram suite)
    await page.getByRole("button", { name: /^GPU translation worker/ }).click();
    await expect(page.getByText(/never exposed to the internet/).first()).toBeVisible();
    // annotated screenshot
    await page.getByRole("button", { name: "Annotation 4: Korean sources" }).click();
    await expect(page.locator('[role="status"]').filter({ hasText: "Korean sources" })).toHaveCount(1);
    // full-screen lightbox, Escape closes
    await page.getByRole("button", { name: "View screenshot full screen" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("all case-study images load", async ({ page }) => {
    const broken: string[] = [];
    page.on("response", (r) => r.request().resourceType() === "image" && r.status() >= 400 && broken.push(`${r.status()} ${r.url()}`));
    for (const slug of ["sch-international-student-hub", "meogeobojo", "benext", "ucf-crime", "reposture", "electricity-forecasting", "human-activity-recognition", "tableau-visualization", "industrial-ai-monitoring"]) {
      await page.goto(`/projects/${slug}`);
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 700) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 40));
        }
      });
      await page.waitForLoadState("networkidle");
    }
    expect(broken).toEqual([]);
  });
});

test.describe("architecture diagrams", () => {
  test.skip(({ isMobile }) => isMobile, "desktop interactions");

  test("selection highlights connections and explains inputs and outputs", async ({ page }) => {
    await page.goto(`/projects/${SLUG}`);
    const fig = page.locator("[data-diagram-width]").first();
    await expect(fig).toHaveAttribute("data-diagram-mode", "svg");
    const api = fig.getByRole("button", { name: /^FastAPI API/ });
    await api.focus();
    await page.keyboard.press("Enter");
    await expect(api).toHaveAttribute("aria-pressed", "true");
    // unrelated node dimmed, connected node not
    await expect(fig.getByRole("button", { name: /^Student/ })).toHaveAttribute("opacity", "0.35");
    await expect(fig.getByRole("button", { name: /^Gemini API/ })).toHaveAttribute("opacity", "1");
    const details = fig.locator("[aria-live=polite]").last();
    await expect(details).toContainText("Receives from");
    await expect(details).toContainText("GPU translation worker");
    await expect(details).toContainText("Official websites");
    await page.keyboard.press("Escape");
    await expect(api).toHaveAttribute("aria-pressed", "false");
  });

  test("full-screen view zooms and closes with Escape", async ({ page }) => {
    await page.goto(`/projects/${SLUG}`);
    await page.locator("[data-diagram-width]").first().getByRole("button", { name: "Full screen" }).click();
    const dlg = page.getByRole("dialog", { name: /full screen/ });
    await expect(dlg).toBeVisible();
    const before = await dlg.locator(".tabular").textContent();
    await dlg.getByRole("button", { name: "Zoom in" }).click();
    await expect(dlg.locator(".tabular")).not.toHaveText(before ?? "");
    await page.keyboard.press("Escape");
    await expect(dlg).toHaveCount(0);
  });

  test("every diagram renders without overlapping nodes or labels", async ({ page }) => {
    for (const slug of ["sch-international-student-hub", "meogeobojo", "ucf-crime", "reposture", "industrial-ai-monitoring"]) {
      await page.goto(`/projects/${slug}`);
      const boxes = await page.locator("[data-diagram-width]").first().evaluate((fig) => {
        const svg = fig.querySelector("svg")!;
        const rects = [...svg.querySelectorAll("g[role=button] > rect:first-child"), ...[...svg.querySelectorAll("g > rect[rx='9']")]];
        return rects.map((r) => {
          const b = r.getBoundingClientRect();
          return [b.left, b.top, b.right, b.bottom];
        });
      });
      const overlaps = [];
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          const [a, b] = [boxes[i], boxes[j]];
          if (a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1) overlaps.push([i, j]);
        }
      expect(overlaps, slug).toEqual([]);
    }
  });
});

test.describe("architecture diagrams on phones", () => {
  test.skip(({ isMobile }) => !isMobile, "mobile only");
  test("narrow screens get the readable stacked layout", async ({ page }) => {
    await page.goto(`/projects/${SLUG}`);
    await expect(page.locator("[data-diagram-width]").first()).toHaveAttribute("data-diagram-mode", "stacked");
    await expect(page.getByRole("button", { name: /FastAPI API/ }).first()).toBeVisible();
  });
});

test.describe("updated case studies", () => {
  test("Tableau: eight-section navigation scrolls to each section", async ({ page }) => {
    await page.goto("/projects/tableau-visualization");
    const titles = ["Overview", "Motivation", "Data & methodology", "Dashboard design", "Visual exploration", "Key insights", "What I learned", "Future work"];
    const nav = page.getByRole("navigation", { name: "Case study sections" }).first();
    for (const t of titles) await expect(nav.getByRole("button", { name: new RegExp(t.replace("&", "\\&")) })).toHaveCount(1);
    await nav.getByRole("button", { name: /Key insights/ }).click();
    await expect(page.locator("#cs-insights h2")).toBeInViewport();
    await expect(nav.getByRole("button", { name: /Key insights/ })).toHaveAttribute("aria-current", "true");
    await expect(page.getByText("Dashboard design inspired by Melia Putri Handayani", { exact: false }).first()).toBeAttached();
    await expect(page.getByRole("link", { name: /View Interactive Dashboard/i })).toHaveCount(0);
  });

  test("Meogeobojo: future work is in the navigation and marked as proposed", async ({ page }) => {
    await page.goto("/projects/meogeobojo");
    const nav = page.getByRole("navigation", { name: "Case study sections" }).first();
    await nav.getByRole("button", { name: /Future work/ }).click();
    await expect(page.locator("#cs-future-work h2")).toBeInViewport();
    await expect(page.getByText("Proposed roadmap · not yet implemented")).toBeVisible();
    await expect(page.locator("#cs-future-work").getByText("Priority 01")).toBeVisible();
    await expect(page.locator("#cs-future-work [data-diagram-width]")).toBeAttached();
  });

  test("project window shows the new sections too", async ({ page }) => {
    await page.goto("/");
    await page.locator('[data-folder="tableau-visualization"]').scrollIntoViewIfNeeded();
    await page.locator('[data-folder="tableau-visualization"]').click();
    const dlg = page.getByRole("dialog");
    await expect(dlg.locator("#cs-exploration")).toBeAttached();
    await dlg.locator("#cs-future-work h2").scrollIntoViewIfNeeded();
    await expect(dlg.locator("#cs-future-work h2")).toBeInViewport();
  });
});

test.describe("toolkit", () => {
  test("areas, tools and project links work, and focus returns after the window closes", async ({ page }) => {
    await page.goto("/");
    const toolkit = page.locator("#toolkit");
    await toolkit.getByRole("tab", { name: /LLM & Retrieval/ }).click();
    await expect(toolkit.getByRole("tab", { name: /LLM & Retrieval/ })).toHaveAttribute("aria-selected", "true");
    await toolkit.getByRole("button", { name: /Gemini API/ }).click();
    const inspector = toolkit.locator("[aria-live=polite]").filter({ hasText: "Gemini API" });
    await expect(inspector.getByRole("link")).toHaveCount(3);
    const link = inspector.getByRole("link", { name: /Meogeobojo/ });
    await link.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page).toHaveURL(/\/projects\/meogeobojo$/);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(link).toBeFocused();
  });

  test("tools without a project say so honestly", async ({ page }) => {
    await page.goto("/");
    const toolkit = page.locator("#toolkit");
    await toolkit.getByRole("button", { name: /^Excel/ }).click();
    await expect(toolkit.getByText("Learned through coursework and training")).toBeVisible();
  });
});

test.describe("layout", () => {
  test("no horizontal overflow on the homepage or a case study", async ({ page }) => {
    for (const path of ["/", `/projects/${SLUG}`]) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });

  test("no section content wider than the viewport (catches clipped overflow)", async ({ page }) => {
    await page.goto("/");
    const wide = await page.evaluate(() => {
      const W = window.innerWidth;
      return [...document.querySelectorAll("#toolkit *, #journey *, #projects *, #about *")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          // ignore horizontally scrollable rows and their children
          return r.width > 0 && r.right > W + 1 && !el.closest("[role=tablist], [aria-label='Filter projects by category']");
        })
        .map((el) => `${el.tagName}.${String(el.className).slice(0, 40)}`)
        .slice(0, 5);
    });
    expect(wide).toEqual([]);
  });

  test("hero: the name is the visible heading and fits the first screen", async ({ page, isMobile }) => {
    await page.goto("/");
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toHaveCount(1);
    await expect(h1).toContainText("Erenza");
    await expect(h1).toBeInViewport();
    await expect(page.locator("#home").getByText(/Currently exploring multilingual AI systems, computer vision/)).toHaveCount(0);
    if (!isMobile) {
      const explore = page.locator("#home").getByRole("link", { name: /Explore my projects/ });
      await expect(explore).toBeInViewport();
      // the decorative wordmark must sit inside the viewport and never cover a button
      const r = await page.evaluate(() => {
        const wm = [...document.querySelectorAll("#home p[aria-hidden]")].map((e) => e.getBoundingClientRect()).find((b) => b.width > 0)!;
        const btns = [...document.querySelectorAll("#home a")].map((a) => a.getBoundingClientRect());
        return { bottom: wm.bottom, vh: innerHeight, overlap: btns.some((b) => b.bottom > wm.top + 8 && b.right > wm.left && b.left < wm.right) };
      });
      expect(r.bottom).toBeLessThanOrEqual(r.vh);
      expect(r.overlap).toBe(false);
    }
  });

  test("page background is pure white", async ({ page }) => {
    await page.goto("/");
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(255, 255, 255)");
    expect(await page.evaluate(() => getComputedStyle(document.getElementById("home")!).backgroundColor)).toBe("rgb(255, 255, 255)");
  });
});
