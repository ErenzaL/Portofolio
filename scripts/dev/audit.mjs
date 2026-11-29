// Dev utility: automated layout audit of every case study at three widths.
import { chromium } from "@playwright/test";
const OUT = process.argv[2];
const slugs = ["sch-international-student-hub", "meogeobojo", "benext", "ucf-crime", "reposture", "electricity-forecasting", "human-activity-recognition", "tableau-visualization", "industrial-ai-monitoring"];
const views = { desktop: { width: 1440, height: 900 }, tablet: { width: 834, height: 1112 }, mobile: { width: 390, height: 844 } };
const b = await chromium.launch();
for (const [vn, vp] of Object.entries(views)) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: vn === "mobile", isMobile: vn === "mobile" });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  for (const s of slugs) {
    await p.goto(`http://localhost:3124/${process.env.LOCALE ?? "en"}/projects/${s}`, { waitUntil: "networkidle" });
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } scrollTo(0, 0); });
    await p.waitForLoadState("networkidle");
    const r = await p.evaluate(() => {
      const W = innerWidth;
      const overflow = document.documentElement.scrollWidth - W;
      const wide = [...document.querySelectorAll("main *")].filter((el) => {
        const b = el.getBoundingClientRect();
        if (b.width === 0 || b.right <= W + 1) return false;
        return !el.closest(".overflow-x-auto, [role=tablist], nav, [style*='scale(']");
      }).map((el) => el.tagName + "." + String(el.className).slice(0, 30)).slice(0, 3);
      const imgs = [...document.querySelectorAll("main img")].filter((i) => i.complete && i.naturalWidth).map((i) => {
        const fit = getComputedStyle(i).objectFit;
        const rr = i.clientWidth / i.clientHeight, nr = i.naturalWidth / i.naturalHeight;
        return fit === "cover" || fit === "contain" ? 0 : Math.abs(rr - nr) / nr;
      });
      const distorted = imgs.filter((d) => d > 0.03).length;
      const broken = [...document.querySelectorAll("main img")].filter((i) => i.complete && !i.naturalWidth).length;
      const anchors = [...document.querySelectorAll('a[href^="#"]')].filter((a) => !document.getElementById(a.getAttribute("href").slice(1))).length;
      const hashLinks = [...document.querySelectorAll('a[href="#"]')].length;
      return { overflow, wide, distorted, broken, anchors, hashLinks, height: document.body.scrollHeight };
    });
    const bad = r.overflow > 0 || r.wide.length || r.distorted || r.broken || r.anchors || r.hashLinks;
    console.log(`${vn.padEnd(7)} ${s.padEnd(30)} ${bad ? "ISSUES" : "ok"} ${JSON.stringify(r)}`);
    if (OUT) await p.screenshot({ path: `${OUT}/${vn}_${s}.png`, fullPage: true });
  }
  if (errors.length) console.log("errors:", [...new Set(errors)].slice(0, 5));
  await ctx.close();
}
await b.close();
