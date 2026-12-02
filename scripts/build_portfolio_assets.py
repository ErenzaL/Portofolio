#!/usr/bin/env python3
"""Build the portfolio's image assets from the original sources (read-only).

Sources are never modified. Every output is a resized, re-encoded WebP copy in
public/assets/, and content/asset-manifest.json records each file's real size
so the content layer never hard-codes image dimensions.

Usage:
  python scripts/build_portfolio_assets.py \
      --pdf path/to/portfolio.pdf \
      --chibi "../Character Profile/characters chibi" \
      --shots /path/to/downloaded/screenshots

Requires: pip install pymupdf pillow
"""
import argparse, json
from pathlib import Path

import pymupdf
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "assets"
MANIFEST = ROOT / "content" / "asset-manifest.json"  # public: sizes only
PROVENANCE = ROOT / "docs" / "internal" / "asset-provenance.json"  # private, git-ignored

# Embedded images in the portfolio PDF, selected by visual review: (page, xref) -> output.
# Excluded on purpose: certificates/score reports (personal data), group photos of other
# students, a desk photo whose monitor shows student ID photos, internship lab photos, and
# illustrative infographics whose numbers do not match the verified results.
PDF_IMAGES = {
    (1, 736): "about/portrait.webp",
    (3, 797): "about/campus.webp",
    (4, 72): "about/global-supporter.webp",
    (9, 111): "projects/industrial-ai/flow-original.webp",
    (12, 133): "projects/tableau/dashboard.webp",
    (13, 1199): "projects/ucf-crime/cover.webp",
    (14, 147): "projects/ucf-crime/dashboard.webp",
    (16, 170): "projects/ucf-crime/roc-curves.webp",
    (17, 177): "projects/ucf-crime/normal-example.webp",
    (18, 184): "projects/ucf-crime/anomaly-example.webp",
    (13, 1207): "projects/reposture/cover.webp",
    (19, 191): "projects/reposture/illustration.webp",
    (20, 1480): "projects/reposture/sample-good.webp",
    (20, 1483): "projects/reposture/sample-bad.webp",
    (20, 203): "projects/reposture/skeleton-good.webp",
    (20, 204): "projects/reposture/skeleton-bad.webp",
    (20, 208): "projects/reposture/diagram-conv.webp",
    (20, 209): "projects/reposture/diagram-residual.webp",
    (20, 210): "projects/reposture/diagram-classifier.webp",
    (21, 220): "projects/reposture/app.webp",
    (25, 260): "projects/electricity/pipeline-original.webp",
}

# Screenshots downloaded from public GitHub READMEs and captured from the live sites.
SHOTS = {
    "sch_hub-home.webp": "projects/sch-hub/home.webp",
    "sch_chat-answer.webp": "projects/sch-hub/chat-answer.webp",
    "sch_knowledge-center.webp": "projects/sch-hub/knowledge-center.webp",
    "sch_announcement-translated.webp": "projects/sch-hub/announcement-translated.webp",
    "sch_ai-office.webp": "projects/sch-hub/ai-office.webp",
    "sch_ai-office-visa-desk.webp": "projects/sch-hub/ai-office-visa-desk.webp",
    "sch_autotr-4-draft-for-review.png": "projects/sch-hub/translation-review.webp",
    "sch_autotr-6-student-indonesian.png": "projects/sch-hub/translation-approved.webp",
    "sch_monitoring-4-after-run.png": "projects/sch-hub/monitoring.webp",
    "live_schhub_mobile.png": "projects/sch-hub/mobile.webp",
    "live_meogeobojo_desktop.png": "projects/meogeobojo/desktop.webp",
    "live_meogeobojo_mobile.png": "projects/meogeobojo/mobile.webp",
    "live_meogeobojo_filters.png": "projects/meogeobojo/filters.webp",
    "live_meogeobojo_recommendation.png": "projects/meogeobojo/recommendation.webp",
    "live_meogeobojo_detail.png": "projects/meogeobojo/detail.webp",  # cropped above third-party review texts
    "live_meogeobojo_map.png": "projects/meogeobojo/map.webp",
    # From the author's own service-introduction deck (real captures: web and iOS simulator).
    "pdf_meogeobojo_game.png": "projects/meogeobojo/game.webp",
    "pdf_meogeobojo_chat_ios.png": "projects/meogeobojo/chat-ios.webp",
    "pdf_meogeobojo_conditions_ios.png": "projects/meogeobojo/conditions-ios.webp",
    # Missions tab, screenshot supplied by the author from her signed-in account (browser bar cropped).
    "live_meogeobojo_missions.png": "projects/meogeobojo/missions.webp",
    # Dully: real screenshots from the author's Dully portfolio deck.
    "dully_desktop.png": "projects/dully/desktop.webp",
    "dully_reminder.png": "projects/dully/reminder.webp",
    "dully_calendar-chat.png": "projects/dully/calendar-chat.webp",
    "dully_calendar-confirm.png": "projects/dully/calendar-confirm.webp",
    "dully_memory-chat.png": "projects/dully/memory-chat.webp",
    "dully_memory-list.png": "projects/dully/memory-list.webp",
    "dully_tasks-chat.png": "projects/dully/tasks-chat.webp",
    "dully_tasks-panel.png": "projects/dully/tasks-panel.webp",
    "dully_settings.png": "projects/dully/settings.webp",
    # Folder: desktop scene as background, and the app's own mascot (desktop/src/assets/assistant.png) as an animated layer.
    "dully_folder_bg.png": "projects/dully/folder-bg.webp",
    "dully_mascot.png": "projects/dully/mascot.webp",
    "live_benext_desktop.png": "projects/benext/desktop.webp",
    "live_benext_desktop_2.png": "projects/benext/desktop-2.webp",
    "live_benext_mobile.png": "projects/benext/mobile.webp",
    "live_benext_setup.png": "projects/benext/setup.webp",
    "live_benext_task.png": "projects/benext/task.webp",
    "live_benext_followup.png": "projects/benext/followup.webp",
    "live_benext_sim_m1.png": "projects/benext/sim-m1.webp",
    "live_benext_sim_m2.png": "projects/benext/sim-m2.webp",
    "live_benext_sim_m3.png": "projects/benext/sim-m3.webp",
    "live_benext_scoring.png": "projects/benext/scoring.webp",
    "live_benext_report.png": "projects/benext/report.webp",
    "reposture_readme.png": "projects/reposture/skeleton-samples.webp",
    "../covers/har-cover.png": "projects/har/cover.webp",
    "../covers/electricity-cover.png": "projects/electricity/cover.webp",
}

