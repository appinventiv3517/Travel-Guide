import { useMemo, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { DrawnPath } from '@/components/illustrations/DrawnPath';
import { CheckIcon } from '@/components/illustrations/Icons';
import { ItemArt } from '@/components/illustrations/ItemArt';
import { Ambient, Reveal } from '@/components/ui/Motion';
import { Section, SectionIntro } from '@/components/ui/Section';
import { Body, Heading, TagText } from '@/components/ui/Type';
import type { ArtId } from '@/data/samples';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useInView } from '@/hooks/useInView';
import { routePath } from '@/lib/path';
import { color, font, shadow } from '@/theme/tokens';

function CollectArt() {
  const fan: [ArtId, string, number][] = [['comics', '-14deg', 0], ['watches', '2deg', 62], ['records', '15deg', 124]];
  return (
    <View style={{ width: 240, height: 180 }}>
      {fan.map(([id, rotate, left], index) => (
        <View key={id} style={{ position: 'absolute', left, top: index === 1 ? 10 : 34 }}>
          <Reveal from="pin" delay={200 + index * 140}>
            <Ambient kind="sway" seconds={3.6 + index * 0.7} style={{ transformOrigin: '50% 0' }}>
              <View style={[styles.miniCard, { transform: [{ rotate }] }]}><ItemArt id={id} size={82} /></View>
            </Ambient>
          </Reveal>
        </View>
      ))}
    </View>
  );
}

const miniRoute = routePath([[26, 128], [80, 74], [128, 108], [176, 40], [214, 70]]);

function ShapeArt() {
  const [ref, seen] = useInView();
  return (
    <View ref={ref} style={{ width: 240, height: 180, justifyContent: 'center', filter: 'drop-shadow(0 12px 14px rgba(20,33,63,.25))' as never }}>
      <Svg width={240} height={160} viewBox="0 0 240 160" aria-hidden>
        <Path d="M4 20L62 4l58 16 58-16 58 16v124l-58 12-58-12-58 12-58-12z" fill={color.mint} />
        <Path d="M62 4l58 16v124l-58 12zM178 4l58 16v124l-58 12z" fill="#93CFAF" />
        <Path d="M4 60c60 20 110-30 232 10" stroke={color.sky} strokeWidth={16} fill="none" />
        <DrawnPath d={miniRoute.d} length={miniRoute.length} drawn={seen ? miniRoute.length : 0} stroke={color.cobalt} strokeWidth={5} duration={1900} delay={500} />
        {[[26, 128], [128, 108], [214, 70]].map(([x, y]) => (
          <Circle key={x} cx={x} cy={y} r={8} fill={color.card} stroke={color.cobalt} strokeWidth={4} />
        ))}
      </Svg>
    </View>
  );
}

function KeepArt() {
  return (
    <View style={{ width: 240, height: 180 }}>
      <Svg width={240} height={180} viewBox="0 0 240 180" style={{ filter: 'drop-shadow(0 12px 14px rgba(20,33,63,.25))' } as object} aria-hidden>
        <Rect x={44} y={14} width={150} height={154} rx={8} fill={color.cobalt} />
        <Rect x={58} y={20} width={130} height={142} rx={4} fill={color.card} />
        <G stroke={color.ink} strokeWidth={3} strokeLinecap="round">
          <Path d="M78 48h52M78 66h84M78 110h84M78 128h60" opacity={0.35} />
          <Path d="M46 38h20M46 64h20M46 90h20M46 116h20M46 142h20" stroke={color.yellow} strokeWidth={5} />
        </G>
      </Svg>
      <View style={{ position: 'absolute', left: 134, top: 74 }}>
        <Reveal from="stamp" delay={700} duration={420}>
          <View style={styles.stamp}>
            <CheckIcon size={26} tint={color.cobalt} />
            <TagText tint={color.cobalt}>Found</TagText>
          </View>
        </Reveal>
      </View>
    </View>
  );
}

const steps: { title: string; text: string; art: ReactNode }[] = [
  { title: 'Tell us what you collect', text: 'Choose a category or add the kinds of things you’re hoping to find.', art: <CollectArt /> },
  { title: 'Shape your trip', text: 'Explore a sample route built around places, events, and time to wander.', art: <ShapeArt /> },
  { title: 'Keep track of the finds', text: 'Save your trip and record the pieces and places you want to remember.', art: <KeepArt /> },
];

export function HowItWorks() {
  const { isDesktop, isPhone } = useBreakpoint();
  const [ref, seen] = useInView();
  const trail = useMemo(() => routePath([[0, 60], [190, 110], [420, 50], [640, 190], [860, 150], [1060, 290], [1240, 250]]), []);
  return (
    <Section id="how-it-works" labelledBy="how-title" texture="paper">
      <SectionIntro id="how-title" from="left" title="A good collecting trip starts with a good lead." />
      <View ref={ref} style={{ marginTop: isDesktop ? 40 : 48 }}>
        {isDesktop ? (
          <View style={[StyleSheet.absoluteFill, { top: 20 }]}>
            <Svg width="100%" height={340} viewBox="0 0 1240 340" preserveAspectRatio="none" aria-hidden>
              <DrawnPath d={trail.d} length={trail.length} drawn={seen ? trail.length : 0} stroke={color.manila} strokeWidth={14} duration={2400} delay={200} />
            </Svg>
          </View>
        ) : null}
        <View role="list" style={{ flexDirection: isDesktop ? 'row' : 'column', gap: isDesktop ? 48 : 52 }}>
          {steps.map((step, index) => (
            <View key={step.title} role="listitem" style={isDesktop ? { flex: 1, marginTop: index * 64 } : undefined}>
              <Reveal from={isDesktop ? 'up' : index % 2 ? 'right' : 'left'} delay={isDesktop ? index * 170 : 0} duration={850}>
                <View style={{ flexDirection: isDesktop || isPhone ? 'column' : 'row', gap: isDesktop || isPhone ? 24 : 44, alignItems: isDesktop || isPhone ? 'flex-start' : 'center' }}>
                  {step.art}
                  <View style={{ flexDirection: 'row', gap: 16, flexShrink: 1 }}>
                    <TagText tint={color.cobalt} style={{ fontFamily: font.display, fontSize: 52, lineHeight: 52, width: 36 }}>{index + 1}</TagText>
                    <View style={{ flex: 1, gap: 8, paddingTop: 6 }}>
                      <Heading level={3} size="small" style={{ fontSize: 23, lineHeight: 28 }}>{step.title}</Heading>
                      <Body>{step.text}</Body>
                    </View>
                  </View>
                </View>
              </Reveal>
            </View>
          ))}
        </View>
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  miniCard: { width: 108, height: 126, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: color.card, boxShadow: shadow.lifted },
  stamp: {
    width: 88, height: 88, borderRadius: 44, borderWidth: 3.5, borderColor: color.cobalt, alignItems: 'center', justifyContent: 'center',
    transform: [{ rotate: '-14deg' }], backgroundColor: 'rgba(255,252,244,.9)',
  },
});
