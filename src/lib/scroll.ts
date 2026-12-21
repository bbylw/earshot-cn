import type Lenis from "lenis";

let lenis: Lenis | null = null;
let locked = false;

export function registerLenis(instance: Lenis | null) {
  lenis = instance;
  if (lenis && locked) lenis.stop();
}

function updateHash(id: string | null) {
  if (typeof window === "undefined") return;
  const next = id ? `#${id}` : `${window.location.pathname}${window.location.search}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (current !== next) window.history.replaceState(null, "", next);
}

export function scrollToId(id: string, options: { updateUrl?: boolean } = {}) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (lenis && !reduce) {
    lenis.scrollTo(el, { duration: 1.15 });
  } else {
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
  if (options.updateUrl !== false) updateHash(id);
}

export function scrollToTop() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (lenis && !reduce) lenis.scrollTo(0, { duration: 1.1 });
  else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  updateHash(null);
}

export function setScrollLocked(next: boolean) {
  if (locked === next) return;
  locked = next;
  if (lenis) {
    if (next) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = next ? "hidden" : "";
  document.body.style.overflow = next ? "hidden" : "";
}
