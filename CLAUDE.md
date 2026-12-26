# Deadline is coming

A portrait-screen browser game in Vietnamese. An IT graduate who lost out to AI rides delivery orders to pay the rent, and sends out CVs at night. Twenty levels, each one order on one day.

Plain web page: no build, no dependencies, no test suite. Open `index.html` to play. Live at https://mdcxi.github.io/deadline-is-coming/

`README.md` (Vietnamese) holds the detailed rules of each level and the reasons behind the balance. Update it when rules change. This file is the map of the code and of what has been decided.

## Working here

- **Run `./stamp.sh` before every commit.** It writes the first 8 characters of each file's sha1 into the `?v=` links in `index.html`, so browsers never mix old and new files. Never edit those hashes by hand. In a merge they always conflict: take either side, then run the script again.
- Open one level directly with `index.html?thu=N` (N = 1 to 20). It skips the story and uses its own save.
- Lines are long and dense on purpose. Match the style: `const` arrow helpers, one short English comment saying why. On-screen text is Vietnamese.
- The game speaks Vietnamese and English. Write new text in Vietnamese: plain in `data.js` and `art.js`, as tr\`...\` in `game.js` (values inside become `{0}`, `{1}`). Then add the English to `lang.js`; a text missing there stays Vietnamese. When a Vietnamese text changes, change its key in `lang.js` too.
- Tune numbers in `data.js`, not in `game.js`.
- After a change to the ride, play one level of each kind: 1 to 5 (heart boards), 6 to 9 (helpers), 10 and 18 (random map), 11 to 20 (both, laid out from `beats`). They break separately.

## Files

| File | What is in it |
|---|---|
| `index.html` | Page structure (screens `story`, `phone`, `home`, `ride`, plus one `sheet` for dialogs) and the base CSS |
| `ui.css` | The wood-and-cream look, loaded after the base CSS and overriding it. Images are embedded as `--k-*` variables. They come from the "Cozy UI Pack" by dobo_ui and must not be reused outside this game |
| `data.js` | `window.DATA`: levels, jobs, helpers, obstacles, all tuning numbers and most of the text |
| `art.js` | `window.ART`: drawings as SVG strings or embedded pictures. `src[name]` is the picture for a name, `img` the loaded images, `CUST` the customers, `story` and `late` the story panels, `barrel` the rolling barrel (exported from Spine, no library needed) |
| `lang.js` | `window.LANG`: the English for every text, looked up by the Vietnamese one. `set` rewrites the texts in `DATA` and `ART` in place, `tr` translates the ones in `game.js` |
| `game.js` | Everything else: save, sound, screens, maps, rules, 3D road and drawing |

Every `<button>` gets its tap sound and press animation from one place (`button taps` in `game.js`): do not add a beep or an `:active` style for a plain tap.

The first levels are taught as in LastZ (`coach`, `cut`): level 1 starts by tapping anywhere on the home screen; before level 2 the hand points at the first upgrade, the others are dimmed and Play waits until it is bought, then the hand points at Play; before level 3 it points at the second upgrade. Change screens with `cut(...)`, which goes through black.

Recorded sounds are in `sound/` (from BMWRacing) and listed in `CLIPS` in `game.js`: `crash` (losing hearts, a missed turn, a wall), `dead` (the rider's cry: right after every `crash`, and when the ride is lost), `barrel` (a supply barrel opened) and `engine` (a ride starts). Play them with `clip`; everything else is a `beep`.

`art.js` and `ui.css` contain very long base64 lines. Cut the lines when reading or searching them (`cut -c1-200`).

## How the game runs (`game.js`)

**Flow:** `home` → `phone` (the order) → `startRide` (with `startCard`) → `finish` → receipt → `night` (a job reply) → `home`. After every fifth level the rent is due (`RENTS`, `due`, `owed`): `payRent`, or the `late` story if there is not enough money.

**State:** `R` is the current ride, rebuilt by `newRide`. It is `null` on the story and phone screens. `R.state` is `home`, `ride`, `talk` (someone is introducing themselves), `pause` or `over`. `save` is stored in `localStorage` under `shipper.deadline.v4`.

**Settings:** the gear on the home screen opens `settings`: music and effects volume, language. They live in `set`, stored under `shipper.deadline.set` and shared by every save. Effects go through the `sfx` knob, music through `tune`. The music is `music.m4a` (BMWRacing's `game_track`, cut to 50 whole bars so that it loops on the beat), streamed by `song` and first loaded at the first tap.

**Loop:** `frame` splits real time into steps of about 1/60 s and calls `update`, then `draw`. `DATA.PACE` speeds up everything together. `R.tempo` is the slow-motion while a helper has to be chosen.

**Balance:** `need` (share of the best possible hearts the roadblock asks for), `life` (hearts at the start, else `HP`), `time`, `red`, `gap` in `LEVELS`. Aim for a new player winning about 95% of the first tries on level 1 and 70 to 80% on the hardest, with an easier level after each boss; the hard part is the third star. `askAgain` gives a second try after the first wrong person at the finish. `save.lost` counts losses in a row per level and `helped` turns them into extra hearts. Nobody overtakes near the finish or a boss.

**Making a level:** `makeLevel` (fixed by level) → `mix` (random jobs, customer and map, changed by `roll` each time the order is opened) → `plan` (a list of road events `R.ev`, sorted by distance). `spawn` and `place` turn events into things on the road (`R.ents`), and `move` updates them. `e.t` is the kind of thing: `e` obstacle, `job`, `fork` side route or petrol pump, `junc` junction, `tee` alley split, `row` robots with a gap, `gate` and `pow` boards, `pad` speed board, `light`, `wall`, `boss`, `end` and a few more. A new kind needs handling in `place`, `move` and `ent`.

**Coordinates:** x runs from -1 to 1 across the road, z is the distance ahead of the rider. The street has a real shape: `corners` places the turns, `shape` works out the middle line, `spot` gives a point on it, `P` projects to the screen. Everything drawn goes through `P`. After changing `R.turns`, `R.xs`, `R.slim` or `R.winds`, call `shape()`.

**Clock:** one second of riding is one minute on the street clock (`R.clk`). Slowing down to let the player think slows the clock as well. Being stuck, hurt or out of petrol does not.

## The levels

| Levels | Kind | How it works |
|---|---|---|
| 1 to 5 | Heart boards | Steering; corner and light; rain; low petrol and a friend who owes money; the recruiting robot as mini boss |
| 6 | First helpers | They introduce themselves, then the hand points at the right one for the first job (`meet`, `lesson`) |
| 7 to 10 | Helpers | The former levels 2 to 5 of the helper branch; `seed` keeps their roads. 7: three single jobs. 8: rain, side routes. 9: low petrol, broken pump. 10: random map, steamroller boss |
| 11 to 20 | Both | Laid out from `beats` by `lay` (LastZ's rhythm). Four newer helpers, street scenes, gossip. 13 rush hour, 14 cold with side routes, 15 robot again, 16 potholes, 17 pump, 18 map, 20 Mrs. Nga, who throws more as she loses patience |

Main systems:

- **Hearts** are both strength and health. An obstacle with a number up to yours is knocked away; a higher one costs hearts and breaks the bike for a while. A shield absorbs one crash.
- **Helpers** (`crew`: four per level): Thảo talks, Hùng repairs, Hoa calms animals, Dũng lifts; from level 11 also the police officer (order), the block chief (respect), the fireman (puts out, sprays) and the nurse (first aid). A job needs a line in `say` only for people with a joke of their own; the rest use `no` in `CREW`. Their buttons appear only near a job (`JOB.near`), time slows down (`JOB.tempo`) and a bar counts down to impact. The right person gives time back and then rests. The wrong person, or nobody, costs `JOB.miss` minutes and the ride goes on. Code: `waiting`, `assign`, `doJob`, `miss`, `countdown`.
- **Job types** (`how` in `JOBS`): blocks the road (none), `gap`, `slow`, `chase`. Jobs with `slot` can also be slipped through without help.
- **Side routes** (`WAYS`, `LOCKS`): the right helper opens the gate; riding in skips the job. Whoever opens it is never someone who could do that job.
- **Junctions and alley** (levels 10 and 18): the lane you are in picks the road (`choose`). The alley is always the middle road, the fastest and the hardest, with three random left/right splits (`nextTee`, `takeTee`).
- **Traffic lights:** the x2 board makes the green light, the /2 board waits at red.
- **The customer:** three people wait at the end, and you ride into the right one. Every level repeats the three profile lines there. On `hidden` levels the order shows only the profile, no name or face. On `gossip` levels it shows nothing: each job done by the right helper earns one clue (`learn`, `R.tips`), and only those are shown at the end.
- **Start card**, only on levels with helpers or a mystery customer (6 and up): `startCard` lies over the waiting street and shows at most three labelled things about the road (`sights`), the helpers, and the choice of rider (`RIDERS`: speed, extra hearts, pictures), who changes on the road at once.
- **Bosses:** each has one skill (`skill` in `LEVELS`, numbers in `SKILLS`, code in `skill`): laser lane, quake, freeze (`R.frozen` stops `update`), blackout (`R.dark`). Mrs. Nga alternates hers with flying slippers once half her patience is gone (`rage`). Dodging wears them out.
- **Names** are given names, not kinship titles, and follow the language: Thảo is Ms. Rosa in `lang.js`.
- **Rewards:** up to 3 stars (right person, on time, no crashes). Money buys vitamins, gym and helmet upgrades and pays the rent.
- **Looks:** old Saigon shophouses with Vietnamese flags, cartoon effects with dark outlines (`puff`, `SHAPES`, `BITS`, `CREWFX`), a living cat (`catLife`), one exhaust trail (`exhaust`).

## Decisions to keep

- Crew levels never dead-end. A failed job costs minutes, never hearts. Ordinary obstacles and the robot row still cost hearts.
- `mix` keeps drawing until its rules hold: different pictures, a twist job but never first, helpers needed again at the right moments. When adding a job, check that each helper still has enough choices, or the loop may never end.
- A job label says what is wrong and what kind of help it needs, never the helper's name. `*word*` highlights a clue.
- Profile lines each fit two or three people; only all three together fit one. They never name a visible detail.
- As little text as possible while riding. Don't repeat what is already on screen.
- Money is the icon, then the number: `💵 110`. Write 💵 in the text; the game draws a coin in its place (`ICONS`). No "đ" or "k".
- No text on obstacles, vehicles or the shipper.
- One heart drawing for the whole game (`ICONS`).
- With "reduce motion" on, there are no particles, shaking or swaying. New effects must check `reduce`.

## How it got here

Everything so far was built on 2026-12-26 by two people working in parallel. In order:

1. Puzzle game, reworked into a perspective delivery runner.
2. Home screen and five levels. Slipper throwing gave way to ramming by strength; strength and health merged into hearts.
3. Traffic lights, street clock, delivery app, mailbox, unpaid-rent story, versioned files (`stamp.sh`).
4. On the branch `thu-dung-nguoi-dung-viec` ("right person for the job"): helpers instead of heart boards, first in level 2, then in 3 to 5. Then hidden customers, side routes, openings, the petrol level, the random map, real street corners and the alley.
5. On `main` at the same time: new pictures for the shipper, other riders, customers and barrel; smoother riding; shophouses, flags, cat, exhaust; the wood-and-cream interface.
6. The branch merged into `main`. Its last change made helpers appear only near a job, added slow-motion, replaced waiting at a job with a time penalty, and showed the clues at the end of every ride.
7. Twenty levels: the heart-board levels of `main` first, then the helper levels of the branch, then a mix of both paced like LastZ, with new helpers and street scenes.

Tried and dropped, so don't bring back without asking: helpers who can be used only once, waiting at a job until it clears itself, crates instead of barrels, several exhaust trails, flames replacing the exhaust at speed.
