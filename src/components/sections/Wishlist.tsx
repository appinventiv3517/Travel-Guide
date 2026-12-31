import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { CloseIcon, NeedleIcon, PlusIcon, TagIcon } from '@/components/illustrations/Icons';
import { ItemArt } from '@/components/illustrations/ItemArt';
import { Button } from '@/components/ui/Button';
import { CategoryTag } from '@/components/ui/CategoryTag';
import { TextField } from '@/components/ui/Fields';
import { Reveal, smooth } from '@/components/ui/Motion';
import { Overlay } from '@/components/ui/Overlay';
import { Section, SectionIntro } from '@/components/ui/Section';
import { useToast } from '@/components/ui/Toast';
import { Body, Heading, TagText } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { categories, categoryLabel, type CategoryId } from '@/data/categories';
import type { WishlistItem } from '@/data/samples';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { buildWishlistRoute } from '@/lib/planner';
import { useCollector } from '@/state/CollectorContext';
import { color, font, shadow } from '@/theme/tokens';

export function Wishlist() {
  const { isDesktop, isPhone } = useBreakpoint();
  const { wishlist, removeWish, addWish } = useCollector();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [built, setBuilt] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const route = useMemo(() => (built ? buildWishlistRoute(wishlist) : null), [built, wishlist]);
  const empty = wishlist.length === 0;

  useEffect(() => () => clearTimeout(timer.current), []);

  const build = () => {
    setLoading(true);
    timer.current = setTimeout(() => {
      setBuilt(true);
      setLoading(false);
    }, 900);
  };

  return (
    <Section id="wishlist" labelledBy="wishlist-title" background={color.sky}>
      <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: isDesktop ? 72 : 44, alignItems: isDesktop ? 'center' : 'stretch' }}>
        <View style={{ flex: isDesktop ? 1 : undefined, gap: 28 }}>
          <SectionIntro
            id="wishlist-title"
            from="left"
            title="Start with the thing you can’t stop looking for."
            text={`Add a few wishlist items and let ${brand.name} shape a collecting trip around your interests.`}
          />
          <Reveal from="left" delay={200}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              <Button
                label={loading ? 'Shaping your route' : 'Build a route around these'}
                loading={loading}
                disabled={empty}
                icon={<NeedleIcon size={20} />}
                onPress={build}
              />
              <Button label="Add a wishlist item" variant="outline" onPress={() => setAdding(true)} />
            </View>
          </Reveal>
          <Reveal from="left" delay={280}>
            <Body style={{ fontSize: 15, maxWidth: 480 }}>
              {empty
                ? 'Add at least one item to build a route.'
                : `${brand.name} helps you organize and research. It does not check whether a piece is authentic or available.`}
            </Body>
          </Reveal>
        </View>

        <Reveal from="right" delay={120} style={isDesktop ? { width: 500 } : undefined}>
          <View style={[styles.list, { padding: isPhone ? 20 : 30 }]}>
            <Svg width={34} height={76} viewBox="0 0 34 76" style={{ position: 'absolute', top: -26, right: 40 }} aria-hidden>
              <Path d="M11 26v28a6 6 0 0012 0V15a10 10 0 00-20 0v41a14 14 0 0028 0V26" fill="none" stroke={color.cobalt} strokeWidth={4} strokeLinecap="round" />
            </Svg>
            <Heading level={3} size="small">Your wishlist</Heading>
            {empty ? (
              <Body style={{ paddingVertical: 26 }}>Your list is empty. What have you been looking for lately?</Body>
            ) : (
              <View role="list" style={{ marginTop: 8 }}>
                {wishlist.map((item, index) => (
                  <View key={item.id} role="listitem">
                    <Reveal from="right" delay={index < 3 ? 200 + index * 90 : 0} duration={480}>
                      <WishRow
                        item={item}
                        onRemove={() => {
                          removeWish(item.id);
                          toast(`${item.name} removed`);
                        }}
                      />
                    </Reveal>
                  </View>
                ))}
              </View>
            )}
          </View>
        </Reveal>
      </View>

      <View aria-live="polite">
        {route ? (
          <Reveal from="pin" duration={620} style={{ marginTop: isPhone ? 40 : 60 }}>
            <View style={[styles.preview, { padding: isPhone ? 22 : 34 }]}>
              <View style={{ gap: 6, maxWidth: 680 }}>
                <TagText tint={color.yellow}>Demo route from your list</TagText>
                <Heading level={3} size="card" tint={color.paper}>{`Try ${route.trip.city} for this one`}</Heading>
                <Body tint={color.onInkSoft}>
                  {route.matched === 0
                    ? 'No sample trip is tagged for these yet, so treat this as an open-ended wander.'
                    : `The ${route.trip.city} sample suits ${route.matched} of your ${wishlist.length} ${wishlist.length === 1 ? 'item' : 'items'}. Change the list and this route changes with it.`}
                </Body>
              </View>
              <View role="list" style={{ flexDirection: isPhone ? 'column' : 'row', flexWrap: 'wrap', gap: isPhone ? 18 : 24, marginTop: 24 }}>
                {route.stops.map((stop, index) => (
                  <View key={stop.itemId} role="listitem" style={isPhone ? undefined : { flexGrow: 1, flexBasis: 230, maxWidth: 380 }}>
                    <Reveal from="up" delay={120 + index * 90} duration={520} style={{ gap: 4 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                        <View style={styles.dot} />
                        <View style={styles.leg} />
                      </View>
                      <TagText tint={color.paper} style={{ fontSize: 21, lineHeight: 25 }}>{stop.label}</TagText>
                      <Body tint={color.onInkSoft}>{stop.detail}</Body>
                      <TagText tint={color.yellow}>{`For: ${stop.itemName}`}</TagText>
                    </Reveal>
                  </View>
                ))}
              </View>
            </View>
          </Reveal>
        ) : null}
      </View>

      <AddWishDialog
        visible={adding}
        onClose={() => setAdding(false)}
        onAdd={(name, category) => {
          addWish(name, category);
          setAdding(false);
          toast(`${name} added to your wishlist`);
        }}
      />
    </Section>
  );
}

