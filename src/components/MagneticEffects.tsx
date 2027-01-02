"use client";

import { useEffect } from "react";

// Subtle pointer attraction for primary CTAs on fine-pointer devices.
// Touch, keyboard-only and reduced-motion users keep the normal button treatment.
export function MagneticEffects() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;
    let active: HTMLElement | null = null;
    let frame = 0;
    const move = (event: PointerEvent) => {
      const target = (event.target as Element | null)?.closest<HTMLElement>(".btn-primary, .btn-secondary");
      if (active && active !== target) active.style.removeProperty("--magnetic-transform");
      active = target;
      if (!target) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = target.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        target.style.setProperty("--magnetic-transform", `translate3d(${(x * 7).toFixed(1)}px, ${(y * 7).toFixed(1)}px, 0)`);
      });
    };
    const out = (event: PointerEvent) => { if (event.relatedTarget === null) reset(); };
    const reset = () => {
      if (active) active.style.removeProperty("--magnetic-transform");
      active = null;
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", out);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", out);
      reset();
    };
  }, []);
  return null;
}
