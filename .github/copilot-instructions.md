# StackCamp Engineering Instructions

- Project: StackCamp (Turkey-focused campaign stacking mobile app & Instagram Story generator).
- Phase 1 (MVP): Zero user data collection, no login/signup. Store user bank/group filters locally on device (AsyncStorage).
- Stack: React Native (Expo), strict TypeScript, Node.js/TypeScript daily snapshot pipeline.
- Single source of truth for schemas: `shared/types.ts`.
- Brand normalization: Always map bank, merchant, and corporate club (e.g. KoçAilem, OYAK, Sabancı) campaigns to a canonical `brandSlug` before building `ComboStory` items.
- UI rules: Keep Story screens scannable in ~3 seconds; expose coupon copy (`expo-clipboard`) and external campaign URLs clearly.

## Layout

- `app/` – Expo mobile app (consumes static `snapshot.json`, never scrapes).
- `agent/` – Daily collector: scrape banks/merchants/clubs, normalize, build stories, write snapshot.
- `shared/types.ts` – Shared schemas used by both `app` and `agent`.

## Agent rules

- Each source is fetched at most once per day; keep per-source last-fetch time and content hash.
- A failing source must never break the snapshot; keep previous data and report the error.
- Respect robots.txt and site terms; use polite delays and a clear User-Agent.
