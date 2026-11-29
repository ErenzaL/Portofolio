// Dev utility: screenshot pages for visual review. Usage: node scripts/dev/shoot.mjs <outDir> <jobs.json>
import { chromium, devices } from "@playwright/test";
import fs from "node:fs";
const [out, jobsFile] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(jobsFile, "utf8"));
const b = await chromium.launch();
for (const j of jobs) {
  const ctx = await b.newContext(j.device ? { ...devices[j.device] } : { viewport: j.viewport ?? { width: 1440, height: 900 }, deviceScaleFactor: j.dpr ?? 1, reducedMotion: j.reducedMotion ?? "no-preference" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("PAGEERROR", j.name, e.message));
  p.on("console", (m) => m.type() === "error" && console.log("CONSOLE", j.name, m.text()));
  await p.goto("http://localhost:3124" + (j.path ?? "/"), { waitUntil: "networkidle" });
  if (j.css) await p.addStyleTag({ content: j.css });
  await p.waitForTimeout(j.wait ?? 1800);
  for (const step of j.steps ?? []) {
    if (step.mouse) await p.mouse.move(...step.mouse, { steps: 5 });
    if (step.click) await p.click(step.click);
    if (step.press) await p.keyboard.press(step.press);
    if (step.scroll !== undefined) await p.evaluate((y) => window.scrollTo(0, y), step.scroll);
    if (step.scrollTo) await p.locator(step.scrollTo).scrollIntoViewIfNeeded();
    if (step.evalScroll) await p.evaluate(([sel, y]) => document.querySelector(sel)?.scrollTo(0, y), step.evalScroll);
    await p.waitForTimeout(step.wait ?? 900);
    if (step.shot) await p.screenshot({ path: `${out}/${step.shot}.png`, fullPage: !!step.full });
  }
  await ctx.close();
}
await b.close();
