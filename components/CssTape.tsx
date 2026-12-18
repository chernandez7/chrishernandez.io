"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createTape } from "../lib/art/tape";

export default function CssTape({ className, children, tabIndex }: {
  className: string; children: ReactNode; tabIndex?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const surface = ref.current;
    if (!surface || !("IntersectionObserver" in window)) return;
    const tape = createTape(surface);
    const control = surface.querySelector<HTMLInputElement>("input[type=checkbox]");
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let visible = false;
    function sync() {
      const active = motion.matches && visible && !document.hidden;
      surface?.toggleAttribute("data-tape-idle", !active || !!control?.checked);
      tape.sync(active, !control?.checked);
    }
    function toggle() { sync(); tape.transport(!!control?.checked); }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(surface);
    control?.addEventListener("change", toggle);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      tape.dispose();
      observer.disconnect();
      control?.removeEventListener("change", toggle);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      surface.removeAttribute("data-tape-idle");
    };
  }, []);
  return <div ref={ref} className={className} tabIndex={tabIndex}>
    {children}<i className="tape-band" aria-hidden="true" />
  </div>;
}
