import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { CalendarIcon, CheckIcon, ChevronIcon, PinIcon, TagIcon } from '@/components/illustrations/Icons';
import { ItemArt } from '@/components/illustrations/ItemArt';
import { Reveal, smooth } from '@/components/ui/Motion';
import { TagText } from '@/components/ui/Type';
import { categories, categoryLabel, type CategoryId } from '@/data/categories';
import { usePopover } from '@/hooks/usePopover';
import { addDays, addMonths, emptyRange, formatRange, monthGrid, pickDay, sameDay, startOfDay, type DateRange } from '@/lib/dates';
import { color, font, shadow } from '@/theme/tokens';

function Frame({ label, labelId, icon, active, children }: {
  label: string; labelId: string; icon: ReactNode; active: boolean; children: ReactNode;
}) {
  return (
    <Animated.View
      style={[
        styles.frame,
        {
          borderColor: active ? color.cobalt : 'rgba(20,33,63,0.35)',
          backgroundColor: active ? '#FFFFFF' : color.card,
          boxShadow: active ? '0 0 0 3px rgba(35,64,224,.22)' : '0 0 0 0 rgba(35,64,224,0)',
          transitionProperty: ['borderColor', 'backgroundColor', 'boxShadow'],
          transitionDuration: 180,
        },
      ]}
    >
      <Animated.View
        style={{
          transform: [{ translateY: active ? -2 : 0 }, { rotate: active ? '-10deg' : '0deg' }],
          transitionProperty: 'transform', transitionDuration: 260, transitionTimingFunction: smooth,
        }}
      >
        {icon}
      </Animated.View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <TagText id={labelId} tint={color.inkSoft} style={{ fontSize: 17, lineHeight: 20 }}>{label}</TagText>
        {children}
      </View>
    </Animated.View>
  );
}

type TextFieldProps = {
  id: string; label: string; placeholder: string; value: string; onChange: (value: string) => void; onSubmit?: () => void;
  icon?: ReactNode; invalid?: boolean; describedBy?: string; maxLength?: number;
};

export function TextField({ id, label, placeholder, value, onChange, onSubmit, icon, invalid, describedBy, maxLength = 60 }: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <Frame label={label} labelId={`${id}-label`} icon={icon ?? <PinIcon />} active={focused}>
      <TextInput
        id={id}
        aria-labelledby={`${id}-label`}
        aria-describedby={describedBy}
        aria-invalid={invalid}
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        placeholder={placeholder}
        placeholderTextColor="#66708A"
        maxLength={maxLength}
        autoComplete="off"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.value, { padding: 0, height: 26 }]}
      />
    </Frame>
  );
}

