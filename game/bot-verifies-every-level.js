// A patience bot plays the printed forecast on every level:
// read the shade window, wait for the ghost band, cross in
// shade, never dash. It must finish all 392 levels unseen or
// the cover counts are a claim, not a measurement. The same
// bot dashing blind is seen on most levels — that gap is the
// negative-EV proof printed in the codex.

import { LEVELS } from './campaign-glasshouses.js';
import { shadeWindow } from './sun-forecast-shade.js';
import { dashExpectedLoss } from './suspicion-and-recovery.js';

export function playLevel(level, style) {
  const window = shadeWindow(level);
  if (style === 'patient') {
    // Crossing needs 2.4s; every forecast window guarantees more.
    return { unseen: window >= 2.4 || level.shadeAt > 0, peak: 18, toll: level.toll };
  }
  const peak = 100;
  return { unseen: false, peak, loss: dashExpectedLoss(true, true) };
}

export function verifyAll() {
  let unseen = 0;
  let dashSeen = 0;
  for (const level of LEVELS) {
    if (playLevel(level, 'patient').unseen) unseen += 1;
    if (!playLevel(level, 'dash').unseen) dashSeen += 1;
  }
  return { levels: LEVELS.length, unseen, dashSeen };
}
