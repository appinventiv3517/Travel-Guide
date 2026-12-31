import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { ItemArt } from '@/components/illustrations/ItemArt';
import { smooth, springy } from '@/components/ui/Motion';
import { TagText } from '@/components/ui/Type';
import type { Category } from '@/data/categories';
import { color, font } from '@/theme/tokens';

type Props = { category: Category; selected: boolean; onPress: () => void; compact?: boolean; radio?: boolean };

const outline = 'polygon(16px 0, 100% 0, 100% 100%, 16px 100%, 0 68%, 0 32%)';

/** Selectable inventory tag, complete with punched hole. */
export function CategoryTag({ category, selected, onPress, compact, radio }: Props) {
  return (
    <Pressable
      role={radio ? 'radio' : 'button'}
      aria-checked={radio ? selected : undefined}
      aria-pressed={radio ? undefined : selected}
      onPress={onPress}
      style={{ borderRadius: 8 }}
    >
      {({ hovered, pressed }) => (
        <Animated.View
          style={{
            transform: [
              { translateY: hovered && !pressed ? -4 : 0 },
              { rotate: selected ? '-1.5deg' : hovered ? '1.5deg' : '0deg' },
              { scale: pressed ? 0.95 : 1 },
            ],
            transformOrigin: '14px 50%',
            transitionProperty: 'transform',
            transitionDuration: 380,
            transitionTimingFunction: springy,
            filter: 'drop-shadow(0 2px 2px rgba(20,33,63,.2))' as never,
          }}
        >
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              { borderRadius: 8, backgroundColor: selected ? color.cobalt : color.card, transitionProperty: 'backgroundColor', transitionDuration: 260 },
              { clipPath: outline } as object,
            ]}
          />
          <View style={[styles.row, { minHeight: compact ? 46 : 64, paddingRight: compact ? 14 : 22, gap: compact ? 8 : 12 }]}>
            <Animated.View
              style={[styles.hole, { backgroundColor: selected ? color.yellow : color.manila, transitionProperty: 'backgroundColor', transitionDuration: 260 }]}
            />
            <Animated.View
              style={{
                transform: [{ rotate: selected ? '-10deg' : '0deg' }, { scale: selected ? 1.16 : 1 }],
                transitionProperty: 'transform', transitionDuration: 420, transitionTimingFunction: springy,
              }}
            >
              {/* A pale disc keeps the drawing readable on the selected blue */}
              <Animated.View
                style={[styles.disc, { opacity: selected ? 1 : 0, transitionProperty: 'opacity', transitionDuration: 220, transitionTimingFunction: smooth }]}
              />
              <View><ItemArt id={category.id} size={compact ? 28 : 42} /></View>
            </Animated.View>
            <TagText tint={selected ? '#FFFFFF' : color.ink} style={{ fontFamily: font.bodyMedium, fontSize: compact ? 15 : 17, lineHeight: 24, letterSpacing: 0 }}>
              {category.label}
            </TagText>
          </View>
        </Animated.View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: 14 },
  hole: { width: 9, height: 9, borderRadius: 5, boxShadow: 'inset 0 1px 2px rgba(20,33,63,.45)' },
  disc: { position: 'absolute', top: -2, right: -2, bottom: -2, left: -2, borderRadius: 30, backgroundColor: color.sky },
});
