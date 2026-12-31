import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { photos, type PhotoId } from '@/data/photos';
import { Projector, type Frame, type Shot, type Tone } from '@/film/projector';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { css } from '@/theme/tokens';

export type SceneSource = {
  element: HTMLElement;
  photo: PhotoId;
  focus?: [number, number];
  tone: Tone;
  /** Extra evenness of dark once working content is over the picture. */
  dim: number;
};

type Entry = SceneSource & { swap: { from: PhotoId; started: number; origin: [number, number] } | null };

type FilmState = {
  /** Whether the film is running. If not, scenes show plain photographs. */
  running: boolean;
  /** True once the opening has begun and the first words may appear. */
  started: boolean;
  /** 0 to 1 while the first pictures load. */
  loaded: number;
  register: (key: string, source: SceneSource) => () => void;
  update: (key: string, source: Omit<SceneSource, 'element'>) => void;
};

const FilmContext = createContext<FilmState | null>(null);

export function useFilm(): FilmState {
  const film = use(FilmContext);
  if (!film) throw new Error('useFilm must be used inside FilmProvider');
  return film;
}

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const openingMs = 2000;
const swapMs = 1300;
const plain: Tone = { bottom: 0, top: 0, left: 0, flat: 0 };

/** Where the visitor last pressed, as fractions of the window. Lenses open from here. */
export const lastPress: { at: [number, number] } = { at: [0.5, 0.5] };

/**
 * One fixed canvas behind the whole page. It works out from the scroll position which scene is on
 * screen, how far the camera has moved into it, and how far the next one has opened.
 */
