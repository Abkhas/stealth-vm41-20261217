// Four named keepers walk the cover level. Each one is a state
// machine the player can read: PATROL on a printed route, WARY
// after a near miss, SEARCHING toward the ghost where they think
// the fox is. The chip over every keeper prints the state, the
// seconds left in it, what happens next, and the priced answer —
// the forecast is part of the game, not a hint screen.

export const KEEPER_KINDS = [
  'shears keeper', 'watering keeper', 'bell keeper', 'seed keeper',
  'mist keeper', 'orchid keeper', 'cistern keeper', 'palm keeper',
  'fern keeper', 'gate keeper', 'ladder keeper', 'pot keeper',
  'sail keeper', 'dial keeper', 'hedge keeper', 'night keeper',
];

export const KEEPERS = [
  {
    name: 'PETRA', tool: 'shears', colour: '#173f35', hat: '#e4572e',
    state: 'WARY', timer: 1.4, suspicion: 82,
    next: 'turns to PALM AISLE', answer: 'WAIT −$54',
  },
  {
    name: 'JONAS', tool: 'watering can', colour: '#274156', hat: '#f2c14e',
    state: 'PATROL', timer: 3.8, suspicion: 12,
    next: 'walks to CISTERN', answer: 'CROSS $0',
  },
  {
    name: 'LILA', tool: 'hand bell', colour: '#5b2a86', hat: '#7fd1c0',
    state: 'SEARCHING', timer: 2.6, suspicion: 64,
    next: 'checks ghost mark', answer: 'PEBBLE −$6',
  },
  {
    name: 'BRUNO', tool: 'seed sack', colour: '#7a3b12', hat: '#e9e4d8',
    state: 'PATROL', timer: 5.1, suspicion: 0,
    next: 'dozes at BELL DOOR', answer: 'OIL −$18',
  },
];

export function nextState(keeper) {
  if (keeper.state === 'SEARCHING') return 'WARY, then PATROL';
  if (keeper.state === 'WARY') return 'PATROL if unseen 6s';
  return 'WARY on a near miss';
}

export function tickKeeper(keeper, dt, seen, heard) {
  const k = { ...keeper, timer: Math.max(0, keeper.timer - dt) };
  if (seen) k.suspicion = Math.min(100, k.suspicion + dt * 55);
  else if (heard) k.suspicion = Math.min(100, k.suspicion + dt * 22);
  else k.suspicion = Math.max(0, k.suspicion - dt * 13.5);
  if (k.suspicion >= 100) k.state = 'SEARCHING';
  else if (k.suspicion >= 70) k.state = 'WARY';
  else if (k.timer === 0) k.state = 'PATROL';
  return k;
}
