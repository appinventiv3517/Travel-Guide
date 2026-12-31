import { StyleSheet, View } from 'react-native';

import { StarIcon } from '@/components/illustrations/Icons';
import { Ambient } from '@/components/ui/Motion';
import { TagText } from '@/components/ui/Type';
import { color } from '@/theme/tokens';

function Track({ delay }: { delay: number }) {
  return (
    <View style={styles.track} aria-hidden>
      <View style={styles.dashes} />
      <Ambient kind="travel" seconds={9} delay={delay} style={styles.traveller}>
        <Ambient kind="spin" seconds={6} style={{ width: 16, marginLeft: -8 }}><StarIcon size={16} /></Ambient>
      </Ambient>
    </View>
  );
}

/** Two stars pace the dashed route either side of the line. */
export function AnnouncementStrip() {
  return (
    <View style={styles.strip}>
      <Track delay={0} />
      <TagText tint={color.paper} style={{ fontSize: 17, letterSpacing: 1.2, textAlign: 'center' }}>
        A FIELD GUIDE FOR YOUR NEXT FIND
      </TagText>
      <Track delay={-4500} />
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row', alignItems: 'center', gap: 20, paddingHorizontal: 20, minHeight: 40, backgroundColor: color.ink, overflow: 'hidden',
  },
  track: { flex: 1, height: 16, justifyContent: 'center' },
  dashes: { borderTopWidth: 2, borderStyle: 'dashed', borderColor: color.onInkLine },
  traveller: { position: 'absolute', left: 0, right: 0, top: 0, height: 16 },
});
