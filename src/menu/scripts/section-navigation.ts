/**
 * Shared category navigation for the public and iPad menus (SAW-01, SAW-02, SAW-03, SAW-04, SAW-11).
 *
 * One reference line is used for both landing and selection: the bottom edge of the sticky
 * interface, measured from the live layout on every frame. A click scrolls the chosen section's
 * top exactly to that line, and a section counts as active once its top is within a small band
 * below the line, so the clicked section stays selected after a few pixels of manual scrolling.
 *
 * A clicked selection is held only until the visitor interacts (wheel, touch, pointer, key),
 * never by a timer: rapid clicks simply retarget, and manual input immediately hands selection
 * back to scroll tracking. Short sections at the end that cannot reach the line are handled by
 * pickActiveSection without requiring the last pixel of scrolling.
 */
export interface SectionNavigationOptions {
  /** Horizontal category bar that scrolls sideways on narrow screens. */
  bar: HTMLElement;
  /** One control per section, in the same order. Buttons or in-page links. */
  controls: HTMLElement[];
  sections: HTMLElement[];
  /** Bottom edge, in viewport pixels, of the sticky interface once it is stuck. */
  stickyBottom: () => number;
  /** Fragment ids to write with replaceState (public links); omit for kiosk buttons. */
  fragments?: string[];
  /** Called once with the initial selection and after every change. */
  onChange?: (index: number) => void;
}

export interface SectionNavigation {
  /** Recomputes the selection from the current layout. */
  refresh: () => void;
  /** Scrolls to a section and selects it. */
  select: (index: number, smooth?: boolean) => void;
  destroy: () => void;
}

const reducedMotion = (): boolean =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Distance below the reference line within which a section is already considered reached. */
export const activationBand = (visibleHeight: number): number => Math.max(24, Math.min(64, visibleHeight * 0.08));

/**
 * Pure selection rule, exported for unit tests.
 * tops: section top edges in viewport pixels; line: sticky bottom; viewport: innerHeight;
 * scrollY and maxScroll: current and greatest vertical scroll position.
 *
 * A section becomes active when its top is within the activation band below the line. Sections
 * near the end that the page can never scroll up to the line share the rest of the scroll range
 * after the last reachable section's landing point (at most the last half-screen), in order, and each also needs its heading on screen; so a short final section is
 * selected before the absolute bottom and every section can still become active.
 */
export const pickActiveSection = (tops: number[], line: number, viewport: number, scrollY: number, maxScroll: number): number => {
  if (tops.length === 0) return -1;
  const visible = Math.max(1, viewport - line);
  const band = activationBand(visible);
  const at = tops.map((top) => scrollY + top - line - band);
  const firstUnreachable = at.findIndex((position) => position > maxScroll);
  if (firstUnreachable >= 0) {
    const count = tops.length - firstUnreachable;
    // The zone starts where the last reachable section actually lands (its top on the line), so a small
    // manual scroll right after clicking that section cannot select the next, unreachable one.
    const landing = firstUnreachable > 0 ? Math.min(at[firstUnreachable - 1] + band, maxScroll) : 0;
    const start = Math.max(landing, maxScroll - visible / 2, 0);
    for (let j = 0; j < count; j++) at[firstUnreachable + j] = start + (maxScroll - start) * (j + 1) / (count + 1);
  }
  let active = 0;
  at.forEach((position, index) => {
    const onScreen = index < firstUnreachable || firstUnreachable < 0 || tops[index] < viewport - 24;
    if (scrollY >= position - 0.5 && onScreen) active = index;
  });
  return active;
};

