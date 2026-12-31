import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import { Photo } from '@/components/ui/Photo';
import { photos, type PhotoId } from '@/data/photos';
import { Projector } from '@/film/projector';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/** Walks the visitor down a photographed street as `progress` goes from 0 to 1. Holds a still photograph without WebGL. */
export function StreetWalk({ photo, progress }: { photo: PhotoId; progress: SharedValue<number> }) {
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    if (reduced || !element) return;
    const projector = Projector.create(element);
    if (!projector) return;

    let frame = 0;
    let near = false;
    let walk = progress.value;
    const draw = () => {
      frame = near ? requestAnimationFrame(draw) : 0;
      if (!projector.shows(photo)) return;
      // The camera follows the scroll with a little weight.
      const gap = progress.value - walk;
      if (Math.abs(gap) < 0.0003 && element.dataset.drawn) return;
      walk += gap * 0.12;
      element.dataset.drawn = 'yes';
      projector.draw({ photo, focus: photos[photo].focus, walk });
    };
    projector.onPicture = () => setReady(projector.shows(photo));
    // Loads and draws only while the street is on screen or about to be.
    const watcher = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (!near) return;
      void projector.prepare(photo);
      if (!frame) frame = requestAnimationFrame(draw);
    }, { rootMargin: '60% 0px' });
    watcher.observe(element);
    const onResize = () => delete element.dataset.drawn;
    window.addEventListener('resize', onResize);
    return () => {
      watcher.disconnect();
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frame);
      setReady(false);
    };
  }, [photo, progress, reduced]);

  return (
    <View aria-hidden style={StyleSheet.absoluteFill}>
      <Photo id={photo} sizes="100vw" alt="" style={StyleSheet.absoluteFill} />
      {reduced ? null : <canvas ref={canvas} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ready ? 1 : 0 }} />}
    </View>
  );
}
