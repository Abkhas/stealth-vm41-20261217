# THE NOON GLASSHOUSE

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm41-20261217/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm41-20261217/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**At bright noon, hiding means reading the shade forecast and
every keeper's timer.** A red fox steals the $1,080 Sun Orchid
from a pale-stone glasshouse of six named rooms — FERN COURT,
ORCHID VAULT, CISTERN, PALM AISLE, SEED ROOM, BELL DOOR — under
solid red vision cones. CROSS IN 2.4s in the shade band (seen
+0%, keep $1,080), WAIT for the ghost band to land (toll −$54,
PETRA cools 82%→21%), or OPEN THE MIST VALVE (seen −60%, scent
+3, LILA follows the wet trail). No free safe move: waiting
tolls grow 1.5× carrying the orchid, the orchid wilts $18/s in
sun, and dashing blind through a red cone fills suspicion 1.8×.

Four named keepers, each with a chip printing state, seconds
and suspicion, plus a keeper watch with next move and priced
answer: PETRA (shears, WARY 1.4s, 82%), JONAS (watering can,
PATROL 3.8s), LILA (hand bell, SEARCHING 2.6s, checks the ghost
mark), BRUNO (seed sack, PATROL 5.1s, dozes at the BELL DOOR).
Peaking at 70–99% is a near miss: shade saved you, the watch
goes WARY, a ghost marks where they think you went, and shade
cools 82% to 21% in 6 seconds. Noise, light and scent are
separate meters with separate losses.

**392 levels (56 glasshouses × 7 sun states), 1,176 medals, 18
kinds of cover, 16 keeper kinds, 12 priced tools** — every count
summed from the campaign data by `tools/verify.mjs`, which also
runs a patience bot (read forecast, wait for shade, cross in
the band, never dash) through **all 392 levels unseen**, while
the blind-dash bot is seen on all 392.

Play: WASD/arrows move, Shift dash (loud), Space WAIT (toll
grows), Q pebble, F mist valve, R retry. Serve the folder and
open `game/index.html` in a desktop browser; no network, no
build. Verify with `node tools/verify.mjs`; re-render
screenshots with `python3 tools/render-screenshots.py`. Screens:
live near-miss cover at level 197/392, mist recovery with ghost
mark, the keeper watch at large type, the fox log with priced
tools. Sound (bell door, mist hiss, shears, near-miss chime,
shade hush) is synthesized, with on-screen labels for silent
play.
