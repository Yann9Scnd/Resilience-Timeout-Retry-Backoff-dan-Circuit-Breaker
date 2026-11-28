import gsap from 'gsap';
import { buildSlide, stepsOf } from '../components/slides/templates.js';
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

  go(i, step = 0) {
    i = Math.max(0, Math.min(this.slides.length - 1, i));
    if (i === this.index) return;
    if (this.tl) this.tl.progress(1);
    const data = this.slides[i];
    const { el, mount } = buildSlide(data);
    this.camera.appendChild(el);
    const old = this.cur;
    const dia = mount();
    this.cur = { data, el, dia };
    this.index = i;
    this.step = Math.min(step, stepsOf(data));
    this.applyStep();
    dia?.enter?.();
    const first = !old;
    const cleanup = () => { old?.el.remove(); el.style.zIndex = ''; this.tl = null; };
    if (old) old.dia?.leave?.();
    if (first || motion.reduced) {
      el.style.display = 'block';
      cleanup();
      if (first && !motion.reduced) { const tl = gsap.timeline(); reveal(tl, el, 0.2); intro(); }
    } else {
      this.tl = transition(old.el, el, { scale: this.scale, camera: this.camera, done: cleanup });
    }
    parallax(i, this.slides.length);
    history.replaceState(null, '', `#${i + 1}`);
    this.onChange();
  }

  applyStep() {
    const { el, dia } = this.cur;
    const n = this.step;
    el.querySelectorAll('[data-s]').forEach((e) => {
      const s = +e.dataset.s;
      e.classList.toggle('on', s <= n || (e.tagName === 'TR' && !this.total));
      e.classList.toggle('cur', s === n && e.classList.contains('it'));
    });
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
