// Every next move is priced in the same currency the orchid is
// worth, and the prices talk to each other: waiting tolls grow
// 1.5x once the fox carries the orchid, mist buys invisibility
// with scent, and the shade sail that saves you rings the bell
// that wakes BRUNO. There is no free safe move on the cover.

export function nextMoves(level, carrying) {
  const toll = Math.round(level.toll * (carrying ? 1.5 : 1));
  return [
    {
      key: '1', verb: 'CROSS IN 2.4s', price: 0,
      detail: 'shade · seen +0% · keep $1,080',
    },
    {
      key: '2', verb: 'WAIT FOR SHADE', price: -toll,
      detail: `toll −$${toll} · PETRA 82%→21%`,
    },
    {
      key: '3', verb: 'OPEN MIST VALVE', price: -42,
      detail: 'seen −60% · scent +3 · LILA trails',
    },
  ];
}

export function orchidValue(secondsInSun, carrying) {
  // A sun orchid wilts in direct light: $18 a second, printed.
  return Math.max(0, 1080 - (carrying ? secondsInSun * 18 : 0));
}

export function noiseOf(action) {
  return { walk: 1, dash: 5, pebble: 4, mist: 3, door: 4, oiledDoor: 0 }[action] ?? 0;
}

export function scentOf(action) {
  return { mist: 3, cloth: -4, feather: 2, seed: 2, walk: 0 }[action] ?? 0;
}
