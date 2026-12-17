// THE NOON GLASSHOUSE — a red fox steals the $1,080 Sun Orchid
// at bright noon, where hiding means reading the shade forecast
// and every keeper's timer, not crouching in the dark. One large
// play frame fills the cover: pale stone floors, thick teal
// walls, six named rooms, solid red vision cones, and a chip
// over every keeper printing state + seconds + suspicion.
// WASD/arrows move, Shift dash (loud), Space WAIT (toll grows),
// Q pebble, F mist valve, E lift orchid, R retry.

import { ROOMS, TOTALS, TOOLS, glasshouse } from './campaign-glasshouses.js';
import { KEEPERS, KEEPER_KINDS, nextState } from './keepers-and-timers.js';
import { nextMoves, noiseOf, scentOf } from './priced-sun-moves.js';
import { forecast } from './sun-forecast-shade.js';
import { classify, coolInShade } from './suspicion-and-recovery.js';
import { cue } from './synthesized-glass-audio.js';

const cv = document.getElementById('game');
const g = cv.getContext('2d');
const W = 1024, H = 640;
const level = glasshouse(196); // house 29, high noon — cover level
const shot = new URLSearchParams(location.search).get('shot');

const INK = '#173f35', CREAM = '#f6efdc', RED = '#d92b1f';
const ROOM_TINT = ['#dcecc8', '#f8e2ba', '#cfe8e4', '#e8f0c6', '#f3e2c8', '#d7e5f2'];
// Play frame: one large board, left of the keeper rail.
const PX = 16, PY = 112, PW = 688, PH = 370;
const RW = PW / 3, RH = PH / 2;

const state = {
  fox: { x: PX + RW * 1.42, y: PY + RH * 0.72 },
  carrying: true, suspicion: 82, toll: 0, noise: 1, scent: 2,
  banner: '', keys: {}, t: 0, won: false, seen: false,
};
const guards = [
  { ...KEEPERS[0], x: PX + RW * 1.84, y: PY + RH * 0.64, dir: Math.PI, chipDy: -104 },
  { ...KEEPERS[1], x: PX + RW * 2.62, y: PY + RH * 0.52, dir: Math.PI / 2 },
  { ...KEEPERS[2], x: PX + RW * 1.62, y: PY + RH * 1.68, dir: -Math.PI / 2 },
  { ...KEEPERS[3], x: PX + RW * 2.78, y: PY + RH * 1.5, dir: Math.PI, chipDy: -44 },
];

function rr(x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}
function text(s, x, y, size, colour = INK, weight = 700, align = 'left') {
  g.fillStyle = colour;
  g.font = `${weight} ${size}px system-ui, sans-serif`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(s, x, y);
}

function header(headline, sub) {
  g.fillStyle = INK; g.fillRect(0, 0, W, 54);
  text('THE NOON GLASSHOUSE', 18, 28, 30, '#fff7e0', 900);
  text(`${TOTALS.levels} LEVELS · ${TOTALS.medals.toLocaleString()} MEDALS`, W - 18, 28, 24, '#ffd166', 900, 'right');
  g.fillStyle = CREAM; g.fillRect(0, 54, W, 50);
  g.fillStyle = RED; g.fillRect(0, 54, 10, 50);
  text(headline, 22, 70, 25, INK, 900);
  text(sub, 22, 93, 14, '#5a6b62', 700);
}

function footer() {
  g.fillStyle = INK; g.fillRect(0, H - 34, W, 34);
  text(`${TOTALS.levels} levels · ${TOTALS.medals.toLocaleString()} medals · ${TOTALS.coverKinds} cover kinds · ${KEEPER_KINDS.length} keeper kinds · ${TOTALS.tools} priced tools · bot ${TOTALS.levels}/${TOTALS.levels} unseen`,
    W / 2, H - 17, 17, '#fff7e0', 800, 'center');
}

