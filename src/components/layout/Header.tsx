import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type HostInstance } from 'react-native';
import Animated from 'react-native-reanimated';

import { Button, TextLink } from '@/components/ui/Controls';
import { Reveal, smooth } from '@/components/ui/Motion';
import { brand } from '@/config/brand';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { scrollToSection, type SectionId } from '@/lib/scroll';
import { color, css, font, headerHeight, pageMax } from '@/theme/tokens';

export const navLinks: { label: string; target: SectionId }[] = [
  { label: 'Discover', target: 'discover' },
  { label: 'Plan a trip', target: 'plan' },
  { label: 'My collection', target: 'collection' },
];

export function Wordmark({ size = 21 }: { size?: number }) {
  return (
    <Pressable
      role="link"
      href="#top"
      aria-label={`${brand.name}, back to top`}
      onPress={(event) => {
        (event as unknown as { preventDefault?: () => void }).preventDefault?.();
        scrollToSection('top');
      }}
      style={{ minHeight: 44, justifyContent: 'center' }}
    >
      <Text style={{ fontFamily: font.medium, fontSize: size, lineHeight: size * 1.2, letterSpacing: size * -0.03, color: color.ivory }}>{brand.name}</Text>
    </Pressable>
  );
}

function MenuBars({ open }: { open: boolean }) {
  const bar = (y: number, rotate: string) => (
    <Animated.View
      style={{
        position: 'absolute', width: 24, height: 1.5, backgroundColor: color.ivory,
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

export function Header() {
  const { width, gutter } = useBreakpoint();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const header = useRef<HostInstance>(null);
  const compact = width < 860;
  const open = menuOpen && compact;

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 60);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  // While the menu covers the page, nothing behind it can be reached.
  useEffect(() => {
    if (!open) return;
    const element = header.current as unknown as HTMLElement;
    const main = document.getElementById('content');
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      element.querySelector<HTMLElement>('[aria-controls="site-menu"]')?.focus();
    };
    main?.setAttribute('inert', '');
    document.documentElement.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      main?.removeAttribute('inert');
      document.documentElement.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const go = (target: SectionId) => {
    setMenuOpen(false);
    // Let the page become scrollable again before moving.
    requestAnimationFrame(() => scrollToSection(target));
  };

  return (
    <View role="banner" ref={header} dataSet={{ tone: 'dark' }} style={styles.header}>
      <View
        style={[
          StyleSheet.absoluteFill,
          css({
            backgroundColor: scrolled && !open ? 'rgba(20,18,15,.9)' : 'rgba(20,18,15,0)',
            backdropFilter: scrolled && !open ? 'blur(18px)' : 'none',
            borderBottomWidth: 1,
            borderColor: scrolled && !open ? color.lineLight : 'rgba(243,238,228,0)',
            transition: 'background-color .5s, border-color .5s',
          }),
        ]}
      />
      <View
        id="site-menu"
        inert={!open}
        style={[
          styles.menu,
          css({
            height: '100svh',
            clipPath: open ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)',
            visibility: open ? 'visible' : 'hidden',
            transition: `clip-path .8s cubic-bezier(.7,0,.2,1), visibility 0s ${open ? '0s' : '.8s'}`,
          }),
          { paddingHorizontal: gutter },
        ]}
      >
        <View role="navigation" aria-label="Menu" style={{ flex: 1, justifyContent: 'center', gap: 10 }}>
          {navLinks.map((link, index) => (
            <Reveal key={link.target} show={open} delay={260 + index * 90}>
              <TextLink label={link.label} href={`#${link.target}`} size={44} quiet tint={color.ivory} onPress={() => go(link.target)} />
            </Reveal>
          ))}
        </View>
        <Reveal show={open} delay={560} style={{ paddingBottom: 36 }}>
          <Button label="Start exploring" wide onPress={() => go('trips')} />
        </Reveal>
      </View>
      <View style={[styles.bar, { maxWidth: pageMax + gutter * 2, paddingHorizontal: gutter }]}>
        <Wordmark />
        {compact ? (
          <Pressable
            role="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="site-menu"
            onPress={() => setMenuOpen(!open)}
            style={{ marginRight: -12 }}
          >
            <MenuBars open={open} />
          </Pressable>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 36 }}>
            <View role="navigation" aria-label="Main" style={{ flexDirection: 'row', gap: 32 }}>
              {navLinks.map((link) => (
                <TextLink key={link.target} label={link.label} href={`#${link.target}`} size={15} quiet tint={color.ivory} onPress={() => go(link.target)} />
              ))}
            </View>
            <Button label="Start exploring" small variant="lineLight" onPress={() => go('trips')} style={{ alignSelf: 'center' }} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { position: 'fixed' as never, top: 0, left: 0, right: 0, zIndex: 50 },
  bar: { width: '100%', marginHorizontal: 'auto', height: headerHeight, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  menu: { position: 'absolute', top: 0, left: 0, right: 0, paddingTop: headerHeight, backgroundColor: color.ink },
});
