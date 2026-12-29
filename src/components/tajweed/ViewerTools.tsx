"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Maximize, Minimize, RotateCcw } from "lucide-react";
import { labels, type FlowLanguage } from "./flowText";
import styles from "./Player.module.css";

type Props = { lang: FlowLanguage; reset: () => void; children?: ReactNode };

export default function ViewerTools({ lang, reset, children }: Props) {
  const tools = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    const update = () => {
      setExpanded(!!document.fullscreenElement?.contains(tools.current));
      setSupported(!!document.fullscreenEnabled);
    };
    update();
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  const expandLabel = expanded
    ? { en: "Exit full screen", ar: "إنهاء ملء الشاشة", ml: "പൂർണ്ണ സ്‌ക്രീൻ ഒഴിവാക്കുക" }[lang]
    : { en: "Full screen", ar: "ملء الشاشة", ml: "പൂർണ്ണ സ്‌ക്രീൻ" }[lang];

  async function toggleFullscreen() {
    const player = tools.current?.closest<HTMLElement>("[data-viewer]");
    if (!player) return;
    try {
      if (expanded) await document.exitFullscreen();
      else await player.requestFullscreen();
    } catch {
      setSupported(false);
    }
  }

  return (
    <div className={styles.tools} ref={tools} dir="ltr">
      {children}
      <button type="button" onClick={reset} title={labels.reset[lang]} aria-label={labels.reset[lang]}>
        <RotateCcw size={16} />
      </button>
      {supported && (
        <button type="button" onClick={toggleFullscreen} title={expandLabel} aria-label={expandLabel}>
          {expanded ? <Minimize size={16} /> : <Maximize size={16} />}
        </button>
      )}
    </div>
  );
}