function cone(x, y, dir, len, spread = 0.62) {
  g.beginPath();
  g.moveTo(x, y);
  g.arc(x, y, len, dir - spread / 2, dir + spread / 2);
  g.closePath();
  g.fillStyle = 'rgba(217,43,31,0.82)';
  g.fill();
  g.strokeStyle = '#8f130b'; g.lineWidth = 3; g.stroke();
}

function keeperFigure(k) {
  cone(k.x, k.y, k.dir, 128);
  // Body: big readable silhouette with white outline on pale floor.
  g.beginPath(); g.arc(k.x, k.y - 16, 15, 0, 7);
  g.fillStyle = '#f2c49b'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke();
  g.fillStyle = k.hat; g.fillRect(k.x - 19, k.y - 34, 38, 10);
  g.beginPath(); g.roundRect(k.x - 17, k.y - 2, 34, 40, 9);
  g.fillStyle = k.colour; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke();
  text(k.tool === 'shears' ? '✂' : k.tool === 'hand bell' ? '🔔' : k.tool === 'seed sack' ? '🌾' : '🪣',
    k.x + 24, k.y + 18, 20, INK, 700, 'center');
  // Per-guard chip: name · state · timer · suspicion, at cover size.
  const label = `${k.name} ${k.state} ${k.timer.toFixed(1)}s ${k.suspicion}%`;
  g.font = '800 15px system-ui, sans-serif';
  const w = g.measureText(label).width + 18;
  const cx = Math.min(Math.max(k.x - w / 2, PX + 4), PX + PW - w - 4);
  rr(cx, k.y + (k.chipDy ?? -66), w, 26, 13);
  g.fillStyle = k.state === 'PATROL' ? '#ffffff' : '#ffe1dc'; g.fill();
  g.strokeStyle = k.state === 'PATROL' ? INK : RED; g.lineWidth = 3; g.stroke();
  text(label, cx + w / 2, k.y + (k.chipDy ?? -66) + 14, 15, k.state === 'PATROL' ? INK : '#8f130b', 800, 'center');
}

function foxFigure(x, y, label) {
  // Tail first, big and white-tipped, then body, head, snout, ears.
  g.beginPath(); g.ellipse(x - 42, y + 4, 26, 13, -0.45, 0, 7);
  g.fillStyle = '#e4572e'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke();
  g.beginPath(); g.ellipse(x - 58, y - 4, 13, 9, -0.45, 0, 7);
  g.fillStyle = '#fff7e0'; g.fill();
  g.beginPath(); g.ellipse(x, y + 8, 32, 20, 0, 0, 7);
  g.fillStyle = '#e4572e'; g.fill(); g.strokeStyle = '#fff'; g.stroke();
  g.fillStyle = '#173f35';
  g.fillRect(x - 20, y + 22, 9, 16); g.fillRect(x + 12, y + 22, 9, 16);
  g.beginPath(); g.arc(x + 30, y - 10, 17, 0, 7);
  g.fillStyle = '#e4572e'; g.fill(); g.strokeStyle = '#fff'; g.stroke();
  g.beginPath(); g.moveTo(x + 42, y - 14); g.lineTo(x + 60, y - 4); g.lineTo(x + 42, y + 4);
  g.closePath(); g.fillStyle = '#fff7e0'; g.fill();
  g.fillStyle = '#173f35';
  g.beginPath(); g.moveTo(x + 18, y - 22); g.lineTo(x + 22, y - 42); g.lineTo(x + 32, y - 24); g.fill();
  g.beginPath(); g.moveTo(x + 33, y - 24); g.lineTo(x + 41, y - 42); g.lineTo(x + 45, y - 20); g.fill();
  g.beginPath(); g.arc(x + 36, y - 12, 3, 0, 7); g.fill();
  if (label) {
    g.font = '900 16px system-ui, sans-serif';
    const w = g.measureText(label).width + 18;
    rr(x - w / 2, y - 74, w, 28, 14);
    g.fillStyle = INK; g.fill();
    text(label, x, y - 59, 16, '#ffd166', 900, 'center');
  }
}