function WishRow({ item, onRemove }: { item: WishlistItem; onRemove: () => void }) {
  return (
    <View style={styles.row}>
      <View style={styles.picture}><ItemArt id={item.art ?? item.category} size={44} /></View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ fontFamily: font.bodyBold, fontSize: 17, lineHeight: 24, color: color.ink }}>{item.name}</Text>
        <TagText tint={color.inkSoft} style={{ fontSize: 17 }}>{categoryLabel(item.category)}</TagText>
      </View>
      <Pressable role="button" aria-label={`Remove ${item.name}`} onPress={onRemove} style={{ borderRadius: 22 }}>
        {({ hovered, pressed }) => (
          <Animated.View
            style={[
              styles.remove,
              {
                backgroundColor: hovered ? color.yellow : 'rgba(248,197,55,0)',
                transform: [{ rotate: hovered ? '90deg' : '0deg' }, { scale: pressed ? 0.85 : 1 }],
                transitionProperty: ['transform', 'backgroundColor'], transitionDuration: 260, transitionTimingFunction: smooth,
              },
            ]}
          >
            <CloseIcon size={14} />
          </Animated.View>
        )}
      </Pressable>
    </View>
  );
}

function AddWishDialog({ visible, onClose, onAdd }: { visible: boolean; onClose: () => void; onAdd: (name: string, category: CategoryId) => void }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [tried, setTried] = useState(false);
  const missingName = tried && !name.trim();
  const missingCategory = tried && !category;

  // Start fresh each time the dialog opens.
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setName('');
      setCategory(null);
      setTried(false);
    }
  }

  const submit = () => {
    if (!name.trim() || !category) {
      setTried(true);
      if (!name.trim()) document.getElementById('wish-name')?.focus();
      return;
    }
    onAdd(name.trim(), category);
  };

  return (
    <Overlay kind="dialog" visible={visible} onClose={onClose} labelledBy="add-wish-title">
      <View style={{ padding: 26, gap: 18 }}>
        <Heading id="add-wish-title" level={2} size="card" style={{ paddingRight: 48 }}>Add a wishlist item</Heading>
        <View style={{ gap: 6 }}>
          <TextField
            id="wish-name" label="Item name" placeholder="A blue enamel badge" icon={<TagIcon />}
            value={name} onChange={setName} onSubmit={submit} invalid={missingName} describedBy="wish-name-error"
          />
          <FieldError id="wish-name-error" message={missingName ? 'Give the item a name so you can spot it on your list.' : ''} />
        </View>
        <View style={{ gap: 10 }}>
          <TagText id="wish-category-label">Category</TagText>
          <View role="radiogroup" aria-labelledby="wish-category-label" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {categories.map((item) => (
              <CategoryTag key={item.id} radio compact category={item} selected={category === item.id} onPress={() => setCategory(item.id)} />
            ))}
          </View>
          <FieldError message={missingCategory ? 'Pick the closest category.' : ''} />
        </View>
        <Button label="Add to wishlist" icon={<PlusIcon tint="#FFFFFF" />} onPress={submit} wide />
      </View>
    </Overlay>
  );
}

function FieldError({ id, message }: { id?: string; message: string }) {
  return (
    <Text id={id} role="alert" style={{ fontFamily: font.bodyMedium, fontSize: 15, lineHeight: message ? 22 : 0, color: '#A3251B' }}>
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: color.card, borderRadius: 6, boxShadow: shadow.lifted, transform: [{ rotate: '1.2deg' }] },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, borderBottomWidth: 1.5, borderColor: 'rgba(35,64,224,.2)' },
  picture: { width: 58, height: 58, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: color.manila },
  remove: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  preview: { backgroundColor: color.ink, borderRadius: 14 },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: color.yellow },
  leg: { flex: 1, borderTopWidth: 3, borderStyle: 'dotted', borderColor: color.yellow },
});
