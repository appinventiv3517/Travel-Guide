import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Modal, ScrollView, View } from 'react-native';

import { RoundButton } from '@/components/ui/Controls';
import { lastPress } from '@/film/Film';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { holdPage } from '@/lib/scroll';
import { color, css, ease } from '@/theme/tokens';

type Props = {
  visible: boolean;
  onClose: () => void;
  /** Runs once the page has fully closed and scrolling is back. */
  onClosed?: () => void;
  /** id of the heading inside that names the dialog. */
  labelledBy: string;
  /** Held beside the scrolling content on wide screens, above it on phones. */
  picture?: ReactNode;
  children: ReactNode;
};

const exitMs = 620;

/** A full-screen page that opens like a lens from wherever it was pressed, with focus kept inside. */
export function Overlay({ visible, onClose, onClosed, labelledBy, picture, children }: Props) {
  const afterClose = useRef(onClosed);
  afterClose.current = onClosed;
  const { isDesktop } = useBreakpoint();
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(visible);
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState(lastPress.at);

  if (visible && !mounted) {
    setMounted(true);
    setOrigin(lastPress.at);
  }

  useEffect(() => {
    if (visible) {
      // Two frames, so the closed state paints before the transition starts.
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
    const release = holdPage();
    return () => {
      release();
      // A frame later, focus has been handed back and the page can move.
      requestAnimationFrame(() => afterClose.current?.());
    };
  }, [mounted]);

  if (!mounted) return null;
  const centre = `${origin[0] * 100}% ${origin[1] * 100}%`;

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} aria-labelledby={labelledBy}>
      <View
        dataSet={{ tone: 'dark', lenisPrevent: '' }}
        style={css({
          position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: color.coal, flexDirection: isDesktop && picture ? 'row' : 'column',
          clipPath: `circle(${open ? 145 : 0}% at ${centre})`,
          transition: `clip-path ${open ? 1100 : exitMs}ms ${ease.inOut}`,
        })}
      >
        {isDesktop && picture ? <View style={{ width: '46%', height: '100%' }}>{picture}</View> : null}
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
          {!isDesktop && picture ? <View style={css({ height: '46svh' })}>{picture}</View> : null}
          {children}
        </ScrollView>
        <View style={{ position: 'absolute', top: 20, right: 20 }}>
          <RoundButton icon="close" label="Close" tone="glass" size={56} onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}
