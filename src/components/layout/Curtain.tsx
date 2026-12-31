import type { CSSProperties } from 'react';
import { Text, View } from 'react-native';

import { useTitleSize } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { useFilm } from '@/film/Film';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { color, css, font } from '@/theme/tokens';

/** The wordmark and a count while the first photographs arrive. Never blocks the page. */
export function Curtain() {
  const { running, started, loaded } = useFilm();
  const { gutter } = useBreakpoint();
  const type = useTitleSize('giant');
  if (!running) return null;
  const going = loaded >= 1;
  return (
    <View
      aria-hidden
      dataSet={{ shown: going ? 'gone' : 'yes' }}
      style={css({ position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 60, pointerEvents: 'none', justifyContent: 'center', alignItems: 'center', opacity: started ? 0 : 1, transition: 'opacity .3s' })}
    >
      <Text style={{ fontFamily: font.medium, ...type, color: color.ivory }}>
        <span data-cq="word" style={{ '--i': 0 } as CSSProperties}><span style={{ animation: 'cq-rise .8s cubic-bezier(.16,1,.3,1)' }}>{brand.name}</span></span>
      </Text>
      <Text style={css({ position: 'absolute', right: gutter, bottom: 32, fontFamily: font.regular, fontSize: 17, color: color.ivory, opacity: going ? 0 : 1, transition: 'opacity .3s' })}>
        {`${Math.round(loaded * 100)}`}
      </Text>
    </View>
  );
}
