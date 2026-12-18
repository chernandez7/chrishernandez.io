"use client";

import { useEffect, useRef } from "react";

const glyphs = "013579ZKX|/:+=<>*";
const index = (length: number) => Math.floor(Math.random() * length);
const glyph = () => glyphs[index(glyphs.length)];
const accents = ["rain", "typo", "reverse", "rise", "cipher", "slice"] as const;
type Accent = typeof accents[number];

function misprint(host: HTMLElement, ink: HTMLElement, word: string, accent?: Accent) {
  const roll = Math.random();
  const kind = accent ?? (roll < .5 ? "rain" : "typo");
  const count = kind === "rain" ? Math.min(word.length, 1 + index(4)) : 2;
  const at = index(word.length - count + 1);
  host.style.setProperty("--type-shift", `${(Math.random() < .5 ? -1 : 1) * (1 + index(4))}px`);
  if (kind !== "typo") {
    ink.dataset.before = word.slice(0, at);
    ink.dataset.after = word.slice(at + count);
    const fragment = word.slice(at, at + count);
    if (kind === "rain") {
      for (const char of fragment) {
        const reel = document.createElement("i");
        reel.className = "type-reel";
        reel.dataset.char = char;
        reel.dataset.strip = [char, glyph(), glyph(), glyph()].join("\n");
        reel.style.animationDelay = `${index(130)}ms`;
        ink.append(reel);
      }
    } else {
      const piece = document.createElement("i");
      piece.className = "type-fragment";
      piece.dataset.char = kind === "cipher" ? glyph() + glyph() : fragment;
      ink.append(piece);
    }
  } else {
    const a = word[at], b = word[at + 1];
    ink.dataset.before = roll > .69 && host.dataset.misread ? host.dataset.misread :
      word.slice(0, at) + (a === b ? glyph() : b) + a + word.slice(at + 2);
  }
  host.dataset.fault = kind;
}

export default function SignalDrift() {
  const stripe = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const screen = stripe.current;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let timer: number | undefined, active: HTMLElement | null = null, last: HTMLElement | null = null;
    let scanAt = 0;
    const allowed = () => motion.matches && !document.hidden;

    function settle() {
      window.clearTimeout(timer);
      if (!active) return;
      const ink = active.querySelector<HTMLElement>(".signal-error");
      ink?.replaceChildren();
      if (ink) { delete ink.dataset.before; delete ink.dataset.after; }
      delete active.dataset.fault;
      active = null;
    }
    function schedule(first = false) {
      settle();
      if (allowed()) timer = window.setTimeout(ambient, first ? 450 + index(1750) : 1500 + index(5600));
    }
    function pulse(host: HTMLElement, accent?: Accent) {
      const word = host.querySelector(".signal-source")?.textContent;
      const ink = host.querySelector<HTMLElement>(".signal-error");
      if (!ink || !word || word.length < 2) { schedule(); return; }
      settle();
      active = last = host;
      misprint(host, ink, word, accent);
      timer = window.setTimeout(schedule, 700 + index(290));
    }
    function ambient() {
      if (!allowed()) return;
      if (screen && performance.now() >= scanAt) {
        const roll = index(2) === 0, direction = index(2) ? -1 : 1;
        const origin = roll ? (direction < 0 ? 72 : 4) + index(22) : 4 + index(88);
        screen.style.setProperty("--scan-y", `${origin}%`);
        screen.style.setProperty("--scan-travel", roll ? `${direction * (32 + index(29))}vh` : `${direction * (12 + index(42))}px`);
        screen.dataset.splice = roll ? "comb" : "dropout";
        scanAt = performance.now() + 4500 + index(7500);
      }
      const words = document.querySelectorAll<HTMLElement>(".signal-type");
      const first = index(words.length);
      let repeat: HTMLElement | null = null;
      for (let i = 0; i < words.length; i++) {
        const el = words[(first + i) % words.length];
        const r = el.getBoundingClientRect();
        if (r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) {
          if (el === last) { repeat = el; continue; }
          pulse(el); return;
        }
      }
      if (repeat) pulse(repeat);
      else schedule();
    }
    function interact(event: PointerEvent | FocusEvent) {
      if (!allowed() || !(event.target instanceof Element)) return;
      const target = event.target.closest("a, .post-facts li, .skills li, .signal-type");
      if (!target || (event.relatedTarget instanceof Node && target.contains(event.relatedTarget))) return;
      const split = target.querySelector<HTMLElement>('[data-mark="carbon"]');
      if (split) {
        split.style.setProperty("--split-at", `${34 + index(34)}%`);
        split.style.setProperty("--split-x", `${(Math.random() < .5 ? -1 : 1) * (3 + index(5))}px`);
      }
      const word = target.matches(".signal-type") ? target : target.querySelector(".signal-type");
      if (word instanceof HTMLElement) {
        const item = word.closest("li");
        const group = item?.parentElement;
        // Neighbours get different gestures; the exact letters and timing can still wander.
        const slot = item && group ? Array.from(group.children).indexOf(item) : -1;
        pulse(word, slot < 0 ? undefined : accents[(slot + (group?.firstElementChild?.textContent?.length ?? 0)) % accents.length]);
      }
    }
    const endScan = () => { if (screen) delete screen.dataset.splice; };
    const sync = () => { endScan(); scanAt = 0; schedule(true); };
    screen?.addEventListener("animationend", endScan);
    document.addEventListener("pointerover", interact);
    document.addEventListener("focusin", interact);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    sync();
    return () => {
      settle();
      screen?.removeEventListener("animationend", endScan);
      endScan();
      document.removeEventListener("pointerover", interact);
      document.removeEventListener("focusin", interact);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);
  return <div ref={stripe} className="screen-splice" aria-hidden="true" />;
}
