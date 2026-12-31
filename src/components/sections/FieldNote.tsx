import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { DrawnPath } from '@/components/illustrations/DrawnPath';
import { ItemArt } from '@/components/illustrations/ItemArt';
import { TextButton } from '@/components/ui/Fields';
import { Reveal, smooth, springy } from '@/components/ui/Motion';
import { Section } from '@/components/ui/Section';
import { Body, Hand, Heading } from '@/components/ui/Type';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useInView } from '@/hooks/useInView';
import { routePath } from '@/lib/path';
import { color, font, shadow } from '@/theme/tokens';

const planned = routePath([[14, 120], [70, 86], [120, 96]]);
const detour = routePath([[120, 96], [150, 40], [204, 26], [236, 66], [204, 100], [176, 78]]);
const onward = routePath([[176, 78], [214, 128], [286, 112]]);

/** The plan in blue, with the unplanned loop in yellow. */
function Doodle({ lively }: { lively: boolean }) {
  const [ref, seen] = useInView();
  return (
    <View ref={ref}>
      <Svg width={300} height={150} viewBox="0 0 300 150" aria-hidden>
        <DrawnPath d={planned.d} length={planned.length} drawn={seen ? planned.length : 0} stroke={color.cobalt} strokeWidth={4} duration={700} delay={400} />
        <DrawnPath d={detour.d} length={detour.length} drawn={seen ? detour.length : 0} stroke="#D99A05" strokeWidth={4.5} duration={1300} delay={1050} />
        <DrawnPath d={onward.d} length={onward.length} drawn={seen ? onward.length : 0} stroke={color.cobalt} strokeWidth={4} duration={700} delay={2250} />
        <Circle cx={14} cy={120} r={7} fill={color.cobalt} />
        <G stroke={color.cobalt} strokeWidth={4} strokeLinecap="round"><Path d="M280 104l14 15M294 104l-14 15" /></G>
      </Svg>
      <Animated.View
        style={{
          position: 'absolute', left: 180, top: 34,
          transform: [{ rotate: lively ? '200deg' : '0deg' }, { scale: lively ? 1.5 : 1 }],
          transitionProperty: 'transform', transitionDuration: 700, transitionTimingFunction: springy,
        }}
      >
        <Svg width={26} height={26} viewBox="0 0 24 24" aria-hidden>
          <Path d="M12 1.500l2.7 7.8 7.8 2.7-7.8 2.700L12 22.500l-2.7-7.800L1.5 12l7.8-2.700z" fill={color.yellow} stroke={color.ink} strokeWidth={1.5} />
        </Svg>
      </Animated.View>
    </View>
  );
}

export function FieldNote() {
  const { isDesktop, isPhone } = useBreakpoint();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stamped, setStamped] = useState(false);
  const lively = hovered || focused;
  const line = isPhone ? 36 : 48;

  return (
    <Section labelledBy="note-title">
      <Reveal from="pin" duration={900} style={{ width: '100%', maxWidth: 980, alignSelf: 'center' }}>
        {/* The page underneath */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            styles.under,
            { transform: [{ rotate: lively ? '3.4deg' : '1.8deg' }], transitionProperty: 'transform', transitionDuration: 500, transitionTimingFunction: smooth },
          ]}
        />
        <View
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          dataSet={{ cq: 'paper' }}
          style={[styles.page, { padding: isPhone ? 24 : 56, paddingLeft: isPhone ? 40 : 104 }]}
        >
          <View style={[styles.margin, { left: isPhone ? 26 : 76 }]} />
          <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 32 }}>
            <View style={{ flex: isDesktop ? 1 : undefined, gap: 22 }}>
              <Heading id="note-title" level={2} size="card">Field note #01</Heading>
              {/* Rules share the text's line height, so the words always sit on them */}
              <View style={{ backgroundImage: `repeating-linear-gradient(transparent 0 ${line - 2}px, rgba(35,64,224,.22) ${line - 2}px ${line}px)` } as object}>
                <Body tint={color.ink} style={{ fontFamily: font.bodyMedium, fontSize: isPhone ? 22 : 29, lineHeight: line, letterSpacing: -0.3 }}>
                  Leave a little room in the itinerary. The best find is often the one you didn’t know to look for.
                </Body>
              </View>
              <TextButton label={stamped ? 'Lift the postmark' : 'Postmark this page'} onPress={() => setStamped(!stamped)} />
            </View>
            <View style={{ width: isDesktop ? 300 : undefined, justifyContent: 'space-between', gap: 24 }}>
              <View style={{ alignSelf: isDesktop ? 'flex-end' : 'flex-start' }}>
                <Animated.View
                  style={{
                    transform: [{ rotate: lively ? '-3deg' : '5deg' }, { scale: lively ? 1.05 : 1 }],
                    transitionProperty: 'transform', transitionDuration: 520, transitionTimingFunction: springy,
                    filter: 'drop-shadow(0 5px 6px rgba(20,33,63,.28))' as never,
                  }}
                >
                  <View dataSet={{ cq: 'perforated' }} style={styles.postage}>
                    <View style={styles.postagePicture}><ItemArt id="unexpected" size={82} /></View>
                  </View>
                </Animated.View>
                <Animated.View
                  style={{
                    position: 'absolute', left: isDesktop ? -62 : 62, top: 30, pointerEvents: 'none',
                    opacity: stamped ? 0.85 : 0,
                    transform: [{ rotate: '-12deg' }, { scale: stamped ? 1 : 1.8 }],
                    transitionProperty: ['opacity', 'transform'], transitionDuration: stamped ? 300 : 180, transitionTimingFunction: springy,
                  }}
                >
                  <Svg width={170} height={90} viewBox="0 0 170 90" aria-hidden>
                    <G stroke={color.ink} strokeWidth={3} fill="none">
                      <Circle cx={45} cy={45} r={40} />
                      <Circle cx={45} cy={45} r={27} />
                      <Path d="M88 24q10-8 20 0t20 0 20 0 20 0M92 38q10-8 20 0t20 0 20 0 16 0M92 52q10-8 20 0t20 0 20 0 16 0M88 66q10-8 20 0t20 0 20 0 20 0" />
                    </G>
                    <Path d="M45 27l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill={color.ink} />
                  </Svg>
                </Animated.View>
              </View>
              <View>
                <Doodle lively={lively} />
                <Hand style={{ marginLeft: isPhone ? 90 : 120, marginTop: -8 }}>wasn’t on the plan</Hand>
              </View>
            </View>
          </View>
        </View>
      </Reveal>
    </Section>
  );
}

const styles = StyleSheet.create({
  under: { backgroundColor: color.yellow, borderRadius: 4 },
  page: { backgroundColor: color.card, borderRadius: 4, boxShadow: shadow.lifted, transform: [{ rotate: '-0.8deg' }] },
  margin: { position: 'absolute', top: 0, bottom: 0, width: 2, backgroundColor: 'rgba(35,64,224,.35)' },
  postage: { width: 132, height: 148, padding: 13, backgroundColor: '#FFFFFF' },
  postagePicture: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: color.sky },
});
