import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { RoundButton, TextLink } from '@/components/ui/Controls';
import { Icon } from '@/components/ui/Icons';
import { Reveal, smooth } from '@/components/ui/Motion';
import { Photo } from '@/components/ui/Photo';
import { Label, useTitleSize } from '@/components/ui/Type';
import { categories, categoryLabel, type CategoryId } from '@/data/categories';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { usePopover } from '@/hooks/usePopover';
import { addDays, addMonths, emptyRange, formatRange, monthGrid, pickDay, sameDay, startOfDay, type DateRange } from '@/lib/dates';
import { color, css, ease, font, radius } from '@/theme/tokens';

/** A field is a label, a value, and a line underneath that draws itself in on focus. `big` sets the value as display type. */
function Frame({ label, labelId, active, big, children }: { label: string; labelId: string; active: boolean; big?: boolean; children: ReactNode }) {
  const { isDesktop, isPhone } = useBreakpoint();
  return (
    <View style={[styles.frame, big && { flexDirection: isDesktop ? 'row' : 'column', alignItems: isDesktop ? 'baseline' : 'stretch', paddingTop: isPhone ? 14 : 22, paddingBottom: isPhone ? 14 : 20 }]}>
      <Label id={labelId} style={big && isDesktop ? { width: '24%', fontSize: 17 } : undefined}>{label}</Label>
      <View style={big && isDesktop ? { flex: 1 } : undefined}>{children}</View>
      <View style={styles.line} />
      <View
        style={[
          styles.line,
          css({
            height: 2, backgroundColor: color.accent, transform: active ? 'scaleX(1)' : 'scaleX(0)', transformOrigin: 'left',
            transitionProperty: 'transform', transitionDuration: '600ms', transitionTimingFunction: ease.out,
          }),
        ]}
      />
    </View>
  );
}

type TextFieldProps = {
  id: string; label: string; placeholder: string; value: string; onChange: (value: string) => void; onSubmit?: () => void;
  invalid?: boolean; describedBy?: string; big?: boolean;
};

export function TextField({ id, label, placeholder, value, onChange, onSubmit, invalid, describedBy, big }: TextFieldProps) {
  const type = useValueStyle(big);
  const [focused, setFocused] = useState(false);
  return (
    <Frame label={label} labelId={`${id}-label`} active={focused} big={big}>
      <TextInput
        id={id}
        aria-labelledby={`${id}-label`}
        aria-describedby={describedBy}
        aria-invalid={invalid}
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        placeholder={placeholder}
        placeholderTextColor="rgba(243,238,228,.62)"
        maxLength={60}
        autoComplete="off"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[type, { padding: 0, height: type.lineHeight, width: '100%' }]}
      />
    </Frame>
  );
}

