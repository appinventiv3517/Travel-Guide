import type { CSSProperties } from 'react';
import { Text, View } from 'react-native';

import { Body, Eyebrow, useTitleSize } from '@/components/ui/Type';
import { photoSrc, type PhotoId } from '@/data/photos';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useInView } from '@/hooks/useInView';
import { color, css, font } from '@/theme/tokens';

/** Small photographs make room for themselves inside the sentence, the way a find interrupts a walk. */
export function Introduction() {
  const { width, isPhone, gutter } = useBreakpoint();
  const [ref, inView] = useInView();
  const type = useTitleSize('large');
  const size = isPhone ? width * 0.104 : type.fontSize * 1.08;

  const find = (id: PhotoId, focus: string, wide: number) => (
    <span aria-hidden data-cq="find" style={{ '--wide': `${wide}em` } as CSSProperties}>
      <img src={photoSrc(id)} alt="" loading="lazy" style={{ objectPosition: focus }} onError={(event) => { event.currentTarget.style.visibility = 'hidden'; }} />
    </span>
  );

  return (
    <View role="region" aria-labelledby="intro-title" dataSet={{ ground: 'light' }} style={css({ backgroundColor: color.ivory, paddingHorizontal: gutter, paddingTop: 'clamp(110px, 21svh, 230px)', paddingBottom: 'clamp(110px, 23svh, 250px)', alignItems: 'center', gap: isPhone ? 32 : 44 })}>
      <Eyebrow tint={color.accentDeep}>COLLECT IN PERSON</Eyebrow>
      <Text
        ref={ref as never}
        id="intro-title"
        role="heading"
        aria-level={2}
        aria-label="Some things are better found along the way."
        dataSet={{ shown: inView ? 'yes' : 'no' }}
        style={css({ fontFamily: font.medium, fontSize: size, lineHeight: size * 1.08, letterSpacing: size * -0.05, color: color.ink, textAlign: 'center' })}
      >
        {/* Set line by line, so the photographs can open without moving the rest of the page. */}
        <span style={{ display: 'block', whiteSpace: 'nowrap' }}>Some things {find('intro', '42% 70%', 1.5)}</span>
        <span style={{ display: 'block', whiteSpace: 'nowrap' }}>are better found {find('antiques', '30% 60%', 1.05)}</span>
        <span style={{ display: 'block', whiteSpace: 'nowrap' }}>along {find('lyon', '50% 60%', 1.9)} the way.</span>
      </Text>
      <Body large tint={color.stone} style={{ textAlign: 'center', maxWidth: 560 }}>
        From a weekend market to a shop tucked down a side street, CurioQuest helps you make room in your travels for the finds you care about.
      </Body>
    </View>
  );
}
