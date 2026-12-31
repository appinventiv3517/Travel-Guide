import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming, Easing } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { DrawnPath } from '@/components/illustrations/DrawnPath';
import { StarIcon } from '@/components/illustrations/Icons';
import { StopIcon } from '@/components/illustrations/StopIcon';
import { Button } from '@/components/ui/Button';
import { TextButton } from '@/components/ui/Fields';
import { Ambient, Reveal, springy } from '@/components/ui/Motion';
import { Section, SectionIntro } from '@/components/ui/Section';
import { useToast } from '@/components/ui/Toast';
import { Body, Heading, TagText } from '@/components/ui/Type';
import { mapStops } from '@/data/samples';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { routePath, type Point } from '@/lib/path';
import { useCollector, type SavedPlan } from '@/state/CollectorContext';
import { color, shadow } from '@/theme/tokens';

const routePlan: SavedPlan = { id: 'route-map', title: 'A day for the curious', detail: `${mapStops.length} demo stops` };

const sizes = { wide: { width: 860, height: 520 }, tall: { width: 360, height: 520 } };

/** Night-blue streets, a river and a park. Entirely made up. */
function Streets({ tall }: { tall: boolean }) {
  const { width, height } = tall ? sizes.tall : sizes.wide;
  return (
    <>
      <Rect width={width} height={height} fill="#1C2C55" />
      <G stroke="#2B3E70" strokeWidth={tall ? 9 : 12} fill="none" strokeLinecap="round">
        {tall ? (
          <Path d="M-10 90l390 50M-10 210l390 40M-10 330l390 30M-10 450l390 34M60-10l-20 540M150-10l-6 540M240-10l14 540M320-10l22 540" />
        ) : (
          <Path d="M-10 90l880 60M-10 220l880 50M-10 350l880 30M-10 460l880 20M90-10l-30 540M220-10l-10 540M350-10l0 540M480-10l20 540M620-10l30 540M760-10l20 540" />
        )}
      </G>
      <Path
        d={tall ? 'M-20 400c90-60 130 20 210-30s80-130 190-120' : 'M-20 440c160-90 240 40 400-30s170-240 330-220 100 90 180 60'}
        stroke={color.cobalt} strokeWidth={tall ? 34 : 46} fill="none" strokeLinecap="round"
      />
      <Path
        d={tall ? 'M-20 400c90-60 130 20 210-30s80-130 190-120' : 'M-20 440c160-90 240 40 400-30s170-240 330-220 100 90 180 60'}
        stroke="#5871F2" strokeWidth={2.5} strokeDasharray="16 22" fill="none" strokeLinecap="round"
      />
      <G transform={tall ? 'translate(206 392) scale(.8)' : 'translate(560 352)'}>
        <Path d="M10 20C40-14 130-4 150 34s-10 88-70 90S-20 60 10 20z" fill="#2F6B5C" />
        {[[34, 40], [66, 30], [98, 46], [52, 74], [90, 84]].map(([x, y]) => (
          <G key={`${x}`}><Circle cx={x} cy={y} r={12} fill={color.mint} /><Path d={`M${x} ${y + 4}v16`} stroke={color.ink} strokeWidth={3} /></G>
        ))}
      </G>
      <G transform={tall ? 'translate(284 22) scale(.72)' : 'translate(66 56)'}>
        <Circle cx={36} cy={36} r={32} fill="none" stroke={color.onInkSoft} strokeWidth={2} />
        <Path d="M36 2l7 27 27 7-27 7-7 27-7-27-27-7 27-7z" fill={color.onInkSoft} />
      </G>
    </>
  );
}

