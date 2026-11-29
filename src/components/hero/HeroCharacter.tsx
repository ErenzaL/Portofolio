"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import InteractiveCharacter, { type CharacterDebugInfo } from "@/components/character/InteractiveCharacter";

const DebugPanel = dynamic(() => import("@/components/character/CharacterDebugPanel"), { ssr: false });
const DEV = process.env.NODE_ENV === "development";

/** The interactive character as used in the hero. Debug overlay: dev builds + `?debug` only. */
export default function HeroCharacter({ className = "", alt }: { className?: string; alt: string }) {
  const [debug, setDebug] = useState(false);
  const [info, setInfo] = useState<CharacterDebugInfo | null>(null);
  useEffect(() => {
    // Read the URL only after hydration (the server never renders the debug panel).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (DEV) setDebug(new URLSearchParams(location.search).has("debug"));
  }, []);
  return (
    <>
      <InteractiveCharacter
        alt={alt}
        sizes="(max-width: 767px) 78vw, (max-width: 1279px) 44vw, 520px"
        className={className}
        onDebug={debug ? setInfo : undefined}
      />
      {debug && info && <DebugPanel info={info} />}
    </>
  );
}