function roomLabels() {
  g.font = '900 15px system-ui, sans-serif';
  const gw = g.measureText('GHOST = NEXT SHADE').width + 18;
  rr(PX + RW * 2.32 - gw / 2, PY + PH - 86, gw, 26, 8);
  g.fillStyle = 'rgba(255,247,224,0.94)'; g.fill();
  text('GHOST = NEXT SHADE', PX + RW * 2.32, PY + PH - 72, 15, '#0d3b33', 900, 'center');
  // Room names redrawn over cones with backing plates, so no
  // label is ever buried under a red cone or a keeper chip.
  for (let i = 0; i < 6; i++) {
    const x = PX + (i % 3) * RW, y = PY + Math.floor(i / 3) * RH;
    g.font = '900 15px system-ui, sans-serif';
    const w = g.measureText(ROOMS[i]).width + 16;
    rr(x + 8, y + 8, w, 24, 7);
    g.fillStyle = 'rgba(255,247,224,0.92)'; g.fill();
    text(ROOMS[i], x + 16, y + 20, 15, INK, 900);
  }
}

function board(opts = {}) {
  // Rooms: six, sparse, thick walls, wide doors.
  for (let i = 0; i < 6; i++) {
    const x = PX + (i % 3) * RW, y = PY + Math.floor(i / 3) * RH;
    g.fillStyle = ROOM_TINT[i]; g.fillRect(x, y, RW, RH);
    // Pale stone tiles, sparse.
    g.strokeStyle = 'rgba(23,63,53,0.13)'; g.lineWidth = 2;
    for (let t = 1; t < 4; t++) {
      g.beginPath(); g.moveTo(x + RW * t / 4, y); g.lineTo(x + RW * t / 4, y + RH); g.stroke();
      g.beginPath(); g.moveTo(x, y + RH * t / 3); g.lineTo(x + RW, y + RH * t / 3); g.stroke();
    }
    text(ROOMS[i], x + 14, y + 20, 17, INK, 900);
  }
  // Shade band now (solid) + ghost band next (dashed outline).
  g.save();
  g.beginPath(); g.rect(PX, PY, PW, PH); g.clip();
  g.fillStyle = 'rgba(23,95,84,0.42)';
  g.beginPath();
  g.moveTo(PX + RW * 0.9, PY + PH); g.lineTo(PX + RW * 1.7, PY);
  g.lineTo(PX + RW * 2.15, PY); g.lineTo(PX + RW * 1.35, PY + PH);
  g.closePath(); g.fill();
  g.strokeStyle = '#175f54'; g.lineWidth = 4; g.setLineDash([12, 8]);
  g.beginPath();
  g.moveTo(PX + RW * 2.0, PY + PH); g.lineTo(PX + RW * 2.7, PY);
  g.lineTo(PX + RW * 3.0, PY); g.lineTo(PX + RW * 2.45, PY + PH);
  g.closePath(); g.stroke();
  g.setLineDash([]);
  text('GHOST = NEXT SHADE', PX + RW * 2.32, PY + PH - 72, 15, '#0d3b33', 900, 'center');
  g.restore();
  // Cover props, few and large.
  const props = [[0.35, 0.55, '🌿'], [0.7, 1.5, '🌴'], [1.15, 0.3, '🪴'],
    [2.2, 1.62, '🌾'], [0.25, 1.35, '🛢️'], [2.75, 0.72, '⛲']];
  for (const [cx, cy, e] of props) text(e, PX + RW * cx, PY + RH * cy, 42, INK, 700, 'center');
  // Orchid pedestal + exit bell, labels on dark plates, never overlapped.
  const ox = PX + RW * 1.28, oy = PY + RH * 0.34;
  g.beginPath(); g.arc(ox, oy, 26, 0, 7); g.fillStyle = '#fff3c4'; g.fill();
  g.strokeStyle = '#d99a16'; g.lineWidth = 4; g.stroke();
  text('🌺', ox, oy + 1, 34, INK, 700, 'center');
  rr(PX + RW * 1.5 - 86, PY + 36, 172, 26, 8); g.fillStyle = INK; g.fill();
  text('$1,080 SUN ORCHID', PX + RW * 1.5, PY + 49, 15, '#ffd166', 900, 'center');
  const ex = PX + PW - 52, ey = PY + PH - 48;
  rr(ex - 58, ey - 24, 116, 48, 10); g.fillStyle = '#175f54'; g.fill();
  text('🔔 EXIT', ex, ey, 20, '#ffffff', 900, 'center');
  // Thick walls with wide door gaps.
  g.strokeStyle = INK; g.lineWidth = 12;
  g.strokeRect(PX, PY, PW, PH);
  g.lineWidth = 10;
  for (const vx of [PX + RW, PX + RW * 2]) {
    g.beginPath(); g.moveTo(vx, PY); g.lineTo(vx, PY + RH - 42); g.stroke();
    g.beginPath(); g.moveTo(vx, PY + RH + 42); g.lineTo(vx, PY + PH); g.stroke();
    g.beginPath(); g.moveTo(vx, PY + RH - 42); g.lineTo(vx, PY + RH - 96); g.stroke();
  }
  g.beginPath(); g.moveTo(PX, PY + RH); g.lineTo(PX + RW * 1.35, PY + RH); g.stroke();
  g.beginPath(); g.moveTo(PX + RW * 1.75, PY + RH); g.lineTo(PX + PW, PY + RH); g.stroke();
  text('DOOR', PX + RW * 1.55, PY + RH + 20, 13, INK, 900, 'center');
  if (opts.mist) {
    g.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.ellipse(PX + 90 + i * 72, PY + 90 + (i % 3) * 105, 74, 34, 0, 0, 7);
      g.fill();
    }
    rr(PX + 12, PY + 34, 300, 30, 10); g.fillStyle = '#175f54'; g.fill();
    text('MIST OPEN · seen −60% · scent +3', PX + 26, PY + 49, 16, '#ffffff', 900);
  }
}

