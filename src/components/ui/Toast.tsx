import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { smooth } from '@/components/ui/Motion';
import { Label } from '@/components/ui/Type';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { color, radius } from '@/theme/tokens';

const ToastContext = createContext<(message: string) => void>(() => {});

export const useToast = () => use(ToastContext);

/** One short message, announced politely. It sits at the top on phones, clear of the drawer's buttons. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const { isPhone } = useBreakpoint();
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = useCallback((next: string) => {
    setMessage(next);
    setOpen(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 3400);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <ToastContext value={show}>
      {children}
      {createPortal(
        <View role="status" aria-live="polite" style={[styles.dock, isPhone ? { top: 12 } : { bottom: 28 }]}>
          <Animated.View
            style={[
              styles.message,
              {
                opacity: open ? 1 : 0,
                transform: [{ translateY: open ? 0 : isPhone ? -20 : 20 }],
                transitionProperty: ['opacity', 'transform'],
                transitionDuration: 500,
                transitionTimingFunction: smooth,
              },
            ]}
          >
            <View style={styles.mark} />
            <Label tint={color.ivory} style={{ fontSize: 15, lineHeight: 22, flexShrink: 1 }}>{message}</Label>
          </Animated.View>
        </View>,
        document.body,
      )}
    </ToastContext>
  );
}

const styles = StyleSheet.create({
  dock: { position: 'fixed' as never, left: 16, right: 16, zIndex: 10001, alignItems: 'center', pointerEvents: 'none' },
  message: {
    flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 50, paddingHorizontal: 22, paddingVertical: 12, maxWidth: 480,
    borderRadius: radius, backgroundColor: color.coal, borderWidth: 1, borderColor: color.lineLight, boxShadow: '0 20px 50px -12px rgba(0,0,0,.6)',
  },
  mark: { width: 7, height: 7, borderRadius: 4, backgroundColor: color.accent },
});
