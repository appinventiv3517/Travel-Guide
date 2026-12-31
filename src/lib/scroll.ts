export type SectionId = 'top' | 'discover' | 'trips' | 'plan' | 'collection';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Scrolls to a section and moves keyboard focus there, so the next Tab continues from it. */
export function scrollToSection(id: SectionId) {
  const section = document.getElementById(id);
  if (!section) return;
  section.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
  section.setAttribute('tabindex', '-1');
  section.focus({ preventScroll: true });
}
