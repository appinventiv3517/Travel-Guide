import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { PlusIcon } from '@/components/illustrations/Icons';
import { Reveal, smooth, springy } from '@/components/ui/Motion';
import { Section, SectionIntro } from '@/components/ui/Section';
import { Body } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { color, font } from '@/theme/tokens';

const questions = [
  {
    question: 'Are the trips and listings real?',
    answer: 'Not in this demo. The sample trips and stops are fictional placeholders. A production version would need a maintained source of verified venues and events.',
  },
  {
    question: 'Can I save items and trips?',
    answer: 'Yes. In this demo, saved trips and collection updates are stored locally in the page state.',
  },
  {
    question: `Does ${brand.name} authenticate or appraise collectibles?`,
    answer: `No. ${brand.name} helps with discovery and organization. For authenticity or valuation, consult a qualified specialist.`,
  },
  {
    question: 'Can I use this for more than one collecting category?',
    answer: 'Yes. Choose a different category whenever you like and explore another trail.',
  },
];

export function Faq() {
  const { isDesktop } = useBreakpoint();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Section id="faq" labelledBy="faq-title" style={{ paddingTop: 24 }}>
      <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: isDesktop ? 72 : 32 }}>
        <View style={isDesktop && { width: 450 }}>
          <SectionIntro id="faq-title" from="left" title="A few useful things to know." />
        </View>
        <View style={{ flex: isDesktop ? 1 : undefined }}>
          {questions.map((item, index) => (
            <Reveal key={item.question} from="right" delay={index * 90}>
              <Row {...item} id={`faq-${index}`} open={open === index} onToggle={() => setOpen(open === index ? null : index)} />
            </Reveal>
          ))}
        </View>
      </View>
    </Section>
  );
}

function Row({ id, question, answer, open, onToggle }: { id: string; question: string; answer: string; open: boolean; onToggle: () => void }) {
  const [height, setHeight] = useState(0);
  return (
    <View style={styles.row}>
      <View role="heading" aria-level={3}>
        <Pressable
          role="button"
          id={`${id}-question`}
          aria-expanded={open}
          aria-controls={`${id}-answer`}
          onPress={onToggle}
          style={{ borderRadius: 6 }}
        >
          {({ hovered, pressed }) => (
            <View style={styles.question}>
              <Animated.Text
                style={[
                  styles.questionText,
                  { transform: [{ translateX: hovered ? 6 : 0 }], transitionProperty: 'transform', transitionDuration: 260, transitionTimingFunction: smooth },
                ]}
              >
                {question}
              </Animated.Text>
              <Animated.View
                style={[
                  styles.toggle,
                  {
                    backgroundColor: open ? color.yellow : color.sky,
                    transform: [{ rotate: open ? '135deg' : hovered ? '45deg' : '0deg' }, { scale: pressed ? 0.88 : 1 }],
                    transitionProperty: ['transform', 'backgroundColor'], transitionDuration: 380, transitionTimingFunction: springy,
                  },
                ]}
              >
                <PlusIcon size={16} />
              </Animated.View>
            </View>
          )}
        </Pressable>
      </View>
      <Animated.View
        id={`${id}-answer`}
        role="region"
        aria-labelledby={`${id}-question`}
        aria-hidden={!open}
        style={{
          height: open ? height : 0,
          opacity: open ? 1 : 0,
          overflow: 'hidden',
          transitionProperty: ['height', 'opacity'],
          transitionDuration: 380,
          transitionTimingFunction: smooth,
        }}
      >
        <View onLayout={(event) => setHeight(event.nativeEvent.layout.height)} style={{ position: 'absolute', left: 0, right: 0, paddingBottom: 24, paddingRight: 60 }}>
          <Body>{answer}</Body>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { borderBottomWidth: 2, borderStyle: 'dashed', borderColor: color.line },
  question: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 20, paddingVertical: 20 },
  questionText: { flex: 1, fontFamily: font.bodyBold, fontSize: 20, lineHeight: 28, color: color.ink, textAlign: 'left' },
  toggle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
