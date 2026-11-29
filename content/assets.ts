import manifest from "./asset-manifest.json";
import type { Img } from "./types";

export type AssetPath = keyof typeof manifest;

/**
 * Reference an image in /public/assets by its path. Width and height come from
 * the generated asset manifest, so they always match the real file. A typo in
 * the path is a type error.
 */
export function img(src: AssetPath, alt: string): Img {
  const m = manifest[src];
  return { src, width: m.width, height: m.height, alt };
}
