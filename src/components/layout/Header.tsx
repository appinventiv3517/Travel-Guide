import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View, type HostInstance } from 'react-native';
import Animated from 'react-native-reanimated';

import { TextLink } from '@/components/ui/Controls';
import { Reveal, smooth } from '@/components/ui/Motion';
import { Orb } from '@/components/ui/Orb';
import { brand } from '@/config/brand';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { holdPage, scrollToSection, type SectionId } from '@/lib/scroll';
import { color, css, ease, font } from '@/theme/tokens';

export const navLinks: { label: string; target: SectionId }[] = [
  { label: 'Discover', target: 'discover' },
  { label: 'Plan a trip', target: 'plan' },
  { label: 'My collection', target: 'collection' },
];

function MenuBars({ open }: { open: boolean }) {
  const bar = (y: number, rotate: string) => (
    <Animated.View
      style={{
        position: 'absolute', width: 28, height: 2, backgroundColor: color.ivory,
        transform: [{ translateY: y }, { rotate }],
        transitionProperty: 'transform', transitionDuration: 520, transitionTimingFunction: smooth,
      }}
    />
  );
  return (
    <View style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
      {bar(open ? 0 : -4, open ? '45deg' : '0deg')}
      {bar(open ? 0 : 4, open ? '-45deg' : '0deg')}
    </View>
  );
}

/** Bare text over the film, with a soft shadow above it instead of a bar. */
export function Header() {
  const { width, gutter } = useBreakpoint();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HostInstance>(null);
  const compact = width < 860;
  const open = menuOpen && compact;

  // While the menu covers the page, nothing behind it can be reached.
  useEffect(() => {
    if (!open) return;
    const main = document.getElementById('content');
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      (menuButton.current as unknown as HTMLElement | null)?.focus();
    };
    main?.setAttribute('inert', '');
    const release = holdPage();
    document.addEventListener('keydown', onKey);
    return () => {
      main?.removeAttribute('inert');
      release();
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const go = (target: SectionId) => {
    setMenuOpen(false);
    // Let the page become scrollable again before moving.
    requestAnimationFrame(() => scrollToSection(target));
  };

  return (
    <>
      <View
        id="site-menu"
        inert={!open}
        dataSet={{ tone: 'dark' }}
        style={css({
          position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 48, backgroundColor: color.coal, paddingHorizontal: gutter, paddingTop: 110, paddingBottom: 36,
          justifyContent: 'space-between', clipPath: `circle(${open ? 150 : 0}% at calc(100% - 44px) 44px)`, visibility: open ? 'visible' : 'hidden',
          transition: `clip-path .9s ${ease.inOut}, visibility 0s ${open ? '0s' : '.9s'}`,
        })}
      >
        <View role="navigation" aria-label="Menu" style={{ gap: 6 }}>
          {navLinks.map((link, index) => (
            <Reveal key={link.target} show={open} delay={280 + index * 90}>
              <TextLink label={link.label} href={`#${link.target}`} size={52} quiet tint={color.ivory} onPress={() => go(link.target)} />
            </Reveal>
          ))}
        </View>
        <Reveal show={open} delay={600} style={{ alignSelf: 'flex-end' }}><Orb solid label="Start exploring" onPress={() => go('trips')} /></Reveal>
      </View>

      <View aria-hidden style={css({ position: 'fixed', top: 0, left: 0, right: 0, height: 150, zIndex: 47, pointerEvents: 'none', backgroundImage: 'linear-gradient(rgba(20,18,15,.78), rgba(20,18,15,.5) 40%, rgba(20,18,15,0))' })} />
      <View
        role="banner"
        dataSet={{ tone: 'dark' }}
        style={css({ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, height: 84, paddingHorizontal: gutter, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', pointerEvents: 'none' })}
      >
        <Pressable
          role="link"
          href="#top"
          aria-label={`${brand.name}, back to top`}
          onPress={(event) => {
            (event as unknown as { preventDefault?: () => void }).preventDefault?.();
            go('top');
          }}
          style={{ minHeight: 44, justifyContent: 'center', pointerEvents: 'auto' }}
        >
          <Text style={{ fontFamily: font.medium, fontSize: 24, lineHeight: 30, letterSpacing: -1, color: color.ivory }}>{brand.name}</Text>
        </Pressable>
        {compact ? (
          <Pressable
            ref={menuButton as never}
            role="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="site-menu"
            onPress={() => setMenuOpen(!open)}
            style={{ marginRight: -10, pointerEvents: 'auto' }}
          >
            <MenuBars open={open} />
          </Pressable>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 34, pointerEvents: 'auto' }}>
            <View role="navigation" aria-label="Main" style={{ flexDirection: 'row', gap: 30 }}>
              {navLinks.map((link) => (
                <TextLink key={link.target} label={link.label} href={`#${link.target}`} quiet tint={color.ivory} onPress={() => go(link.target)} />
              ))}
            </View>
            <TextLink label="Start exploring" tint={color.ivory} onPress={() => go('trips')} />
          </View>
        )}
      </View>
    </>
  );
}
