/**
 * Content translation tooling.
 *
 *   npm run i18n:extract            snapshot English text  -> content/i18n/en/<file>.json
 *   npm run i18n:check              validate every locale   (exit 1 on errors)
 *   npm run i18n:check -- id sch-international-student-hub   one locale / one file
 *
 * Translations live in content/i18n/<locale>/<file>.json as { path: text }.
 * <file> is "site" or a project slug. UI strings live in messages/<locale>.json
 * and are checked here too (same keys in every locale).
 */
import fs from "node:fs";
import path from "node:path";
import { projects } from "../content/projects";
import { site } from "../content/site";
import { collectText, type Dict } from "../content/localize";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIR = path.join(ROOT, "content", "i18n");
const LOCALES = ["id", "ko"] as const;

/** Names that must survive translation unchanged. */
const PROTECTED = [
  "FastAPI", "Next.js", "Supabase", "pgvector", "Gemini", "TranslateGemma 12B", "Ollama", "PyTorch", "TensorFlow",
  "Keras", "ResNet50", "MediaPipe", "OpenCV", "XGBoost", "LightGBM", "Flutter", "React", "Tableau",
  "GitHub Actions", "Render", "RE:POSTURE", "BeNext", "Meogeobojo", "UCF-Crime", "I3D", "C3D", "RAG", "MRR",
  "ROC-AUC", "PR-AUC", "SMAPE", "TOPIK", "TOEIC", "GKS-UIC", "PERPIKA", "Python", "multilingual-e5-small",
  "mMiniLM", "Riverpod", "Edge Function", "DACON", "RTX 4070", "Power BI", "DataCamp", "Coursera",
];

/**
 * Keys whose translation is meant to stay identical to English: proper names (companies,
 * official programme and course titles, the product name), dates written the same way in
 * the target language, and diagram labels made only of technology names, model acronyms
 * or terms the translation keeps in English on purpose (e.g. "skeleton", "confidence"
 * throughout the Indonesian RE:POSTURE page).
 * Only the "identical to English" and "no Hangul" warnings are skipped, and only while the
 * translation still equals the English exactly. Every other check still runs.
 */
const SAME_AS_ENGLISH: Record<string, Partial<Record<(typeof LOCALES)[number], string[]>>> = {
  site: {
    id: [
      "profile/study/program", "about/highlights/gpa/context", "about/highlights/english/context",
      "scholarships/0/title", "training/0", "training/2", "experience/0/org", "experience/1/period",
      "experience/2/org", "skills/ml/group", "journey/0/where", "journey/1/title", "journey/3/title", "journey/5/when",
    ],
    ko: ["training/0", "experience/2/org"],
  },
  "sch-international-student-hub": {
    id: [
      "title", "sections/system-design/blocks/0/nodes/web/detail", "sections/system-design/blocks/0/nodes/db/detail",
      "sections/implementation/blocks/1/steps/0/detail", "sections/implementation/blocks/3/steps/6/detail",
    ],
    ko: ["title", "sections/system-design/blocks/0/nodes/web/detail"],
  },
  meogeobojo: { id: ["sections/system-design/blocks/0/nodes/app/detail"] },
  dully: {
    id: ["sections/system-design/blocks/0/layers/app/label", "sections/system-design/blocks/0/nodes/caldb/detail"],
    ko: ["sections/system-design/blocks/0/layers/app/label", "sections/system-design/blocks/0/nodes/caldb/detail"],
  },
  "ucf-crime": { id: ["sections/experiments/blocks/0/rows/0/detail"] },
  reposture: { id: ["sections/system-design/blocks/0/nodes/pose/detail", "sections/system-design/blocks/0/edges/cls>ui/label"] },
  "human-activity-recognition": {
    id: ["sections/experiments/blocks/0/rows/3/detail"],
    ko: ["sections/experiments/blocks/0/rows/3/detail"],
  },
};

export function sources(): Record<string, Dict> {
  const out: Record<string, Dict> = { site: collectText(site) };
  for (const p of projects) out[p.slug] = collectText(p);
  return out;
}

const read = (f: string): Dict | null => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null);
const numbers = (s: string) => (s.match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) => n.replace(/[.,]$/, ""));
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

export interface Issue {
  level: "error" | "warn";
  locale: string;
  file: string;
  key: string;
  msg: string;
}

