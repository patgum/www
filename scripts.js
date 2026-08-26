/* truegum.org — smooth scroll and reveal on scroll.

   Both are skipped entirely under prefers-reduced-motion, and both are additive:
   with scripting off the page scrolls natively and everything is visible. */

const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- smooth scroll ----------

   Lenis 1.3.26 (MIT), vendored in /vendor, running stock — no options. Defaults are
   duration 1.2 with an expo-out ease, smoothWheel on, syncTouch off.

   It eases the real document scroll position rather than transforming a wrapper, so
   IntersectionObserver, sticky positioning and the browser's own scrollbar all behave
   normally. Touch is left native, which is why phones keep their own momentum. */

(() => {
  if (REDUCED || typeof Lenis === "undefined") return;

  const lenis = new Lenis();

  const frame = (time) => {
    lenis.raf(time);
    requestAnimationFrame(frame);
  };

  requestAnimationFrame(frame);
})();

/* ---------- reveal ----------

   Markup drives this, not a selector list in here: [data-reveal-group] marks a
   block that gets observed, [data-reveal] marks the elements inside it that move.
   When a group crosses into view its items transition in, staggered by --i, and
   the group is unobserved — it happens once, not on every pass.

   The hidden state lives in CSS behind .js, which is set in <head> before first
   paint, so nothing flashes visible and then hides. */

(() => {
  if (REDUCED) return;

  const groups = document.querySelectorAll("[data-reveal-group]");
  if (!groups.length) return;

  // No IntersectionObserver: leave everything in its visible resting state.
  if (!("IntersectionObserver" in window)) {
    document.documentElement.classList.remove("js");
    return;
  }

  const observer = new IntersectionObserver(
    (entries, self) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        self.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px" }
  );

  for (const group of groups) {
    const items = group.querySelectorAll("[data-reveal]");
    items.forEach((item, i) => item.style.setProperty("--i", i));
    observer.observe(group);
  }
})();