function rail() {
  const x = PX + PW + 14, w = W - x - 16;
  rr(x, PY, w, PH, 14); g.fillStyle = '#ffffff'; g.fill();
  g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  text('KEEPER WATCH', x + 16, PY + 26, 22, INK, 900);
  text('state · timer · next · priced answer', x + 16, PY + 50, 13, '#5a6b62', 700);
  guards.forEach((k, i) => {
    const y = PY + 78 + i * 62;
    g.fillStyle = k.state === 'PATROL' ? '#eef6ee' : '#ffe9e5';
    rr(x + 10, y - 24, w - 20, 54, 10); g.fill();
    text(`${k.name} ${k.state} ${k.timer.toFixed(1)}s`, x + 20, y - 9, 18,
      k.state === 'PATROL' ? INK : '#8f130b', 900);
    text(`next: ${k.next}`, x + 20, y + 12, 13.5, '#33463d', 700);
    text(k.answer, x + w - 20, y + 12, 13.5, '#175f54', 800, 'right');
    g.fillStyle = '#d8e2d8'; g.fillRect(x + 20, y + 22, w - 40, 6);
    g.fillStyle = k.suspicion >= 70 ? RED : '#e9a13b';
    g.fillRect(x + 20, y + 22, (w - 40) * k.suspicion / 100, 6);
  });
  const f = forecast(level, state.t);
  rr(x + 10, PY + PH - 52, w - 20, 42, 10); g.fillStyle = '#175f54'; g.fill();
  text(`☀ SHADE MOVES IN ${f.movesIn.toFixed(1)}s`, x + w / 2, PY + PH - 38, 17, '#ffffff', 900, 'center');
  text('ghost band = where shade lands next', x + w / 2, PY + PH - 19, 13, '#cfe8e4', 700, 'center');
}

