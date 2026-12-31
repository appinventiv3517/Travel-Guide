import { Text, View } from 'react-native';

import { Photo } from '@/components/ui/Photo';
import { Body, Title } from '@/components/ui/Type';
import type { PhotoId } from '@/data/photos';
import type { Ground } from '@/hooks/useGround';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { color, css, font } from '@/theme/tokens';

const steps: { title: string; body: string; photo: PhotoId; back: string; ground: Ground }[] = [
  { title: 'Choose what you collect', body: 'Start with a category or add a few items to your wishlist.', photo: 'step-collect', back: color.brass, ground: 'light' },
  { title: 'Choose where to go', body: 'Explore destinations and sample routes that fit your interests.', photo: 'step-plan', back: color.slate, ground: 'dark' },
  { title: 'Save the finds along the way', body: 'Keep the trip and the objects you discover together in your collection.', photo: 'step-save', back: color.oxblood, ground: 'dark' },
];

/** Three full-width sheets that slide over one another like a small stack of cards. */
export function HowItWorks() {
  const { isPhone, isDesktop, width, height, gutter } = useBreakpoint();
  const reduced = useReducedMotion();
  const tab = isPhone ? 0 : 74;
  const numeral = isPhone ? 210 : Math.min(width * 0.36, height * 0.82);

  return (
    <View role="region" aria-labelledby="how-title" dataSet={{ ground: 'light' }} style={{ backgroundColor: color.paper }}>
      <View style={{ paddingHorizontal: gutter, paddingTop: isPhone ? 40 : 60, paddingBottom: isPhone ? 40 : 72 }}>
        <Title id="how-title" level={2} size="large" lines={['Make room', 'for the hunt.']} tint={color.ink} rise style={{ textAlign: isPhone ? 'left' : 'center' }} />
      </View>
      <View role="list">
        {steps.map(({ title, body, photo, back, ground }, index) => {
          const tint = ground === 'dark' ? color.ivory : color.ink;
          return (
            <View
              key={title}
              role="listitem"
              dataSet={{ ground, tone: ground }}
              style={css({
                position: reduced ? 'relative' : 'sticky', top: index * tab, height: isPhone ? '92svh' : `calc(100svh - ${(steps.length - 1) * tab}px)`, minHeight: 520, overflow: 'hidden',
                backgroundColor: back, flexDirection: isPhone ? 'column' : 'row', boxShadow: index ? '0 -24px 50px -20px rgba(20,18,15,.45)' : 'none',
              })}
            >
              <View style={{ flex: isPhone ? undefined : 1, paddingHorizontal: gutter, paddingTop: isPhone ? 84 : 20, paddingBottom: isPhone ? 24 : 40, justifyContent: 'space-between' }}>
                <Title level={3} size={isPhone ? 'medium' : 'small'} lines={[title]} tint={tint} style={isPhone ? undefined : { fontSize: 26, lineHeight: 34 }} />
                <View style={{ flexDirection: isDesktop ? 'row' : 'column', alignItems: isDesktop ? 'flex-end' : 'flex-start', gap: isDesktop ? 32 : 4 }}>
                  <Text aria-hidden style={{ fontFamily: font.tall, fontSize: numeral, lineHeight: numeral * 0.84, color: tint, marginLeft: numeral * -0.03 }}>{index + 1}</Text>
                  <Body large tint={tint} style={{ maxWidth: 320, marginBottom: isDesktop ? 14 : 0 }}>{body}</Body>
                </View>
              </View>
              <Photo id={photo} sizes="(max-width: 640px) 100vw, 50vw" alt="" drift={0.12} style={isPhone ? { flex: 1 } : { width: '46%' }} />
            </View>
          );
        })}
      </View>
    </View>
  );
}
