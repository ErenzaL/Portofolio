import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { MotionGraph } from "../src/lib/character/motion";
import type { CharacterManifest } from "../src/lib/character/manifest";

const manifest: CharacterManifest = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../public/character/manifest.json"), "utf8"),
);
const graph = new MotionGraph(manifest);
const pose = (f: number) => manifest.poses[f];
const CHAR = "[data-mode]";

async function ready(page: Page) {
  const t0 = Date.now();
  await page.goto("/");
  await expect(page.locator(CHAR)).toHaveAttribute("data-ready", "true", { timeout: 15_000 });
  if ((page.viewportSize()?.width ?? 0) > 800) await page.mouse.move(640, 300); // known pointer start (desktop)
  return Date.now() - t0;
}

/** Eye position of the character on screen. */
async function eyes(page: Page) {
  const box = (await page.locator(CHAR).boundingBox())!;
  return { x: box.x + manifest.eyeAnchor.x * box.width, y: box.y + manifest.eyeAnchor.y * box.height, box };
}

async function settle(page: Page) {
  await page.waitForTimeout(150); // let the input reach the animation loop first
  await expect(page.locator(CHAR)).toHaveAttribute("data-state", "idle", { timeout: 8_000 });
  return Number(await page.locator(CHAR).getAttribute("data-frame"));
}

/** Record every frame drawn (via the data-frame attribute) while `fn` runs. */
async function recordFrames(page: Page, fn: () => Promise<void>) {
  await page.evaluate(() => {
    const el = document.querySelector("[data-mode]")!;
    (window as unknown as { __frames: number[] }).__frames = [Number(el.getAttribute("data-frame"))];
    new MutationObserver(() => (window as unknown as { __frames: number[] }).__frames.push(Number(el.getAttribute("data-frame")))).observe(el, {
      attributes: true,
      attributeFilter: ["data-frame"],
    });
  });
  await fn();
  return (await page.evaluate(() => (window as unknown as { __frames: number[] }).__frames)) as number[];
}

test.describe("desktop pointer", () => {
  test.skip(({ isMobile }) => isMobile, "desktop only");

  test("loads quickly and renders a transparent character", async ({ page }) => {
    const ms = await ready(page);
    console.log(`  time to interactive character: ${ms} ms`);
    expect(ms).toBeLessThan(5000);
    // Wait until all frames have streamed in.
    await expect(page.locator(CHAR)).toHaveAttribute("data-loaded", String(manifest.frameCount), { timeout: 20_000 });
    const px = await page.evaluate(() => {
      const c = document.querySelector("canvas")!;
      const g = c.getContext("2d")!;
      const at = (x: number, y: number) => g.getImageData(Math.round(x * c.width), Math.round(y * c.height), 1, 1).data[3];
      return { corner: at(0.02, 0.02), side: at(0.02, 0.5), face: at(0.5, 0.3), hair: at(0.33, 0.2), blazer: at(0.12, 0.8) };
    });
    expect(px.corner).toBe(0); // background removed
    expect(px.side).toBe(0);
    expect(px.face).toBe(255); // character opaque
    expect(px.hair).toBe(255); // black hair kept
    expect(px.blazer).toBe(255); // black blazer kept
  });

  test("head follows the cursor in all directions", async ({ page }) => {
    await ready(page);
    await expect(page.locator(CHAR)).toHaveAttribute("data-loaded", String(manifest.frameCount), { timeout: 20_000 });
    const { x, y } = await eyes(page);
    const vw = page.viewportSize()!.width;
    const vh = page.viewportSize()!.height;
    const cases: [string, number, number, (p: number[]) => boolean][] = [
      ["left", 10, y, ([yy]) => yy < -0.3],
      ["right", vw - 10, y, ([yy]) => yy > 0.3],
      ["upper-left", 10, 5, ([yy, pp]) => yy < -0.3 && pp < -0.4],
      ["lower-left", 10, vh - 5, ([yy, pp]) => yy < -0.3 && pp > 0.4],
      ["upper-right", vw - 10, 5, ([yy, pp]) => yy > 0.3 && pp < -0.4],
      ["lower-right", vw - 10, vh - 5, ([yy, pp]) => yy > 0.3 && pp > 0.4],
      ["at the eyes", x, y, () => true],
    ];
    for (const [name, px, py, ok] of cases) {
      await page.mouse.move(px, py, { steps: 8 });
      const f = await settle(page);
      console.log(`  ${name.padEnd(12)} -> frame ${f} pose ${pose(f)}`);
      expect(ok(pose(f)), `${name}: frame ${f} pose ${pose(f)}`).toBe(true);
    }
    const f = await settle(page);
    expect(manifest.restFrames, "cursor on the eyes = eye contact").toContain(f);
  });

  test("no jumps between unrelated head positions", async ({ page }) => {
    await ready(page);
    await expect(page.locator(CHAR)).toHaveAttribute("data-loaded", String(manifest.frameCount), { timeout: 20_000 });
    const vw = page.viewportSize()!.width;
    const vh = page.viewportSize()!.height;
    await page.mouse.move(10, 5);
    await settle(page);
    // Teleport the cursor to the opposite corner: the head must travel, not cut.
    const frames = await recordFrames(page, async () => {
      await page.mouse.move(vw - 10, vh - 5);
      await settle(page);
      await page.mouse.move(10, vh / 2);
      await settle(page);
    });
    let worst = 0;
    for (let i = 1; i < frames.length; i++) worst = Math.max(worst, graph.from(frames[i - 1]).dist[frames[i]]);
    console.log(`  ${frames.length} frames drawn, largest single-step graph distance ${worst.toFixed(2)}`);
    expect(frames.length).toBeGreaterThan(20);
    // At max speed (150 units/s, dt ≤ 34 ms) one tick moves ≤ 5.1 units, plus at
    // most one edge because the recorded frame is the start of the current edge.
    // A cut from upper-left to lower-right would be ~100 units.
    const maxEdge = Math.max(...manifest.stepCost, ...manifest.shortcuts.map((s) => s[2]));
    expect(worst).toBeLessThan(5.1 + maxEdge);
  });

  test("returns to neutral when the pointer leaves", async ({ page }) => {
    await ready(page);
    await page.mouse.move(5, 5, { steps: 4 });
    const away = await settle(page);
    expect(manifest.restFrames).not.toContain(away);
    await page.evaluate(() =>
      document.documentElement.dispatchEvent(new MouseEvent("mouseout", { bubbles: true, relatedTarget: null })),
    );
    const back = await settle(page);
    expect(manifest.restFrames).toContain(back);
  });

  test("memory: decoded frames stay within budget", async ({ page }) => {
    await ready(page);
    await expect(page.locator(CHAR)).toHaveAttribute("data-loaded", String(manifest.frameCount), { timeout: 20_000 });
    const vw = page.viewportSize()!.width;
    for (const [x, y] of [[5, 5], [vw - 5, 795], [5, 795], [vw - 5, 5], [640, 300]]) {
      await page.mouse.move(x, y);
      await settle(page);
    }
    const decoded = Number(await page.locator(CHAR).getAttribute("data-decoded"));
    const tier = await page.locator(CHAR).getAttribute("data-tier");
    console.log(`  tier ${tier}, decoded frames in memory: ${decoded}`);
    expect(decoded).toBeLessThanOrEqual(tier === "lg" ? 40 : 80);
  });
});