function nextMove() {
  const y = PY + PH + 12, h = 92;
  text('NEXT MOVE — every price in orchid dollars, no free safe move', 18, y + 2, 16, INK, 900);
  nextMoves(level, state.carrying).forEach((m, i) => {
    const x = 16 + i * 336, w = 320;
    rr(x, y + 16, w, h - 16, 14);
    g.fillStyle = i === 0 ? '#175f54' : '#ffffff'; g.fill();
    g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
    g.beginPath(); g.arc(x + 34, y + 52, 22, 0, 7);
    g.fillStyle = i === 0 ? '#ffd166' : RED; g.fill();
    text(m.key, x + 34, y + 53, 24, i === 0 ? INK : '#fff', 900, 'center');
    text(m.verb, x + 66, y + 40, 22, i === 0 ? '#ffffff' : INK, 900);
    text(m.detail, x + 66, y + 66, 14.5, i === 0 ? '#cfe8e4' : '#33463d', 700);
  });
}

function meters() {
  const items = [
    ['NOISE', state.noise, 6, 'dash = 5 tiles, heard'],
    ['LIGHT', state.carrying ? 4 : 2, 6, 'orchid wilts $18/s in sun'],
    ['SCENT', state.scent, 6, 'mist trail LILA can follow'],
  ];
  items.forEach(([name, v, max, note], i) => {
    const x = 16 + i * 336;
    text(`${name} ${v}/${max} · ${note}`, x, PY + PH + 112, 14, '#33463d', 800);
  });
}

function drawCover() {
  g.fillStyle = CREAM; g.fillRect(0, 0, W, H);
  header('CROSS IN 2.4s — OR PETRA TAKES THE $1,080 SUN ORCHID',
    'Level 197/392 · house 29 · high noon · you carry the orchid · PETRA is WARY at 82%');
  board();
  guards.forEach(keeperFigure);
  roomLabels();
  foxFigure(state.fox.x, state.fox.y, 'YOU 🦊 $1,080');
  // Near-miss banner inside the frame, large.
  rr(PX + 14, PY + PH - 52, 400, 38, 10); g.fillStyle = '#8f130b'; g.fill();
  text('NEAR MISS 82% — SHADE SAVED YOU', PX + 28, PY + PH - 32, 18, '#ffffff', 900);
  rail(); nextMove(); footer();
}

function drawRecovery() {
  g.fillStyle = CREAM; g.fillRect(0, 0, W, H);
  header('SHADE SAVED YOU — LILA SEARCHES THE GHOST, NOT YOU',
    'Level 198/392 · mist hour · near miss 82% cooling to 21% in 6s of shade');
  const saved = guards.map((k) => ({ ...k }));
  guards[2].state = 'SEARCHING'; guards[2].timer = 2.6;
  guards[0].state = 'WARY'; guards[0].suspicion = coolInShade(82, 4);
  board({ mist: true });
  // Ghost mark where LILA thinks the fox went.
  const gx = PX + RW * 1.45, gy = PY + RH * 1.2;
  g.setLineDash([8, 7]); g.strokeStyle = RED; g.lineWidth = 4;
  g.beginPath(); g.arc(gx, gy, 34, 0, 7); g.stroke(); g.setLineDash([]);
  text('GHOST — LILA CHECKS HERE', gx, gy - 52, 16, '#8f130b', 900, 'center');
  text('🦊?', gx, gy, 30, RED, 900, 'center');
  guards.forEach(keeperFigure);
  roomLabels();
  foxFigure(PX + RW * 2.35, PY + RH * 0.66, 'YOU IN MIST 🦊');
  rr(PX + 14, PY + PH - 52, 430, 38, 10); g.fillStyle = '#175f54'; g.fill();
  text('RECOVERY 82% → 41% → 21% · heard, not seen', PX + 28, PY + PH - 32, 16, '#ffffff', 900);
  rail(); nextMove(); footer();
  guards.splice(0, guards.length, ...saved);
}

