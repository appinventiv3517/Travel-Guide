import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { StarIcon } from '@/components/illustrations/Icons';
import { smooth } from '@/components/ui/Motion';
import { TagText } from '@/components/ui/Type';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { color, font, shadow } from '@/theme/tokens';

const ToastContext = createContext<(message: string) => void>(() => {});

export const useToast = () => use(ToastContext);

/** One ticket-shaped message, announced politely. It sits over the header on phones, clear of the drawer's buttons. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const { isPhone } = useBreakpoint();
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = useCallback((next: string) => {
    setMessage(next);
    setOpen(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 3600);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <ToastContext value={show}>
      {children}
      {createPortal(
        <View role="status" aria-live="polite" style={[styles.dock, isPhone ? { top: 11 } : { bottom: 24 }]}>
          <Animated.View
            style={{
              opacity: open ? 1 : 0,
              transform: [{ translateY: open ? 0 : isPhone ? -40 : 40 }, { rotate: open ? '0deg' : '-4deg' }],
              transitionProperty: ['opacity', 'transform'],
              transitionDuration: 380,
              transitionTimingFunction: smooth,
              filter: 'drop-shadow(0 12px 18px rgba(20,33,63,.35))' as never,
            }}
          >
            <View dataSet={{ cq: 'notch' }} style={styles.ticket}>
              <StarIcon size={18} tint={color.ink} />
              <TagText style={{ fontFamily: font.bodyBold, fontSize: 15, letterSpacing: 0, flexShrink: 1 }}>{message}</TagText>
            </View>
          </Animated.View>
        </View>,
        document.body,
      )}
    </ToastContext>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: 'fixed' as never, left: 16, right: 16, zIndex: 10001, alignItems: 'center', pointerEvents: 'none',
  },
  ticket: {
    flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, paddingHorizontal: 24, paddingVertical: 10,
    borderRadius: 6, backgroundColor: color.yellow, boxShadow: shadow.paper, maxWidth: 460,
  },
});
