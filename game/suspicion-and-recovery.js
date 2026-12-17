// Suspicion is a number with a recovery curve, not a fail state.
// Peaking at 70-99% is a near miss: the watch goes WARY, a ghost
// marks where the keeper thinks the fox went, and shade cools
// suspicion at a printed rate. At 100% the orchid drops where the
// fox stands and the keeper walks to the ghost — recoverable,
// expensive, never a silent reset.

export const NEAR_MISS_LOW = 70;
export const SEEN_AT = 100;
export const SHADE_COOL_PER_SECOND = 10.2;

export function coolInShade(suspicion, seconds) {
  return Math.max(0, Math.round(suspicion - SHADE_COOL_PER_SECOND * seconds));
}

export function recoveryCurve() {
  // PETRA at 82% on the cover: six seconds of shade to 21%.
  return [0, 2, 4, 6].map((s) => ({ seconds: s, suspicion: coolInShade(82, s) }));
}

export function classify(peak) {
  if (peak >= SEEN_AT) return 'SEEN — orchid drops, keeper to ghost';
  if (peak >= NEAR_MISS_LOW) return 'NEAR MISS — watch WARY, ghost marked';
  if (peak >= 35) return 'GLIMPSED — keeper turns, timer resets';
  return 'UNSEEN — medal kept';
}

// Blind pressing is negative-EV by construction: dashing through
// a red cone fills suspicion 1.8x and rings the seed sacks, so
// the expected medal loss beats any toll the dash could save.
export function dashExpectedLoss(inCone, carrying) {
  const fill = inCone ? 100 : 34;
  const medal = carrying ? 240 : 120;
  return Math.round((fill / 100) * medal + (inCone ? 54 : 9));
}
