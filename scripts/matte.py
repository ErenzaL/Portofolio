"""Black-background matting for the character frames.

The background is (near-)pure black (0-2) but the character has black hair and a
black blazer, so a global luminance key would eat into them. Strategy:

1. Background = dark pixels (max channel <= T_BG) *connected to the frame border*.
   Dark pixels enclosed by the character (hair shadows, blazer folds) stay opaque.
2. Thin dark channels reaching in from the border (gaps between hair strands)
   are removed from the background by a morphological opening, so the key
   cannot "leak" into the silhouette.
3. Soft edge: in a narrow band around the silhouette, alpha is solved from the
   compositing equation C = a*F + (1-a)*0 (known black background), where the
   true foreground colour F is estimated from nearby fully-opaque pixels.
   Colours in the band are un-premultiplied (C / a) to avoid dark fringes.
"""
import numpy as np
from scipy import ndimage as ndi

T_BG = 10        # max-channel value considered "possibly background"
BAND = 3         # px width of the soft edge band
OPEN_R = 2       # radius for removing thin dark channels from the bg mask


def _disk(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r


def matte(rgb: np.ndarray) -> np.ndarray:
    """rgb: HxWx3 uint8 -> HxWx4 uint8 (straight / un-premultiplied alpha)."""
    c = rgb.astype(np.float32)
    mx = c.max(-1)
    H, W = mx.shape

    dark = mx <= T_BG
    lab, n = ndi.label(dark)
    # seed from top/left/right only: the character is cut off by the bottom
    # edge, so dark blazer pixels on the last row must not seed the background.
    border = np.unique(np.concatenate([lab[0], lab[:, 0], lab[:, -1]]))
    border = border[border > 0]
    bg = np.isin(lab, border)
    # remove thin channels: keep only bg that survives an opening, then
    # restore true bg pixels that are connected to that thick region.
    thick = ndi.binary_opening(bg, structure=_disk(OPEN_R))
    bg = ndi.binary_propagation(thick, mask=bg & ndi.binary_dilation(thick, _disk(OPEN_R)))

    fg = ndi.binary_fill_holes(~bg)
    core = ndi.binary_erosion(fg, _disk(BAND))
    band = fg & ~core
    # also consider faint pixels just outside the fg (anti-aliasing on black)
    outer = ndi.binary_dilation(fg, _disk(1)) & ~fg

    # estimate foreground colour near the edge from opaque core pixels
    w = ndi.gaussian_filter(core.astype(np.float32), 3)
    F = np.stack([ndi.gaussian_filter(c[..., k] * core, 3) for k in range(3)], -1)
    F = F / np.maximum(w, 1e-4)[..., None]
    Fl = F.max(-1)

    alpha = np.zeros((H, W), np.float32)
    alpha[core] = 1.0
    soft = band | outer
    a = np.clip(mx / np.maximum(Fl, 12.0), 0, 1)
    # inside the silhouette band never go fully transparent (dark hair edge)
    a = np.where(band, np.maximum(a, 0.35), a)
    alpha[soft] = a[soft]
    alpha[mx <= 2] = np.where(band, alpha, 0)[mx <= 2]
    # slight smoothing of the alpha edge only
    sm = ndi.gaussian_filter(alpha, 0.6)
    alpha = np.where(core, 1.0, np.where(soft, sm, alpha))

    out_rgb = np.minimum(c / np.maximum(alpha, 1e-3)[..., None], 255)
    # low-alpha edge pixels: trust the local foreground estimate more than the
    # (noise-amplified) un-premultiplied colour -> no chroma specks or halos.
    t = (alpha ** 2)[..., None]
    out_rgb = np.where(soft[..., None], F * (1 - t) + out_rgb * t, out_rgb)
    out_rgb = np.where(core[..., None], c, out_rgb)
    out = np.dstack([np.clip(out_rgb, 0, 255), np.clip(alpha * 255 + 0.5, 0, 255)])
    out[alpha <= 0] = 0
    return out.astype(np.uint8)
