import gsap from 'gsap';
import { buildSlide, stepsOf, fitText } from '../components/slides/templates.js';
import { transition, reveal } from '../animations/transitions.js';
import { parallax, intro } from '../animations/camera.js';
import { motion } from '../animations/motion.js';

export class PresentationEngine {
  constructor(camera, slides, onChange) {
    this.camera = camera;
    this.slides = slides;
    this.onChange = onChange;
    this.scale = 1;
    this.index = -1;
    this.step = 0;
    this.cur = null;
    this.tl = null;
  }

  get total() { return this.cur ? stepsOf(this.cur.data) : 0; }
  get data() { return this.cur?.data; }

  go(i, step = 0, force = false) {
    i = Math.max(0, Math.min(this.slides.length - 1, i));
    if (i === this.index && !force) return;
    if (this.tl) this.tl.progress(1);
    const data = this.slides[i];
    const { el, mount } = buildSlide(data);
    this.camera.appendChild(el);
    el.style.display = 'block';
    fitText(el);
    const old = this.cur;
    old?.dia?.leave?.();
    const dia = mount();
    this.cur = { data, el, dia };
    this.index = i;
    this.step = Math.min(step, stepsOf(data));
    this.applyStep();
    dia?.enter?.();
    const cleanup = () => { old?.el.remove(); el.style.zIndex = ''; this.tl = null; };
    if (!old || motion.reduced) {
      cleanup();
      if (!motion.reduced) { const tl = gsap.timeline(); reveal(tl, el, 0.2); if (!old || data.layout === 'hero') intro(); }
    } else {
      this.tl = transition(old.el, el, { scale: this.scale, camera: this.camera, done: cleanup });
    }
    parallax(i, this.slides.length, data.layout === 'hero');
    history.replaceState(null, '', `#${i + 1}`);
    this.onChange();
  }

  replay() { this.go(this.index, 0, true); }

  applyStep() {
    const { el, dia } = this.cur;
    const n = this.step;
    el.querySelectorAll('.col').forEach((c) => c.classList.toggle('stepping', n > 0));
    el.querySelectorAll('[data-s]').forEach((e) => e.classList.toggle('cur', +e.dataset.s === n));
    dia?.step?.(n, this.total);
  }

  setStep(n) {
    this.step = n;
    this.applyStep();
    this.onChange();
  }

  next() {
    if (this.step < this.total) this.setStep(this.step + 1);
    else if (this.index < this.slides.length - 1) this.go(this.index + 1);
  }

  prev() {
    if (this.step > 0) this.setStep(this.step - 1);
    else if (this.index > 0) this.go(this.index - 1, stepsOf(this.slides[this.index - 1]));
  }
}
