import type { Pose } from "./motion";

const clamp = (v: number, lo = -1, hi = 1) => Math.min(hi, Math.max(lo, v));
const SAT = Math.tanh(1.2);
/** Soft saturation: linear near the centre, eases into ±1 near the reach limit. */
const soft = (v: number) => clamp(Math.tanh(v * 1.2) / SAT);

/**
 * Map a pointer position to a head pose, relative to the character's eyes.
 *
 * The reach (distance at which the head is fully turned) scales with the
 * viewport, so a cursor at the edge of a phone or of a 4K screen both mean
 * "look all the way over there".
 */
export function pointerToPose(
  px: number,
  py: number,
  eyeX: number,
  eyeY: number,
  viewportW: number,
  viewportH: number,
): Pose {
  const rx = clamp(viewportW * 0.38, 220, 900);
  const ry = clamp(viewportH * 0.42, 180, 650);
  return { yaw: soft((px - eyeX) / rx), pitch: soft((py - eyeY) / ry) };
}

/** Frame-rate independent exponential smoothing towards a target pose. */
export function smoothPose(cur: Pose, target: Pose, dt: number, tau = 0.07): Pose {
  const k = 1 - Math.exp(-dt / tau);
  return { yaw: cur.yaw + (target.yaw - cur.yaw) * k, pitch: cur.pitch + (target.pitch - cur.pitch) * k };
}
