import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { ComboStory } from '../../shared/types';
import { campaignById } from './data';
import { rewardText, styleFor } from './format';

/** Instagram-style story: tap right/left to move, progress bars on top. */
export function StoryView({ story }: { story: ComboStory }) {
  const { width } = useWindowDimensions();
  // index 0 = summary card, then one card per slide
  const total = story.slides.length + 1;
  const [i, setI] = useState(0);
  const [copied, setCopied] = useState(false);

  const go = (d: number) => setI((x) => Math.min(total - 1, Math.max(0, x + d)));
  const slide = i === 0 ? undefined : story.slides[i - 1];
  const campaign = slide ? campaignById(slide.campaignId) : undefined;
  const accent = slide ? styleFor(slide.sourceSlug).color : '#111';

  return (
    <View style={[styles.root, { backgroundColor: accent }]}>
      <View style={styles.bars}>
        {Array.from({ length: total }).map((_, n) => (
          <View key={n} style={[styles.bar, { opacity: n <= i ? 1 : 0.3 }]} />
        ))}
      </View>

      <View style={styles.body}>
        {!slide ? (
          <>
            <Text style={styles.kicker}>{story.brandName.toUpperCase()}</Text>
            <Text style={styles.big}>{story.slides.length} kampanyayı birleştir</Text>
            <Text style={styles.sub}>{story.totalBenefitLabel}</Text>
            <Text style={styles.hint}>Devam için sağa dokun →</Text>
          </>
        ) : (
          <>
            <Text style={styles.kicker}>
              {i}/{story.slides.length} · {styleFor(slide.sourceSlug).name}
            </Text>
            {rewardText(campaign) && <Text style={styles.big}>{rewardText(campaign)}</Text>}
            <Text style={styles.headline}>{slide.headline}</Text>
            {slide.subline && <Text style={styles.sub}>{slide.subline}</Text>}

            {slide.couponCode && (
              <Pressable
                style={styles.coupon}
                onPress={async () => {
                  await Clipboard.setStringAsync(slide.couponCode!);
                  setCopied(true);
                }}
              >
                <Text style={styles.couponText}>{copied ? 'Kopyalandı ✓' : `Kuponu kopyala: ${slide.couponCode}`}</Text>
              </Pressable>
            )}
            <Pressable style={styles.cta} onPress={() => Linking.openURL(slide.url)}>
              <Text style={styles.ctaText}>Kampanyaya git ↗</Text>
            </Pressable>
          </>
        )}
      </View>

      {/* Tap zones (kept above the body so buttons still work: they are only on the outer thirds) */}
      <Pressable style={[styles.zone, { left: 0, width: width * 0.3 }]} onPress={() => go(-1)} />
      <Pressable style={[styles.zone, { right: 0, width: width * 0.3 }]} onPress={() => go(1)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingTop: 60, paddingHorizontal: 20, paddingBottom: 40 },
  bars: { flexDirection: 'row', gap: 4 },
  bar: { flex: 1, height: 3, borderRadius: 2, backgroundColor: '#fff' },
  body: { flex: 1, justifyContent: 'center', gap: 16 },
  kicker: { color: '#ffffffcc', fontSize: 14, fontWeight: '700', letterSpacing: 1 },
  big: { color: '#fff', fontSize: 44, fontWeight: '900', lineHeight: 50 },
  headline: { color: '#fff', fontSize: 22, fontWeight: '600', lineHeight: 30 },
  sub: { color: '#ffffffcc', fontSize: 16, lineHeight: 22 },
  hint: { color: '#ffffff99', fontSize: 14, marginTop: 24 },
  coupon: { backgroundColor: '#ffffff22', padding: 14, borderRadius: 12, alignSelf: 'flex-start' },
  couponText: { color: '#fff', fontWeight: '700' },
  cta: { backgroundColor: '#fff', paddingVertical: 14, paddingHorizontal: 20, borderRadius: 28, alignSelf: 'flex-start' },
  ctaText: { color: '#111', fontWeight: '800', fontSize: 16 },
  zone: { position: 'absolute', top: 100, bottom: 160 },
});
