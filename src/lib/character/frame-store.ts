/**
 * Frame loading + memory management.
 *
 * - All compressed WebP frames are fetched once (≈3 MB small tier / ≈6.5 MB large
 *   tier), in coarse-to-fine order: neutral first, then every 16th frame, every
 *   8th, ... so the character becomes interactive after a handful of requests
 *   and gains smoothness as the rest stream in.
 * - Decoded bitmaps are expensive (672×768×4 ≈ 2 MB each, ~500 MB for all), so
 *   only a bounded LRU set is kept decoded. The animator asks for the frames on
 *   its upcoming path, which are decoded ahead of time off the main thread.
 */
import { frameUrl, type CharacterManifest, type Tier } from "./manifest";

type Drawable = ImageBitmap | HTMLImageElement;

export interface FrameStoreOptions {
  /** Max number of decoded frames kept in memory. */
  decodeBudget: number;
  /** Parallel network requests. */
  concurrency?: number;
  onProgress?: (loaded: number, total: number) => void;
}

/** Coarse-to-fine order: 0, last, then stride 16, 8, 4, 2, 1. */
export function loadOrder(n: number, first: number[] = [0]): number[] {
  const seen = new Set<number>();
  const order: number[] = [];
  const add = (i: number) => {
    if (i >= 0 && i < n && !seen.has(i)) (seen.add(i), order.push(i));
  };
  first.forEach(add);
  add(n - 1);
  for (const stride of [16, 8, 4, 2, 1]) for (let i = 0; i < n; i += stride) add(i);
  return order;
}

const canBitmap = typeof window !== "undefined" && "createImageBitmap" in window;

async function decode(blob: Blob): Promise<Drawable> {
  if (canBitmap) {
    try {
      return await createImageBitmap(blob, { premultiplyAlpha: "premultiply" });
    } catch {
      /* fall through (older Safari with options) */
    }
  }
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return img;
  } finally {
    // Safe: the decoded image stays usable after the object URL is revoked.
    URL.revokeObjectURL(url);
  }
}

export class FrameStore {
  readonly n: number;
  private readonly blobs: (Blob | undefined)[];
  private readonly decoded = new Map<number, Drawable>(); // insertion order = LRU order
  private readonly pending = new Map<number, Promise<void>>();
  private readonly abort = new AbortController();
  private loaded = 0;
  private disposed = false;
  private started?: Promise<void>;
  private listener?: (loaded: number, total: number) => void;

  constructor(
    private readonly m: CharacterManifest,
    private readonly baseUrl: string,
    readonly tier: Tier,
    private readonly opts: FrameStoreOptions,
  ) {
    this.n = m.frameCount;
    this.blobs = new Array(this.n);
  }

  get progress() {
    return this.loaded / this.n;
  }

  get decodedCount() {
    return this.decoded.size;
  }

  /** Replace the progress callback (a remounted component re-attaches to a pooled store). */
  listen(fn: (loaded: number, total: number) => void) {
    this.listener = fn;
  }

  /** Fetch all frames. Resolves once the first frame is decoded (the rest keeps streaming). Idempotent. */
  start(firstFrames: number[] = [0]): Promise<void> {
    return (this.started ??= this.run(firstFrames));
  }

  private async run(firstFrames: number[]): Promise<void> {
    const order = loadOrder(this.n, firstFrames);
    const first = order[0];
    let resolveFirst!: () => void;
    let rejectFirst!: (e: unknown) => void;
    const firstReady = new Promise<void>((res, rej) => ((resolveFirst = res), (rejectFirst = rej)));
    let next = 0;
    const worker = async () => {
      while (next < order.length && !this.disposed) {
        const i = order[next++];
        try {
          const res = await fetch(frameUrl(this.m, this.baseUrl, this.tier, i), { signal: this.abort.signal });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          this.blobs[i] = await res.blob();
          this.loaded++;
          (this.listener ?? this.opts.onProgress)?.(this.loaded, this.n);
          if (i === first) this.ensure(first).then(resolveFirst, rejectFirst);
        } catch (e) {
          if (this.disposed) return resolveFirst();
          if (i === first) rejectFirst(e);
          console.warn(`[character] frame ${i} failed`, e);
        }
      }
    };
    // Network continues in the background; callers only wait for the first frame.
    for (let k = 0; k < (this.opts.concurrency ?? 6); k++) void worker();
    return firstReady;
  }

