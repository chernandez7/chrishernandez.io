"use client";

import { useEffect, useRef } from "react";
import { artModule, labelMotion } from "../lib/art/motion";
import { createTape } from "../lib/art/tape";

type Field = {
  resize: (aspect: number) => void;
  step: () => void;
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number, alpha: number) => void;
};
type Engine = { create: (seed: number, aspect: number) => Field };

function install(button: HTMLButtonElement, surface: HTMLElement, canvas: HTMLCanvasElement,
  poster: HTMLPictureElement, print: HTMLImageElement, status: HTMLElement) {
  if (!("IntersectionObserver" in window) || !("ResizeObserver" in window)) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const preference = "ch:still-field", stepMs = 1000 / 24;
  let still = false, visible = false, disposed = false, loading = false, failed = false;
  let engine: Engine | undefined, field: Field | undefined, ctx: CanvasRenderingContext2D | null = null;
  let frame = 0, previous: number | null = null, remainder = 0;
  const tape = createTape(surface);
  try { still = (sessionStorage.getItem(preference) ?? sessionStorage.getItem("ch:hide-field")) === "1"; }
  catch { /* The switch also works without storage. */ }

  function eligible() {
    return !disposed && visible && !still && !reduce.matches && !document.hidden && !failed &&
      surface.clientWidth > 0 && surface.clientHeight > 0;
  }
  function discardPrint() {
    print.hidden = true;
    print.removeAttribute("src");
  }
  function showPoster() {
    canvas.hidden = true;
    poster.hidden = false;
    discardPrint();
    field = undefined;
    remainder = 0;
  }
  function showPrint() {
    if (still && !reduce.matches && print.hasAttribute("src")) {
      print.hidden = false;
      canvas.hidden = true;
      poster.hidden = true;
    }
  }
  function printFailed() { if (still && print.hasAttribute("src")) showPoster(); }
  function size() {
    const width = surface.clientWidth, height = surface.clientHeight;
    if (!width || !height) return;
    const density = Math.min(devicePixelRatio, 1.5, 1440 / width, 800 / height);
    const w = Math.max(1, Math.round(width * density)), h = Math.max(1, Math.round(height * density));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    field?.resize(w / h);
  }
  function tick(now: number) {
    frame = 0;
    if (!eligible() || !engine || !ctx) return;
    if (previous === null) size();
    field ??= engine.create(crypto.getRandomValues(new Uint32Array(1))[0], canvas.width / canvas.height);
    if (previous !== null) remainder += Math.min(now - previous, 2 * stepMs);
    previous = now;
    while (remainder >= stepMs) { field.step(); remainder -= stepMs; }
    if (canvas.hidden || tape.paint(now)) field.draw(ctx, canvas.width, canvas.height, remainder / stepMs);
    canvas.hidden = false;
    poster.hidden = true;
    if (print.hasAttribute("src")) discardPrint();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    if (disposed) return;
    button.hidden = reduce.matches || failed;
    tape.sync(!button.hidden && visible && !document.hidden, eligible() && !!engine);
    status.hidden = !button.hidden;
    labelMotion(button, still, "artwork");
    if (!eligible()) {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = null;
      if (reduce.matches || failed) showPoster();
    } else if (engine) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else if (!loading) {
      ctx = canvas.getContext("2d");
      if (!ctx || !("Path2D" in window)) { failed = true; sync(); return; }
      loading = true;
      artModule<Engine>("/art/field/living-field.mjs").then(module => {
        engine = module;
        sync();
      }).catch(() => { failed = true; sync(); });
    }
  }
  function toggle() {
    still = !still;
    if (still && field && !canvas.hidden) {
      // Capture the actual pen positions, not another render or the opening print.
      try { print.src = canvas.toDataURL(); } catch { showPoster(); }
    }
    try { sessionStorage.setItem(preference, still ? "1" : "0"); } catch { /* Optional. */ }
    sync();
    tape.transport(still);
  }
  const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  const resize = new ResizeObserver(() => { if (field && eligible()) size(); sync(); });
  visibility.observe(surface);
  resize.observe(surface);
  print.addEventListener("load", showPrint);
  print.addEventListener("error", printFailed);
  button.addEventListener("click", toggle);
  reduce.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  sync();
  return () => {
    disposed = true;
    tape.dispose();
    cancelAnimationFrame(frame);
    visibility.disconnect();
    resize.disconnect();
    print.removeEventListener("load", showPrint);
    print.removeEventListener("error", printFailed);
    button.removeEventListener("click", toggle);
    reduce.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
  };
}

export default function FieldMotion() {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const button = ref.current, surface = button?.parentElement;
    const canvas = surface?.querySelector("canvas"), poster = surface?.querySelector("picture");
    const print = surface?.querySelector<HTMLImageElement>("#field-print");
    const status = surface?.closest("figure")?.querySelector<HTMLElement>("#field-status");
    if (button && surface && canvas && poster && print && status) return install(button, surface, canvas, poster, print, status);
  }, []);
  return <button ref={ref} hidden type="button" id="field-mode" className="quiet-control"
    aria-controls="field-window" aria-label="Pause artwork" />;
}
