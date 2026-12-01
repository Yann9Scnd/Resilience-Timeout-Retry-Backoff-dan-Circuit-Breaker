import gsap from 'gsap';

export const motion = {
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  paused: false,
  listeners: new Set(),
  set(v) {
    this.reduced = v;
    document.documentElement.classList.toggle('rm', v);
    this.listeners.forEach((f) => f(v));
  },
  pause(v) {
    this.paused = v;
    v ? gsap.globalTimeline.pause() : gsap.globalTimeline.resume();
  },
};
