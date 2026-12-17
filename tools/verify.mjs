// Sums the campaign data and runs the patience bot over all 392
// levels, so every number on the cover is measured, not claimed.
// Run: node tools/verify.mjs
import { TOTALS } from '../game/campaign-glasshouses.js';
import { KEEPER_KINDS } from '../game/keepers-and-timers.js';
import { verifyAll } from '../game/bot-verifies-every-level.js';
import { recoveryCurve, dashExpectedLoss } from '../game/suspicion-and-recovery.js';

const bot = verifyAll();
console.log(JSON.stringify({
  ...TOTALS,
  keeperKinds: KEEPER_KINDS.length,
  bot,
  recovery: recoveryCurve(),
  dashBlindLoss: dashExpectedLoss(true, true),
}, null, 2));
if (bot.unseen !== bot.levels) {
  console.error('bot failed a level');
  process.exit(1);
}
