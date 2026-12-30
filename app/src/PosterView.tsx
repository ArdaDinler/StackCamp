import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ComboStory } from '../../shared/types';
import { campaignById } from './data';
import { rewardText, styleFor } from './format';

/** Poster-style combo: one scannable page with all stacked campaigns. */
export function PosterView({ story }: { story: ComboStory }) {
  const [copied, setCopied] = useState<string>();
  const brandColor = styleFor(story.brandSlug).color;

  return (
    <View style={[styles.root, { backgroundColor: brandColor }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.kicker}>STACKCAMP · KOMBO</Text>
        <Text style={styles.brand}>{story.brandName}</Text>
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>TOPLAM KAZANÇ</Text>
          <Text style={styles.heroText}>{story.totalBenefitLabel}</Text>
        </View>

        {story.slides.map((slide, n) => {
          const c = campaignById(slide.campaignId);
          const st = styleFor(slide.sourceSlug);
          const reward = rewardText(c);
          return (
            <View key={slide.campaignId} style={styles.card}>
              <View style={[styles.badge, { backgroundColor: st.color }]}>
                <Text style={styles.badgeText}>{n + 1}</Text>
              </View>
              <View style={styles.cardBody}>
                <Text style={[styles.source, { color: st.color }]}>{st.name.toUpperCase()}</Text>
                {reward && <Text style={styles.reward}>{reward}</Text>}
                <Text style={styles.headline} numberOfLines={3}>{slide.headline}</Text>
                {slide.subline && <Text style={styles.subline} numberOfLines={2}>{slide.subline}</Text>}
                <View style={styles.actions}>
                  {slide.couponCode && (
                    <Pressable
                      style={[styles.btn, { backgroundColor: st.color }]}
                      onPress={async () => {
                        await Clipboard.setStringAsync(slide.couponCode!);
                        setCopied(slide.campaignId);
                      }}
                    >
                      <Text style={styles.btnText}>
                        {copied === slide.campaignId ? 'Kopyalandı ✓' : `Kopyala: ${slide.couponCode}`}
                      </Text>
                    </Pressable>
                  )}
                  <Pressable style={styles.link} onPress={() => Linking.openURL(slide.url)}>
                    <Text style={[styles.linkText, { color: st.color }]}>Kampanyaya git ↗</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingTop: 64, paddingHorizontal: 18, paddingBottom: 48, gap: 14 },
  kicker: { color: '#ffffffb3', fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  brand: { color: '#fff', fontSize: 40, fontWeight: '900', lineHeight: 44 },
  hero: { backgroundColor: '#fff', borderRadius: 20, padding: 18, gap: 6 },
  heroLabel: { color: '#666', fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  heroText: { color: '#111', fontSize: 26, fontWeight: '900', lineHeight: 32 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 14, flexDirection: 'row', gap: 12 },
  badge: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#fff', fontWeight: '900', fontSize: 16 },
  cardBody: { flex: 1, gap: 4 },
  source: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  reward: { color: '#111', fontSize: 30, fontWeight: '900', lineHeight: 34 },
  headline: { color: '#222', fontSize: 15, fontWeight: '600', lineHeight: 20 },
  subline: { color: '#666', fontSize: 13, lineHeight: 18 },
  actions: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 8 },
  btn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  link: { paddingVertical: 8 },
  linkText: { fontWeight: '800', fontSize: 13 },
});
