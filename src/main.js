import '@fontsource/press-start-2p';
import '@fontsource/silkscreen';
import '@fontsource/inter/400.css';
import '@fontsource/inter/700.css';
import './styles/variables.css';
import './styles/global.css';
import './styles/presentation.css';
import './styles/animations.css';

import raw from './data/presentation.md?raw';
import { parse } from './core/markdown.js';
import { PresentationEngine } from './core/PresentationEngine.js';
import { initControls } from './components/controls/controls.js';
import { buildCity, buildClouds } from './components/pixel/city.js';
import { startAmbient } from './animations/particles.js';
import { motion } from './animations/motion.js';

motion.set(motion.reduced);
buildCity(document.querySelector('#city'));
buildClouds(document.querySelector('#clouds'));
const ambient = startAmbient(document.querySelector('#amb'));

const slides = parse(raw);
const engine = new PresentationEngine(document.querySelector('#camera'), slides, () => {});
initControls(engine, ambient);

const start = Math.max(0, Math.min(slides.length - 1, (parseInt(location.hash.slice(1), 10) || 1) - 1));
const hideLoader = () => {
  const l = document.querySelector('#loader');
  if (!l || l.classList.contains('done')) return;
  l.classList.add('done');
  setTimeout(() => l.remove(), 600);
};
setTimeout(hideLoader, 3000);
document.fonts.ready.then(() => {
  try { engine.go(start); } finally { setTimeout(hideLoader, 600); }
});
