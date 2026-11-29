// Generates typographic project covers from verified facts only (no illustrative numbers).
// Usage: node scripts/dev/covers.mjs  (writes PNGs to assets-src/covers/)
import { chromium } from "@playwright/test";
import fs from "node:fs";

const covers = {
  "har-cover": {
    tone: "#556575",
    kicker: "Human Activity Recognition · subject-wise evaluation",
    big: "92.0%",
    bigLabel: "test accuracy · soft-voting ensemble",
    side: [["91.1% ± 2.6%", "Group K-Fold accuracy"], ["26", "features selected from 56"], ["75", "test samples from unseen people"]],
    chips: ["Walking", "Jogging", "Sitting", "Standing", "Upstairs", "Downstairs"],
    foot: "24 people · 50 Hz device-motion signals · Random Forest + XGBoost + LightGBM",
  },
  "electricity-cover": {
    tone: "#5b6339",
    kicker: "DACON 2025 · hourly power-consumption forecasting",
    big: "6.24%",
    bigLabel: "SMAPE · ensemble / stacking",
    side: [["100", "buildings"], ["10", "building types"], ["Hourly", "consumption, Jun – Aug 2024"]],
    chips: ["Department store", "Commercial", "Hotel", "School", "Hospital", "Apartment", "Research", "IDC", "Public", "Other"],
    foot: "Weather comfort indices · cyclical time features · per-building-type models",
  },
};

const page = (c) => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;600;700&family=IBM+Plex+Mono:wght@400;500&family=Space+Grotesk:wght@500&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}body{width:1600px;height:1000px;background:#fff;font-family:'Instrument Sans';color:#171717;position:relative;overflow:hidden}
.grid{position:absolute;inset:0;background-image:linear-gradient(#f0f0f0 1px,transparent 1px),linear-gradient(90deg,#f0f0f0 1px,transparent 1px);background-size:80px 80px}
.wrap{position:absolute;inset:90px 100px;display:grid;grid-template-columns:1.25fr 1fr;gap:80px}
.k{font-family:'IBM Plex Mono';font-size:22px;letter-spacing:.06em;text-transform:uppercase;color:${c.tone}}
.big{font-family:'Space Grotesk';font-weight:500;font-size:250px;line-height:.9;letter-spacing:-.04em;color:${c.tone};margin-top:70px}
.bl{font-family:'IBM Plex Mono';font-size:24px;color:#737373;margin-top:26px}
.side{align-self:center;border-left:2px solid #e5e5e5;padding-left:56px;display:flex;flex-direction:column;gap:44px;margin-top:60px}
.sv{font-family:'Space Grotesk';font-weight:500;font-size:60px;letter-spacing:-.03em;line-height:1}
.sl{font-family:'IBM Plex Mono';font-size:20px;color:#737373;margin-top:10px}
.chips{position:absolute;left:100px;right:100px;bottom:150px;display:flex;flex-wrap:wrap;gap:12px}
.chip{font-family:'IBM Plex Mono';font-size:21px;border:1.5px solid #e5e5e5;border-radius:999px;padding:8px 18px;background:#fff;color:#404040}
.chip:before{content:'';display:inline-block;width:10px;height:10px;border-radius:50%;background:${c.tone};margin-right:10px;vertical-align:middle}
.foot{position:absolute;left:100px;right:100px;bottom:80px;font-family:'IBM Plex Mono';font-size:20px;color:#8a8a8a}
.bar{position:absolute;left:0;right:0;top:0;height:14px;background:${c.tone}}
</style></head><body><div class="grid"></div><div class="bar"></div>
<div class="wrap"><div><div class="k">${c.kicker}</div><div class="big">${c.big}</div><div class="bl">${c.bigLabel}</div></div>
<div class="side">${c.side.map(([v, l]) => `<div><div class="sv">${v}</div><div class="sl">${l}</div></div>`).join("")}</div></div>
<div class="chips">${c.chips.map((x) => `<span class="chip">${x}</span>`).join("")}</div><div class="foot">${c.foot}</div></body></html>`;

fs.mkdirSync("assets-src/covers", { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
for (const [name, c] of Object.entries(covers)) {
  await p.setContent(page(c), { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `assets-src/covers/${name}.png` });
  console.log("wrote", name);
}
await b.close();
