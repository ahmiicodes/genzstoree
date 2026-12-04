// Homepage shuffle — random products, changing every 10 minutes.
//
// Every product section on the homepage uses the same 10-minute bucket,
// so all visitors see the same set for 10 minutes, then a new random set.
// The bucket is derived from the clock, not from Math.random(), so the
// set does NOT change on every reload or every re-render — only when a
// new 10-minute window starts. A timer in each section re-runs the
// pick when the bucket rolls over, even if the page stays open.
//
// Seeding: mulberry32, a small deterministic PRNG. The seed is
// bucket + section name, so Featured, Winter and Best Sellers each get
// a different random order in the same window, instead of all three
// showing the same products in the same order.

export const SHUFFLE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export function getShuffleBucket(now = Date.now()): number {
  return Math.floor(now / SHUFFLE_WINDOW_MS);
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic shuffle: same input + same seed = same order. */
export function shuffleWithSeed<T>(items: T[], seedText: string): T[] {
  const result = [...items];
  const rand = mulberry32(hashSeed(seedText));
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Pick `count` random items for one section in the current 10-minute window. */
export function pickRandomForSection<T>(
  items: T[],
  section: string,
  count: number,
  now = Date.now()
): T[] {
  if (items.length === 0) return [];
  const bucket = getShuffleBucket(now);
  return shuffleWithSeed(items, `${section}:${bucket}`).slice(0, count);
}
