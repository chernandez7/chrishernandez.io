const faults = ["stall", "drag", "snow", "tracking"] as const;
type Fault = typeof faults[number];
const between = (min: number, max: number) => min + Math.random() * (max - min);

// Each transport has one alarm. A fault drops exposures, never simulation time or input.
export function createTape(surface: HTMLElement) {
  let available = false, running = false, timer: number | undefined;
  let previous: Fault | undefined, spacing = 0, nextPaint = 0;

  function clear() {
    window.clearTimeout(timer);
    delete surface.dataset.tape;
    spacing = nextPaint = 0;
  }
  function schedule(first: boolean) {
    timer = window.setTimeout(() => {
      const options = faults.filter(kind => kind !== previous);
      const kind = options[Math.floor(Math.random() * options.length)];
      previous = kind;
      burst(kind);
    }, first ? between(1200, 4800) : between(1900, 9600));
  }
  function burst(kind: Fault | "brake" | "lock") {
    clear();
    const duration = Math.round(between(340, 820));
    const direction = Math.random() < .5 ? -1 : 1;
    surface.style.setProperty("--tear", `${direction * between(3, 10)}px`);
    surface.style.setProperty("--band-top", `${between(8, 69)}%`);
    surface.style.setProperty("--band-depth", `${between(6, 22)}%`);
    surface.style.setProperty("--tracking-time", `${duration}ms`);
    if (kind === "brake" || kind === "lock") {
      const alternate = Math.random() < .5;
      surface.style.setProperty("--transport-warp", kind === "brake"
        ? (alternate ? "tape-brake" : "pinched-frame")
        : (alternate ? "tracking-lock" : "spool-up"));
    }
    surface.dataset.tape = kind;
    spacing = kind === "drag" ? between(120, 245) : between(48, 96);
    nextPaint = kind === "stall" ? performance.now() + duration : 0;
    timer = window.setTimeout(() => {
      clear();
      if (running) schedule(false);
    }, duration);
  }
  return {
    sync(visible: boolean, playing: boolean) {
      const play = visible && playing;
      if (available === visible && running === play) return;
      available = visible;
      running = play;
      clear();
      if (running) schedule(true);
    },
    paint(now: number) {
      if (!spacing) return true;
      if (now < nextPaint) return false;
      nextPaint = now + spacing;
      return true;
    },
    transport(paused: boolean) {
      if (available) burst(paused ? "brake" : "lock");
    },
    dispose() {
      running = available = false;
      clear();
    },
  };
}