export const bindSectionNavigation = (options: SectionNavigationOptions): SectionNavigation => {
  const { bar, controls, sections } = options;
  let active = -1;
  let held: number | undefined;
  let frame = 0;
  const abort = new AbortController();
  const listen = { signal: abort.signal, passive: true } as const;

  const maxScroll = (): number => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  const revealControl = (control: HTMLElement): void => {
    const barBox = bar.getBoundingClientRect();
    const box = control.getBoundingClientRect();
    const inset = 12;
    let delta = 0;
    if (box.left < barBox.left + inset) delta = box.left - barBox.left - inset;
    else if (box.right > barBox.right - inset) delta = box.right - barBox.right + inset;
    if (delta !== 0) bar.scrollBy({ left: delta, behavior: reducedMotion() ? "instant" : "smooth" });
  };

  const setActive = (index: number): void => {
    if (index < 0 || index >= controls.length) return;
    if (index !== active) {
      active = index;
      controls.forEach((control, i) => {
        control.setAttribute("aria-current", i === index ? "true" : "false");
        control.classList.toggle("is-active", i === index);
      });
      options.onChange?.(index);
    }
    revealControl(controls[index]);
  };

  const measure = (): void => {
    frame = 0;
    if (held !== undefined) return;
    const tops = sections.map((section) => section.getBoundingClientRect().top);
    setActive(pickActiveSection(tops, options.stickyBottom(), window.innerHeight, window.scrollY, maxScroll()));
  };
  const refresh = (): void => {
    if (!frame) frame = requestAnimationFrame(measure);
  };

  const targetFor = (index: number): number => {
    const top = sections[index].getBoundingClientRect().top + window.scrollY - options.stickyBottom();
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return Math.max(0, Math.min(Math.round(top), max));
  };

  const select = (index: number, smooth = true): void => {
    if (!sections[index]) return;
    held = index;
    setActive(index);
    window.scrollTo({ top: targetFor(index), behavior: smooth && !reducedMotion() ? "smooth" : "instant" });
    const fragment = options.fragments?.[index];
    if (fragment && location.hash !== "#" + fragment) {
      // Same history entry and existing state fields; no popstate, no extra Back step.
      history.replaceState(history.state, "", location.pathname + location.search + "#" + fragment);
    }
  };

  // Layout can move after fonts load, on resize or rotation: keep a held target aligned,
  // otherwise re-derive the selection from fresh measurements.
  const realign = (): void => {
    if (held !== undefined) window.scrollTo({ top: targetFor(held), behavior: "instant" });
    refresh();
  };

  const release = (): void => {
    if (held === undefined) return;
    held = undefined;
    refresh();
  };

  controls.forEach((control, index) => control.addEventListener("click", (event) => {
    event.preventDefault();
    select(index);
  }, { signal: abort.signal }));

  window.addEventListener("scroll", refresh, listen);
  window.addEventListener("resize", realign, listen);
  window.addEventListener("orientationchange", realign, listen);
  for (const type of ["wheel", "touchstart"] as const) window.addEventListener(type, release, listen);
  window.addEventListener("pointerdown", (event) => {
    if (!(event.target instanceof Node && bar.contains(event.target))) release();
  }, listen);
  window.addEventListener("keydown", (event) => {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) release();
  }, listen);
  document.fonts?.addEventListener?.("loadingdone", realign, { signal: abort.signal });
  void document.fonts?.ready.then(() => { if (!abort.signal.aborted) realign(); });

  setActive(0);
  measure();

  return {
    refresh,
    select,
    destroy: () => {
      abort.abort();
      if (frame) cancelAnimationFrame(frame);
    }
  };
};

/**
 * Keeps a sticky category bar directly below a sticky header whose height can change
 * (wrapping, fonts, safe areas) and returns the bar's stuck bottom edge.
 */
export const stickBelow = (bar: HTMLElement, header: HTMLElement | null): (() => number) => {
  const update = (): void => {
    const height = header ? header.getBoundingClientRect().height : 0;
    bar.style.setProperty("--menu-sticky-top", `${Math.round(height)}px`);
  };
  update();
  if (header && typeof ResizeObserver === "function") new ResizeObserver(update).observe(header);
  return () => {
    const top = parseFloat(getComputedStyle(bar).top) || 0;
    return top + bar.getBoundingClientRect().height;
  };
};