  has(i: number) {
    return this.decoded.has(i);
  }

  /** Get a decoded frame if ready (marks it most-recently used). */
  get(i: number): Drawable | undefined {
    const d = this.decoded.get(i);
    if (d) {
      this.decoded.delete(i);
      this.decoded.set(i, d);
    }
    return d;
  }

  /** Ensure a frame is decoded (no-op if its bytes are not downloaded yet). */
  ensure(i: number): Promise<void> {
    if (this.decoded.has(i) || this.disposed) return Promise.resolve();
    const blob = this.blobs[i];
    if (!blob) return Promise.resolve();
    let p = this.pending.get(i);
    if (!p) {
      p = decode(blob)
        .then((img) => {
          if (this.disposed) return release(img);
          this.decoded.set(i, img);
          this.evict();
        })
        .catch((e) => console.warn(`[character] decode ${i} failed`, e))
        .finally(() => this.pending.delete(i));
      this.pending.set(i, p);
    }
    return p;
  }

  /** Decode-ahead for the frames the animation is about to show. */
  prefetch(frames: Iterable<number>) {
    for (const f of frames) void this.ensure(f);
  }

  /**
   * Best drawable for frame i right now: itself if decoded, else the nearest
   * decoded frame in time (graceful degradation while frames stream in).
   */
  nearest(i: number): { frame: number; img: Drawable } | undefined {
    for (let d = 0; d < this.n; d++) {
      for (const f of d === 0 ? [i] : [i - d, i + d]) {
        if (f < 0 || f >= this.n) continue;
        const img = this.decoded.get(f);
        if (img) return { frame: f, img: this.get(f)! };
        if (d <= 2 && this.blobs[f]) void this.ensure(f);
      }
    }
    return undefined;
  }

  private evict() {
    const budget = this.opts.decodeBudget;
    for (const [i, img] of this.decoded) {
      if (this.decoded.size <= budget) break;
      this.decoded.delete(i);
      release(img);
    }
  }

  dispose() {
    this.disposed = true;
    this.abort.abort();
    for (const img of this.decoded.values()) release(img);
    this.decoded.clear();
    this.blobs.fill(undefined);
  }
}

function release(img: Drawable) {
  if ("close" in img) img.close();
}

/* ------------------------------------------------------------------ pool --
 * Changing language remounts the page. A short-lived pool lets the new
 * character instance reuse the downloaded and decoded frames instead of
 * fetching and decoding all 243 again.
 */
const pool = new Map<string, { store: FrameStore; refs: number; timer?: ReturnType<typeof setTimeout> }>();
const POOL_TTL = 60_000;

export function acquireStore(m: CharacterManifest, baseUrl: string, tier: Tier, opts: FrameStoreOptions): { store: FrameStore; reused: boolean } {
  const key = `${baseUrl}|${tier}`;
  const hit = pool.get(key);
  if (hit) {
    clearTimeout(hit.timer);
    hit.refs++;
    if (opts.onProgress) hit.store.listen(opts.onProgress);
    return { store: hit.store, reused: true };
  }
  const store = new FrameStore(m, baseUrl, tier, opts);
  pool.set(key, { store, refs: 1 });
  return { store, reused: false };
}

export function releaseStore(store: FrameStore) {
  for (const [key, e] of pool) {
    if (e.store !== store) continue;
    e.refs--;
    if (e.refs <= 0)
      e.timer = setTimeout(() => {
        pool.delete(key);
        store.dispose();
      }, POOL_TTL);
    return;
  }
  store.dispose();
}