test.describe("reduced motion", () => {
  test.skip(({ isMobile }) => isMobile, "desktop only");
  test.use({ reducedMotion: "reduce" });

  test("shows the static neutral pose and downloads no frames", async ({ page }) => {
    const frameRequests: string[] = [];
    page.on("request", (r) => /\/character\/(lg|sm)\/f(?!000)/.test(r.url()) && frameRequests.push(r.url()));
    await page.goto("/");
    await expect(page.locator(CHAR)).toHaveAttribute("data-mode", "static");
    await page.mouse.move(5, 5);
    await page.waitForTimeout(800);
    await expect(page.locator(`${CHAR} img`)).toBeVisible();
    expect(frameRequests, "no animation frames fetched").toHaveLength(0);
  });
});

test.describe("touch devices", () => {
  test.skip(({ isMobile }) => !isMobile, "mobile only");

  test("follows a touch and returns to neutral after release", async ({ page }) => {
    await ready(page);
    const { box } = await eyes(page);
    const vw = page.viewportSize()!.width;
    // A touch on the far left, level with the character's face.
    const ty = box.y + box.height * 0.3;
    // Real touch input (touchstart + touchend). The character turns towards the
    // touch, holds briefly, then returns to neutral.
    const goals: number[] = [];
    await page.touchscreen.tap(2, ty);
    for (let i = 0; i < 8; i++) {
      goals.push(Number(await page.locator(CHAR).getAttribute("data-goal")));
      await page.waitForTimeout(80);
    }
    const g = goals.find((f) => pose(f)[0] < -0.2);
    console.log(`  touch left -> goal frames ${[...new Set(goals)].join(",")} (viewport ${vw}px)`);
    expect(g, "turned towards the touch").toBeDefined();
    await page.waitForTimeout(1000);
    const back = await settle(page);
    expect(manifest.restFrames).toContain(back);
    const tier = await page.locator(CHAR).getAttribute("data-tier");
    console.log(`  mobile tier: ${tier}`);
  });

  test("character fits the viewport without horizontal scroll", async ({ page }) => {
    await ready(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