export function checkEntry(locale: string, en: string, tr: string): string[] {
  const errs: string[] = [];
  if (!tr.trim()) return ["empty translation"];
  const trNums = new Set(numbers(tr));
  for (const n of numbers(en)) if (!trNums.has(n)) errs.push(`number "${n}" missing`);
  for (const term of PROTECTED) {
    const re = new RegExp(`(^|[^A-Za-z])${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^A-Za-z])`);
    if (re.test(en) && !tr.includes(term)) errs.push(`name "${term}" missing`);
  }
  for (const [name, re] of [["bold", /\*\*/g], ["code", /`/g], ["link", /\]\(/g]] as const)
    if (count(en, re) !== count(tr, re)) errs.push(`${name} markup differs`);
  return errs;
}

export function check(only?: { locale?: string; file?: string }): Issue[] {
  const issues: Issue[] = [];
  const src = sources();
  for (const [file, en] of Object.entries(src)) {
    if (only?.file && only.file !== file) continue;
    const snap = read(path.join(DIR, "en", `${file}.json`));
    if (!snap) issues.push({ level: "error", locale: "en", file, key: "*", msg: "no English snapshot — run npm run i18n:extract" });
    for (const locale of LOCALES) {
      if (only?.locale && only.locale !== locale) continue;
      const tr = read(path.join(DIR, locale, `${file}.json`));
      if (!tr) {
        issues.push({ level: "error", locale, file, key: "*", msg: "translation file missing" });
        continue;
      }
      for (const [key, text] of Object.entries(en)) {
        if (snap && snap[key] !== undefined && snap[key] !== text)
          issues.push({ level: "error", locale, file, key, msg: "English changed since translation — update this key, then run i18n:extract" });
        if (!(key in tr)) {
          issues.push({ level: "error", locale, file, key, msg: "missing" });
          continue;
        }
        for (const e of checkEntry(locale, text, tr[key])) issues.push({ level: "error", locale, file, key, msg: e });
        const words = text.split(/\s+/).length;
        if (tr[key] === text && SAME_AS_ENGLISH[file]?.[locale]?.includes(key)) continue;
        if (words >= 4 && tr[key] === text) issues.push({ level: "warn", locale, file, key, msg: "identical to English" });
        if (locale === "ko" && words >= 4 && !/[가-힣]/.test(tr[key])) issues.push({ level: "warn", locale, file, key, msg: "no Hangul" });
      }
      for (const key of SAME_AS_ENGLISH[file]?.[locale] ?? [])
        if (!(key in en)) issues.push({ level: "warn", locale, file, key, msg: "SAME_AS_ENGLISH entry for a key that no longer exists" });
      for (const key of Object.keys(tr)) {
        if (key in en) continue;
        // Optional localised screenshot: "<image path>/src": "/assets/…"
        if (key.endsWith("/src")) {
          const f = path.join(ROOT, "public", tr[key]);
          if (!tr[key].startsWith("/assets/") || !fs.existsSync(f)) issues.push({ level: "error", locale, file, key, msg: "localised image not found in public/assets" });
          continue;
        }
        issues.push({ level: "error", locale, file, key, msg: "unknown key (stale?)" });
      }
    }
  }
  // UI messages: same key tree in every locale
  const flat = (o: unknown, p = ""): string[] =>
    o && typeof o === "object" ? Object.entries(o).flatMap(([k, v]) => flat(v, p ? `${p}.${k}` : k)) : [p];
  const msg = (l: string) => read(path.join(ROOT, "messages", `${l}.json`));
  const enKeys = new Set(flat(msg("en")));
  for (const locale of LOCALES) {
    if (only?.file) break;
    const m = msg(locale);
    if (!m) continue;
    const keys = new Set(flat(m));
    for (const k of enKeys) if (!keys.has(k)) issues.push({ level: "error", locale, file: "messages", key: k, msg: "missing" });
    for (const k of keys) if (!enKeys.has(k)) issues.push({ level: "error", locale, file: "messages", key: k, msg: "unknown key" });
  }
  return issues;
}

function main() {
  const [cmd, locale, file] = process.argv.slice(2);
  if (cmd === "extract") {
    fs.mkdirSync(path.join(DIR, "en"), { recursive: true });
    for (const [f, dict] of Object.entries(sources())) fs.writeFileSync(path.join(DIR, "en", `${f}.json`), JSON.stringify(dict, null, 2) + "\n");
    console.log("English snapshots written to content/i18n/en/");
    return;
  }
  if (cmd === "check") {
    const issues = check({ locale: locale || undefined, file: file || undefined });
    const errors = issues.filter((i) => i.level === "error");
    for (const i of issues) console.log(`${i.level === "error" ? "ERROR" : "warn "} ${i.locale}/${i.file} ${i.key}: ${i.msg}`);
    console.log(`\n${errors.length} errors, ${issues.length - errors.length} warnings`);
    process.exit(errors.length ? 1 : 0);
  }
  console.log("usage: tsx scripts/i18n.ts extract | check [locale] [file]");
}

if (process.argv[1] && import.meta.filename === path.resolve(process.argv[1])) main();
