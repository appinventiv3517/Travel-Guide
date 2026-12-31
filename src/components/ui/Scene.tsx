import { createContext, use, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View, type HostInstance, type StyleProp, type ViewStyle } from 'react-native';
import { runOnJS, useAnimatedReaction, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { Photo, Shade } from '@/components/ui/Photo';
import type { Rise } from '@/components/ui/Type';
import type { PhotoId } from '@/data/photos';
import { useFilm } from '@/film/Film';
import type { Tone } from '@/film/projector';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import type { SectionId } from '@/lib/scroll';
import { color, css } from '@/theme/tokens';

type SceneProps = {
  id?: SectionId;
  /** Names the scene as a landmark. Leave out when it is part of a larger section. */
  labelledBy?: string;
  /** Changing this opens the new photograph from wherever the visitor pressed. */
  photo: PhotoId;
  focus?: [number, number];
  tone?: Partial<Tone>;
  dim?: number;
  /** Stacked above the next scene, so menus can hang over it. */
  raised?: boolean;
  children: ReactNode;
};

const usual: Tone = { bottom: 0.8, top: 0.35, left: 0, flat: 0.1 };

/** A stretch of the page that plays one shot of the film. Without the film it holds a still photograph. */
export function Scene({ id, labelledBy, photo, focus, tone, dim = 0, raised, children }: SceneProps) {
  const film = useFilm();
  const key = useId();
  const box = useRef<HostInstance>(null);
  const full = { ...usual, ...tone };
  const source = { photo, focus, tone: full, dim };
  const latest = useRef(source);
  latest.current = source;

  useEffect(() => {
    if (!film.running) return;
    return film.register(key, { element: box.current as unknown as HTMLElement, ...latest.current });
  }, [film.running, film.register, key]);

  const signature = JSON.stringify(source);
  useEffect(() => {
    film.update(key, latest.current);
  }, [film.update, key, signature]);

  return (
    <View
      ref={box}
      id={id}
      role={labelledBy ? 'region' : undefined}
      aria-labelledby={labelledBy}
      dataSet={{ tone: 'dark' }}
      style={{ zIndex: raised ? 2 : 1 }}
    >
      {film.running ? null : (
        <View aria-hidden style={[StyleSheet.absoluteFill, { backgroundColor: color.ink, pointerEvents: 'none' }]}>
          <View style={css({ position: 'sticky', top: 0, height: '100lvh', overflow: 'hidden' })}>
            <Photo id={photo} sizes="100vw" alt="" focus={focus} style={{ flex: 1 }} />
            <Shade gradient={`linear-gradient(to top, rgba(20,18,15,${full.bottom}), rgba(20,18,15,0) 75%), linear-gradient(rgba(20,18,15,${full.top}), rgba(20,18,15,0) 42%)`} />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: color.ink, opacity: Math.max(full.flat, dim) }]} />
          </View>
        </View>
      )}
      {children}
    </View>
  );
}

type ActState = { stage: Rise; held: SharedValue<number> };
const ActContext = createContext<ActState | null>(null);

/** Whether the surrounding act's words should be on screen, and how far it has been held. */
export function useAct(): ActState {
  const act = use(ActContext);
  const fallback = useSharedValue(0);
  return act ?? { stage: 'shown', held: fallback };
}

type ActProps = {
  /** How many screens of scrolling the content is held for. 1 does not hold. */
  length?: number;
  /** Clears its words away before the next act of the same scene arrives. */
  clears?: boolean;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Holds its content on screen while the film moves, then lets it go. */
export function Act({ length = 1, clears, children, style }: ActProps) {
  const { isPhone, gutter } = useBreakpoint();
  const reduced = useReducedMotion();
  const { started } = useFilm();
  const box = useRef<HostInstance>(null);
  const entering = useScrollProgress(box, 'enter', !reduced);
  const held = useScrollProgress(box, 'pin', !reduced);
  const [stage, setStage] = useState<Rise>('hidden');
  const holds = length > 1 && !reduced;
  const screens = holds ? 1 + (length - 1) * (isPhone ? 0.8 : 1) : 1;

  useAnimatedReaction(
    (): Rise => (entering.value < 0.6 ? 'hidden' : clears && holds && held.value > 0.88 ? 'gone' : 'shown'),
    (now, before) => {
      if (now !== before) runOnJS(setStage)(now);
    },
    [holds, clears],
  );
  const visible: Rise = reduced ? 'shown' : started ? stage : 'hidden';

  return (
    <ActContext value={{ stage: visible, held }}>
      <View ref={box} style={css({ minHeight: `${screens * 100}svh` })}>
        <View
          inert={visible === 'gone'}
          style={[
            css({ position: 'sticky', top: 0, minHeight: '100svh', justifyContent: 'space-between', overflowX: 'clip' }),
            { paddingHorizontal: gutter, paddingTop: isPhone ? 96 : 116, paddingBottom: isPhone ? 36 : 44, gap: 28 },
            style,
          ]}
        >
          {children}
        </View>
      </View>
    </ActContext>
  );
}