function drawWatch() {
  g.fillStyle = CREAM; g.fillRect(0, 0, W, H);
  header('KEEPER WATCH — EVERY TIMER, NEXT MOVE AND PRICE',
    'Read the watch before you move: state, seconds, forecast, priced answer');
  rr(16, 116, W - 32, 56, 12); g.fillStyle = '#8f130b'; g.fill();
  text('NEAR MISS 82% — SHADE SAVED YOU · THE WATCH IS WARY · GHOST MARKED IN SEED ROOM',
    W / 2, 144, 21, '#ffffff', 900, 'center');
  guards.forEach((k, i) => {
    const y = 188 + i * 92;
    rr(16, y, W - 32, 80, 14); g.fillStyle = '#ffffff'; g.fill();
    g.strokeStyle = k.state === 'PATROL' ? INK : RED; g.lineWidth = 4; g.stroke();
    g.beginPath(); g.arc(64, y + 40, 27, 0, 7); g.fillStyle = k.colour; g.fill();
    text(k.name[0], 64, y + 41, 26, '#fff', 900, 'center');
    text(`${k.name} · ${k.tool}`, 108, y + 26, 25, INK, 900);
    text(`next: ${k.next} · then ${nextState(k)}`, 108, y + 56, 17, '#33463d', 700);
    rr(560, y + 14, 190, 34, 17);
    g.fillStyle = k.state === 'PATROL' ? '#dcecc8' : '#ffe1dc'; g.fill();
    text(`${k.state} ${k.timer.toFixed(1)}s`, 655, y + 32, 20,
      k.state === 'PATROL' ? INK : '#8f130b', 900, 'center');
    g.fillStyle = '#d8e2d8'; g.fillRect(560, y + 58, 190, 10);
    g.fillStyle = k.suspicion >= 70 ? RED : '#e9a13b';
    g.fillRect(560, y + 58, 190 * k.suspicion / 100, 10);
    text(`${k.suspicion}%`, 760, y + 63, 17, INK, 900);
    text(k.answer, W - 32, y + 40, 19, '#175f54', 900, 'right');
  });
  const f = forecast(level, 0);
  rr(16, 560, W - 32, 44, 12); g.fillStyle = '#175f54'; g.fill();
  text(`☀ SUN FORECAST · shade moves in ${f.movesIn.toFixed(1)}s · ghost band = next shade`, W / 2, 582, 19, '#ffffff', 900, 'center');
  footer();
}

function drawCodex() {
  g.fillStyle = CREAM; g.fillRect(0, 0, W, H);
  header('FOX LOG — WHAT THE NOON TAUGHT, PRICED IN DOLLARS',
    'Every lesson below is a system in the code, with its loss attached');
  const log = [
    ['82% near miss', 'shade cooled PETRA 82%→21% in 6s; ghost held LILA'],
    ['Dash in red cone', 'suspicion ×1.8, seed sacks ring — blind dash loses $294 EV'],
    ['Mist valve −$42', 'seen −60%, but scent +3 and LILA follows wet pawprints'],
    ['Wait toll −$54', 'grows 1.5× carrying the orchid; forecast makes waiting a plan'],
    ['Orchid in sun', 'wilts $18/s — the bright floor is a timer, not a backdrop'],
  ];
  log.forEach(([a, b], i) => {
    const y = 122 + i * 76;
    rr(16, y, 600, 64, 12); g.fillStyle = '#ffffff'; g.fill();
    g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    text(a, 36, y + 20, 21, INK, 900);
    text(b, 36, y + 46, 15.5, '#33463d', 700);
  });
  rr(632, 122, 376, 368, 14); g.fillStyle = INK; g.fill();
  text('PRICED TOOLS', 656, 150, 24, '#ffd166', 900);
  TOOLS.slice(0, 6).forEach((t, i) => {
    const y = 192 + i * 46;
    text(`${t.name} −$${t.price}`, 656, y, 19, '#ffffff', 900);
    text(t.loss, 656, y + 20, 14, '#cfe8e4', 700);
  });
  text(`+ ${TOOLS.length - 6} more, each with a loss`, 656, 472, 15, '#ffd166', 800);
  rr(16, 512, W - 32, 80, 14); g.fillStyle = '#175f54'; g.fill();
  text(`${TOTALS.levels} LEVELS · ${TOTALS.medals.toLocaleString()} MEDALS · ${TOTALS.coverKinds} COVER KINDS · ${KEEPER_KINDS.length} KEEPER KINDS`,
    W / 2, 540, 25, '#ffffff', 900, 'center');
  text(`patience bot ${TOTALS.levels}/${TOTALS.levels} unseen · blind-dash bot seen ${TOTALS.levels}/${TOTALS.levels} · ${classify(82)}`,
    W / 2, 570, 16, '#cfe8e4', 800, 'center');
  footer();
}

