import { Text, View } from 'react-native';

import { CategoryTag } from '@/components/ui/CategoryTag';
import { TextButton } from '@/components/ui/Fields';
import { Reveal } from '@/components/ui/Motion';
import { Section, SectionIntro } from '@/components/ui/Section';
import { categories, categoryLabel } from '@/data/categories';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { filterTrips } from '@/lib/planner';
import { useCollector } from '@/state/CollectorContext';
import { color, font } from '@/theme/tokens';

export function Categories() {
  const { isPhone } = useBreakpoint();
  const { category, setCategory } = useCollector();
  const count = filterTrips(category).length;

  return (
    <Section id="explore" labelledBy="explore-title" style={{ paddingBottom: 8 }}>
      <SectionIntro
        id="explore-title"
        from="left"
        title="What are you hunting for?"
        text="Pick your collecting trail. You can change direction whenever you like."
      />
      <View role="group" aria-labelledby="explore-title" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: isPhone ? 10 : 14, marginTop: 36 }}>
        {categories.map((item, index) => (
          <Reveal key={item.id} from="pin" delay={index * 55} duration={560}>
            <CategoryTag
              category={item}
              compact={isPhone}
              selected={category === item.id}
              onPress={() => setCategory(category === item.id ? null : item.id)}
            />
          </Reveal>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 18, minHeight: 44, marginTop: 18 }}>
        <Text aria-live="polite" style={{ fontFamily: font.bodyMedium, fontSize: 16, lineHeight: 24, color: color.inkSoft }}>
          {category
            ? `${categoryLabel(category)}: ${count} of 3 sample routes ${count === 1 ? 'fits' : 'fit'}.`
            : 'Showing all 3 sample routes.'}
        </Text>
        {category ? <TextButton label="Show all routes" onPress={() => setCategory(null)} /> : null}
      </View>
    </Section>
  );
}