# Real crops of individual dashboard components (percent boxes of the original
# screenshot), upscaled 2x for display. Nothing is redrawn.
CROPS = {
    "projects/tableau/dashboard.webp": {
        "projects/tableau/crop-ranking.webp": (0, 8, 43, 31),
        "projects/tableau/crop-map.webp": (42, 8, 36, 43),
        "projects/tableau/crop-bump.webp": (0, 39, 41, 56),
        "projects/tableau/crop-visa-share.webp": (42, 51, 36, 16),
        "projects/tableau/crop-student-visas.webp": (42, 68, 46, 26),
        "projects/tableau/crop-filters.webp": (77, 10, 16, 64),
    }
}

CHIBI = {1: "laptop", 2: "running", 3: "waving", 4: "traveling", 5: "reading", 6: "coffee", 7: "coding", 8: "celebrating"}

MAX_W = 1600


def save(im: Image.Image, rel: str, max_w=MAX_W, q=84):
    dst = OUT / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    if im.mode not in ("RGB", "RGBA"):
        im = im.convert("RGBA" if "A" in im.getbands() else "RGB")
    im.save(dst, "WEBP", quality=q, method=6)
    return f"/assets/{rel}", im.size


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pdf", required=True, type=Path)
    ap.add_argument("--chibi", required=True, type=Path)
    ap.add_argument("--shots", required=True, type=Path)
    a = ap.parse_args()
    manifest = {}

    doc = pymupdf.open(a.pdf)
    smasks = {x[0]: x[1] for pg in doc for x in pg.get_images(full=True)}
    for (page, xref), rel in PDF_IMAGES.items():
        pix = pymupdf.Pixmap(doc, xref)
        if pix.n - pix.alpha > 3:
            pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
        if smasks.get(xref):  # transparency stored as a separate soft mask
            pix = pymupdf.Pixmap(pix, pymupdf.Pixmap(doc, smasks[xref]))
        im = Image.frombytes("RGBA" if pix.alpha else "RGB", (pix.width, pix.height), pix.samples)
        p, (w, h) = save(im, rel)
        manifest[p] = {"width": w, "height": h, "source": f"{a.pdf.name} p{page} xref {xref}"}

    for src, rel in SHOTS.items():
        f = a.shots / src
        if not f.exists():
            print("missing", f)
            continue
        p, (w, h) = save(Image.open(f), rel)
        manifest[p] = {"width": w, "height": h, "source": src}

    for src, crops in CROPS.items():
        base = Image.open(OUT / src).convert("RGB")
        W, H = base.size
        for rel, (x, y, w, h) in crops.items():
            box = (round(W * x / 100), round(H * y / 100), round(W * (x + w) / 100), round(H * (y + h) / 100))
            c = base.crop(box)
            c = c.resize((c.width * 2, c.height * 2), Image.LANCZOS)
            p, (cw, ch) = save(c, rel, q=90)
            manifest[p] = {"width": cw, "height": ch, "source": f"crop of {src} {box}"}

    for f in sorted(a.chibi.glob("*.png")):
        n = int(f.stem.split("-")[-1])
        p, (w, h) = save(Image.open(f), f"chibi/{CHIBI[n]}.webp", max_w=560, q=86)
        manifest[p] = {"width": w, "height": h, "source": f"characters chibi/{f.name}"}

    MANIFEST.write_text(json.dumps({k: {"width": v["width"], "height": v["height"]} for k, v in sorted(manifest.items())}, indent=1))
    PROVENANCE.parent.mkdir(parents=True, exist_ok=True)
    PROVENANCE.write_text(json.dumps({k: v["source"] for k, v in sorted(manifest.items())}, indent=1, ensure_ascii=False))
    total = sum((OUT / k.removeprefix("/assets/")).stat().st_size for k in manifest)
    print(f"{len(manifest)} assets, {total / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
