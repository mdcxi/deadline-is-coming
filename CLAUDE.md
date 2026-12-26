# Deadline is coming

A portrait-screen browser game in Vietnamese. An IT graduate who lost out to AI rides delivery orders to pay the rent, and sends out CVs at night. Twenty levels, each one day: one order on levels 1 to 15, two or three on one ride on 16 to 20. A clean run through all of them takes about an hour.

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
| `art.js` | `window.ART`: drawings as SVG strings or embedded pictures. `src[name]` is the picture for a name, `img` the loaded images, `CUST` the customers, `story` and `late` the story panels, `barrel` the rolling barrel (exported from Spine, no library needed), `HAND` the pointing hand |
| `lang.js` | `window.LANG`: the English for every text, looked up by the Vietnamese one. `set` rewrites the texts in `DATA` and `ART` in place, `tr` translates the ones in `game.js` |
| `game.js` | Everything else: save, sound, screens, maps, rules, 3D road and drawing |

Every `<button>` gets its tap sound and press animation from one place (`button taps` in `game.js`): do not add a beep or an `:active` style for a plain tap.

The first levels are taught as in LastZ (`coach`, `cut`): level 1 starts by tapping anywhere on the home screen; its first ride starts standing still and stops for `tut` (steering, the rider's hearts and the first obstacle together when it is close, the first boards, at the finish the price of a wrong person, then the three people with the customer's description (`card`) and the cat's guess where that customer stands (`spot`); texts in `GUIDE`, `shade` darkens the street and draws the thing meant again on top, no circles or frames, the swiping hand in `swipe`; things to explain are said on a paper note of the kit, in two or three short lines, commands stand on the street in capitals; the speaker is always the black cat, `src.guide` in `art.js`), kept in `save.met.ride` and `save.met.end`; before level 2 the hand points at the first upgrade, the others are dimmed and Play waits until it is bought, then the hand points at Play; before level 3 it points at the second upgrade. On level 6 the helpers introduce themselves and the hand points at the right one for the first job (`meet`, `lesson`); the first roadside job, on level 7, is taught the same way (`gift`), and so is the first side route (`forks`: the hand points at one person, then at one route, `R.lead`, with nothing explained and nothing else to tap; it is never the side route when whoever opens it is needed right after). What has been learned is kept in `save.met` (`job`, `bonus`, `fork`). Change screens with `cut(...)`, which goes through black.

Recorded sounds are in `sound/` (from BMWRacing) and listed in `CLIPS` in `game.js`: `crash` (losing hearts, a missed turn, a wall), `dead` (the rider's cry: right after every `crash`, and when the ride is lost), `barrel` (a supply barrel opened) and `engine` (a ride starts). Play them with `clip`; everything else is a `beep`.

`art.js` and `ui.css` contain very long base64 lines. Cut the lines when reading or searching them (`cut -c1-200`).

## How the game runs (`game.js`)

**Flow:** `home` → `phone` (the order) → `startRide` (with `startCard`) → `finish` → receipt → `night` (a job reply) → `home`. After every fifth level the rent is due (`RENTS`, `due`, `owed`): `payRent`, or the `late` story if there is not enough money.

**State:** `R` is the current ride, rebuilt by `newRide`. It is `null` on the story and phone screens. `R.state` is `home`, `ride`, `talk` (someone is introducing themselves), `pause` or `over`. `save` is stored in `localStorage` under `shipper.deadline.v4`.

**Settings:** the gear on the home screen opens `settings`: music and effects volume, language. They live in `set`, stored under `shipper.deadline.set` and shared by every save. Effects go through the `sfx` knob, music through `tune`. The music is `music.m4a` (BMWRacing's `game_track`, cut to 50 whole bars so that it loops on the beat), streamed by `song` and first loaded at the first tap.

**Loop:** `frame` splits real time into steps of about 1/60 s and calls `update`, then `draw`. `DATA.PACE` speeds up everything together. `R.tempo` is the slow-motion while a helper has to be chosen.

**The tutorial hand** is always the UI kit hand, cream with a blue cuff, in `HAND` in `art.js` and shown with the class `.hand`. Use it for every new tutorial, not the white hand of LastZ (the user's choice).

**Where obstacles stand:** against the left or right edge of the road, or in the middle (`hug`, called when they appear), never with a gap at the edge the rider could slip through; the ones that walk wander less at the edge.

**Levels 1 to 5 are laid by hand; level 1** (`spots`, `boards`, `foes`): one obstacle, one pair of boards, one more obstacle and the three people, no roadblock; it is for getting used to the game. Nobody is late there and a wrong person only leaves until the right one is chosen (`safe`); hearts can run out, but only if everything is hit. Its deadline (`time: 180`, 12:00) is far off on purpose, so nobody is late. During the lessons the customer's description shows only in the lesson. Keep the first obstacle before the first boards, `tut` relies on it.

**Balance:** `need` (share of the best possible hearts the roadblock asks for), `life` (hearts at the start, else `HP`), `time`, `red`, `gap` in `LEVELS`. Aim for a new player winning about 95% of the first tries on level 1 and 70 to 80% on the hardest, with an easier level after each boss; the hard part is the third star. Running out of time loses the level at once (`R.late`), so leave a new player 8 or more minutes to spare. `askAgain` gives a second try after the first wrong person at the finish. `save.lost` counts losses in a row per level and `helped` turns them into extra hearts and minutes. Nobody overtakes near the finish or a boss.

**Making a level:** `makeLevel` (fixed by level) → `mix` (random jobs, customer and map, changed by `roll` each time the order is opened) → `plan` (a list of road events `R.ev`, sorted by distance). `spawn` and `place` turn events into things on the road (`R.ents`), and `move` updates them. `e.t` is the kind of thing: `e` obstacle, `job`, `fork` side route or petrol pump, `junc` junction, `tee` alley split, `row` robots with a gap, `gate` and `pow` boards, `pad` speed board, `light`, `wall`, `boss`, `end` and a few more. A new kind needs handling in `place`, `move` and `ent`.

**Coordinates:** x runs from -1 to 1 across the road, z is the distance ahead of the rider. The street has a real shape: `corners` places the turns, `shape` works out the middle line, `spot` gives a point on it, `P` projects to the screen. Everything drawn goes through `P`. After changing `R.turns`, `R.xs`, `R.slim` or `R.winds`, call `shape()`.

**Speed:** `swift(n)` is the riding speed of a level (`R.top`): 1.2 times `V` on level 1, 3% of `V` more per level up to 10 and 1% after that. Lights and overtakers follow it; deadlines are still worked out from `V`, so faster levels leave a little more time.

**Clock:** one second of riding is one minute on the street clock (`R.clk`). Slowing down to let the player think slows the clock as well. Being stuck, hurt or out of petrol does not.

## The levels

| Levels | Kind | How it works |
|---|---|---|
| 1 to 5 | Heart boards, laid by hand | One new thing each (the user's rule: never crowd the first ten levels). 1: steering, + and − boards. 2: more of the same, straight, cannot be lost whatever is hit. 3: speed boards and a light (`lights` explains them once). 4: little robots, vehicles from behind (`passing` explains them once). 5: corners, one x2 heart board, the recruiting robot as mini boss |
| 6 | First helpers | They introduce themselves, then the hand points at the right one for the first job (`meet`, `lesson`) |
| 7 to 10 | Helpers | 7: a customer who hides (also potholes, a crate). 8: rain (also a bonus at the roadside, `gifts`). 9: low petrol (also one chaser). 10: random map, steamroller boss. Roadblocks, trade boards without rain, side routes and combo jobs wait until 11 and later |
| 11 to 20 | Both | Long roads, longer from level to level, laid out from `beats` by `lay` (LastZ's rhythm), except 18 (map). 16 and 17 have two orders, 18 to 20 three. Four newer helpers, street scenes, gossip. 13 rush hour, 14 like 8 but cold, 15 the robot with demands, 16 potholes, 17 pump, 18 map, 20 Mrs. Nga, who throws more as she loses patience |

Main systems:

- **Several orders on one ride** (levels 16 to 20): `beats` is a list of lists, one for each customer; the map level has `drops` instead. `makeLevel` builds a full order for each (`o.more`, `o.leg`), `R.legs` holds them, `R.leg` is the current one. After the right customer `handOver` swaps `R.o` for the next order and adds its road behind the old one: `R.dist` keeps counting, so use `gone()` and `togo()` for the distance on this order, never `R.dist` against `o.len`. Hearts, petrol and clock carry on; jobs, clues, rests and the second try start fresh, and the new road is planned for the hearts the rider has then (`life`). Every delivery is a checkpoint (`save.point`, written by `handOver`): losing for any reason restarts the order they were on, with the hearts, petrol, clock and slips of that moment plus anything bought since; its jobs and customer are drawn anew. The order card lists all the orders and their deadlines (`bundle`), and before the first such ride a helper explains it (`GUIDE.multi`, `save.met.multi`). A checkpoint survives going home and closing the page, and is cleared by winning the level or by "start over" on the order (`data-anew`). `time` is a list, one deadline for each stretch. The weather, low petrol and debt belong to the first order, a boss to the last (put it in the last list).
- **Beats:** `job`, `combo`, `way` (a job with a side route) and `pump` need helpers (`STOPS`, drawn by `cast`), `wave` is open road with obstacles, `hunt` the same with a chaser, `row` the robots with a gap. Long rides get a bigger `tank`.

- **Hearts** are both strength and health. An obstacle with a number up to yours is knocked away; a higher one takes its number off your hearts (`bump`), so without a shield or the gym upgrade it ends the ride at once. On levels 1 to 10 (`minus`) every hit takes the number off, also from a stronger rider. Level 1: 12 hearts, 8, +5 / −2, 8, so only all three mistakes together lose it; being late or asking the wrong person never does on 1 and 2 (`safe`). The little robots and potholes (`sting`) are never knocked away for free: 1 and 2 hearts, counted as a hit. Overtakers and chasers have their own `req`; a job hit without the right person costs `JOB.hurt` hearts on top of the minutes. Boss shots have no number and cost a quarter. To keep this fair, `plan` never puts two too-strong obstacles in a row, nor one right after a pothole (`rest`), and wide ones never stand in the middle unless placed there with `mid`. A shield absorbs one crash.
- **Helpers** (`crew`: four per level): Thảo talks, Hùng repairs, Hoa calms animals, Dũng lifts; from level 11 also the police officer (order), the block chief (respect), the fireman (puts out, sprays) and the nurse (first aid). A job needs a line in `say` only for people with a joke of their own; the rest use `no` in `CREW`. Their buttons appear only near a job (`JOB.near`), right above it on screen (`seat`), while the shipper rides low (`view`), and each choice gets `JOB.pick` real seconds: time slows down just enough for the impact to come when the bar runs out. The right person clears the way, at the latest the moment the rider touches the job (never a wait), and then sits out the next stop (`R.stop`; a gate and the job behind it are one stop). Rest is counted in stops, not minutes, because the buttons are not on screen all the time. The wrong person, or nobody, costs `JOB.miss` minutes and the ride goes on (`miss`). The right person gains `JOB.bonus` minutes, on every job in the way (each half of a combo job and the robot's demands too). A job at the roadside (`bonus`) gives a heart (`JOB.heart`), petrol (`JOB.fuel`, on level 9 too little to skip the pump) and `JOB.pay` money instead, and has no penalty: without the right person the rider just passes by (`pass`). Code: `waiting`, `assign`, `doJob`, `pass`, `miss`, `pace`, `arrive`.
- **Harder jobs every five levels** (`tier`: 1 on levels 6 to 10, 2 on 11 to 15, 3 on 16 to 20): `wording` picks the label of a job or gate: `n` says what is wrong and what it needs, `n2` only what is wrong with one highlighted clue, `n3` names the thing and shows what is wrong, with nothing highlighted (never only a symptom: players found that too vague). Gossip lines follow the rule for profile lines below: one easy step to something seen in the picture. `from` in `JOBS` is the first tier a job is drawn in; `drawn` picks the newest ones three times as often. Someone who has just introduced themselves (`meet`) gets the plain label. From tier 2 on, a miss says whose job it was.
- **Combo job** (a `combo` beat on 14, 15 and 17): one roadblock made of two jobs, a person or animal (`on`) standing on a machine or heavy thing (`base`). They are two `job` entities linked by `mate`. It needs both people, in any order, within one shared bar of `JOB.both` seconds. Each half left unsolved costs `JOB.miss`. `assign` sends everyone to the half they can do.
- **Job types** (`how` in `JOBS`): blocks the road (none), `gap`, `slow`, `bonus` (at the roadside, in nobody's way). Jobs with `slot` can also be slipped through without help. Jobs with `boss` are the robot's demands and are never drawn for the road (`ROADSIDE` leaves them out).
- **Chasers** (`HUNT`, `hunts` in `LEVELS` or a `hunt` beat, `hunt` entities): come from behind, line up with the rider, mark their lane red, then shoot forward. `from` works as in `JOBS`; a kind may have its own `aim`, `lock`, `dash` and `turn`. No helper and no bonus, only dodging; a hit is an ordinary crash. On levels 11 and up with `beats`, no wide obstacle is placed where one comes through (`slim` in `plan`), so both can be dodged. They wait for a stretch with nothing to choose, and are dropped if none comes within 40 units, so check that a new position really shows up. Level 9 has the first one; from 10 on every level has some, except 13 (rush hour) and 15 (boss).
- **Boss demands** (every boss from level 11 on: the robot on 15, Mrs. Nga on 20; `boss` in `JOBS` says whose a job is): `hp` counts dodges for every boss, and the fight ends when it is gone. Meanwhile, every `road` seconds (`BOSSES`), `onRoad` waits until the air is clear and `demand` sends one up the road: an ordinary `job` marked `toss`, so the helpers, the bar and the penalty work as always. The boss throws nothing until it is dealt with. It only demands what the crew of the level can do (`asksFor`), each person once. The last demand rests the whole crew and adds the shipper's own button (`me` in `CREW`, `squad`); it only comes in a long fight. Demands still to come when `hp` is gone are dropped (`bossOut`). Without helpers, on level 5, the robot only throws papers.
- **Bonuses and traps** (levels 7 to 9, 13, 14, 17 and 19, set up in `mix`): each ride has one roadside job (with `beats`, about one in every four stops). Usually the next stop needs somebody else, so helping is a plain win. Only some are bait (`bait` in `LEVELS`: never on level 7, half the rides on 8, 9, 13, 14, 17 and 19): the roadblock right after needs the same person, who is then sitting out. Level 8 always has a side route whose opener is half of the combo job behind it; on 14 it often is. Every trap can be avoided by leaving the bonus or the route; the pause screen (not the order) lists all jobs in order and marks the bonus ones, so it can be planned. Keep a trap's two halves right after each other: one stop in between and the helper is back. With `beats`, nobody but bait is needed at two stops in a row, and without `bait` a roadside job turns up about half the time (`cast`).
- **Side routes** (`WAYS`, `LOCKS`; a `way` beat on 12, 14, 15, 17, 19 and 20; keep 11, 13 and 16 without any split, not every level should have one): the right helper opens the gate; riding in skips the job. Whoever opens it is never someone who could do that job.
- **Picking a road:** at a side route the player first taps a helper; then the two routes light up on the street (`R.choice`, `asks`, `glowRoads`) and a tap on one (`tapRoad`), or on its name at the bottom (`#ways`), sends both the rider and that helper there (`goBy`): to the gate, or to the job on the main road. Tapping another helper before that swaps them, and with no route tapped in time the lane decides. It is asked once per side route (`asked`). At a junction no helper may be needed, so the names of the roads show at once and a tap only steers (`split`, `roads`, `paths`). Dragging always steers.
- **Junctions and alley** (levels 10 and 18): the lane you are in picks the road (`choose`). The alley is always the middle road, the fastest and the hardest, with three random left/right splits (`nextTee`, `takeTee`).
- **Traffic lights:** the x2 board makes the green light, the /2 board waits at red.
- **The customer:** three people wait at the end, and you ride into the right one. Every level repeats the three profile lines there. On `hidden` levels the order shows only the profile, no name or face. On `gossip` levels it shows nothing: each job done by the right helper earns one clue (`learn`, `R.tips`), in a new order each ride (`told`), and only those are shown at the end. A hidden customer is never one of the last three (`save.seen`).
- **Start card**, only on levels with helpers or a mystery customer (6 and up): `startCard` lies over the waiting street and shows at most three labelled things about the road (`sights`), the helpers, and the choice of rider (`RIDERS`: speed, extra hearts, pictures), who changes on the road at once.
- **Bosses:** each has one skill (`skill` in `LEVELS`, numbers in `SKILLS`, code in `skill`): laser lane, quake, freeze (`R.frozen` stops `update`), blackout (`R.dark`). Mrs. Nga alternates hers with flying slippers once half her patience is gone (`rage`). Dodging wears them out. On levels 15 and 20 the skill waits while a demand is on the road, and no demand comes during a blackout.
- **Names** are given names, not kinship titles, and follow the language: Thảo is Ms. Rosa in `lang.js`.
- **Rewards:** up to 3 stars (right person, on time, no crashes). Money buys vitamins, gym and helmet upgrades and pays the rent.
- **Looks:** old Saigon shophouses with Vietnamese flags, cartoon effects with dark outlines (`puff`, `SHAPES`, `BITS`, `CREWFX`), a living cat (`catLife`), one exhaust trail (`exhaust`), speed effects that all follow one number, `R.rush` (0 to 1: deeper view through `CAM`, streaks, wind, a kick at the start); the white lines at the edges of the screen also show at an ordinary pace, fainter (`R.breeze`).

## Decisions to keep

- Crew levels never dead-end. A failed job costs minutes and a few hearts. Every job done right gives minutes, and so does a side route that skips a job (`WAY.bonus`). Roadside jobs give a heart and petrol instead, and ignoring them costs nothing. Only some of them are bait: if every bonus were a trap, players would learn never to help. What chases the rider is only there to be dodged: it never needs a helper and never pays.
- `mix` keeps drawing until its rules hold: different pictures, the right person for each stop, helpers needed again at the right moments. When adding a job, check that each helper still has enough choices, or the loop may never end.
- On levels 6 to 10 one look at a job tells who is needed: people = Thảo, machines = Hùng, animals = Hoa, heavy things = Dũng, and the four newer helpers have their own (see `CREW`). One right person per job (only `jealous` and `karaoke` have two). From level 16 the picture may look like someone else's job (an ambulance that broke down needs Hùng, not the nurse), but then the label must settle it. A combo job shows both things at once, so it needs both people.
- Two jobs at once are always one combo job, never two obstacles side by side.
- A job label says what is wrong, and on levels 6 to 10 also what kind of help it needs, never the helper's name. `*word*` highlights a clue.
- Profile lines are habits. Each leads in one easy step to something seen in that customer's picture, and fits only that one person.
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