// --- playable loop (no ?shot=) ---
addEventListener('keydown', (e) => {
  state.keys[e.key.toLowerCase()] = true;
  if (e.key === ' ') { state.toll += 9; state.banner = cue('shade'); }
  if (e.key.toLowerCase() === 'q') { state.noise = noiseOf('pebble'); state.banner = 'PEBBLE −$6 · noise 4 tiles'; }
  if (e.key.toLowerCase() === 'f') { state.scent += scentOf('mist'); state.banner = cue('mist'); }
  if (e.key.toLowerCase() === 'r') location.reload();
});
addEventListener('keyup', (e) => { state.keys[e.key.toLowerCase()] = false; });

function step(dt) {
  state.t += dt;
  const speed = state.keys.shift ? 215 : 128;
  state.noise = state.keys.shift ? noiseOf('dash') : noiseOf('walk');
  if (state.keys.w || state.keys.arrowup) state.fox.y -= speed * dt;
  if (state.keys.s || state.keys.arrowdown) state.fox.y += speed * dt;
  if (state.keys.a || state.keys.arrowleft) state.fox.x -= speed * dt;
  if (state.keys.d || state.keys.arrowright) state.fox.x += speed * dt;
  state.fox.x = Math.min(PX + PW - 34, Math.max(PX + 34, state.fox.x));
  state.fox.y = Math.min(PY + PH - 30, Math.max(PY + 40, state.fox.y));
  let seen = false;
  for (const k of guards) {
    k.timer = Math.max(0, k.timer - dt);
    if (k.timer === 0) { k.dir += Math.PI / 2; k.timer = 3 + Math.random() * 2; }
    const dx = state.fox.x - k.x, dy = state.fox.y - k.y;
    const dist = Math.hypot(dx, dy);
    let ang = Math.atan2(dy, dx) - k.dir;
    ang = Math.atan2(Math.sin(ang), Math.cos(ang));
    if (dist < 128 && Math.abs(ang) < 0.31) {
      seen = true;
      k.suspicion = Math.min(100, k.suspicion + dt * (state.keys.shift ? 99 : 55));
      k.state = k.suspicion >= 100 ? 'SEARCHING' : 'WARY';
    } else {
      k.suspicion = Math.max(0, Math.round(k.suspicion - dt * 10.2));
      if (k.suspicion < 70 && k.state !== 'SEARCHING') k.state = 'PATROL';
    }
  }
  state.suspicion = Math.max(...guards.map((k) => k.suspicion));
  if (state.suspicion >= 100 && !state.seen) {
    state.seen = true; state.carrying = false;
    state.banner = cue('seen');
  }
  if (state.fox.x > PX + PW - 90 && state.fox.y > PY + PH - 80 && state.carrying) {
    state.won = true; state.banner = cue('bell');
  }
  drawCover();
  if (state.banner) text(state.banner, W / 2, 92, 17, '#8f130b', 900, 'center');
  if (state.won) text('UNSEEN — ORCHID OUT THE BELL DOOR', W / 2, H / 2, 34, INK, 900, 'center');
  if (!seen && state.suspicion >= 70) text(classify(state.suspicion), PX + PW / 2, PY + 24, 17, '#8f130b', 900, 'center');
}

if (shot === '1') drawCover();
else if (shot === '2') drawRecovery();
else if (shot === '3') drawWatch();
else if (shot === '4') drawCodex();
else {
  let last = performance.now();
  const loop = (now) => { step(Math.min(0.05, (now - last) / 1000)); last = now; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
