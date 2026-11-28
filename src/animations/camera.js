import gsap from 'gsap';
import { motion } from './motion.js';

export function parallax(i, n) {
  const props = { scale: i ? 1.08 : 1, x: -(i / (n - 1)) * 30 };
  if (motion.reduced) gsap.set('#bgz', props);
  else gsap.to('#bgz', { ...props, duration: 1.2, ease: 'power2.inOut', overwrite: true });
  gsap.to('#city,#clouds', { opacity: i ? 0.35 : 1, duration: motion.reduced ? 0 : 0.8 });
}

export function intro() {
  if (!motion.reduced) gsap.fromTo('#bgz', { scale: 1.35, y: 60 }, { scale: 1, y: 0, duration: 3, ease: 'power2.out' });
}
