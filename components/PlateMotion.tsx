"use client";

import { useEffect, useRef } from "react";
import { artModule, labelMotion } from "../lib/art/motion";
import { createTape } from "../lib/art/tape";
import type { score } from "../lib/art/server.mjs";

type Score = ReturnType<typeof score>;
type Tick = (now: number) => void;
const clocks = new Set<Tick>();
let frame = 0;

function tick(now: number) {
  clocks.forEach(draw => draw(now));
  frame = clocks.size ? requestAnimationFrame(tick) : 0;
}

function run(draw: Tick, playing: boolean) {
  if (playing) {
    clocks.add(draw);
    if (!frame) frame = requestAnimationFrame(tick);
  } else {
    clocks.delete(draw);
    if (!clocks.size) { cancelAnimationFrame(frame); frame = 0; }
  }
}

function bind(svg: SVGSVGElement, { seconds, pens }: Score) {
  const nodes = Array.from(svg.querySelectorAll<SVGElement>("[data-pen]"), node => {
    const [attribute, read] = pens[Number(node.dataset.pen)];
    let previous: string | number | undefined;
    return (phase: number) => {
      const value = read(phase);
      if (value === previous) return;
      if (attribute === "textContent") node.textContent = String(value);
      else node.setAttribute(attribute, String(value));
      previous = value;
    };
  });
  return { duration: seconds * 1000, draw: (phase: number) => nodes.forEach(pen => pen(phase)) };
}

export default function PlateMotion({ id, kind, label }: { id: string; kind: string; label: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const button = ref.current;
    const surface = button?.parentElement;
    const svg = surface?.querySelector("svg");
    const figure = button?.closest("figure");
    if (!button || !surface || !svg || !figure || !("IntersectionObserver" in window)) return;
    const tape = createTape(surface);
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let visible = false, paused = false, loading = false, failed = false, disposed = false;
    let score: (() => Score) | undefined;
    let elapsed = 0, last: number | null = null, model: ReturnType<typeof bind> | undefined;

    function draw(now: number) {
      if (!model) return;
      last ??= now;
      if (now - last >= 1000 / 30 - 1) {
        elapsed = (elapsed + now - last) % model.duration;
        last = now;
        if (tape.paint(now)) model.draw(elapsed / model.duration);
      }
    }
    function sync() {
      if (disposed || !button || !figure || !svg) return;
      labelMotion(button, paused, `${label} animation`);
      button.hidden = !motion.matches || failed;
      const eligible = !button.hidden && !paused && visible && !document.hidden;
      if (eligible && !model && score) {
        try { model = bind(svg, score()); } catch { failed = true; sync(); return; }
      }
      const playing = eligible && !!model;
      tape.sync(!button.hidden && visible && !document.hidden, playing);
      figure.toggleAttribute("data-playing", playing);
      if (!playing) last = null;
      if (!motion.matches && elapsed) { elapsed = 0; model?.draw(0); }
      run(draw, playing);
      if (eligible && !model && !loading) {
        loading = true;
        artModule<{ default: () => Score }>(`/art/studies/${kind}.mjs`).then(module => {
          score = module.default;
          sync();
        }).catch(() => { failed = true; sync(); });
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio > 0;
      sync();
    }, { threshold: [0, 0.001] });
    const toggle = () => { paused = !paused; sync(); tape.transport(paused); };
    observer.observe(svg);
    button.addEventListener("click", toggle);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    sync();
    return () => {
      disposed = true;
      tape.dispose();
      observer.disconnect();
      run(draw, false);
      figure.removeAttribute("data-playing");
      button.removeEventListener("click", toggle);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, [id, kind, label]);
  return <button ref={ref} hidden type="button" className="study-motion quiet-control"
    aria-controls={id} aria-label={`Pause ${label} animation`} />;
}