/** Popover body that unfolds from the field it belongs to. */
function Popover({ children, role, label, style }: { children: ReactNode; role: 'dialog' | 'listbox'; label: string; style?: object }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <Animated.View
      role={role as never}
      aria-label={label}
      style={[
        styles.popover,
        style,
        {
          opacity: shown ? 1 : 0,
          transform: [{ translateY: shown ? 0 : -10 }, { scaleY: shown ? 1 : 0.92 }],
          transformOrigin: 'top',
          transitionProperty: ['opacity', 'transform'],
          transitionDuration: 220,
          transitionTimingFunction: smooth,
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

const arrowSteps: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

type CategoryFieldProps = { id: string; label: string; value: CategoryId | null; onChange: (value: CategoryId) => void };

export function CategoryField({ id, label, value, onChange }: CategoryFieldProps) {
  const { open, setOpen, close, root } = usePopover();

  useEffect(() => {
    if (!open) return;
    const list = document.getElementById(`${id}-list`);
    const options = [...(list?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])];
    (options.find((option) => option.ariaSelected === 'true') ?? options[0])?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      const index = options.indexOf(document.activeElement as HTMLElement);
      const step = arrowSteps[event.key];
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : step ? index + step : -1;
      if (step || event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        options[Math.min(options.length - 1, Math.max(0, next))]?.focus();
      }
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
        onPress={() => setOpen(!open)}
        style={{ borderRadius: 10 }}
      >
        <Frame label={label} labelId={`${id}-label`} icon={<TagIcon />} active={open}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text id={`${id}-value`} numberOfLines={1} style={[styles.value, !value && { color: '#66708A' }]}>
              {value ? categoryLabel(value) : 'Any collection'}
            </Text>
            <Animated.View
              style={{ transform: [{ rotate: open ? '180deg' : '0deg' }], transitionProperty: 'transform', transitionDuration: 260 }}
            >
              <ChevronIcon size={16} />
            </Animated.View>
          </View>
        </Frame>
      </Pressable>
      {open ? (
        <Popover role="listbox" label={label} style={{ padding: 6 }}>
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
                  style={({ hovered, focused }) => [
                    styles.option,
                    (hovered || focused) && { backgroundColor: color.sky },
                    selected && { backgroundColor: color.yellow },
                  ]}
                >
                  <ItemArt id={category.id} size={30} />
                  <Text style={[styles.value, { flex: 1 }]}>{category.label}</Text>
                  {selected ? <CheckIcon size={16} /> : null}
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

type DateFieldProps = { id: string; label: string; placeholder: string; value: DateRange; onChange: (value: DateRange) => void };

/** Two-tap date range picker. Arrow keys move a day or a week at a time. */
export function DateField({ id, label, placeholder, value, onChange }: DateFieldProps) {
  const { open, setOpen, close, root } = usePopover();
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

  const openCalendar = () => {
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

  const atFirstMonth = month <= addMonths(today, 0);
  const text = formatRange(value);

  return (
    <View ref={root} style={{ zIndex: open ? 20 : 1 }}>
      <Pressable
        role="button"
        id={id}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        onPress={openCalendar}
        style={{ borderRadius: 10 }}
      >
        <Frame label={label} labelId={`${id}-label`} icon={<CalendarIcon />} active={open}>
          <Text id={`${id}-value`} numberOfLines={1} style={[styles.value, !text && { color: '#66708A' }]}>{text || placeholder}</Text>
        </Frame>
      </Pressable>
      {open ? (
        <Popover role="dialog" label="Choose your dates" style={{ padding: 14, minWidth: 304 }}>
          <View style={styles.monthBar}>
            <MonthButton label="Previous month" turn="90deg" disabled={atFirstMonth} onPress={() => showMonth(addMonths(month, -1))} />
            <Text aria-live="polite" style={[styles.value, { fontFamily: font.bodyBold }]}>
              {month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
            </Text>
            <MonthButton label="Next month" turn="-90deg" onPress={() => showMonth(addMonths(month, 1))} />
          </View>
          <View style={styles.week} aria-hidden>
            {weekdays.map((day) => (
              <TagText key={day} tint={color.inkSoft} style={styles.weekday}>{day}</TagText>
            ))}
          </View>
          <Reveal key={month.getTime()} from="up" show duration={260}>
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
                          hovered && !past && { backgroundColor: color.sky },
                          inside && { backgroundColor: color.sky, borderRadius: 0 },
                          edge && { backgroundColor: color.cobalt },
                        ]}
                      >
                        <Text style={{ fontFamily: font.bodyMedium, fontSize: 15, color: edge ? '#FFFFFF' : past ? '#8A92A6' : color.ink }}>
                          {day.getDate()}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>
          </Reveal>
          <View style={styles.monthBar}>
            <TextButton label="Clear dates" onPress={() => onChange(emptyRange)} disabled={!value.start} />
            <TextButton label="Done" onPress={close} />
          </View>
        </Popover>
      ) : null}
    </View>
  );
}

function MonthButton({ label, turn, onPress, disabled }: { label: string; turn: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      role="button" aria-label={label} onPress={onPress} disabled={disabled}
      style={({ hovered }) => [styles.monthButton, hovered && !disabled && { backgroundColor: color.sky }, disabled && { opacity: 0.3 }]}
    >
      <View style={{ transform: [{ rotate: turn }] }}><ChevronIcon size={16} /></View>
    </Pressable>
  );
}

export function TextButton({ label, onPress, disabled, tint = color.cobalt, hint }: {
  label: string; onPress: () => void; disabled?: boolean; tint?: string; hint?: string;
}) {
  return (
    <Pressable
      role="button" aria-label={hint} onPress={onPress} disabled={disabled}
      style={{ alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', paddingHorizontal: 4, borderRadius: 4, opacity: disabled ? 0.45 : 1 }}
    >
      <Text dataSet={{ cq: disabled ? undefined : 'link' }} style={{ fontFamily: font.bodyBold, fontSize: 15, lineHeight: 22, color: tint }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, paddingHorizontal: 16, paddingVertical: 9, borderWidth: 1.5, borderRadius: 10 },
  value: { fontFamily: font.bodyMedium, fontSize: 16, lineHeight: 24, color: color.ink },
  popover: {
    position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 8, borderRadius: 12, backgroundColor: '#FFFFFF', boxShadow: shadow.lifted,
  },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, paddingHorizontal: 10, borderRadius: 8 },
  monthBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  monthButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  week: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center', fontSize: 16, paddingVertical: 4 },
  day: { flex: 1, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
});
