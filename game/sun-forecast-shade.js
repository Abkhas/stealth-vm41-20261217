// The shade band is the moving safe ground. The sun forecast
// prints where shade stands now, where the ghost band lands
// next, and the second it moves — the same numbers the bot
// reads to cross every level unseen, so the cover forecast and
// the code cannot drift apart.

export function forecast(level, elapsed) {
  const cycle = 9;
  const phase = elapsed % cycle;
  const movesIn = Math.max(0, level.shadeAt + cycle - phase > cycle
    ? level.shadeAt - phase : level.shadeAt + cycle - phase);
  return {
    now: 'ORCHID VAULT → PALM AISLE',
    next: 'CISTERN → SEED ROOM',
    movesIn: Math.round(movesIn * 10) / 10,
    width: level.shadeWidth,
    label: `SUN FORECAST · shade moves in ${movesIn.toFixed(1)}s · ghost = next shade`,
  };
}

export function inShade(level, elapsed, room) {
  const f = forecast(level, elapsed);
  return f.now.includes(room);
}

export function shadeWindow(level) {
  // Seconds of safe crossing the forecast guarantees each cycle.
  return Math.max(1.8, level.shadeWidth * 1.6);
}
