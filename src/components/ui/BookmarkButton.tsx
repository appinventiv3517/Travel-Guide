import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { smooth, springy } from '@/components/ui/Motion';
import { color, shadow } from '@/theme/tokens';

type Props = { saved: boolean; onToggle: () => void; name: string };

const rays = [0, 60, 120, 180, 240, 300];

/** Ribbon that drops in and throws a few sparks when a trip is saved. */
export function BookmarkButton({ saved, onToggle, name }: Props) {
  return (
    <Pressable
      role="button"
      aria-pressed={saved}
      aria-label={`Save ${name}`}
      onPress={onToggle}
      style={{ width: 48, height: 48, borderRadius: 24 }}
    >
      {({ hovered, pressed }) => (
        <View style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
          {rays.map((angle) => (
            <Animated.View
              key={angle}
              style={{
                position: 'absolute',
                width: 5,
                height: 5,
                borderRadius: 3,
                backgroundColor: color.yellow,
                opacity: 0,
                transform: [{ rotate: `${angle}deg` }, { translateY: saved ? -40 : -10 }],
                animationName: saved ? { '0%': { opacity: 1 }, '70%': { opacity: 1 }, '100%': { opacity: 0 } } : undefined,
                animationDuration: 520,
                transitionProperty: 'transform',
                transitionDuration: saved ? 480 : 0,
                transitionTimingFunction: smooth,
              }}
            />
          ))}
          <Animated.View
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: saved ? color.cobalt : color.card,
              boxShadow: shadow.paper,
              transform: [{ scale: pressed ? 0.86 : hovered ? 1.1 : 1 }],
              transitionProperty: ['transform', 'backgroundColor'],
              transitionDuration: 320,
              transitionTimingFunction: springy,
            }}
          >
            <Animated.View
              style={{
                transform: [{ translateY: saved ? 0 : -1 }, { scale: saved ? 1.12 : 1 }],
                transitionProperty: 'transform',
                transitionDuration: 420,
                transitionTimingFunction: springy,
              }}
            >
              <Svg width={18} height={22} viewBox="0 0 18 22" aria-hidden>
                <Path
                  d="M2 2h14v17.5l-7-5-7 5z"
                  fill={saved ? color.yellow : 'none'}
                  stroke={saved ? color.yellow : color.ink}
                  strokeWidth={2.4}
                  strokeLinejoin="round"
                />
              </Svg>
            </Animated.View>
          </Animated.View>
        </View>
      )}
    </Pressable>
  );
}
