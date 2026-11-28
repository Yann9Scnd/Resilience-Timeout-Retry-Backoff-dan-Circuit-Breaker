export const motion = {
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  listeners: new Set(),
  set(v) {
    this.reduced = v;
    document.documentElement.classList.toggle('rm', v);
    this.listeners.forEach((f) => f(v));
  },
};
