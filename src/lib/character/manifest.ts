/** Shape of `public/character/manifest.json`, written by scripts/process_frames.py. */
export type Tier = "lg" | "sm";

export interface CharacterManifest {
  version: number;
  frameCount: number;
  fps: number;
  width: number;
  height: number;
  tiers: Record<Tier, { path: string; width: number; height: number }>;
  /** Point between the eyes in the neutral pose, normalised to the frame (0..1). */
  eyeAnchor: { x: number; y: number };
  /** Frames with direct eye contact — where the character comes to rest. */
  restFrames: number[];
  /** Refined directional key frames (documentation / debugging). */
  keyFrames: Record<string, number>;
  /** Per-frame head pose: [yaw, pitch] in -1..1, screen space (+yaw = viewer's right, +pitch = down). */
  poses: [number, number][];
  /** Visual cost of stepping frame i -> i+1 (1.0 = median step). */
  stepCost: number[];
  /** Loop closures: [a, b, cost] between visually near-identical frames far apart in time. */
  shortcuts: [number, number, number][];
}

const manifests = new Map<string, Promise<CharacterManifest>>();

/** Fetched once per page session and shared by every character instance. */
export function loadManifest(baseUrl: string): Promise<CharacterManifest> {
  let p = manifests.get(baseUrl);
  if (!p) {
    p = fetch(`${baseUrl}/manifest.json`).then((res) => {
      if (!res.ok) throw new Error(`Character manifest: HTTP ${res.status}`);
      return res.json() as Promise<CharacterManifest>;
    });
    p.catch(() => manifests.delete(baseUrl));
    manifests.set(baseUrl, p);
  }
  return p;
}

export function frameUrl(m: CharacterManifest, baseUrl: string, tier: Tier, i: number): string {
  return `${baseUrl}/${m.tiers[tier].path.replace("{i}", String(i).padStart(3, "0"))}?v=${m.version}`;
}
