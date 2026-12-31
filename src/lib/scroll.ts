export type SectionId =
  | 'planner'
  | 'explore'
  | 'trips'
  | 'saved-trips'
  | 'wishlist'
  | 'route'
  | 'how-it-works'
  | 'collection'
  | 'faq';

/** Scrolls to a section and moves keyboard focus there, so the next Tab continues from it. */
export function scrollToSection(id: SectionId, focusId?: string) {
  const section = document.getElementById(id);
  if (!section) return;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  section.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  const target = (focusId && document.getElementById(focusId)) || section;
  if (target === section) section.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}
