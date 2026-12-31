import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type HostInstance } from 'react-native';
import Animated from 'react-native-reanimated';

import { Logo } from '@/components/illustrations/Logo';
import { Button } from '@/components/ui/Button';
import { Reveal, smooth, springy } from '@/components/ui/Motion';
import { TagText } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { scrollToSection, type SectionId } from '@/lib/scroll';
import { useCollector } from '@/state/CollectorContext';
import { color, font, pageMax } from '@/theme/tokens';

export const navLinks: { label: string; target: SectionId }[] = [
  { label: 'Explore', target: 'explore' },
  { label: 'How it works', target: 'how-it-works' },
  { label: 'My collection', target: 'collection' },
  { label: 'Saved trips', target: 'saved-trips' },
];

type JumpEvent = { preventDefault?: () => void };

/** An in-page link: a real anchor that scrolls smoothly and moves focus to its section. */
export function JumpLink({ label, target, tint = color.ink, size = 16, onJump, count }: {
  label: string; target: SectionId; tint?: string; size?: number; onJump?: () => void; count?: number;
}) {
  return (
    <Pressable
      role="link"
      href={`#${target}`}
      onPress={(event) => {
        (event as unknown as JumpEvent).preventDefault?.();
        onJump?.();
        scrollToSection(target);
      }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44, borderRadius: 4 }}
    >
      <Text dataSet={{ cq: 'link' }} style={{ fontFamily: size > 24 ? font.display : font.bodyMedium, fontSize: size, lineHeight: size * 1.45, color: tint }}>
        {label}
      </Text>
      {count ? (
        // Remounting on change replays the pop.
        <Reveal key={count} from="stamp" duration={320} style={styles.count}>
          <TagText style={{ fontSize: 15, lineHeight: 18 }}>{count}</TagText>
        </Reveal>
      ) : null}
    </Pressable>
  );
}

function MenuBars({ open }: { open: boolean }) {
  const bar = (transform: { translateY: number; rotate: string }, opacity = 1) => (
    <Animated.View
      style={{
        position: 'absolute', width: 22, height: 3, borderRadius: 2, backgroundColor: color.ink, opacity,
        transform: [{ translateY: transform.translateY }, { rotate: transform.rotate }],
        transitionProperty: ['transform', 'opacity'], transitionDuration: 300, transitionTimingFunction: springy,
      }}
    />
  );
  return (
    <View style={styles.menuButton}>
      {bar(open ? { translateY: 0, rotate: '45deg' } : { translateY: -7, rotate: '0deg' })}
      {bar({ translateY: 0, rotate: '0deg' }, open ? 0 : 1)}
      {bar(open ? { translateY: 0, rotate: '-45deg' } : { translateY: 7, rotate: '0deg' })}
    </View>
  );
}

export function Header() {
  const { width, gutter } = useBreakpoint();
  const { saved } = useCollector();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const header = useRef<HostInstance>(null);
  const compact = width < 940;
  const open = menuOpen && compact;

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 48);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const element = header.current as unknown as HTMLElement;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      element.querySelector<HTMLElement>('[aria-controls="site-menu"]')?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!element.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  const plan = () => {
    setMenuOpen(false);
    scrollToSection('planner', 'destination');
  };

  return (
    <View role="banner" ref={header} style={styles.header}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: color.paper,
            boxShadow: scrolled || open ? '0 10px 24px -18px rgba(20,33,63,.6)' : '0 0 0 0 rgba(20,33,63,0)',
            transitionProperty: 'boxShadow',
            transitionDuration: 250,
          },
        ]}
      />
      <View style={[styles.bar, { maxWidth: pageMax + gutter * 2, paddingHorizontal: gutter }]}>
        <Pressable
          role="link"
          href="#top"
          aria-label={`${brand.name}, back to top`}
          onPress={(event) => {
            (event as unknown as JumpEvent).preventDefault?.();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          style={{ borderRadius: 6 }}
        >
          {({ hovered }) => <Logo turned={hovered || scrolled} />}
        </Pressable>

        {compact ? (
          <Pressable
            role="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="site-menu"
            onPress={() => setMenuOpen(!open)}
            style={{ borderRadius: 24 }}
          >
            <MenuBars open={open} />
          </Pressable>
        ) : (
          <>
            <View role="navigation" aria-label="Main" style={{ flexDirection: 'row', gap: 32, marginLeft: 'auto', marginRight: 32 }}>
              {navLinks.map((link) => (
                <JumpLink key={link.target} {...link} count={link.target === 'saved-trips' ? saved.length : 0} />
              ))}
            </View>
            <Button label="Plan a trip" size="small" onPress={plan} style={{ alignSelf: 'center' }} />
          </>
        )}
      </View>

      {compact ? (
        <Animated.View
          id="site-menu"
          inert={!open}
          style={[
            styles.menu,
            {
              paddingHorizontal: gutter,
              opacity: open ? 1 : 0,
              transform: [{ translateY: open ? 0 : -18 }],
              pointerEvents: open ? 'auto' : 'none',
              transitionProperty: ['opacity', 'transform'],
              transitionDuration: open ? 320 : 200,
              transitionTimingFunction: smooth,
            },
          ]}
        >
          <View role="navigation" aria-label="Main" style={{ gap: 4 }}>
            {navLinks.map((link, index) => (
              <Reveal key={link.target} from="left" show={open} delay={index * 60} duration={420}>
                <JumpLink
                  {...link}
                  size={30}
                  onJump={() => setMenuOpen(false)}
                  count={link.target === 'saved-trips' ? saved.length : 0}
                />
              </Reveal>
            ))}
          </View>
          <Reveal from="up" show={open} delay={260} duration={420} style={{ marginTop: 20 }}>
            <Button label="Plan a trip" onPress={plan} wide />
          </Reveal>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { position: 'sticky' as never, top: 0, zIndex: 50 },
  bar: { width: '100%', marginHorizontal: 'auto', minHeight: 72, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  count: { minWidth: 20, height: 20, paddingHorizontal: 5, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: color.yellow },
  menuButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  menu: {
    position: 'absolute', top: '100%', left: 0, right: 0, paddingTop: 12, paddingBottom: 28,
    backgroundColor: color.paper, boxShadow: '0 24px 30px -20px rgba(20,33,63,.5)',
  },
});
