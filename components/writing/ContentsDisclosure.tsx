"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function ContentsDisclosure({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const wide = matchMedia("(min-width: 60rem)");
    function sync() { if (ref.current) ref.current.open = wide.matches; }
    sync();
    wide.addEventListener("change", sync);
    return () => wide.removeEventListener("change", sync);
  }, []);
  return <details ref={ref}><summary>On this page</summary>{children}</details>;
}
