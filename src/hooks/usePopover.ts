import { useEffect, useRef, useState } from 'react';
import type { HostInstance } from 'react-native';

/** Roughly the height of the calendar and the category list. */
const tallest = 400;

/** Open state for a popover that closes on Escape, an outside press, or focus leaving. */
export function usePopover() {
  const [open, setOpenState] = useState(false);
  const [above, setAbove] = useState(false);
  const root = useRef<HostInstance>(null);

  useEffect(() => {
    if (!open) return;
    const element = root.current as unknown as HTMLElement;
    const leave = (event: Event) => {
      if (!element.contains(event.target as Node)) setOpenState(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      setOpenState(false);
      element.querySelector<HTMLElement>('[aria-haspopup]')?.focus();
    };
    document.addEventListener('pointerdown', leave);
    document.addEventListener('focusin', leave);
    element.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', leave);
      document.removeEventListener('focusin', leave);
      element.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const setOpen = (next: boolean) => {
    const box = (root.current as unknown as HTMLElement | null)?.getBoundingClientRect();
    if (next && box) setAbove(box.bottom + tallest > window.innerHeight && box.top > tallest);
    setOpenState(next);
  };

  const close = () => {
    setOpen(false);
    (root.current as unknown as HTMLElement | null)?.querySelector<HTMLElement>('[aria-haspopup]')?.focus();
  };

  return { open, above, setOpen, close, root };
}