export function FilmProvider({ first, children }: { first: PhotoId[]; children: ReactNode }) {
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const scenes = useRef(new Map<string, Entry>());
  const wake = useRef<() => void>(() => {});
  const [supported, setSupported] = useState(true);
  const [started, setStarted] = useState(false);
  const [loaded, setLoaded] = useState(0);
  const running = supported && !reduced;

  useEffect(() => {
    if (reduced) return;
    const element = canvas.current;
    const projector = element && Projector.create(element);
    if (!projector) {
      setSupported(false);
      return;
    }

    let frame = 0;
    let opened = 0;
    let lastY = window.scrollY;
    let rush = 0;
    const walks = new Map<string, number>();
    const pointer = { x: -999, y: -999, wanted: 0 };
    const loupe = { x: -999, y: -999, radius: 0 };

    const shotOf = (key: string, entry: Entry, rawWalk: number, photo = entry.photo): Shot => {
      // The camera follows the scroll with a little weight.
      const before = walks.get(key) ?? rawWalk;
      const walk = Math.abs(rawWalk - before) < 0.0004 ? rawWalk : before + (rawWalk - before) * 0.14;
      walks.set(key, walk);
      const flat = 1 - (1 - entry.tone.flat) * (1 - entry.dim * clamp((walk - 0.1) / 0.3));
      return { photo, focus: entry.focus ?? photos[photo].focus, walk, tone: { ...entry.tone, flat } };
    };

    const step = (now: number) => {
      frame = 0;
      const screen = window.innerHeight;
      const placed = [...scenes.current.entries()]
        .map(([key, entry]) => ({ key, entry, box: entry.element.getBoundingClientRect() }))
        .sort((a, b) => a.box.top - b.box.top);
      if (placed.length === 0) return;

      const index = Math.max(0, placed.findLastIndex(({ box }) => box.top <= 0.5));
      const here = placed[index];
      const next = placed[index + 1] as (typeof placed)[number] | undefined;
      const walkOf = (box: DOMRect) => clamp(-box.top / Math.max(1, box.height - screen));
      const arriving = next ? clamp((screen - next.box.top) / screen) : 0;

      const y = window.scrollY;
      rush += (clamp(Math.abs(y - lastY) / 90) - rush) * 0.16;
      lastY = y;
      if (loupe.radius < 1) Object.assign(loupe, { x: pointer.x, y: pointer.y });
      loupe.x += (pointer.x - loupe.x) * 0.2;
      loupe.y += (pointer.y - loupe.y) * 0.2;
      loupe.radius += (pointer.wanted - loupe.radius) * 0.14;

      const now01 = opened ? clamp((now - opened) / openingMs) : 0;
      const { swap } = here.entry;
      const swapped = swap ? clamp((now - swap.started) / swapMs) : 1;
      if (swap && swapped >= 1) here.entry.swap = null;

      let shown: Pick<Frame, 'from' | 'to' | 'open' | 'origin'>;
      if (now01 < 1) {
        shown = { from: { photo: null, focus: [50, 50], walk: 0, tone: plain }, to: shotOf(here.key, here.entry, walkOf(here.box)), open: ease(now01), origin: [0.5, 0.5] };
      } else if (next && arriving > 0) {
        shown = { from: shotOf(here.key, here.entry, walkOf(here.box)), to: shotOf(next.key, next.entry, 0), open: Math.pow(arriving, 1.5), origin: [0.5, 0.5] };
      } else if (swap && swapped < 1) {
        const walk = walkOf(here.box);
        shown = { from: shotOf(here.key, here.entry, walk, swap.from), to: shotOf(here.key, here.entry, walk), open: ease(swapped), origin: swap.origin };
      } else {
        shown = { from: shotOf(here.key, here.entry, walkOf(here.box)), to: null, open: 0, origin: [0.5, 0.5] };
      }
      projector.draw({ ...shown, loupe, rush });

      // Have the neighbours ready before they are needed.
      for (const near of [placed[index + 1], placed[index + 2], placed[index - 1]]) if (near) void projector.prepare(near.entry.photo);

      const settling =
        (opened > 0 && now01 < 1) || rush > 0.004 || (!!swap && swapped < 1) ||
        Math.abs(loupe.radius - pointer.wanted) > 0.3 || (pointer.wanted > 0 && Math.hypot(loupe.x - pointer.x, loupe.y - pointer.y) > 0.3) ||
        Math.abs((walks.get(here.key) ?? 0) - walkOf(here.box)) > 0.0004;
      if (settling) wake.current();
    };
    wake.current = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    projector.onPicture = () => wake.current();

    // The opening waits for the first pictures, but never for long.
    let cancelled = false;
    let count = 0;
    const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
    const arrived = first.map((id) => projector.prepare(id).then(() => {
      count += 1;
      if (!cancelled) setLoaded(Math.min(0.98, count / first.length));
    }));
    void Promise.all([Promise.race([Promise.all(arrived), pause(5000)]), pause(1400)]).then(() => {
      if (cancelled) return;
      setLoaded(1);
      opened = performance.now() + 260;
      setTimeout(() => { if (!cancelled) setStarted(true); }, 700);
      wake.current();
    });

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      // Put the glass away over anything the visitor needs to read or press.
      const busy = (event.target as Element | null)?.closest?.('button, a, input, [role="option"], [role="radio"], [data-loupe="off"]');
      pointer.wanted = busy ? 0 : Math.min(150, window.innerWidth * 0.085);
      wake.current();
    };
    const onLeave = () => {
      pointer.wanted = 0;
      wake.current();
    };
    const onPress = (event: PointerEvent) => {
      lastPress.at = [event.clientX / window.innerWidth, event.clientY / window.innerHeight];
    };
    const onScroll = () => wake.current();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onPress, { passive: true, capture: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      wake.current = () => {};
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onPress, { capture: true });
      document.documentElement.removeEventListener('pointerleave', onLeave);
      projector.dispose();
    };
    // `first` is a fixed list from the page.
  }, [reduced]);

  const register = useCallback((key: string, source: SceneSource) => {
    scenes.current.set(key, { ...source, swap: null });
    wake.current();
    return () => {
      scenes.current.delete(key);
      wake.current();
    };
  }, []);

  const update = useCallback((key: string, source: Omit<SceneSource, 'element'>) => {
    const entry = scenes.current.get(key);
    if (!entry) return;
    const swap = entry.photo === source.photo ? entry.swap : { from: entry.photo, started: performance.now(), origin: lastPress.at };
    scenes.current.set(key, { ...entry, ...source, swap });
    wake.current();
  }, []);

  const value = useMemo<FilmState>(
    () => ({ running, started: started || !running, loaded: running ? loaded : 1, register, update }),
    [running, started, loaded, register, update],
  );

  return (
    <FilmContext value={value}>
      {running ? <canvas ref={canvas} aria-hidden data-film="" style={css({ position: 'fixed', top: 0, left: 0, width: '100%', height: '100lvh', zIndex: 0 })} /> : null}
      {children}
    </FilmContext>
  );
}
