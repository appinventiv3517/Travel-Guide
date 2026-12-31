import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { ItemArt } from '@/components/illustrations/ItemArt';
import { Button } from '@/components/ui/Button';
import { Reveal, springy } from '@/components/ui/Motion';
import { Section, SectionIntro } from '@/components/ui/Section';
import { useToast } from '@/components/ui/Toast';
import { Body, Hand, Heading, TagText } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { categoryLabel } from '@/data/categories';
import type { Find } from '@/data/samples';
import { getTrip } from '@/data/trips';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useCollector } from '@/state/CollectorContext';
import { color, shadow } from '@/theme/tokens';

const backdrops = [color.sky, color.manila, color.mint, color.yellow];

export function Notebook() {
  const { isDesktop, isPhone } = useBreakpoint();
  const { finds } = useCollector();
  const found = finds.filter((find) => find.found).length;
  const pages = [finds.slice(0, 2), finds.slice(2)];

  return (
    <Section id="collection" labelledBy="collection-title" background={color.manila}>
      <View style={{ flexDirection: isDesktop ? 'row' : 'column', justifyContent: 'space-between', alignItems: isDesktop ? 'flex-end' : 'flex-start', gap: 24 }}>
        <SectionIntro
          id="collection-title"
          from="right"
          title="Keep the story of every find."
          text="Save what caught your eye, where you found it, and the details you want to remember later."
        />
        <Reveal from="stamp" delay={260} duration={420}>
          <View role="status" style={styles.tally}>
            <TagText style={{ fontSize: 22, lineHeight: 26 }}>{`${found} found, ${finds.length - found} still saved`}</TagText>
          </View>
        </Reveal>
      </View>

      <Reveal from="up" delay={120} duration={900} style={{ marginTop: 44 }}>
        <View style={[styles.cover, { padding: isPhone ? 8 : 14 }]}>
          <View style={{ flexDirection: isDesktop ? 'row' : 'column' }}>
            {pages.map((page, pageIndex) => (
              <View
                key={pageIndex}
                dataSet={{ cq: 'ruled' }}
                style={[
                  styles.page,
                  { padding: isPhone ? 18 : 34, paddingVertical: isPhone ? 10 : 20 },
                  isDesktop && { flex: 1 },
                  isDesktop && (pageIndex === 0 ? styles.pageLeft : styles.pageRight),
                ]}
              >
                {page.map((find, index) => (
                  <Entry key={find.id} find={find} backdrop={backdrops[pageIndex * 2 + index]} last={index === page.length - 1} delay={(pageIndex * 2 + index) * 110} />
                ))}
              </View>
            ))}
          </View>
          {isDesktop ? (
            <View style={styles.rings} aria-hidden>
              {Array.from({ length: 9 }, (_, index) => <View key={index} style={styles.ring} />)}
            </View>
          ) : null}
        </View>
      </Reveal>
      <Body style={{ marginTop: 22, fontSize: 15 }}>
        {`Demo collection entries are fictional. ${brand.name} does not verify authenticity or value.`}
      </Body>
    </Section>
  );
}

function Entry({ find, backdrop, last, delay }: { find: Find; backdrop: string; last: boolean; delay: number }) {
  const { isPhone } = useBreakpoint();
  const { toggleFound } = useCollector();
  const toast = useToast();
  const trip = getTrip(find.tripId);

  return (
    <View role="article" aria-label={find.name} style={[styles.entry, !last && styles.entryLine, isPhone && { flexDirection: 'column' }]}>
      <Reveal from="pin" delay={delay} style={{ alignSelf: 'flex-start' }}>
        <View style={[styles.photo, { transform: [{ rotate: delay % 220 ? '3deg' : '-4deg' }] }]}>
          <View style={[styles.picture, { backgroundColor: backdrop }]}><ItemArt id={find.art} size={92} /></View>
          <View style={styles.tape} />
        </View>
      </Reveal>
      <View style={{ flex: 1, gap: 4 }}>
        <Heading level={3} size="small">{find.name}</Heading>
        <TagText tint={color.inkSoft}>{categoryLabel(find.category)}</TagText>
        <TagText tint={color.inkSoft}>{`Found on: ${trip.city} sample trip`}</TagText>
        <Hand style={{ marginTop: 6, marginBottom: 8 }}>{find.note}</Hand>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <Button
            size="small"
            variant={find.found ? 'outline' : 'primary'}
            label={find.found ? 'Move to saved' : 'Mark as found'}
            hint={`${find.found ? 'Move to saved' : 'Mark as found'}: ${find.name}`}
            onPress={() => {
              toggleFound(find.id);
              toast(find.found ? `${find.name} moved back to saved` : `${find.name} marked as found`);
            }}
          />
          <Status found={find.found} />
        </View>
      </View>
    </View>
  );
}

/** Pencilled "Saved" label that gets thumped over with a "Found" stamp. */
function Status({ found }: { found: boolean }) {
  return (
    <View style={{ width: 96, height: 50, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        aria-hidden={found}
        style={{ position: 'absolute', opacity: found ? 0 : 1, transitionProperty: 'opacity', transitionDuration: 200 }}
      >
        <View style={styles.saved}><TagText tint={color.inkSoft}>Saved</TagText></View>
      </Animated.View>
      <Animated.View
        aria-hidden={!found}
        style={{
          opacity: found ? 1 : 0,
          transform: [{ rotate: found ? '-9deg' : '12deg' }, { scale: found ? 1 : 1.9 }],
          transitionProperty: ['opacity', 'transform'],
          transitionDuration: found ? 340 : 160,
          transitionTimingFunction: springy,
        }}
      >
        <View style={styles.found}><TagText tint={color.cobalt} style={{ fontSize: 23, lineHeight: 26 }}>Found</TagText></View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  tally: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6, borderWidth: 2.5, borderColor: color.ink, transform: [{ rotate: '-2deg' }] },
  cover: { borderRadius: 18, backgroundColor: color.cobalt, boxShadow: shadow.lifted },
  page: { backgroundColor: color.card },
  pageLeft: { borderTopLeftRadius: 8, borderBottomLeftRadius: 8, paddingRight: 48, boxShadow: 'inset -26px 0 26px -24px rgba(20,33,63,.35)' },
  pageRight: { borderTopRightRadius: 8, borderBottomRightRadius: 8, paddingLeft: 48, boxShadow: 'inset 26px 0 26px -24px rgba(20,33,63,.35)' },
  rings: { position: 'absolute', top: 40, bottom: 40, left: '50%', width: 44, marginLeft: -22, justifyContent: 'space-between', pointerEvents: 'none' },
  ring: { height: 12, borderRadius: 6, backgroundColor: color.yellow, boxShadow: '0 3px 4px rgba(20,33,63,.35), inset 0 -3px 3px rgba(20,33,63,.22)' },
  entry: { flexDirection: 'row', gap: 24, paddingVertical: 26 },
  entryLine: { borderBottomWidth: 2, borderStyle: 'dashed', borderColor: color.line },
  photo: { padding: 8, paddingBottom: 18, backgroundColor: '#FFFFFF', boxShadow: shadow.paper },
  picture: { width: 124, height: 118, alignItems: 'center', justifyContent: 'center' },
  tape: { position: 'absolute', top: -10, left: '50%', width: 54, height: 20, marginLeft: -27, backgroundColor: 'rgba(248,197,55,.75)', transform: [{ rotate: '-3deg' }] },
  saved: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 4, borderWidth: 2, borderStyle: 'dashed', borderColor: color.inkSoft },
  found: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 6, borderWidth: 3.5, borderColor: color.cobalt },
});
