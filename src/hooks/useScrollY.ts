import { useEffect } from 'react';
import { useSharedValue } from 'react-native-reanimated';

/** Page scroll offset as a shared value, for parallax without re-rendering React. */
export function useScrollY(enabled = true) {
  const scrollY = useSharedValue(0);

  useEffect(() => {
    if (!enabled) {
      scrollY.set(0);
      return;
    }
    const update = () => scrollY.set(window.scrollY);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [enabled, scrollY]);

  return scrollY;
}
