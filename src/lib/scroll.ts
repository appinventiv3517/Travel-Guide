import Lenis from 'lenis';

export type SectionId = 'top' | 'search' | 'discover' | 'trips' | 'plan' | 'collection';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis: Lenis | null = null;

/** True from a jump to a section until the visitor scrolls on their own again. */
export const travel = { jumped: false };

/** Gives wheel scrolling some weight. Touch, keyboard, and reduced motion keep the browser's own scrolling. */
export function startSmoothScroll(): () => void {
  if (calm()) return () => {};
  lenis = new Lenis({ autoRaf: true, lerp: 0.09, wheelMultiplier: 0.9 });
  return () => {
    lenis?.destroy();
    lenis = null;
  };
}

/** Holds the page still behind a menu or panel. Returns the release. */
export function holdPage(): () => void {
  const root = document.documentElement;
  const gap = window.innerWidth - root.clientWidth;
  lenis?.stop();
  root.style.overflow = 'hidden';
  root.style.paddingRight = `${gap}px`;
  return () => {
    root.style.overflow = '';
    root.style.paddingRight = '';
    lenis?.start();
  };
}

export function scrollToY(top: number, instant = false) {
  travel.jumped = true;
  if (lenis && !instant) lenis.scrollTo(top, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else window.scrollTo({ top, behavior: 'instant' });
}

/** Moves to a section and puts keyboard focus there, so the next Tab continues from it. */
export function scrollToSection(id: SectionId) {
  const section = document.getElementById(id);
  if (!section) return;
  scrollToY(section.getBoundingClientRect().top + window.scrollY);
  section.setAttribute('tabindex', '-1');
  section.focus({ preventScroll: true });
}
