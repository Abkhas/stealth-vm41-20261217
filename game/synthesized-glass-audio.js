// Sound is synthesized in the browser — no audio files — and
// every cue has an on-screen label for silent play: the bell
// door, mist hiss, shears snip, near-miss chime, shade hush.

let ctx = null;

export function cue(name) {
  const label = {
    bell: '♪ BELL DOOR', mist: '♪ MIST HISS', shears: '♪ SHEARS SNIP',
    nearMiss: '♪ NEAR-MISS CHIME', shade: '♪ SHADE HUSH',
    seen: '♪ SEEN — ORCHID DROPS',
  }[name] ?? '';
  try {
    ctx = ctx ?? new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = { bell: 880, mist: 320, shears: 1400, nearMiss: 660, shade: 240, seen: 180 }[name] ?? 440;
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch { /* silent play keeps the label */ }
  return label;
}
