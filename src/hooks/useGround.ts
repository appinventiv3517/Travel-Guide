import { useEffect, useState } from 'react';

import { travel } from '@/lib/scroll';

export type Ground = 'dark' | 'light';

/** What the header is floating over, and whether to tuck it away while the visitor reads on. */
export function useGround(at = 42) {
  const [state, setState] = useState<{ ground: Ground; top: boolean; tucked: boolean }>({ ground: 'dark', top: true, tucked: false });

  useEffect(() => {
    let frame = 0;
    let turned = window.scrollY;
    let last = window.scrollY;
    let down = false;
    const measure = () => {
      frame = 0;
      const y = window.scrollY;
      if (y > last !== down && y !== last) {
        down = y > last;
        turned = last;
      }
      last = y;
      const under = [...document.querySelectorAll<HTMLElement>('[data-ground]')].filter((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= at && bottom > at;
      }).pop();
      const ground = under?.dataset.ground === 'light' ? 'light' : 'dark';
      const top = y < 80;
      setState((now) => {
        // After a jump the header stays, ready for the next one. Otherwise, a little travel in one
        // direction first, so it does not flicker.
        const tucked = top || travel.jumped ? false : Math.abs(y - turned) > 24 ? down : now.tucked;
        return now.ground === ground && now.top === top && now.tucked === tucked ? now : { ground, top, tucked };
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const onOwnScroll = () => { travel.jumped = false; };
    measure();
    for (const type of ['wheel', 'touchmove', 'keydown'] as const) window.addEventListener(type, onOwnScroll, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // Grounds also change without scrolling, when a category is picked.
    const watcher = new MutationObserver(schedule);
    watcher.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-ground'] });
    return () => {
      cancelAnimationFrame(frame);
      for (const type of ['wheel', 'touchmove', 'keydown'] as const) window.removeEventListener(type, onOwnScroll);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      watcher.disconnect();
    };
  }, [at]);

  return state;
}
