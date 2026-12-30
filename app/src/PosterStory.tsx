import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { FlatList, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { ComboStory, SinglePurchaseSummary, StorySlide } from '../../shared/types';
import { campaignById } from './data';
import { rewardText, styleFor } from './format';

type Page = { kind: 'cover' } | { kind: 'summary'; sp: SinglePurchaseSummary } | { kind: 'slide'; slide: StorySlide; n: number };

/** Horizontal swipe; every page is a full-screen poster. */
export function PosterStory({ story, onClose }: { story: ComboStory; onClose?: () => void }) {
  const { width, height } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const pages: Page[] = [
    { kind: 'cover' },
    ...(story.singlePurchase ? [{ kind: 'summary' as const, sp: story.singlePurchase }] : []),
    ...story.slides.map((slide, n) => ({ kind: 'slide' as const, slide, n })),
  ];

  return (
    <View style={styles.root}>
      <FlatList
        data={pages}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, i) => String(i)}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <View style={{ width, height }}>
            {item.kind === 'cover' ? (
              <Cover story={story} />
            ) : item.kind === 'summary' ? (
              <Summary story={story} sp={item.sp} />
            ) : (
              <SlidePoster slide={item.slide} n={item.n} total={story.slides.length} />
            )}
          </View>
        )}
      />
      <View style={styles.dots} pointerEvents="none">
        {pages.map((_, i) => (
          <View key={i} style={[styles.dot, { opacity: i === index ? 1 : 0.35 }]} />
        ))}
      </View>
      {onClose && (
        <Pressable style={styles.close} onPress={onClose} hitSlop={12}>
          <Text style={styles.closeText}>✕</Text>
        </Pressable>
      )}
    </View>
  );
}

function Cover({ story }: { story: ComboStory }) {
  const color = styleFor(story.brandSlug).color;
  return (
    <View style={[styles.poster, { backgroundColor: color }]}>
      <Text style={styles.kicker}>STACKCAMP · KOMBO</Text>
      <View style={styles.center}>
        <Text style={styles.coverBrand}>{story.brandName}</Text>
        <Text style={styles.coverCount}>{story.slides.length} kampanya{'\n'}tek alışverişte</Text>
        <View style={styles.pill}>
          <Text style={[styles.pillText, { color }]}>{story.totalBenefitLabel}</Text>
        </View>
      </View>
      <Text style={styles.hint}>Kaydır →</Text>
    </View>
  );
}

