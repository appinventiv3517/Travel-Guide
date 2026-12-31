/** Where the visitor last pressed, as fractions of the window. Full-screen pages open from here. */
export const lastPress: { at: [number, number] } = { at: [0.5, 0.5] };

export function trackPresses(): () => void {
  const onPress = (event: PointerEvent) => {
    lastPress.at = [event.clientX / window.innerWidth, event.clientY / window.innerHeight];
  };
  window.addEventListener('pointerdown', onPress, { passive: true, capture: true });
  return () => window.removeEventListener('pointerdown', onPress, { capture: true });
}