function Popover({ children, role, label, above, style }: { children: ReactNode; role: 'dialog' | 'listbox'; label: string; above: boolean; style?: object }) {
  const { isPhone } = useBreakpoint();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <Animated.View
      role={role as never}
      aria-label={label}
      dataSet={{ loupe: 'off' }}
      style={[
        styles.popover,
        isPhone ? { left: 0 } : { width: 372 },
        above ? { bottom: '100%', marginBottom: 14 } : { top: '100%', marginTop: 10 },
        style,
        {
          opacity: shown ? 1 : 0,
          transform: [{ translateY: shown ? 0 : above ? 12 : -12 }],
          transitionProperty: ['opacity', 'transform'],
          transitionDuration: 360,
          transitionTimingFunction: smooth,
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

const arrowSteps: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

type CategoryFieldProps = {
  id: string; label: string; placeholder: string; value: CategoryId | null; onChange: (value: CategoryId) => void; describedBy?: string; big?: boolean;
};

export function CategoryField({ id, label, placeholder, value, onChange, describedBy, big }: CategoryFieldProps) {
  const type = useValueStyle(big);
  const { open, above, setOpen, close, root } = usePopover();

  useEffect(() => {
    if (!open) return;
    const list = document.getElementById(`${id}-list`);
    const options = [...(list?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])];
    (options.find((option) => option.ariaSelected === 'true') ?? options[0])?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      const index = options.indexOf(document.activeElement as HTMLElement);
      const step = arrowSteps[event.key];
      if (!step && event.key !== 'Home' && event.key !== 'End') return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : index + step;
      options[Math.min(options.length - 1, Math.max(0, next))]?.focus();
    };
    list?.addEventListener('keydown', onKey);
    return () => list?.removeEventListener('keydown', onKey);
  }, [open, id]);

  return (
    <View ref={root} style={{ zIndex: open ? 20 : 1 }}>
      <Pressable
        role="button"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-describedby={describedBy}
        onPress={() => setOpen(!open)}
      >
        <Frame label={label} labelId={`${id}-label`} active={open} big={big}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text id={`${id}-value`} numberOfLines={1} style={[type, !value && { opacity: 0.62 }]}>
              {value ? categoryLabel(value) : placeholder}
            </Text>
            <View style={css({ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .4s' })}><Icon name="chevron" size={big ? 30 : 18} tint={color.ivory} /></View>
          </View>
        </Frame>
      </Pressable>
      {open ? (
        <Popover role="listbox" label={label} above={above} style={{ padding: 8 }}>
          <View id={`${id}-list`}>
            {categories.map((category) => {
              const selected = category.id === value;
              return (
                <Pressable
                  key={category.id}
                  role="option"
                  aria-selected={selected}
                  tabIndex={-1}
                  onPress={() => {
                    onChange(category.id);
                    close();
                  }}
                  style={({ hovered, focused }) => [styles.option, (hovered || focused) && { backgroundColor: 'rgba(243,238,228,.1)' }]}
                >
                  <Photo id={category.id} sizes="44px" alt="" style={{ width: 44, height: 44, borderRadius: 2 }} />
                  <Text style={[styles.value, { flex: 1 }]}>{category.label}</Text>
                  {selected ? <Icon name="check" size={18} tint={color.accent} /> : null}
                </Pressable>
              );
            })}
          </View>
        </Popover>
      ) : null}
    </View>
  );
}

const weekdays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const fullDate = (date: Date) => date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

type DateFieldProps = { id: string; label: string; placeholder: string; value: DateRange; onChange: (value: DateRange) => void; big?: boolean };

/** Two-tap date range picker. Arrow keys move a day or a week at a time. */
export function DateField({ id, label, placeholder, value, onChange, big }: DateFieldProps) {
  const type = useValueStyle(big);
  const { open, above, setOpen, close, root } = usePopover();
  const today = startOfDay(new Date());
  const [month, setMonth] = useState(() => addMonths(today, 0));
  const [cursor, setCursor] = useState(today);
  const moved = useRef(false);

  const dayId = (date: Date) => `${id}-${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

  useEffect(() => {
    if (!open || !moved.current) return;
    moved.current = false;
    document.getElementById(dayId(cursor))?.focus({ preventScroll: true });
  });

  const toggle = () => {
    const start = value.start ?? today;
    setMonth(addMonths(start, 0));
    setCursor(start);
    moved.current = true;
    setOpen(!open);
  };

  const showMonth = (next: Date) => {
    setMonth(next);
    setCursor(next < today ? today : next);
  };

  const onGridKey = (event: { key: string; preventDefault: () => void }) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = addDays(cursor, step);
    if (next < today) return;
    moved.current = true;
    setCursor(next);
    setMonth(addMonths(next, 0));
  };

  const text = formatRange(value);

  return (
    <View ref={root} style={{ zIndex: open ? 20 : 1 }}>
      <Pressable role="button" id={id} aria-haspopup="dialog" aria-expanded={open} aria-labelledby={`${id}-label ${id}-value`} onPress={toggle}>
        <Frame label={label} labelId={`${id}-label`} active={open} big={big}>
          <Text id={`${id}-value`} numberOfLines={1} style={[type, !text && { opacity: 0.62 }]}>{text || placeholder}</Text>
        </Frame>
      </Pressable>
      {open ? (
        <Popover role="dialog" label="Choose your dates" above={above} style={{ padding: 18 }}>
          <View style={styles.bar}>
            <RoundButton size={40} icon="back" label="Previous month" disabled={month <= addMonths(today, 0)} onPress={() => showMonth(addMonths(month, -1))} />
            <Text aria-live="polite" style={[styles.value, { fontFamily: font.medium }]}>
              {month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
            </Text>
            <RoundButton size={40} icon="next" label="Next month" onPress={() => showMonth(addMonths(month, 1))} />
          </View>
          <View style={[styles.week, { marginTop: 14 }]} aria-hidden>
            {weekdays.map((day) => <Label key={day} style={{ flex: 1, textAlign: 'center', paddingVertical: 4 }}>{day}</Label>)}
          </View>
          <Reveal key={month.getTime()} from="still" show duration={400}>
            <View {...({ onKeyDown: onGridKey } as object)}>
              {monthGrid(month).map((week, row) => (
                <View key={row} style={styles.week}>
                  {week.map((day, column) => {
                    if (!day) return <View key={column} style={styles.day} />;
                    const edge = sameDay(day, value.start) || sameDay(day, value.end);
                    const inside = !!value.start && !!value.end && day > value.start && day < value.end;
                    const past = day < today;
                    return (
                      <Pressable
                        key={column}
                        id={dayId(day)}
                        role="button"
                        aria-label={fullDate(day)}
                        aria-pressed={edge || inside}
                        disabled={past}
                        tabIndex={sameDay(day, cursor) ? 0 : -1}
                        onPress={() => {
                          setCursor(day);
                          onChange(pickDay(value, day));
                        }}
                        style={({ hovered }) => [
                          styles.day,
                          (inside || (hovered && !past)) && { backgroundColor: 'rgba(243,238,228,.14)' },
                          edge && { backgroundColor: color.accent },
                        ]}
                      >
                        <Text style={{ fontFamily: font.regular, fontSize: 15, color: edge ? color.ink : past ? '#7D766B' : color.ivory }}>{day.getDate()}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>
          </Reveal>
          <View style={[styles.bar, { marginTop: 10 }]}>
            <TextLink label="Clear dates" tint={color.ivory} size={15} onPress={() => onChange(emptyRange)} disabled={!value.start} />
            <TextLink label="Done" tint={color.ivory} size={15} onPress={close} />
          </View>
        </Popover>
      ) : null}
    </View>
  );
}

function useValueStyle(big?: boolean) {
  const { fontSize } = useTitleSize('medium');
  return big
    ? { fontFamily: font.medium, fontSize, lineHeight: Math.round(fontSize * 1.18), letterSpacing: fontSize * -0.04, color: color.ivory }
    : { fontFamily: font.regular, fontSize: 18, lineHeight: 28, color: color.ivory };
}

const styles = StyleSheet.create({
  frame: { paddingTop: 4, paddingBottom: 14, gap: 3 },
  line: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 1, backgroundColor: 'rgba(243,238,228,.34)' },
  value: { fontFamily: font.regular, fontSize: 18, lineHeight: 28, color: color.ivory },
  popover: {
    position: 'absolute', right: 0, borderRadius: radius, backgroundColor: color.coal,
    boxShadow: '0 40px 80px -10px rgba(0,0,0,.7), 0 0 0 1px rgba(243,238,228,.16)',
  },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 58, paddingHorizontal: 8, borderRadius: 2 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  week: { flexDirection: 'row' },
  day: { flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' },
});
