let running: ViewTransition | undefined;

function toggleTheme(button: Element) {
  const root = document.documentElement;
  const next = root.dataset.theme === "night" ? "paper" : "night";
  const apply = () => {
    root.dataset.theme = next;
  };

  try {
    localStorage.setItem("theme", next);
  } catch {
    // Private mode: the theme still changes, it just isn't remembered.
  }

  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    apply();
    return;
  }

  const { left, top, width, height } = button.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.style.setProperty("--reveal-x", `${x}px`);
  root.style.setProperty("--reveal-y", `${y}px`);
  root.style.setProperty("--reveal-r", `${radius}px`);
  root.dataset.themeReveal = next;

  const transition = document.startViewTransition(apply);
  running = transition;
  void transition.finished.finally(() => {
    if (running === transition) delete root.dataset.themeReveal;
  });
}

/** One listener for every toggle, so the button works in static markup and survives page swaps. */
export function listenForThemeToggle() {
  document.addEventListener("click", (event) => {
    const button = event.target instanceof Element && event.target.closest("[data-theme-toggle]");
    if (button) toggleTheme(button);
  });
}
