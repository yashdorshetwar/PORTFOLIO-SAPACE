import { useEffect } from 'react';

/** Moves every [data-depth] element slightly with the scroll, so stacked windows feel layered. */
export function useDrift() {
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)');
    const items = [...document.querySelectorAll<HTMLElement>('[data-depth]')];
    let queued = false;
    const update = () => {
      queued = false;
      for (const el of items) {
        if (!wide.matches) { el.style.translate = ''; continue; }
        const parent = el.parentElement!.getBoundingClientRect();
        const middle = parent.top + el.offsetTop + el.offsetHeight / 2 - window.innerHeight / 2;
        const amount = Math.max(-1, Math.min(1, middle / window.innerHeight));
        el.style.translate = `0 ${(amount * Number(el.dataset.depth)).toFixed(1)}px`;
      }
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => { window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); };
  }, []);
}
