/**
 * Motion planning for the frame-based character.
 *
 * The 243 frames form a graph:
 *   - every frame is connected to its neighbours in the original timeline, and
 *   - "shortcut" edges join frames that are far apart in time but look almost
 *     identical (the three neutral holds), found by the asset pipeline.
 *
 * To look somewhere, we pick the frame whose head pose best matches the cursor
 * direction (with a small penalty for how far away it is in the graph), then
 * walk the shortest path to it. Because every step is either a real recorded
 * transition or a near-identical swap, the head never teleports between
 * unrelated poses (e.g. upper-left -> lower-right goes through the centre).
 */
import type { CharacterManifest } from "./manifest";

export interface Pose {
  yaw: number; // -1 (viewer's left) .. 1 (viewer's right)
  pitch: number; // -1 (up) .. 1 (down)
}

export interface FrameBlend {
  a: number; // frame drawn underneath
  b: number; // frame being blended in
  t: number; // 0..1 blend weight of b
}

export interface MotionTuning {
  /** Ease-out: desired speed = remaining distance * gain (1/s). */
  gain: number;
  /** Speed limits in graph-cost units per second (1 unit ≈ one median frame step). */
  maxSpeed: number;
  minSpeed: number;
  /** Ease-in: max acceleration (units/s²). */
  accel: number;
  /** Weight of squared pose error vs. travel distance when choosing a goal frame. */
  travelWeight: number;
  /** A new goal must beat the current one by this margin (prevents flicker between candidates). */
  switchMargin: number;
  /** Targets closer than this to (0,0) mean "look at me" -> a rest frame. */
  restRadius: number;
}

export const DEFAULT_TUNING: MotionTuning = {
  gain: 6,
  maxSpeed: 150,
  minSpeed: 3,
  accel: 520,
  travelWeight: 0.002,
  switchMargin: 0.015,
  restRadius: 0.14,
};

const MIN_EDGE_COST = 0.15;

interface ShortestPaths {
  dist: Float64Array;
  prev: Int32Array;
}

export class MotionGraph {
  readonly n: number;
  private readonly adj: { to: number; w: number }[][];
  private readonly cost = new Map<number, number>();
  private readonly cache = new Map<number, ShortestPaths>();

  constructor(m: CharacterManifest) {
    this.n = m.frameCount;
    this.adj = Array.from({ length: this.n }, () => []);
    for (let i = 0; i < this.n - 1; i++) this.link(i, i + 1, m.stepCost[i] ?? 1);
    for (const [a, b, c] of m.shortcuts) this.link(a, b, c);
  }

  private link(a: number, b: number, w: number) {
    const c = Math.max(MIN_EDGE_COST, w);
    const prev = this.cost.get(a * this.n + b);
    if (prev !== undefined && prev <= c) return;
    this.adj[a].push({ to: b, w: c });
    this.adj[b].push({ to: a, w: c });
    this.cost.set(a * this.n + b, c);
    this.cost.set(b * this.n + a, c);
  }

  edgeCost(a: number, b: number): number {
    return a === b ? 0 : (this.cost.get(a * this.n + b) ?? Infinity);
  }

  /** Dijkstra from `src` (dense O(n²); n≈243 so this is ~60k ops). Memoised per source. */
  from(src: number): ShortestPaths {
    const hit = this.cache.get(src);
    if (hit) return hit;
    const { n } = this;
    const dist = new Float64Array(n).fill(Infinity);
    const prev = new Int32Array(n).fill(-1);
    const done = new Uint8Array(n);
    dist[src] = 0;
    for (let k = 0; k < n; k++) {
      let u = -1;
      let best = Infinity;
      for (let i = 0; i < n; i++) if (!done[i] && dist[i] < best) ((best = dist[i]), (u = i));
      if (u < 0) break;
      done[u] = 1;
      for (const { to, w } of this.adj[u]) {
        const d = best + w;
        if (d < dist[to]) ((dist[to] = d), (prev[to] = u));
      }
    }
    const sp = { dist, prev };
    this.cache.set(src, sp);
    return sp;
  }

  /** Path [src, ..., dst] using the shortest-path tree rooted at src. */
  path(src: number, dst: number): number[] {
    const { prev } = this.from(src);
    const out: number[] = [];
    for (let v = dst; v !== -1; v = v === src ? -1 : prev[v]) out.push(v);
    return out.reverse();
  }
}

export class CharacterMotion {
  readonly tuning: MotionTuning;
  private path: number[];
  private suffix: number[] = [0]; // remaining cost from the start of edge k to the end
  private edge = 0;
  private t = 0;
  private speed = 0;
  private goal: number;
  private goalIsRest = true;

  constructor(
    private readonly graph: MotionGraph,
    private readonly m: CharacterManifest,
    start = 0,
    tuning: Partial<MotionTuning> = {},
  ) {
    this.tuning = { ...DEFAULT_TUNING, ...tuning };
    this.path = [start];
    this.goal = start;
  }

