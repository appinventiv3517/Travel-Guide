import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Icon } from '@/components/ui/Icons';
import { smooth } from '@/components/ui/Motion';
import { Overlay } from '@/components/ui/Overlay';
import { Body, Title, useTitleSize } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { color, css, font } from '@/theme/tokens';

const questions = [
  {
    question: 'Are the trips and listings real?',
    answer: 'Not in this demo. The sample trips and stops are fictional placeholders. A production version would need a maintained source of verified venues and events.',
  },
  {
    question: 'Can I save items and trips?',
    answer: 'Yes. Saved trips, your wishlist, and your collection last until you refresh the page.',
  },
  {
    question: `Does ${brand.name} authenticate or appraise collectibles?`,
    answer: `No. ${brand.name} helps with discovery and organization. For authenticity or valuation, consult a qualified specialist.`,
  },
  {
    question: 'Can I plan for more than one kind of collection?',
    answer: 'Yes. Add anything to your wishlist and the sample itinerary makes room for each kind of thing.',
  },
];

export function FaqPanel({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { gutter } = useBreakpoint();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Overlay visible={visible} onClose={onClose} labelledBy="faq-title">
      <View style={{ flexGrow: 1, justifyContent: 'space-between', gap: 64, paddingHorizontal: gutter, paddingTop: 110, paddingBottom: 48 }}>
        <Title id="faq-title" level={2} size="giant" lines={['Questions,', 'answered']} rise />
        <View>
          {questions.map((item, index) => (
            <Row key={item.question} {...item} id={`faq-${index}`} open={open === index} onToggle={() => setOpen(open === index ? null : index)} />
          ))}
        </View>
      </View>
    </Overlay>
  );
}

function Row({ id, question, answer, open, onToggle }: { id: string; question: string; answer: string; open: boolean; onToggle: () => void }) {
  const [height, setHeight] = useState(0);
  const { fontSize } = useTitleSize('small');
  const size = fontSize * 1.25;
  return (
    <View style={{ borderTopWidth: 1, borderColor: color.lineLight }}>
      <View role="heading" aria-level={3}>
        <Pressable role="button" id={`${id}-question`} aria-expanded={open} aria-controls={`${id}-answer`} onPress={onToggle}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 20, paddingVertical: 22 }}>
            <Text style={{ flex: 1, fontFamily: font.medium, fontSize: size, lineHeight: size * 1.2, letterSpacing: size * -0.03, color: color.ivory, textAlign: 'left' }}>{question}</Text>
            <View style={css({ transform: open ? 'rotate(45deg)' : 'none', transition: 'transform .5s cubic-bezier(.16,1,.3,1)' })}><Icon name="plus" size={28} tint={color.ivory} /></View>
          </View>
        </Pressable>
      </View>
      <Animated.View
        id={`${id}-answer`}
        role="region"
        aria-labelledby={`${id}-question`}
        aria-hidden={!open}
        style={{
          height: open ? height : 0, opacity: open ? 1 : 0, overflow: 'hidden',
          transitionProperty: ['height', 'opacity'], transitionDuration: 520, transitionTimingFunction: smooth,
        }}
      >
        <View onLayout={(event) => setHeight(event.nativeEvent.layout.height)} style={{ position: 'absolute', left: 0, right: 0, paddingBottom: 28 }}>
          <Body large style={{ maxWidth: 640 }}>{answer}</Body>
        </View>
      </Animated.View>
    </View>
  );
}
