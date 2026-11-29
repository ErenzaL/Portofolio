#!/usr/bin/env python3
"""Asset pipeline: character-motion video -> transparent WebP frames + manifest.

Usage:
  python process_frames.py --video "../../Character Profile/main.mp4" --out ../public/character

Requires: ffmpeg + cwebp on PATH, and `pip install -r requirements.txt`.
The source video is only read, never modified.
"""
import argparse, json, subprocess, tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from matte import matte

CROP_X0, CROP_X1 = 336, 1008      # character spans x 362..984 in the 1344-wide video
HEAD = (104, 574, 0, 380)         # head region in *cropped* coords (x0, x1, y0, y1)
SIZES = {"lg": 1.0, "sm": 0.5}

# --- Refinements from visual inspection of the contact sheets -------------
# Frames where the head is still frontal but the *eyes* glance sideways. The
# skin-centroid measure cannot see this, so we assign a small gaze yaw: a
# cursor slightly off-centre then produces an eyes-only glance first.
GAZE_YAW = {range(18, 28): 0.22, range(139, 146): -0.2}
# Frames with true eye contact; the pose the character returns to.
REST_FRAMES = [*range(0, 16), *range(130, 138), *range(229, 243)]
# Canonical directions (screen space: +yaw = viewer's right, +pitch = down).
DIRECTIONS = {"left": (-0.5, 0), "lowerLeft": (-0.8, 1), "upperLeft": (-0.8, -1),
              "right": (0.55, 0.1), "lowerRight": (1, 1), "upperRight": (0.6, -1)}
WEBP_Q = {"lg": 80, "sm": 78}


def extract(video: Path, dst: Path):
    subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-start_number", "0",
                    "-pix_fmt", "rgb24", str(dst / "f%03d.png")], check=True)


def process_one(args):
    i, raw_dir, out_dir, tmp_dir = args
    rgb = np.asarray(Image.open(raw_dir / f"f{i:03d}.png"))[:, CROP_X0:CROP_X1]
    rgba = matte(rgb)
    im = Image.fromarray(rgba, "RGBA")
    feats = pose_features(rgb)
    for tier, s in SIZES.items():
        t = im if s == 1 else im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        png = tmp_dir / f"{tier}_{i:03d}.png"
        t.save(png)
        subprocess.run(["cwebp", "-quiet", "-q", str(WEBP_Q[tier]), "-alpha_q", "90",
                        "-alpha_filter", "best", "-m", "6", "-sharp_yuv", "-af",
                        str(png), "-o", str(out_dir / tier / f"f{i:03d}.webp")], check=True)
        png.unlink()
    # head thumbnail (premultiplied luminance) for the similarity graph
    x0, x1, y0, y1 = HEAD
    h = rgba[y0:y1, x0:x1].astype(np.float32)
    lum = (h[..., :3].mean(-1) * h[..., 3] / 255.0)
    thumb = np.asarray(Image.fromarray(lum.astype(np.uint8)).resize((94, 76), Image.BILINEAR), np.float32)
    return i, feats, thumb, float(rgba[..., 3].mean())


def pose_features(rgb):
    """Face-skin centroid and lip centroid inside the head region."""
    x0, x1, y0, y1 = HEAD
    a = rgb[y0:y1, x0:x1].astype(np.int16)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    skin = (R > 150) & (G > 100) & (R - G > 8) & (R - G < 70) & (R >= B)
    lab, n = ndi.label(skin)
    sizes = ndi.sum(skin, lab, range(1, n + 1))
    face = lab == (1 + int(np.argmax(sizes)))
    filled = ndi.binary_fill_holes(ndi.binary_closing(face, iterations=3))
    lips = (R > 140) & (R - G > 65) & (R - B > 45) & filled
    fy, fx = np.where(face)
    ly, lx = np.where(lips)
    return dict(fx=fx.mean() + x0, fy=fy.mean() + y0, lx=lx.mean() + x0, ly=ly.mean() + y0)


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def build_poses(feats, n_neutral=16):
    fx = ndi.median_filter(np.array([f["fx"] for f in feats]), 5, mode="nearest")
    fy = ndi.median_filter(np.array([f["fy"] for f in feats]), 5, mode="nearest")
    ly = ndi.median_filter(np.array([f["ly"] for f in feats]), 5, mode="nearest")
    fx = ndi.gaussian_filter1d(fx, 1.2); fy = ndi.gaussian_filter1d(fy, 1.2); ly = ndi.gaussian_filter1d(ly, 1.2)
    yaw = fx - fx[:n_neutral].mean()
    pitch = 0.5 * (fy - fy[:n_neutral].mean()) + 0.5 * (ly - ly[:n_neutral].mean())
    yaw_n = np.where(yaw < 0, yaw / -yaw.min(), yaw / yaw.max())
    # pitch range differs per side (upper-right is subtler than upper-left in the
    # source), so calibrate each quadrant to reach +/-1, blended by |yaw|.
    pn = np.empty_like(pitch)
    g = np.abs(pitch).max()
    for i, (y, p) in enumerate(zip(yaw_n, pitch)):
        side = (yaw_n * np.sign(y) > 0.25) & (np.sign(pitch) == np.sign(p))
        q = np.abs(pitch[side]).max() if side.any() else g
        w = smoothstep(0.15, 0.6, abs(y))
        pn[i] = p / ((1 - w) * g + w * q)
    pn = np.where(np.abs(pn) < 0.06, 0, pn)
    yaw_n = np.where(np.abs(yaw_n) < 0.06, 0, yaw_n)
    return np.round(yaw_n, 3), np.round(np.clip(pn, -1, 1), 3)


