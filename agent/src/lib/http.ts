const USER_AGENT =
  'StackCampBot/0.1 (+https://github.com/stackcamp; campaign aggregator; contact: stackcamp@example.com)';

const lastRequestAt = new Map<string, number>();
const robotsCache = new Map<string, string[]>();
const DELAY_MS = 2000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function disallowedPaths(origin: string): Promise<string[]> {
  const cached = robotsCache.get(origin);
  if (cached) return cached;
  let rules: string[] = [];
  try {
    const res = await fetch(`${origin}/robots.txt`, { headers: { 'User-Agent': USER_AGENT } });
    if (res.ok) {
      let applies = false;
      for (const raw of (await res.text()).split('\n')) {
        const line = raw.split('#')[0]!.trim();
        const [k, ...v] = line.split(':');
        const key = k?.toLowerCase();
        const val = v.join(':').trim();
        if (key === 'user-agent') applies = val === '*';
        else if (applies && key === 'disallow' && val) rules.push(val);
      }
    }
  } catch {
    rules = [];
  }
  robotsCache.set(origin, rules);
  return rules;
}

/** Throws if robots.txt disallows the URL for generic crawlers. Use before browser-based fetches. */
export async function assertRobotsAllowed(url: string): Promise<void> {
  const u = new URL(url);
  const rules = await disallowedPaths(u.origin);
  if (rules.some((r) => u.pathname.startsWith(r))) throw new Error(`Blocked by robots.txt: ${url}`);
}

/** Polite fetch: robots.txt aware, per-host delay, clear User-Agent. */
export async function politeGet(url: string): Promise<string> {
  const u = new URL(url);
  const rules = await disallowedPaths(u.origin);
  if (rules.some((r) => u.pathname.startsWith(r))) {
    throw new Error(`Blocked by robots.txt: ${url}`);
  }
  const wait = (lastRequestAt.get(u.host) ?? 0) + DELAY_MS - Date.now();
  if (wait > 0) await sleep(wait);
  lastRequestAt.set(u.host, Date.now());
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'tr-TR,tr;q=0.9' },
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}
