import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ComboStory } from '../shared/types';
import { PosterStory } from './src/PosterStory';
import { loadSnapshot, snapshot as bundled } from './src/data';
import { styleFor } from './src/format';

const RING = 76;

/** Instagram-like tray: one circle per (brand, bank) story. */
function StoryCircle({ story, seen, onPress }: { story: ComboStory; seen: boolean; onPress: () => void }) {
  const bank = styleFor(story.requiredSources[0] ?? '');
  const brand = styleFor(story.brandSlug);
  return (
    <Pressable style={styles.item} onPress={onPress}>
      <View style={[styles.ring, { borderColor: seen ? '#C7C7CC' : bank.color }]}>
        <View style={[styles.avatar, { backgroundColor: brand.color }]}>
          <Text style={styles.avatarText}>{story.brandName.slice(0, 1)}</Text>
        </View>
        <View style={[styles.bankDot, { backgroundColor: bank.color }]} />
      </View>
      <Text style={styles.label} numberOfLines={1}>{story.brandName}</Text>
      <Text style={styles.sublabel} numberOfLines={1}>{bank.name.split(' ')[0]}</Text>
    </Pressable>
  );
}

export default function App() {
  const [snap, setSnap] = useState(bundled);
  useEffect(() => {
    loadSnapshot().then(setSnap);
  }, []);
  const stories = snap.stories;
  const [openId, setOpenId] = useState<string>();
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const open = stories.find((s) => s.id === openId);

  const close = () => {
    if (openId) setSeen((p) => new Set(p).add(openId));
    setOpenId(undefined);
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="dark" />
      <Text style={styles.title}>StackCamp</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tray}>
        {stories.map((s) => (
          <StoryCircle key={s.id} story={s} seen={seen.has(s.id)} onPress={() => setOpenId(s.id)} />
        ))}
      </ScrollView>
      {stories.length === 0 && <Text style={styles.empty}>Henüz story yok.</Text>}

      <Modal visible={!!open} animationType="fade" presentationStyle="fullScreen" onRequestClose={close}>
        {open && <PosterStory story={open} onClose={close} />}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff', paddingTop: 40 },
  title: { fontSize: 24, fontWeight: '900', paddingHorizontal: 16, paddingBottom: 12, color: '#111' },
  tray: { paddingHorizontal: 12, gap: 14 },
  item: { width: RING + 8, alignItems: 'center' },
  ring: { width: RING, height: RING, borderRadius: RING / 2, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: RING - 10, height: RING - 10, borderRadius: (RING - 10) / 2, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 28, fontWeight: '900' },
  bankDot: { position: 'absolute', right: -2, bottom: -2, width: 20, height: 20, borderRadius: 10, borderWidth: 3, borderColor: '#fff' },
  label: { marginTop: 6, fontSize: 12, fontWeight: '700', color: '#111' },
  sublabel: { fontSize: 11, color: '#666' },
  empty: { textAlign: 'center', marginTop: 40, color: '#666' },
});
