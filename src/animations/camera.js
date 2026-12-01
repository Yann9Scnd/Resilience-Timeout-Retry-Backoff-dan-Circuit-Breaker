import gsap from 'gsap';
import { motion } from './motion.js';

export function parallax(i, n, hero) {
  const props = hero ? { scale: 1, x: 0, y: 0 } : { scale: 1.08, x: -(i / (n - 1)) * 30, y: 0 };
  if (motion.reduced) gsap.set('#bgz', props);
  else gsap.to('#bgz', { ...props, duration: 1.2, ease: 'power2.inOut', overwrite: true });
  gsap.to('#city,#clouds', { opacity: hero ? 1 : 0.35, duration: motion.reduced ? 0 : 0.8 });
}

export function intro() {
  if (!motion.reduced) gsap.fromTo('#bgz', { scale: 1.35, y: 60 }, { scale: 1, y: 0, duration: 3, ease: 'power2.out', overwrite: true });
}
