import { useEffect, type RefObject } from 'react';
import type { HostInstance } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

type Listener = () => void;
const listeners = new Set<Listener>();
let frame = 0;

const schedule = () => {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    listeners.forEach((listener) => listener());
  });
};

function listen(listener: Listener) {
  if (listeners.size === 0) {
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
  };
}

/**
 * How far an element has scrolled, from 0 to 1.
 * "pass": from its top entering the screen to its bottom leaving. "pin": while a sticky child is held in place.
 * "enter": while its first screenful arrives.
 */
export function useScrollProgress(ref: RefObject<HostInstance | null>, mode: 'pass' | 'pin' | 'enter' = 'pass', enabled = true) {
  const rest = mode === 'pass' ? 0.5 : mode === 'enter' ? 1 : 0;
  const progress = useSharedValue(rest);

  useEffect(() => {
    if (!enabled) {
      progress.set(rest);
      return;
    }
    const element = ref.current as unknown as HTMLElement | null;
    if (!element) return;
    const measure = () => {
      const { top, height } = element.getBoundingClientRect();
      const screen = window.innerHeight;
      const value =
        mode === 'pass' ? (screen - top) / (screen + height) : mode === 'pin' ? -top / Math.max(1, height - screen) : (screen - top) / screen;
      progress.set(Math.min(1, Math.max(0, value)));
    };
    measure();
    return listen(measure);
  }, [enabled, mode, progress, ref, rest]);

  return progress;
}