export function RouteMap() {
  const { isDesktop, isPhone } = useBreakpoint();
  const reduced = useReducedMotion();
  const { isSaved, toggleSaved } = useCollector();
  const toast = useToast();
  const [index, setIndex] = useState(0);
  const [mapWidth, setMapWidth] = useState(0);
  const [mapRef, seen] = useInView();
  const saved = isSaved(routePlan.id);
  const stop = mapStops[index];

  const size = isPhone ? sizes.tall : sizes.wide;
  const route = useMemo(
    () => routePath(mapStops.map((item): Point => {
      const [x, y] = isPhone ? item.tall : item.wide;
      return [x * size.width, y * size.height];
    })),
    [isPhone, size],
  );

  // The star walks along sampled points of the same curve the line is drawn on.
  const walk = useMemo(() => {
    const points = route.sample(48);
    return {
      steps: points.map((_, i) => (route.length * i) / (points.length - 1)),
      xs: points.map(([x]) => (x / size.width) * mapWidth),
      ys: points.map(([, y]) => (y / size.width) * mapWidth),
    };
  }, [route, size, mapWidth]);

  const travelled = route.stops[index];
  const distance = useSharedValue(0);
  useEffect(() => {
    distance.set(reduced ? travelled : withTiming(travelled, { duration: 1000, easing: Easing.bezier(0.5, 0, 0.2, 1) }));
  }, [distance, travelled, reduced]);
  const walker = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(distance.value, walk.steps, walk.xs) },
      { translateY: interpolate(distance.value, walk.steps, walk.ys) },
    ],
  }));

  return (
    <Section id="route" labelledBy="route-title" background={color.ink} dark>
      <View style={{ flexDirection: isDesktop ? 'row' : 'column', alignItems: isDesktop ? 'flex-end' : 'flex-start', justifyContent: 'space-between', gap: 24 }}>
        <SectionIntro
          id="route-title"
          onDark
          title="A route made for the way you collect."
          text="See the day take shape before you head out the door."
        />
        <Reveal from="right" delay={200}>
          <TagText tint={color.onInkSoft}>Fictional map and stops, for this demo only</TagText>
        </Reveal>
      </View>

      <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: isDesktop ? 28 : 20, marginTop: 40, alignItems: 'stretch' }}>
        <Reveal from="grow" duration={900} style={isDesktop ? { flex: 1 } : undefined}>
          <View
            ref={mapRef}
            onLayout={(event) => setMapWidth(event.nativeEvent.layout.width)}
            style={{ width: '100%', aspectRatio: size.width / size.height, borderRadius: 14, overflow: 'hidden' }}
          >
            <Svg width="100%" height="100%" viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden>
              <Streets tall={isPhone} />
              <Path d={route.d} fill="none" stroke={color.ink} strokeWidth={14} strokeLinecap="round" opacity={0.55} />
              <Path d={route.d} fill="none" stroke={color.paper} strokeWidth={4} strokeDasharray="1 11" strokeLinecap="round" />
              <DrawnPath d={route.d} length={route.length} drawn={seen ? travelled : 0} stroke={color.yellow} strokeWidth={6} duration={1000} />
            </Svg>
            <View role="list" aria-label="Route stops" style={StyleSheet.absoluteFill}>
              {mapStops.map((item, stopIndex) => {
                const [x, y] = isPhone ? item.tall : item.wide;
                const current = stopIndex === index;
                const passed = stopIndex < index;
                // Labels sit on whichever side has room.
                const labelLeft = isPhone && x > 0.5;
                return (
                  <View key={item.id} role="listitem" style={{ position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, zIndex: current ? 3 : 2 }}>
                    <View style={{ position: 'absolute', left: -26, top: -26 }}>
                      <Reveal from="stamp" show={seen} delay={300 + stopIndex * 170} duration={480}>
                        <Pressable
                          role="button"
                          aria-label={`Stop ${stopIndex + 1}: ${item.title}`}
                          aria-current={current ? 'step' : undefined}
                          onPress={() => setIndex(stopIndex)}
                          style={{ borderRadius: 26 }}
                        >
                          {({ hovered, pressed }) => (
                            <>
                              <Animated.View
                                style={[
                                  styles.pin,
                                  {
                                    backgroundColor: current || passed ? color.yellow : color.paper,
                                    transform: [{ scale: pressed ? 0.92 : current ? 1.16 : hovered ? 1.1 : 1 }],
                                    boxShadow: current ? '0 0 0 7px rgba(248,197,55,.3)' : '0 0 0 0 rgba(248,197,55,0)',
                                    transitionProperty: ['transform', 'backgroundColor', 'boxShadow'],
                                    transitionDuration: 380,
                                    transitionTimingFunction: springy,
                                  },
                                ]}
                              >
                                <StopIcon id={item.id} />
                              </Animated.View>
                              <View style={[styles.label, isPhone ? (labelLeft ? { right: 62, top: 12 } : { left: 62, top: 12 }) : styles.labelBelow]}>
                                <TagText style={{ fontSize: isPhone ? 16 : 18, whiteSpace: 'nowrap' } as object}>{item.title}</TagText>
                              </View>
                            </>
                          )}
                        </Pressable>
                      </Reveal>
                    </View>
                  </View>
                );
              })}
            </View>
            {mapWidth > 0 ? (
              <Animated.View style={[styles.walker, walker]}>
                <View style={{ position: 'absolute', left: -44, top: -48 }}>
                  <Ambient kind="spin" seconds={5}><StarIcon size={26} tint={color.paper} /></Ambient>
                </View>
              </Animated.View>
            ) : null}
          </View>
        </Reveal>

        <Reveal from="right" delay={220} style={isDesktop ? { width: 340 } : undefined}>
          <View dataSet={{ tone: 'light' }} style={styles.card}>
            <View
              role="progressbar"
              aria-label="Route progress"
              aria-valuemin={1}
              aria-valuemax={mapStops.length}
              aria-valuenow={index + 1}
              aria-valuetext={`Stop ${index + 1} of ${mapStops.length}`}
              style={{ gap: 10 }}
            >
              <TagText>{`Stop ${index + 1} of ${mapStops.length}`}</TagText>
              <View style={styles.track}>
                <Animated.View
                  style={[
                    styles.fill,
                    { width: `${(index / (mapStops.length - 1)) * 100}%`, transitionProperty: 'width', transitionDuration: 900 },
                  ]}
                />
              </View>
            </View>
            <View aria-live="polite" style={{ flexGrow: 1, minHeight: isDesktop ? 210 : undefined }}>
              <Reveal key={stop.id} from="up" duration={420} style={{ gap: 10 }}>
                {isDesktop ? <View style={styles.disc}><StopIcon id={stop.id} size={38} /></View> : null}
                <TagText tint={color.cobalt}>{`${stop.label}, ${stop.time.toLowerCase()}`}</TagText>
                <Heading level={3} size="card">{stop.title}</Heading>
                <Body>{stop.detail}</Body>
              </Reveal>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <TextButton label="Previous stop" onPress={() => setIndex(index - 1)} disabled={index === 0} />
              <TextButton label="Next stop" onPress={() => setIndex(index + 1)} disabled={index === mapStops.length - 1} />
            </View>
            <Button
              label={saved ? 'Route saved' : 'Save this route'}
              variant={saved ? 'outline' : 'primary'}
              pressedState={saved}
              hint="Save this route"
              wide
              onPress={() => toast(toggleSaved(routePlan) ? 'Route saved to your trips' : 'Route removed from your trips')}
            />
          </View>
        </Reveal>
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  pin: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: color.ink },
  label: { position: 'absolute', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 4, backgroundColor: color.paper },
  labelBelow: { top: 66, left: 26, transform: [{ translateX: '-50%' }] },
  walker: { position: 'absolute', left: 0, top: 0, width: 0, height: 0, zIndex: 4, pointerEvents: 'none' },
  card: { flex: 1, gap: 20, padding: 24, borderRadius: 14, backgroundColor: color.card, boxShadow: shadow.lifted },
  disc: { width: 76, height: 76, borderRadius: 38, marginBottom: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: color.yellow },
  track: { height: 8, borderRadius: 4, backgroundColor: color.sky, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: color.cobalt },
});
