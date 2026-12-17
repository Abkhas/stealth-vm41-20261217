// The campaign is arithmetic the cover can be checked against:
// 56 glasshouses, each crossed under 7 different noon-sun states,
// is 392 levels. Three medals a level is 1,176 medals. Every
// glasshouse is six named rooms with thick walls and wide doors,
// never a dense furniture grid: FERN COURT, ORCHID VAULT,
// CISTERN, PALM AISLE, SEED ROOM and the BELL DOOR exit.

export const ROOMS = [
  'FERN COURT', 'ORCHID VAULT', 'CISTERN',
  'PALM AISLE', 'SEED ROOM', 'BELL DOOR',
];

export const SUN_STATES = [
  'first bell', 'high noon', 'glass glare', 'mist hour',
  'long shade', 'second bell', 'closing light',
];

export const COVER_KINDS = [
  'fern bank', 'palm trunk', 'seed sacks', 'water butt',
  'trellis arch', 'orchid bench', 'clay pots', 'shade sail',
  'stone trough', 'ladder shadow', 'mist curtain', 'hedge box',
  'potting table', 'rain barrel', 'vine screen', 'tool shed',
  'sun dial base', 'compost heap',
];

export const TOOLS = [
  { id: 'pebble', name: 'PEBBLE', price: 6, loss: 'noise 4 tiles' },
  { id: 'mist', name: 'MIST VALVE', price: 42, loss: 'scent +3, floor slick' },
  { id: 'sail', name: 'SHADE SAIL', price: 58, loss: 'one use, bell rings' },
  { id: 'seed', name: 'SEED SCATTER', price: 14, loss: 'pigeons mark you' },
  { id: 'oil', name: 'HINGE OIL', price: 18, loss: 'pawprints shine' },
  { id: 'cloth', name: 'WET CLOTH', price: 22, loss: 'scent −4, slow 20%' },
  { id: 'mirror', name: 'HAND MIRROR', price: 30, loss: 'glint seen 6 tiles' },
  { id: 'twine', name: 'BELL TWINE', price: 26, loss: 'one door, then cut' },
  { id: 'chalk', name: 'CHALK MARK', price: 4, loss: 'keepers read it too' },
  { id: 'bucket', name: 'TIPPED BUCKET', price: 16, loss: 'floor wet, splash' },
  { id: 'feather', name: 'FAN FEATHER', price: 12, loss: 'pollen trail +2' },
  { id: 'key', name: 'BRASS KEY', price: 75, loss: 'opens once, sings' },
];

export function glasshouse(index) {
  const sun = index % SUN_STATES.length;
  const house = Math.floor(index / SUN_STATES.length);
  return {
    index,
    house: house + 1,
    sun: SUN_STATES[sun],
    // The shade band crosses later and thinner as houses deepen,
    // but the forecast always prints it before it moves.
    shadeAt: 2.2 + ((house * 7 + sun * 3) % 9) * 0.4,
    shadeWidth: 3 - Math.min(1.4, house * 0.025),
    toll: 36 + ((house + sun * 5) % 7) * 6,
    orchid: 1080,
  };
}

export const LEVELS = Array.from({ length: 56 * 7 }, (_, i) => glasshouse(i));

export const TOTALS = {
  levels: LEVELS.length,
  medals: LEVELS.length * 3,
  houses: 56,
  sunStates: SUN_STATES.length,
  rooms: ROOMS.length,
  coverKinds: COVER_KINDS.length,
  tools: TOOLS.length,
};
