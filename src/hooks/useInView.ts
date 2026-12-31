import { useEffect, useRef, useState } from 'react';
import type { HostInstance } from 'react-native';

type Callback = () => void;

const callbacks = new WeakMap<Element, Callback>();
let observer: IntersectionObserver | null = null;

function getObserver() {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer?.unobserve(entry.target);
        callbacks.get(entry.target)?.();
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.08 },
  );
  return observer;
}

/** Turns true the first time the element scrolls into view, and stays true. */
export function useInView<T = HostInstance>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current as unknown as Element | null;
    if (!element) return;
    callbacks.set(element, () => setInView(true));
    getObserver().observe(element);
    return () => {
      callbacks.delete(element);
      getObserver().unobserve(element);
    };
  }, []);

  return [ref, inView] as const;
}
