import gsap from 'gsap';

export function transition(from, to, { scale, camera, done }) {
  to.style.display = 'block';
  to.style.zIndex = 2;
  from.style.zIndex = 1;
  const pairs = [...to.querySelectorAll('[data-morph]')].map((t) => {
    const f = from.querySelector(`[data-morph="${t.dataset.morph}"]`);
    return f && [f, t, f.getBoundingClientRect(), t.getBoundingClientRect()];
  }).filter(Boolean);

  const tl = gsap.timeline({ onComplete: done });
  tl.fromTo(camera, { scale: 1.04 }, { scale: 1, duration: 0.9, ease: 'power2.out' }, 0);
  tl.to(from, { opacity: 0, duration: 0.35 }, 0);
  for (const [f, t, fr, tr] of pairs) {
    f.style.visibility = 'hidden';
    const inner = t.querySelector('.dia-in');
    if (inner) tl.from(inner, { opacity: 0, duration: 0.35 }, 0.5);
    tl.fromTo(t,
      { x: (fr.left - tr.left) / scale, y: (fr.top - tr.top) / scale, scaleX: fr.width / tr.width, scaleY: fr.height / tr.height, transformOrigin: '0 0' },
      { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.75, ease: 'power3.inOut', clearProps: 'transform' }, 0);
  }
  reveal(tl, to, 0.35);
  return tl;
}

export function reveal(tl, el, at) {
  const h2 = el.querySelector('h2, h1');
  if (h2) tl.fromTo(h2, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'steps(10)', clearProps: 'clipPath' }, at);
  const rest = el.querySelectorAll('.kick, .lead, .badge, .sub, .pbtn, .hint, .card, .cd, .ph, .tbl');
  if (rest.length) tl.from(rest, { opacity: 0, y: 24, duration: 0.4, stagger: 0.07, clearProps: 'opacity,transform' }, at);
}
