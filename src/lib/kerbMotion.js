import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from './gsap';

export { gsap, ScrollTrigger };
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

export const isStatic = () =>
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('static');

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
export const seg = (v, a, b) => clamp((v - a) / (b - a));
export const pad2 = (n) => String(n).padStart(2, '0');

let lifted = false;
export const kerb = {
  get lifted() { return lifted; },
  lift() {
    lifted = true;
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('kerb:lift'));
  },
  reset() {
    lifted = false;
  },
};

export function onKerbLift(fn) {
  if (lifted) { fn(); return () => {}; }
  const h = () => fn();
  window.addEventListener('kerb:lift', h, { once: true });
  return () => window.removeEventListener('kerb:lift', h);
}

export function tick(fn) {
  let t = 0;
  const f = (_, delta) => {
    const dt = Math.min(delta || 16, 100) / 1000;
    t += dt;
    fn(dt, t);
  };
  gsap.ticker.add(f);
  return () => gsap.ticker.remove(f);
}

export function watchVisible(el, set, margin = '20%') {
  if (!el || typeof IntersectionObserver === 'undefined') {
    set(true);
    return () => {};
  }
  const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: `${margin} 0px` });
  io.observe(el);
  return () => io.disconnect();
}

export function lenisVelocity() {
  return (typeof window !== 'undefined' && (window.lenis?.velocity || window.__lenis?.velocity)) || 0;
}

export function usePinProgress(ref, cb, staticP = 1, start = 'top top', end = 'bottom bottom') {
  const cbRef = useRef(cb);
  cbRef.current = cb;
  useEffect(() => {
    if (!ref.current) return undefined;
    if (isStatic()) {
      cbRef.current(staticP);
      return undefined;
    }
    const st = ScrollTrigger.create({
      trigger: ref.current,
      start,
      end,
      onUpdate: (s) => cbRef.current(s.progress),
      onRefresh: (s) => cbRef.current(s.progress),
    });
    cbRef.current(st.progress);
    return () => st.kill();
  }, [ref, staticP, start, end]);
}