  /** Current visual state: draw frame `a`, then blend frame `b` over it with weight `t`. */
  blend(): FrameBlend {
    const a = this.path[this.edge];
    const b = this.path[this.edge + 1] ?? a;
    return { a, b, t: b === a ? 0 : this.t };
  }

  get goalFrame() {
    return this.goal;
  }

  get settled() {
    return this.edge >= this.path.length - 1;
  }

  /** Upcoming frames along the planned path (for decode-ahead). */
  upcoming(count: number): number[] {
    return this.path.slice(this.edge, this.edge + count + 1);
  }

  /** Cost to reach every frame from the current (possibly in-between) position. */
  private reach() {
    const { a, b, t } = this.blend();
    const A = this.graph.from(a);
    if (a === b) return (f: number) => A.dist[f];
    const B = this.graph.from(b);
    const w = this.graph.edgeCost(a, b);
    return (f: number) => Math.min(t * w + A.dist[f], (1 - t) * w + B.dist[f]);
  }

  /**
   * Choose the frame to head for. `target = null` means "rest / look at the viewer".
   * `candidates` restricts the choice (used for the reduced-motion mode).
   */
  chooseGoal(target: Pose | null, candidates?: readonly number[]): { frame: number; cost: number; rest: boolean } {
    const { travelWeight, restRadius } = this.tuning;
    const reach = this.reach();
    const rest = target === null || Math.hypot(target.yaw, target.pitch) < restRadius;
    const pool = rest ? this.m.restFrames.filter((f) => !candidates || candidates.includes(f)) : candidates;
    const costOf = (f: number) => {
      if (rest) return travelWeight * reach(f);
      const [y, p] = this.m.poses[f];
      return (y - target!.yaw) ** 2 + (p - target!.pitch) ** 2 + travelWeight * reach(f);
    };
    let frame = this.goal;
    let cost = Infinity;
    const scan = pool ?? Array.from({ length: this.m.frameCount }, (_, i) => i);
    for (const f of scan) {
      const c = costOf(f);
      if (c < cost) ((cost = c), (frame = f));
    }
    // Hysteresis: stick with the current goal unless the new one is clearly better.
    if (rest === this.goalIsRest && frame !== this.goal && (!pool || pool.includes(this.goal))) {
      const cur = costOf(this.goal);
      if (cur - cost < this.tuning.switchMargin) return { frame: this.goal, cost: cur, rest };
    }
    return { frame, cost, rest };
  }

  /** Re-plan towards a new target pose (or rest). Cheap if the goal does not change. */
  setTarget(target: Pose | null) {
    const { frame, rest } = this.chooseGoal(target);
    this.goalIsRest = rest;
    if (frame === this.goal && this.path[this.path.length - 1] === frame) return;
    this.planTo(frame);
  }

  private planTo(g: number) {
    this.goal = g;
    const { a, b, t } = this.blend();
    if (a === b) {
      this.setPath(this.graph.path(a, g), 0);
      return;
    }
    const w = this.graph.edgeCost(a, b);
    const viaB = (1 - t) * w + this.graph.from(b).dist[g];
    const viaA = t * w + this.graph.from(a).dist[g];
    // Keep moving forward along a->b, or turn around and head back through a.
    if (viaB <= viaA) this.setPath([a, ...this.graph.path(b, g)], t);
    else this.setPath([b, ...this.graph.path(a, g)], 1 - t);
  }

  private setPath(path: number[], t: number) {
    this.path = path;
    this.edge = 0;
    this.t = t;
    const n = path.length;
    this.suffix = new Array(n).fill(0);
    for (let k = n - 2; k >= 0; k--) this.suffix[k] = this.suffix[k + 1] + this.graph.edgeCost(path[k], path[k + 1]);
  }

  /** Jump straight to a frame (no travel). Used by reduced motion and on init. */
  jumpTo(frame: number) {
    this.goal = frame;
    this.speed = 0;
    this.setPath([frame], 0);
  }

  /** Advance by dt seconds. Returns true while moving. */
  update(dt: number): boolean {
    if (this.settled) {
      this.speed = 0;
      return false;
    }
    const { gain, maxSpeed, minSpeed, accel } = this.tuning;
    const w0 = this.graph.edgeCost(this.path[this.edge], this.path[this.edge + 1]);
    const remaining = (1 - this.t) * w0 + this.suffix[this.edge + 1];
    const desired = Math.min(maxSpeed, Math.max(minSpeed, remaining * gain));
    // Ease in (bounded acceleration), ease out (speed proportional to distance left).
    this.speed = desired > this.speed ? Math.min(desired, this.speed + accel * dt) : desired;
    let d = this.speed * dt;
    while (d > 0 && this.edge < this.path.length - 1) {
      const w = this.graph.edgeCost(this.path[this.edge], this.path[this.edge + 1]);
      const left = (1 - this.t) * w;
      if (d < left) {
        this.t += d / w;
        d = 0;
      } else {
        d -= left;
        this.edge++;
        this.t = 0;
      }
    }
    if (this.settled) {
      this.setPath([this.goal], 0);
      this.speed = 0;
      return false;
    }
    return true;
  }
}
