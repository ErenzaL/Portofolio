"use client";

import { useLayoutEffect } from "react";

let played = false;

/**
 * The hero entrance plays once per page session. After a language switch (which
 * remounts the page) the content appears in place instead of animating again.
 */
export default function EntranceGate() {
  useLayoutEffect(() => {
    if (played) document.documentElement.dataset.entrance = "done";
    const t = setTimeout(() => (played = true), 1500);
    return () => {
      clearTimeout(t);
      played = true;
    };
  }, []);
  return null;
}