def build_graph(thumbs):
    T = np.stack(thumbs).reshape(len(thumbs), -1)
    n = len(T)
    D = np.abs(T[:, None, :] - T[None, :, :]).mean(-1)
    adj = np.array([D[i, i + 1] for i in range(n - 1)])
    # A shortcut ("loop closure") joins two frames far apart in time that look
    # no more different than one ordinary step along the timeline (e.g. the three
    # neutral holds at the start, middle and end of the clip).
    thr = 1.5 * float(np.median(adj))
    edges = []
    for i in range(n):
        for j in range(i + 9, n):
            if D[i, j] <= thr:
                edges.append([i, j, round(float(D[i, j] / np.median(adj)), 3)])
    # prune: keep at most 6 shortcut edges per node (most similar first)
    edges.sort(key=lambda e: e[2])
    deg = np.zeros(n, int); kept = []
    for e in edges:
        if deg[e[0]] < 6 and deg[e[1]] < 6:
            kept.append(e); deg[e[0]] += 1; deg[e[1]] += 1
    step = [round(float(d / np.median(adj)), 3) for d in adj]
    return step, kept, thr, D


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True, type=Path)
    ap.add_argument("--out", required=True, type=Path)
    args = ap.parse_args()
    out = args.out.resolve()
    for t in SIZES:
        (out / t).mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        td = Path(td); raw = td / "raw"; raw.mkdir(); tmp = td / "tmp"; tmp.mkdir()
        extract(args.video.resolve(), raw)
        n = len(list(raw.glob("f*.png")))
        with ProcessPoolExecutor() as ex:
            res = sorted(ex.map(process_one, [(i, raw, out, tmp) for i in range(n)]))
    feats = [r[1] for r in res]; thumbs = [r[2] for r in res]
    yaw, pitch = build_poses(feats)
    for r, v in GAZE_YAW.items():
        for i in r:
            yaw[i] = v
    P = np.stack([yaw, pitch], 1)
    key = {k: int(np.argmin(((P - np.array(v)) ** 2).sum(1))) for k, v in DIRECTIONS.items()}
    key = {"neutral": 0, **key, "center": 134, "neutralEnd": n - 1}
    step, shortcuts, thr, D = build_graph(thumbs)
    # eye anchor (between the eyes) of the neutral pose, in normalised frame coords
    W, H = CROP_X1 - CROP_X0, 768
    manifest = {
        "version": 1,
        "frameCount": n,
        "fps": 24,
        "width": W, "height": H,
        "tiers": {t: {"path": f"{t}/f{{i}}.webp", "width": round(W * s), "height": round(H * s)} for t, s in SIZES.items()},
        "eyeAnchor": {"x": round(346 / W, 4), "y": round(218 / H, 4)},
        "restFrames": REST_FRAMES,
        "keyFrames": key,
        "poses": [[float(a), float(b)] for a, b in zip(yaw, pitch)],
        "stepCost": step,
        "shortcuts": shortcuts,
    }
    (out / "manifest.json").write_text(json.dumps(manifest, separators=(",", ":")))
    sizes = {t: sum(f.stat().st_size for f in (out / t).glob("*.webp")) for t in SIZES}
    print(f"frames={n} shortcuts={len(shortcuts)} thr={thr:.2f} pathCost={sum(step):.1f}")
    print("keyFrames", key)
    for t, s in sizes.items():
        print(f"{t}: {s/1e6:.2f} MB total, {s/n/1e3:.1f} KB/frame")


if __name__ == "__main__":
    main()
