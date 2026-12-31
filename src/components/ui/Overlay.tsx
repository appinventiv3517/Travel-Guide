import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { RoundButton } from '@/components/ui/Controls';
import { smooth } from '@/components/ui/Motion';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { color } from '@/theme/tokens';

type Props = {
  visible: boolean;
  onClose: () => void;
  /** id of the heading inside that names the dialog. */
  labelledBy: string;
  children: ReactNode;
  footer?: ReactNode;
  /** The close button sits over a photograph. */
  overPhoto?: boolean;
};

const exitMs = 420;

/** Panel from the right on wide screens and from below on phones, with focus kept inside. */
export function Overlay({ visible, onClose, labelledBy, children, footer, overPhoto }: Props) {
  const { isPhone } = useBreakpoint();
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(visible);
  const [open, setOpen] = useState(false);

  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (visible) {
      // Two frames, so the closed position paints before the transition starts.
      let second = 0;
      const first = requestAnimationFrame(() => {
        second = requestAnimationFrame(() => setOpen(true));
      });
      return () => {
        cancelAnimationFrame(first);
        cancelAnimationFrame(second);
      };
    }
    setOpen(false);
    const timer = setTimeout(() => setMounted(false), reduced ? 0 : exitMs);
    return () => clearTimeout(timer);
  }, [visible, reduced]);

  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    const gap = window.innerWidth - root.clientWidth;
    root.style.overflow = 'hidden';
    root.style.paddingRight = `${gap}px`;
    return () => {
      root.style.overflow = '';
      root.style.paddingRight = '';
    };
  }, [mounted]);

  if (!mounted) return null;

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} aria-labelledby={labelledBy}>
      <View style={[styles.frame, isPhone ? { justifyContent: 'flex-end' } : { alignItems: 'flex-end' }]}>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: 'rgba(12,10,8,0.7)', opacity: open ? 1 : 0, transitionProperty: 'opacity', transitionDuration: exitMs },
          ]}
        >
          {/* Escape and the close button cover keyboard and screen reader users. */}
          <Pressable tabIndex={-1} aria-hidden onPress={onClose} style={{ flex: 1, cursor: 'auto' as never }} />
        </Animated.View>
        <Animated.View
          dataSet={{ tone: 'light' }}
          style={[
            { backgroundColor: color.ivory, overflow: 'hidden' },
            isPhone ? { width: '100%', maxHeight: '92%' } : { width: 620, maxWidth: '92%', height: '100%' },
            {
              transform: [{ translateX: open || isPhone ? 0 : 640 }, { translateY: open || !isPhone ? 0 : 760 }],
              transitionProperty: 'transform',
              transitionDuration: open ? 800 : exitMs,
              transitionTimingFunction: smooth,
            },
          ]}
        >
          <ScrollView contentContainerStyle={{ flexGrow: 1 }}>{children}</ScrollView>
          {footer}
          <View style={{ position: 'absolute', top: 18, right: 18 }}>
            <RoundButton icon="close" label="Close" tone={overPhoto ? 'glass' : 'light'} onPress={onClose} />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  frame: { position: 'fixed' as never, top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden' },
});