function SlidePoster({ slide, n, total }: { slide: StorySlide; n: number; total: number }) {
  const [copied, setCopied] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const st = styleFor(slide.sourceSlug);
  const reward = rewardText(campaignById(slide.campaignId));

  return (
    <View style={[styles.poster, { backgroundColor: st.color }]}>
      <View style={styles.circleA} />
      <View style={styles.circleB} />
      <Text style={styles.kicker}>
        ADIM {n + 1}/{total}
      </Text>
      <View style={styles.center}>
        <View style={styles.sourceTag}>
          <Text style={[styles.sourceText, { color: st.color }]}>{st.name.toUpperCase()}</Text>
        </View>
        {reward && <Text style={styles.reward}>{reward}</Text>}
        <Text style={styles.headline}>{slide.headline}</Text>
        {slide.subline && <Text style={styles.subline}>{slide.subline}</Text>}
      </View>
      <View style={styles.footer}>
        {slide.detail && (
          <Pressable style={styles.detailBtn} onPress={() => setShowDetail(true)}>
            <Text style={styles.detailBtnText}>Şartlar ve detaylar</Text>
          </Pressable>
        )}
        {showDetail && slide.detail && (
          <DetailModal slide={slide} color={st.color} onClose={() => setShowDetail(false)} />
        )}
        {slide.couponCode && (
          <Pressable
            style={styles.coupon}
            onPress={async () => {
              await Clipboard.setStringAsync(slide.couponCode!);
              setCopied(true);
            }}
          >
            <Text style={styles.couponText}>{copied ? 'Kopyalandı ✓' : `Kuponu kopyala · ${slide.couponCode}`}</Text>
          </Pressable>
        )}
        <Pressable style={styles.cta} onPress={() => Linking.openURL(slide.url)}>
          <Text style={[styles.ctaText, { color: st.color }]}>Kampanyaya git ↗</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Summary({ story, sp }: { story: ComboStory; sp: SinglePurchaseSummary }) {
  const color = styleFor(story.requiredSources[0] ?? '').color;
  const tl = (n: number) => `${n.toLocaleString('tr-TR')} TL`;
  return (
    <View style={[styles.poster, { backgroundColor: color }]}>
      <Text style={styles.kicker}>TEK ALIŞVERİŞTE GERÇEK KAZANÇ</Text>
      <ScrollView contentContainerStyle={styles.sumContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.sumBasket}>{tl(sp.basketTry)} sepet</Text>
        <Text style={styles.reward}>{tl(sp.totalTry)}</Text>
        {sp.lines.map((l) => (
          <View key={l.campaignId} style={styles.sumLine}>
            <Text style={styles.sumLineAmount}>+{tl(l.rewardTry)}</Text>
            <Text style={styles.sumLineLabel}>{l.label}</Text>
            {l.note && <Text style={styles.sumLineNote}>{l.note}</Text>}
          </View>
        ))}
        {sp.warnings.map((w, i) => (
          <Text key={i} style={styles.warn}>⚠️ {w}</Text>
        ))}
      </ScrollView>
    </View>
  );
}

function DetailModal({ slide, color, onClose }: { slide: StorySlide; color: string; onClose: () => void }) {
  const d = slide.detail!;
  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={styles.dSection}>
      <Text style={[styles.dTitle, { color }]}>{title}</Text>
      {children}
    </View>
  );
  return (
    <Modal animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <ScrollView contentContainerStyle={styles.dContent}>
        <Text style={styles.dHeadline}>{slide.headline}</Text>
        <Section title="Nasıl katılırım?"><Text style={styles.dText}>{d.participation}</Text></Section>
        <Section title="Nasıl kazanırım?"><Text style={styles.dText}>{d.howToEarn}</Text></Section>
        {d.headlineNote && (
          <View style={styles.dNote}><Text style={styles.dText}>⚠️ {d.headlineNote}</Text></View>
        )}
        <Section title="Şartlar">
          {d.conditions.map((t, i) => <Text key={i} style={styles.dText}>• {t}</Text>)}
        </Section>
        <Section title="Kapsam dışı">
          {d.excluded.map((t, i) => <Text key={i} style={styles.dText}>• {t}</Text>)}
        </Section>
        <Section title="Tarihler">
          <Text style={styles.dText}>Kampanya: {d.period}</Text>
          {d.rewardValidity && <Text style={styles.dText}>{d.rewardValidity}</Text>}
        </Section>
        <Pressable style={[styles.dClose, { backgroundColor: color }]} onPress={onClose}>
          <Text style={styles.ctaText2}>Kapat</Text>
        </Pressable>
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  close: { position: 'absolute', top: 56, right: 18, width: 34, height: 34, borderRadius: 17, backgroundColor: '#00000055', alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  poster: { flex: 1, paddingTop: 70, paddingHorizontal: 28, paddingBottom: 60, overflow: 'hidden' },
  center: { flex: 1, justifyContent: 'center', gap: 18 },
  kicker: { color: '#ffffffcc', fontSize: 13, fontWeight: '800', letterSpacing: 2 },
  circleA: { position: 'absolute', width: 380, height: 380, borderRadius: 190, backgroundColor: '#ffffff14', top: -120, right: -140 },
  circleB: { position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: '#00000014', bottom: -80, left: -90 },
  coverBrand: { color: '#fff', fontSize: 56, fontWeight: '900', lineHeight: 60 },
  coverCount: { color: '#fff', fontSize: 26, fontWeight: '700', lineHeight: 32 },
  pill: { backgroundColor: '#fff', borderRadius: 18, padding: 16, alignSelf: 'flex-start' },
  pillText: { fontSize: 20, fontWeight: '900' },
  hint: { color: '#ffffffaa', fontSize: 14 },
  sourceTag: { backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, alignSelf: 'flex-start' },
  sourceText: { fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  reward: { color: '#fff', fontSize: 64, fontWeight: '900', lineHeight: 68 },
  headline: { color: '#fff', fontSize: 24, fontWeight: '700', lineHeight: 31 },
  subline: { color: '#ffffffcc', fontSize: 16, lineHeight: 22 },
  footer: { gap: 12 },
  coupon: { borderWidth: 2, borderColor: '#fff', borderStyle: 'dashed', padding: 14, borderRadius: 14, alignItems: 'center' },
  couponText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  cta: { backgroundColor: '#fff', paddingVertical: 16, borderRadius: 30, alignItems: 'center' },
  ctaText: { fontWeight: '900', fontSize: 16 },
  ctaText2: { color: '#fff', fontWeight: '900', fontSize: 16 },
  dots: { position: 'absolute', bottom: 24, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' },
  sumContent: { paddingTop: 30, gap: 14, paddingBottom: 40 },
  sumBasket: { color: '#ffffffcc', fontSize: 18, fontWeight: '700' },
  sumLine: { backgroundColor: '#ffffff22', borderRadius: 14, padding: 14, gap: 4 },
  sumLineAmount: { color: '#fff', fontSize: 24, fontWeight: '900' },
  sumLineLabel: { color: '#fff', fontSize: 14, fontWeight: '600' },
  sumLineNote: { color: '#ffffffcc', fontSize: 12 },
  warn: { color: '#fff', fontSize: 13, lineHeight: 19, backgroundColor: '#00000033', borderRadius: 12, padding: 12 },
  detailBtn: { alignItems: 'center', paddingVertical: 6 },
  detailBtnText: { color: '#fff', fontWeight: '800', fontSize: 14, textDecorationLine: 'underline' },
  dContent: { padding: 22, gap: 16, paddingBottom: 60 },
  dHeadline: { fontSize: 22, fontWeight: '900', color: '#111' },
  dSection: { gap: 6 },
  dTitle: { fontSize: 13, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase' },
  dText: { fontSize: 15, lineHeight: 22, color: '#222' },
  dNote: { backgroundColor: '#FFF4D6', borderRadius: 12, padding: 14 },
  dClose: { paddingVertical: 14, borderRadius: 28, alignItems: 'center', marginTop: 10 },
});
