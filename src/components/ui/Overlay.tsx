import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { CloseIcon } from '@/components/illustrations/Icons';
import { smooth } from '@/components/ui/Motion';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { color, shadow } from '@/theme/tokens';

type Props = {
  visible: boolean;
  onClose: () => void;
  /** id of the heading inside that names the dialog. */
  labelledBy: string;
  kind: 'drawer' | 'dialog';
  children: ReactNode;
  footer?: ReactNode;
};

const exitMs = 320;

/** Side drawer (a bottom sheet on phones) or centred dialog, with focus kept inside. */
export function Overlay({ visible, onClose, labelledBy, kind, children, footer }: Props) {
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

  const sheet = kind === 'drawer' && isPhone;
  const closedTransform = sheet
    ? [{ translateX: 0 }, { translateY: 700 }, { scale: 1 }]
    : kind === 'drawer'
      ? [{ translateX: 560 }, { translateY: 0 }, { scale: 1 }]
      : [{ translateX: 0 }, { translateY: 24 }, { scale: 0.94 }];

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} aria-labelledby={labelledBy}>
      <View style={[styles.frame, kind === 'dialog' ? styles.center : sheet ? styles.bottom : styles.side]}>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: 'rgba(20,33,63,0.62)', opacity: open ? 1 : 0, transitionProperty: 'opacity', transitionDuration: exitMs },
          ]}
        >
          {/* Escape and the close button cover keyboard and screen reader users. */}
          <Pressable tabIndex={-1} aria-hidden onPress={onClose} style={{ flex: 1, cursor: 'auto' as never }} />
        </Animated.View>
        <Animated.View
          style={[
            styles.panel,
            kind === 'dialog' && styles.dialog,
            kind === 'drawer' && (sheet ? styles.sheet : styles.drawer),
            {
              opacity: open || kind === 'drawer' ? 1 : 0,
              transform: open ? [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }] : closedTransform,
              transitionProperty: ['transform', 'opacity'],
              transitionDuration: open ? 480 : exitMs,
              transitionTimingFunction: smooth,
            },
          ]}
        >
          <ScrollView contentContainerStyle={{ flexGrow: 1 }}>{children}</ScrollView>
          {footer}
          <Pressable role="button" aria-label="Close" onPress={onClose} style={styles.close}>
            {({ hovered, pressed }) => (
              <Animated.View
                style={[
                  styles.closeFace,
                  {
                    transform: [{ rotate: hovered ? '90deg' : '0deg' }, { scale: pressed ? 0.88 : 1 }],
                    transitionProperty: 'transform',
                    transitionDuration: 300,
                    transitionTimingFunction: smooth,
                  },
                ]}
              >
                <CloseIcon />
              </Animated.View>
            )}
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  frame: { position: 'fixed' as never, top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden' },
  center: { alignItems: 'center', justifyContent: 'center', padding: 20 },
  bottom: { justifyContent: 'flex-end' },
  side: { alignItems: 'flex-end' },
  panel: { backgroundColor: color.paper, boxShadow: shadow.lifted, overflow: 'hidden' },
  dialog: { width: '100%', maxWidth: 480, maxHeight: '92%', borderRadius: 14 },
  drawer: { width: 540, maxWidth: '92%', height: '100%' },
  sheet: { width: '100%', maxHeight: '90%', borderTopLeftRadius: 18, borderTopRightRadius: 18 },
  close: { position: 'absolute', top: 14, right: 14, width: 44, height: 44, borderRadius: 22 },
  closeFace: {
    width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
    backgroundColor: color.card, boxShadow: shadow.paper,
  },
});
