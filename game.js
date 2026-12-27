{
  const D = window.DATA, A = window.ART, $ = id => document.getElementById(id), tr = window.LANG.tr; // tr`...`: a text in the chosen language, see lang.js
  const TRY = +new URLSearchParams(location.search).get('thu') || 0; // ?thu=2 opens that level right away, with its own save
  const KEY = 'shipper.deadline.v4' + (TRY ? '.thu' : ''), TAU = Math.PI * 2;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const cash = k => '💵 ' + Math.round(k); // money is always written icon first, then the number
  const signed = k => '💵 ' + (k < 0 ? '−' : '+') + Math.abs(Math.round(k));
  // One second of riding is one minute on the street clock (DATA.PACE runs both faster). clock(order, minutes since setting off) -> "09:12"
  const two = n => String(n).padStart(2, '0'), clock = (o, t) => { const q = Math.floor(o.start * 60 + t + 1e-6); return two(Math.floor(q / 60) % 24) + ':' + two(q % 60); };
  const mins = t => Math.max(1, Math.ceil(t)) + tr` phút`;
  function rng(seed) { let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h += 0x6d2b79f5; let t = Math.imul(h ^ h >>> 15, 1 | h); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- save ----------
  const fresh = () => ({ story: 0, money: 0, level: 1, stars: {}, read: 0, seen: [], met: {}, up: { box: 0, spd: 0, hat: 0 } }) // level = the furthest one unlocked;
  let save = fresh();
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) save = { ...save, ...s, up: { ...save.up, ...s.up } }; if (save.up.dmg) { save.up.spd = Math.max(save.up.spd, save.up.dmg); } delete save.up.dmg; /* the gym became the bike's speed: what was paid is kept */ if (save.point && save.point.done.some(q => !A.CUST.some(c => c.id === q.cust) || q.jobs.some(j => !D.JOBS[j]))) delete save.point; /* a customer or a job that is gone */ } catch (e) { /* storage blocked or empty */ }
  const ROADS_V = (document.querySelector('script[src^="data.js"]') || document.body).getAttribute('src'); // which edition of the levels this is
  if (save.point && save.point.v !== ROADS_V) delete save.point; // a ride half done on an older edition would mix its deadline and road with the new ones
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage blocked */ } };

  // settings are shared by every save on this device
  const SET = 'shipper.deadline.set', set = { music: 1, sound: 1, lang: 'en', v: 2 };
  try { const s = JSON.parse(localStorage.getItem(SET)) || {}; if (s.v === set.v /* saved while the volumes started lower: both start again at the top */) for (const k of ['music', 'sound']) if (s[k] >= 0 && s[k] <= 1) set[k] = s[k]; if (s.lang === 'vi') set.lang = 'vi'; /* English until Vietnamese is chosen */ } catch (e) { /* storage blocked or empty */ }
  const keepSet = () => { try { localStorage.setItem(SET, JSON.stringify(set)); } catch (e) { /* storage blocked */ } };
  window.LANG.set(set.lang);

  // ---------- sound ----------
  let ac, sfx, tune, song = null, score = null, scoring = 0; // sfx, tune: the two volume knobs, effects and music. score: the music once decoded, song: the one being heard
  function audio() { // the browser only allows sound after the first tap or key
    if (!ac) {
      ac = ac || new AudioContext(); sfx = ac.createGain(); tune = ac.createGain(); sfx.connect(ac.destination);
      tune.connect(ac.destination); volume();
    }
    if (ac.state !== 'running' && !document.hidden /* an iPhone also says 'interrupted', after a call */) ac.resume(); if (!loaded) load(); music(); return ac;
  }
  function volume() { if (ac) { sfx.gain.value = set.sound / .8; tune.gain.value = .8 * set.music ** 1.5; music(); } }
  // BMWRacing's sounds, in sound/: loaded once the first tap has allowed audio. from: seconds of silence to skip, vol: levels them out. lift: decibels more above 700 Hz, for a sound that is nearly all bass, which the speaker of a phone cannot play.
  const CLIPS = { dead: { f: 'dead_04', from: .02, vol: 1.2 }, crash: { f: 'explode1', from: .075, vol: 5, lift: 9 }, bump: { f: 'explode1', from: .075, vol: 2.6, lift: 9 }, boost: { f: 'boost', ext: 'm4a', from: 0, vol: .8 }, engine: { f: 'engine_start', from: .05, vol: 1 }, fly: { f: 'fly_01', from: .035, vol: 1 }, moto: { f: 'horn_moto', ext: 'm4a', from: 0, vol: .5 }, car: { f: 'horn_car', ext: 'm4a', from: 0, vol: .68 }, quack: { f: 'quack', from: .015, vol: .6 }, paper: { f: 'paper', from: .44, vol: 2 } };
  const HORN = { punk: 'moto', ninja: 'moto', balloon: 'moto', car1: 'car', car2: 'car', car3: 'car', bus: 'car', dump: 'car', goose: 'quack' }; // what is heard when one shows up, as an overtaker or a chaser
  const honk = k => ({ car: [0, .62], quack: [0, .28, .56] }[HORN[k]] || [0]).forEach(at => clip(HORN[k], at, 360, .25, 'sawtooth', .06, 350)); // cars and trucks twice, the goose three times
  let loaded = 0;
  function fetchClip(c) { // until it is there the beep stands in. A failed one is asked for again the next time it is needed
    if (c.buf || c.busy) return; c.busy = 1; const fail = () => { c.busy = 0; };
    fetch(`sound/${c.f}.${c.ext || 'mp3'}`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => ac.decodeAudioData(b, d => { c.buf = d; c.busy = 0; }, fail)).catch(fail);
  }
  function load() {
    loaded = 1; Object.values(CLIPS).forEach(fetchClip);
    ac.decodeAudioData(Uint8Array.from(atob(A.TAP), c => c.charCodeAt(0)).buffer, b => { tock = b; if (early) tap(); }, () => { /* silent taps */ });
  }
  let engine = null; // the start-up being heard, cut short when the ride is left
  function clip(name, wait, ...beeps) { // beeps: what to play while the file is not there
    const c = CLIPS[name]; if (!c.buf) { if (loaded) fetchClip(c); if (beeps.length) beep(...beeps); return; } audio();
    const s = ac.createBufferSource(), g = ac.createGain(), at = ac.currentTime + wait; s.buffer = c.buf; g.gain.value = c.vol; s.connect(g); let out = g; if (c.lift) { out = ac.createBiquadFilter(); out.type = 'highshelf'; out.frequency.value = 700; out.gain.value = c.lift; g.connect(out); } out.connect(sfx); s.start(at, c.from);
    if (name === 'engine') { hushEngine(); engine = { s, g }; s.onended = () => { if (engine && engine.s === s) engine = null; }; }
  }
  function hushEngine() { if (!engine) return; engine.g.gain.setTargetAtTime(0, ac.currentTime, .05); engine.s.stop(ac.currentTime + .3); engine = null; }
  let tock = null, early = 0; // the button tap; early: tapped before it was decoded
  function tap() {
    try {
      if (!audio()) return; if (!tock) { early = 1; return; } early = 0;
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = tock; g.gain.value = .45; s.connect(g).connect(sfx); s.start();
    } catch (e) { /* no audio */ }
  }
  function beep(f, d = .07, type = 'triangle', vol = .04, to) {
    try {
      if (!audio()) return;
      const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
      if (to) o.frequency.linearRampToValueAtTime(to, ac.currentTime + d);
      g.gain.value = vol; g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(g).connect(sfx); o.start(); o.stop(ac.currentTime + d);
    } catch (e) { /* no audio */ }
  }
  // Background music: BMWRacing's game_track, cut to 50 whole bars so that it loops on the beat. Loaded at once, heard from the first tap, and only if it is on.
  // Played like the effects, not through an <audio>: the browser inside Messenger let the effects through but not that.
  const BARS = 6225882 / 44100, LEAD = 2112 / 44100; // the 50 bars in seconds, and the silence some decoders leave in front of them
  let decoder; // kept here: a browser may throw away one that nobody holds, along with its answer
  function fetchMusic() { // decoded without the player's tap, so that it is ready for it
    const own = ac ? 2 : 1; if (score || scoring >= own) return; scoring = own; /* 1: asked before the first tap, 2: after it. Some browsers never answer the first, so the tap asks again */ const fail = () => { if (scoring === own) scoring = 0; /* the next tap tries again */ };
    fetch('music.m4a').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => { decoder = ac || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 44100); decoder.decodeAudioData(b, d => { if (!score) { score = d; music(); } scoring = 0; }, fail); }).catch(fail);
  }
  function music() {
    if (set.music && !score) return fetchMusic(); if (!ac) return;
    if (set.music && !song) { const from = score.duration - BARS > LEAD * .9 ? LEAD : 0; song = ac.createBufferSource(); song.buffer = score; song.loop = true; song.loopStart = from; song.loopEnd = Math.min(score.duration, from + BARS); song.connect(tune); song.start(0, from); }
    else if (!set.music && song) { song.stop(); song.disconnect(); song = null; }
  }
  if (set.music) fetchMusic();
  ['pointerup', 'keydown'].forEach(n => addEventListener(n, () => { try { audio(); } catch (e) { /* no audio */ } }, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (ac) { document.hidden ? ac.suspend() : ac.resume(); } });

  // ---------- screens ----------
  const GOAL = '#e8352c'; // the destination is red everywhere: the pin on the map, on the horizon and at the end of the bar, the line where the customers wait
  $('prog').querySelector('s').style.backgroundImage = `url("${A.url(A.src.face)}")`; document.documentElement.style.setProperty('--gas', `url("${A.url(A.src.gas)}")`); document.documentElement.style.setProperty('--clock', `url("${A.url(A.src.clock)}")`);
  const show = id => document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id || (id === 'home' && s.id === 'ride'))); // home sits on top of the live street
  // Outlined icons used across the game. Text may contain these emoji; they are swapped for the drawings on the page and on the canvas.
  const ICONS = { '❤️': { d: 'M0 13C-22 -2 -13 -17 0 -7C13 -17 22 -2 0 13Z', c: '#ff4d4d', n: 'tim' }, '🛡️': { d: 'M0 -14C4 -10 9 -9 13 -9C13 3 9 10 0 14C-9 10 -13 3 -13 -9C-9 -9 -4 -10 0 -14Z', c: '#4aa8ff', n: 'khiên' }, '💵': { d: 'M-13 0A13 13 0 1 0 13 0A13 13 0 1 0 -13 0Z', c: '#ffc93c', n: 'tiền' }, '⛽': { d: 'M-9 13L-9 -13L6 -13L6 13Z', c: '#ef5f55', n: 'xăng' } }, ICON = /(❤️|🛡️|💵|⛽)/, PICS = { '❤️': 'heart', '💵': 'coin', '⛽': 'gas' };
  const clue = t => t.replace(/\*(.+?)\*/g, '<u class="key">$1</u>'); // *word* in a label: a clue to who can help
  // the upgrades' own pictures, drawn like the shield: flat colours in one dark outline. [colour, path], back to front
  const DRAWN = { '💊': [['#ff5a5a', 'M-10.6 0A7.5 7.5 0 0 1 -10.6 -10.6A7.5 7.5 0 0 1 0 -10.6L5.3 -5.3L-5.3 5.3Z'], ['#ffc93c', 'M10.6 0A7.5 7.5 0 0 1 10.6 10.6A7.5 7.5 0 0 1 0 10.6L-5.3 5.3L5.3 -5.3Z']],
    '🛵': [['#fff', 'M-14.5 9.5a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM7.5 9.5a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z'], ['#ffc93c', 'M-16 6.5C-16.5 0 -12 -3.5 -5 -3.5C-3 -3.5 -3 5 0 5H4.5C6 0 6 -6 5.5 -11.5H8.5C9 -5 10.5 1 15.5 5L14 6.5C11 5 8 6 7 9H-5.5C-6 3.5 -14 3 -16 6.5Z'], ['#ff5a5a', 'M-14.5 -7.5C-11 -8.5 -8 -7.5 -4.5 -7.5V-5H-14.5Z'], ['#fff', 'M2.5 -13.5H9.5V-12H2.5Z']] };
  const sticker = k => { const parts = DRAWN[k]; return `<svg class="ico" viewBox="-18 -18 36 36" aria-hidden="true">${['stroke="#20242e" stroke-width="6" stroke-linejoin="round"', ''].map(o => parts.map(([c, d]) => `<path d="${d}" fill="${c}" ${o}/>`).join('')).join('')}</svg>`; };
  const icons = html => html.replace(/❤️|🛡️|💵|⛽|💊|🛵/g, k => DRAWN[k] ? sticker(k) : PICS[k] ? `<em class="ico ${{ '💵': 'coin', '⛽': 'gas' }[k] || 'hrt'}" role="img" aria-label="${tr(ICONS[k].n)}"></em>` : `<svg class="ico" viewBox="-18 -18 36 36" role="img" aria-label="${tr(ICONS[k].n)}"><path d="${ICONS[k].d}" fill="${ICONS[k].c}" stroke="#20242e" stroke-width="6" paint-order="stroke" stroke-linejoin="round"/></svg>`);
  function sheet(html) { $('box').innerHTML = icons(html); $('sheet').classList.add('on'); $('box').scrollTop = 0; }
  const hideSheet = () => $('sheet').classList.remove('on');

  document.documentElement.style.setProperty('--k-coin', `url(${A.src.coin})`); document.documentElement.style.setProperty('--hand', `url(${A.HAND})`);
  // The opening story, a comic (comic.js): the panels of a page come in one after another and what is said is typed. A tap completes the page, the next one turns it; it never turns by itself (the user's choice).
  let tale = 0, hurry = 0, wake = null; // tale = the page being shown (anything older stops), hurry = the player tapped: no more waiting on this page
  const nap = ms => new Promise(r => { if (hurry) return r(); const t = setTimeout(r, ms); wake = () => { clearTimeout(t); r(); }; });
  const rookie = () => save.level < 2; // level 1 not won yet: every visit starts with the story, the app and the whole tutorial, and there is no way out of the ride (no pause, only Close under the map)
  const told = () => { tale++; save.story = 1; persist(); if (rookie()) phone(); else home(); /* seen again later it ends at home */ }, tick = () => { if (ac && ac.state === 'running') beep(640 + Math.random() * 90, .025, 'triangle', .012); };
  async function story(n = 0) {
    const me = ++tale, C = window.COMIC(tr), page = C.pages[n], box = $('strip'); hurry = reduce; wake = null; R = null; hideSheet(); show('story'); $('story').classList.remove('wait'); box.classList.toggle('end', !page);
    if (!page) { // the shipper's picture and a note: time to work
      box.innerHTML = `<i>${C.rider}<b>${tr`Bạn`}</b></i><div><p>${tr`Đến lúc bắt đầu công việc mới để trang trải cuộc sống thôi!`}</p></div>`; await nap(700); if (me === tale) $('story').classList.add('wait'); hurry = 1; return;
    }
    const at = (x, y, w, h) => `left:${x / 3.6}%;top:${y / 4}%;width:${w / 3.6}%${h ? `;height:${h / 4}%` : ''}`;
    box.innerHTML = page.map((q, i) => { const line = q.cut || `2,2 ${q.w - 2},2 ${q.w - 2},${q.h - 2} 2,${q.h - 2}`; return `<div class="pn ${q.by}" style="${at(q.x, q.y, q.w, q.h)}"><svg viewBox="0 0 ${q.w} ${q.h}" aria-hidden="true"><clipPath id="pn${i}"><polygon points="${line}"/></clipPath><g clip-path="url(#pn${i})" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${q.art}</g><polygon points="${line}" fill="none" stroke="${C.ink}" stroke-width="3.5" stroke-linejoin="round"/></svg></div>`; }).join('')
      + page.map((q, i) => (q.say || []).map(s => `<div class="sy ${s[0]}" data-of="${i}" style="${at(s[1], s[2], s[3])}"><p><span></span><s>${s[4]}</s>${s[5] ? `<i style="--t:${s[5].tail}%"></i>` : ''}</p></div>`).join('')).join('');
    const pns = [...box.querySelectorAll('.pn')], says = [...box.querySelectorAll('.sy')]; await nap(120);
    for (const [i, pn] of pns.entries()) {
      if (me !== tale) return; pn.classList.add('in'); await nap(480);
      for (const s of says.filter(q => +q.dataset.of === i)) {
        if (me !== tale) return; s.classList.add('in'); const on = s.querySelector('span'), off = s.querySelector('s'), all = off.textContent;
        for (let k = 1; k <= all.length; k++) { if (hurry) k = all.length; on.textContent = all.slice(0, k); off.textContent = all.slice(k); if (!hurry && k % 2 && all[k - 1] > ' ') tick(); await nap(/[.!?\n]/.test(all[k - 1]) ? 150 : 26); if (me !== tale) return; } // what is still to come already takes its room, so no line jumps
        await nap(320);
      }
    }
    if (me !== tale) return; hurry = 0; $('story').classList.add('wait'); await new Promise(r => { wake = r; }); // the page stays until it is tapped
    if (me === tale) { if (C.pages[n + 1]) clip('paper', 0); /* not into the last picture, that is no page */ story(n + 1); }
  }
  $('story').onclick = e => { if (!e.target.closest('button')) tap(); /* the buttons have their sound already */ if (e.target.closest('#skip')) return cut(told); if ($('strip').classList.contains('end')) { if (hurry) cut(told); return; } const go = wake; if (!$('story').classList.contains('wait')) hurry = 1; if (go) go(); };

  // ---------- orders ----------
  function route(r, corners) { // north-up polyline on a unit map, shop -> customer
    const pts = [[.5, .5]]; let dir = Math.floor(r() * 4), n = corners + 1, same = 0, was = 0;
    for (let i = 0; i < n; i++) { const l = .14 + r() * .16, [x, y] = pts[pts.length - 1], v = [[0, -1], [1, 0], [0, 1], [-1, 0]][dir]; pts.push([x + v[0] * l, y + v[1] * l]); let q = r() < .5 ? 1 : 3; if (q === was && ++same > 1) { q = 4 - q; } if (q !== was) same = 0; was = q; dir = (dir + q) % 4; }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), s = .62 / Math.max(b - a, d - c, .3);
    const P = pts.map(p => [.5 + (p[0] - (a + b) / 2) * s, .5 + (p[1] - (c + d) / 2) * s]);
    return measure(P);
  }
  function measure(P, given) { // lengths and turns of a line on the map
    const seg = given || P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), tot = seg.reduce((x, y) => x + y, 0);
    const turns = []; let acc = 0;
    for (let i = 0; i < seg.length - 1; i++) { acc += seg[i] / tot; const u = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]], w = [P[i + 2][0] - P[i + 1][0], P[i + 2][1] - P[i + 1][1]]; turns.push({ at: acc, dir: Math.sign(u[0] * w[1] - u[1] * w[0]) }); }
    return { P, seg, tot, turns };
  }
  // A random map for levels with `map`, always drawn from the bottom up so left on the map is left on the road:
  // start, junction, three roads to the point straight ahead, junction, three roads, finish. Which road goes where is random.
  // Road lengths are set here and not taken from the drawing, which only has to be easy to read.
  const COMMON = [60, 84, 80]; // length of the shared stretches: before the first junction, between, after the second
  function makeMap(r) {
    let y = .9; const start = [.5, y], parts = [], TALL = .2, LINK = .1; y -= .09;
    for (let i = 0; i < 2; i++) {
      const J = [.5, y], M = [.5, y - TALL], types = r() < .5 ? ['short', 'alley', 'chill'] : ['chill', 'alley', 'short']; // the alley is always the one straight ahead, the other two swap sides
      const roads = types.map((type, lane) => {
        const x = .5 + (lane - 1) * { short: .15, chill: .32, alley: .15 }[type], up = type === 'alley' ? [...[1, -1, 1, -1, 1].map((q, j) => [x + q * .03, y - .032 - j * .034]), [x, y - .19]] : [], P = [J, ...(lane === 1 ? [] : [[x, y]]), ...up, ...(lane === 1 ? [] : [[x, y - TALL]]), M];
        const len = { short: 104, chill: D.ROADS.chill.len, alley: 100 }[type] + (type === 'alley' ? 0 : r() * 12); /* an alley gets its real length from the ways picked inside */ return { type, P, len, seg: type === 'short' && lane !== 1 ? [22, 54, len - 76] : share(P, len) }; /* corners of the short road stay clear of its job and its robots */
      });
      y -= TALL + LINK; parts.push({ J, M, roads, next: [.5, y] });
    }
    return { start, parts };
  }
  const share = (P, len) => { const s = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), t = s.reduce((a, b) => a + b, 0); return s.map(q => q / t * len); }; // spreads a length over a line
  function follow(o, picks) { // the line through the map for the roads picked so far; the short road stands in for the rest
    const m = o.map, C = o.common || COMMON, P = [m.start], seg = [C[0]]; m.parts.forEach((q, i) => { const n = picks[i] == null ? q.roads.findIndex(e => e.type === 'short') : picks[i]; P.push(...q.roads[n].P); seg.push(...q.roads[n].seg, C[i + 1]); }); P.push(m.parts[1].next);
    o.route = measure(P, seg); o.len = o.route.tot;
  }
  let roll = Math.random(); // changes each time an order is opened: same road, new customer and new jobs
  const ROADSIDE = Object.fromEntries(Object.entries(D.JOBS).filter(([, j]) => !j.boss)); // every job but the ones a boss demands
  const tier = o => Math.max(1, Math.ceil(o.n / 5) - 1); // how hard the jobs are: 1 on levels 6-10, 2 on 11-15, 3 on 16-20
  const bare = (t, o, from = D.PLAIN.who) => o.n >= from ? t.replace(/\*/g, '') : t; // from there on nothing is highlighted: about the customer, or in a puzzle
  const wording = (j, o, id = j.ok && j.ok[0]) => { const t = o.meet && o.meet.includes(id) ? 1 : tier(o); return bare(t > 2 && j.n3 || t > 1 && j.n2 || j.n, o, D.PLAIN.job); }; // the label of a job or a gate, vaguer from block to block. Whoever has just introduced themselves gets a plain one
  const drawn = (o, fit) => Object.keys(ROADSIDE).filter(k => (ROADSIDE[k].from || 1) <= tier(o) && fit(ROADSIDE[k])).flatMap(k => ROADSIDE[k].from === tier(o) ? [k, k, k] : [k]); // the jobs to pick from: those new in this block of levels three times as often
  // Levels laid out from `beats`: the jobs for every stop on the road. Whoever helps sits out the next stop, so nobody is needed twice in a row, except where a bonus is bait.
  // One bonus at most in every four stops: always with `bait`, half the time without. o.tasks = one for each stop: { k: jobs, way }, o.jobs = all of them in a row
  function cast(o, r, past) { // past: jobs of the orders before this one, not drawn again if it can be helped
    const J = ROADSIDE, stops = o.beats.filter(b => STOPS.includes(b)), own = (id, fit) => pick(r, drawn(o, j => j.ok[0] === id && fit(j))), extra = j => j.how === 'bonus', gives = id => drawn(o, j => j.ok[0] === id && extra(j)).length;
    for (let tries = 0; ; tries++) {
      const used = {}, gifts = new Set(), tasks = []; let prev = [], bait = null;
      if (o.gossip || o.gifts) for (let i = 0; i < stops.length; i += 4) if (o.bait || o.gifts || r() < .5) { const at = [0, 1, 2, 3].map(q => i + q).filter(q => stops[q] === 'job' && stops[q + 1] === 'job' && !gifts.has(q - 1)); if (at.length) gifts.add(pick(r, at)); }
      stops.forEach((b, i) => {
        if (b === 'pump') { prev = ['tank']; return; } const free = o.crew.filter(id => !prev.includes(id) && !(id === 'tank' && stops[i + 1] === 'pump')), least = a => a.map(id => [(used[id] || 0) + r() * 1.6, id]).sort((x, y) => x[0] - y[0]).map(q => q[1])[0]; // everyone gets about as much to do
        if (b === 'combo') { const x = least(free.filter(id => id === 'tank' || id === 'gym')), y = least(free.filter(id => id === 'curl' || id === 'non')); tasks.push({ k: [own(x, j => j.base), own(y, j => j.on)] }); prev = [x, y]; }
        else { const gift = gifts.has(i), id = bait || least(gift ? free.filter(gives) : free), t = { k: [own(id, j => extra(j) === gift)] }; prev = [id]; bait = gift && r() < (o.bait || 0) ? id : null;
          if (b === 'way') { t.way = pick(r, ['up', 'down']); } tasks.push(t); }
        prev.forEach(id => { used[id] = (used[id] || 0) + 1; });
      });
      const set = tasks.flatMap(t => t.k), pics = set.map(k => J[k] && J[k].img);
      if (pics.includes(undefined) || new Set(pics).size < set.length || tries < 200 && set.some(k => past.includes(k)) || J[set[0]].twist || !o.gossip && set.some(k => J[k].twist) || !o.leg && o.meet && o.meet.length <= set.length && o.meet.some(id => !set.some(k => J[k].ok[0] === id))) continue;
      o.tasks = tasks; o.jobs = set; const ways = tasks.filter(t => t.way); if (ways.length) o.ways = ways.map(t => t.way); return;
    }
  }
  const STOPS = ['job', 'combo', 'way', 'pump']; // the beats that need a helper
  function mix(o, before = []) { // before: the orders delivered earlier on the same ride
    const r = rng('mix' + roll + (o.leg || '')), J = ROADSIDE, shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    if (o.beats) cast(o, r, before.flatMap(q => q.jobs));
    else if (o.map) {
      let who, set; do { who = shuffle([...o.crew]); set = who.slice(0, 3).map(id => pick(r, drawn(o, j => j.ok[0] === id && j.how !== 'bonus'))); /* each road here is about what stands in the way */ } while (new Set(set.map(k => J[k].img)).size < 3 || J[set[0]].ok.includes(who[1]) || J[set[2 - 1]].ok.includes(who[0]));
      o.jobs = [set[0], set[2], set[1]]; o.locks = [who[1], who[0]]; // first red road, shared road, second red road; each alley needs the person of the other red road
      o.map = makeMap(r); follow(o, []);
    } else if (o.crew) { // someone at the roadside to help for a bonus, then a roadblock. Most bonuses are safe: the roadblock needs somebody else. Only some are bait (`bait` = how often): it needs the same person, who is resting if they took the bonus
      const own = (id, fit) => pick(r, drawn(o, j => j.ok[0] === id && fit(j))), extra = j => j.how === 'bonus', stop = j => !extra(j), bait = r() < (o.bait || 0);
      let set, who; const alike = () => set.includes(undefined) || new Set(set.map(k => J[k].img)).size < set.length; // no two pictures alike, nobody without a fitting job
      if (o.low) { // the bonus first. Then who is needed twice: pump and third job, first side route and last job (both too close together for a rest); second job and last side route (just long enough)
        do { who = shuffle(o.crew.filter(id => id !== 'tank')); set = [own(bait ? who[0] : pick(r, ['tank', who[1], who[2]]), extra), own(who[0], stop), own('tank', stop), own(who[1], stop)]; } while (alike());
        o.locks = [who[1], who[0]];
      } else if (o.combo) { // the bonus, then a trap in every ride: the side route opens for someone the combo job right behind it needs. x may rest at the third job, so they are never needed there
        let x, a, b, c;
        do { who = shuffle([...o.crew]); a = who.find(id => id === 'tank' || id === 'gym'); b = who.find(id => id === 'curl' || id === 'non'); [x, c] = who.filter(id => id !== a && id !== b); if (r() < .5) x = pick(r, [a, b]);
          set = [own(bait ? x : pick(r, o.crew.filter(id => id !== x)), extra), own(x, stop), own(c, stop), own(a, j => j.base), own(b, j => j.on)]; } while (alike());
        o.locks = [pick(r, [a, b].filter(id => id !== x))];
      } else do { who = shuffle([...o.crew]); set = [own(who[0], stop), own(who[1], extra), own(who[bait ? 1 : 3], stop), own(who[2], stop)]; } while (alike() || J[set[0]].how === J[set[3]].how); // the bonus in the middle
      o.jobs = set;
    }
    if (o.hidden) { const c = shuffle(Object.keys(D.PROFILE).filter(q => q !== foe(o))), had = before.map(q => q.cust), k = before.length ? c.find(q => !save.seen.includes(q) && !had.includes(q)) : o.cust; o.cust = k; o.others = []; for (const q of c) if (o.others.length < 2 && q !== k && !had.includes(q) && ![k, ...o.others].some(p => alike(p, q))) o.others.push(q); if (o.gossip) o.told = shuffle([0, 1, 2]); } // the level's own customer first (20 levels, 20 customers); on a ride with several orders the others are picked at random, never one of the last three. told = the order the clues come in
    return o;
  }
  // LastZ's rhythm: something to gain or to solve, a wave of obstacles, the next one, a bigger wave. NEED = clear road before and after each kind.
  const NEED = { pow: [14, 15], gate: [14, 15], crate: [10, 10], job: [46, 10], pad: [12, 44], pump: [46, 8], wall: [24, 14], boss: [32, 0], combo: [46, 10], way: [80, 24], row: [24, 12], wave: [0, 58], hunt: [0, 42] }; // wave: nothing but obstacles, hunt: the same with something coming from behind
  function lay(lv) {
    if (!lv.beats || lv.spots) return lv; /* laid by hand */ let s = 14; const spots = [], lights = [];
    lv.beats.forEach((b, i) => { const [a, z] = NEED[b === 'light' ? 'pad' : b]; s += a + 8 + 14 * i / lv.beats.length; if (b === 'light') lights.push(Math.round(s)); else if (b !== 'wave') spots.push([s, b]); s += z; });
    const gate = spots.find(q => q[1] === 'gate'); return { ...lv, spots, lights, len: Math.round(s + 50), stops: { gate: gate ? gate[0] / Math.round(s + 50) : undefined } };
  }
  // One order per level, always the same road so a retry can be planned. With a list of lists in `beats`, or `drops` on a map, it is one ride with an order for each: o.more = those after the first.
  // After a delivery the ride goes on from there (checkpoint): the orders already done keep their customer and jobs, and the one to ride now is returned.
  const point = n => save.point && save.point.n === n ? save.point : null;
  function makeLevel(n) {
    const pt = point(n), lv = D.LEVELS[n - 1], many = lv.beats && Array.isArray(lv.beats[0]) ? lv.beats.map(beats => ({ beats })) : Array.from({ length: lv.drops || 1 }, () => ({})), all = [];
    many.forEach((q, leg) => { const o = order(lay({ ...lv, ...q, ...(Array.isArray(lv.time) ? { time: lv.time[leg] } : {}) }), n, leg, all); if (leg) o.time += all[leg - 1].time; if (pt && pt.done[leg]) Object.assign(o, pt.done[leg]); all.push(o); }); // every deadline counts from setting off
    const long = all.reduce((q, o) => q + o.len, 0); all.forEach(o => { if (o.beats && n < 9) o.tank = long * 1.6; /* petrol only matters from level 9 on */ else if (o.beats && long > TANK * .9) o.tank = long * 1.15; }); all.forEach((o, i) => { o.more = all.slice(i + 1); o.all = all; }); return all[pt ? pt.done.length : 0]; // a bigger tank for a longer ride
  }
  const words = r => { const k = Math.floor(r() * D.ITEMS.length), at = () => tr`Số ${1 + Math.floor(r() * 90)} ${pick(r, D.STREETS)}`; return { item: D.ITEMS[k], shop: D.SHOPS[k], from: at(), to: at() }; }; // of an order: always the same ones for the same id
  const reword = o => Object.assign(o, words(rng(o.id)), { name: D.LEVELS[o.n - 1].name, note: D.LEVELS[o.n - 1].note }); // the language was changed during the ride
  function order(lv, n, leg, before) {
    const id = 'level' + (lv.seed || n) + (leg ? '-' + leg : ''), r = rng(id);
    return mix({ ...lv, id, n, leg, ...words(r),
      time: Math.round((lv.safe ? 1 : 1 - swifter() * .65) * (lv.time || Math.ceil((lv.len / V * lv.ease + 2.5 + (lv.boss ? 11 : 0) + lv.lights.length * 3) / (lv.beats ? 1 : 5)) * (lv.beats ? 1 : 5))), route: route(r, lv.turns) }, before);
  }
  const orders = o => 1 + (o.more || []).length; // how many customers on this ride
  const mystery = o => o.hidden ? D.PROFILE[o.cust] : null, about = o => o.gossip ? rumours(R ? R.tips : []) : profile(mystery(o), o); // the profile, when the customer has to be deduced
  const profile = (q, o) => `<div class="prof"><small>${tr`Hồ sơ khách`}</small>${q.map(r => `<p><span>${r[0]}</span>${clue(bare(r[1], o))}</p>`).join('')}<b>${tr`Nhớ kỹ nha! Tới nơi có ba người, nhìn xem ai hợp với thói quen này.`}</b></div>`;
  const clues = o => `<span class="clues">${D.PROFILE[o.cust].map(r => `<span>${clue(bare(r[1], o))}</span>`).join('')}</span>`; // the same profile, short, for the end of every ride
  const heard = q => `<span class="clues">${[0, 1, 2].map(i => `<span>${i in q ? clue(bare(D.GOSSIP[R.o.cust][q[i]], R.o)) : '? ? ?'}</span>`).join('')}</span>`; // on `gossip` levels: only what the helpers have told
  const rumours = q => q.length ? `<div class="prof"><span class="clues">${q.map(t => `<span>${clue(bare(D.GOSSIP[R.o.cust][t], R.o))}</span>`).join('')}</span></div>` : ''; // on the pause screen: what has been told so far, no empty slots
  function learn(id) { // the right helper did the job: they tell one more thing about the customer
    if (!R.o.gossip || R.tips.length > 2) return; const run = R, i = R.o.told[R.tips.length]; R.tips.push(i); hudAt = 0;
    const tell = () => { if (R !== run || R.state !== 'ride' || R.asked) return; if (R.offer) setTimeout(tell, 500); /* one frame at a time */ else hint(`<b class="ask">${tr`${D.CREW[id].n} mách`}</b>${clue(bare(D.GOSSIP[R.o.cust][i], R.o))}`, 3.4); }; setTimeout(tell, 1100);
  }
  const foe = o => (D.BOSSES[D.LEVELS[o.n - 1].boss] || {}).who; // the neighbour who is the boss of this level: not among the customers
  const alike = (a, b) => [[a, b], [b, a]].some(([p, q]) => (A.CUST.find(c => c.id === p).unlike || []).includes(q)); // never at the same finish, see CUST
  const girth = id => (A.CUST.find(c => c.id === id) || {}).w || 1; // some pictures are wider for the same height
  const custOf = o => A.CUST.find(c => c.id === o.cust);
  const meters = u => Math.round(u * 3 / 10) * 10;

  let sel = 0;
  const POST = 2; // the level after which the first letter comes, and with it the mailbox
  const TERM = 5; // levels shown on one page
  const LAST = D.LEVELS.length, starRow = n => `<span class="st" role="img" aria-label="${tr`${n} trên 3 sao`}">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span>`;
  function home(n) {
    sel = Math.min(n || sel || save.level, save.level, LAST); idle(); hushEngine(); show('home'); hideSheet(); resize();
    $('hcash').innerHTML = icons(cash(save.money)); const aim = coach();
    $('wing').innerHTML = `<b>${tr`CẤP ĐỘ ${sel}`}</b><span>${D.LEVELS[sel - 1].name}</span>`;
    const page5 = Math.floor((sel - 1) / TERM) * TERM, turn = (k, t, name) => `<button class="nav" data-lv="${k}" ${k < 1 || k > save.level || k > LAST ? 'disabled' : ''} aria-label="${name}">${t}</button>`;
    $('lv').innerHTML = turn(page5, '‹', tr`5 cấp độ trước`) + D.LEVELS.slice(page5, page5 + TERM).map((l, i) => { const k = page5 + i + 1, lock = k > save.level; return `<button data-lv="${k}" class="${k === sel ? 'on' : ''}" ${lock ? 'disabled' : ''} aria-label="${tr`Cấp độ ${k}`}${lock ? tr`, chưa mở` : ''}"><b>${k}</b>${lock ? '<i class="lock"></i>' : l.boss && !save.stars[k] ? `<span class="st">${l.mini ? 'MINI' : 'BOSS'}</span>` : starRow(save.stars[k] || 0)}</button>`; }).join('') + turn(page5 + TERM + 1, '›', tr`5 cấp độ sau`);
    const first = save.level < 2; // the very first visit only shows the road and Play
    $('home').classList.toggle('first', first); $('home').classList.toggle('nomail', save.level <= POST); $('play').innerHTML = first ? tr`Chạm để chơi` : tr`CHƠI` + (aim === 'play' ? HAND : ''); $('mailb').classList.toggle('new', save.level - 1 > save.read);
    $('ups').innerHTML = icons(Object.entries(D.UP).map(([k, u]) => { // LastZ's upgrade cards: name, picture, level, what the next level gives, price
      const l = save.up[k], p = u.price[l], max = l >= u.max;
      return `<div class="uc${aim === k ? ' aim' : aim && aim !== 'play' ? ' dim' : ''}">${aim === k ? HAND : ''}<b><i>${u.i}</i>${u.n}</b><em class="lvl">${tr`Cấp độ ${l + 1}`}</em><span>${u.d}</span><strong>${max ? '' : `${l * u.step} <u>➜</u> `}${(max ? l : l + 1) * u.step} ${u.unit}</strong><button data-up="${k}" ${max || save.money < p || aim && aim !== 'play' && aim !== k ? 'disabled' : ''} aria-label="${tr`Mua ${u.n}`}">${max ? tr`Tối đa` : cash(p)}</button></div>`; }).join(''));
  }
  // LastZ's first levels: level 1 is played by tapping anywhere, then the hand points at the first upgrade (and Play waits
  // until it is bought), at Play, and before level 3 at the second upgrade.
  const HAND = '<em class="hand" aria-hidden="true"></em>', can = k => !save.up[k] && save.money >= D.UP[k].price[0];
  function coach() { return save.level === 2 ? save.up.box ? 'play' : can('box') ? 'box' : '' : save.level === 3 && can('spd') ? 'spd' : ''; }
  let from = null; // where a finger landed on the first home screen
  $('home').addEventListener('pointerdown', e => { from = save.level < 2 && !e.target.closest('button:not(#play)') ? [e.clientX, e.clientY] : null; });
  $('home').addEventListener('pointerup', e => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null; if (e.target.closest('#play')) return; if (Math.hypot(dx, dy) < 55 || dy <= -55) { tap(); spring($('play')); $('play').click(); } });
  // LastZ's change of scene: to black, switch, and back. No taps in between.
  const CUT = reduce ? 0 : 200; let cutting = 0;
  function cut(go) {
    if (!CUT) return go(); if (cutting) return; cutting = 1; const f = $('fade'); f.classList.add('on');
    setTimeout(() => { go(); requestAnimationFrame(() => { f.classList.remove('on'); cutting = 0; }); }, CUT);
  }
  const legend = () => `<p class="legend">${Object.values(D.ROADS).map(q => `<span><i style="background:${q.c}"></i><b>${q.n}</b>: ${q.d}</span>`).join('')}</p>`;
  const away = id => R.used[id] > R.stop; // out on a job, or sitting out: R.used = the stop they are back at, R.stop = the stop the rider is at
  const sits = id => R.used[id] - R.stop > 1 ? tr`Nghỉ lượt tới` : tr`Nghỉ lượt này`;
  const home0 = () => home();
  // Several orders on one ride: all of them on the card before setting off, with their deadlines; those already delivered are ticked.
  const by = (o, q = o) => clock(o, q.time + (o.leg && point(o.n) ? point(o.n).extra : 0));
  const bundle = o => !o.all || o.all.length < 2 ? '' : `<div class="batch"><b>${tr`Đơn ghép: ${o.all.length} khách, 1 chuyến`}</b><ol>${o.all.map((q, i) => `<li class="${i < o.leg ? 'did' : i === o.leg ? 'now' : ''}"><u>${i < o.leg ? '✓' : i + 1}</u><span>${i < o.leg ? tr`Đã giao` : tr`Trước ${by(o, q)}`}</span></li>`).join('')}</ol><small>${tr`Giao xong khách này, chạy tiếp tới khách sau.`}</small></div>`;
  function phone(n) { // the delivery app: only this level's order
    R = null; roll = Math.random(); show('phone'); hideSheet(); sel = Math.min(n || sel || save.level, save.level, LAST);
    $('pnow').textContent = clock(D.LEVELS[sel - 1], point(sel) ? point(sel).has.clk : 0); // the hour this order comes in
    const f = $('feed'); f.scrollTop = 0;
    const o = makeLevel(sel), old = sel < save.level;
    f.innerHTML = `<article class="card${o.crew ? ' brief' : ''}${o.map ? ' plan' : ''}"><div class="oh"><div class="who">${mystery(o) ? '<i class="anon">?</i>' : `<i style="background-image:url(&quot;${A.url(A.src['c_' + o.cust]).replace(/'/g, '%27')}&quot;)"></i>`}<div><span class="fine">${tr`Người đặt`}</span><b>${orders(o) > 1 ? tr`${orders(o)} khách giấu tên` : mystery(o) ? tr`Khách giấu tên` : custOf(o).n}</b></div></div><span class="pay">${icons(cash(old ? o.pay / 2 : o.pay))}</span></div><h3>${o.item}</h3>${bundle(o)}
        <canvas id="omap" width="640" height="${o.map ? 600 : 400}"></canvas>${o.map ? legend() : ''}<div class="pts"><p class="pt"><b>${o.shop}</b><span>${o.from}</span></p><p class="pt to"><b>${tr`Giao tới`}</b><span>${o.to}</span></p></div>
        <p class="tip"><small>${tr`Ghi chú của khách`}</small>“${o.note}”</p>${mystery(o) && !o.gossip ? about(o) : ''}<div class="ft"><span class="fine">${tr`Giao trước ${by(o)}`}</span><button class="btn" data-go="${sel}">${tr`Nhận đơn`}${save.level < 2 ? HAND : ''}</button></div>${o.leg ? `<button class="btn line" data-anew="${sel}" style="order:3">${tr`Chạy lại từ đơn 1`}</button>` : ''}</article>`;
    fitOrder(o);
  }
  // The whole order is seen at once: where it does not fit the map gets lower first, then the lines move together (.snug), then what the ride says again goes (.bare), and last everything gets a little smaller.
  function fitOrder(o = fitOrder.o) {
    fitOrder.o = o; const f = $('feed'), a = f.querySelector('.card'), c = $('omap'); if (!a || !c || !f.clientHeight) return; const over = () => f.scrollHeight - f.clientHeight;
    Object.assign(a.style, { width: '', transform: '', marginBottom: '' });
    for (const k of ['', 'snug', 'bare']) { if (k) a.classList.add(k); else a.classList.remove('snug', 'bare'); c.style.height = ''; const h = c.clientWidth * (o.map ? 15 / 16 : 5 / 8); c.style.height = h + 'px'; if (over() > 0) c.style.height = Math.max(o.map ? 150 : 90, h - over()) + 'px'; if (over() <= 0) break; }
    for (let z = .97; z > .6 && over() > 0; z -= .03) { Object.assign(a.style, { width: 100 / z + '%', transform: `scale(${z})` }); a.style.marginBottom = (z - 1) * a.offsetHeight + 'px'; }
    c.width = c.clientWidth * 2; c.height = c.clientHeight * 2; drawMap(c, o, 0);
  }
  if (document.fonts) document.fonts.ready.then(() => fitOrder.o && fitOrder()); // the letters may arrive after the card
  $('play').onclick = () => {
    if (['box', 'spd'].includes(coach())) { if (!reduce) press($('play'), [{ scale: '1.15' }, { scale: '.95' }, { scale: '1.04' }, { scale: '1' }], 300, 'none'); return; }
    beep(520, .12, 'triangle', .05, 900); cut(() => save.story ? phone() : story(0));
  };
  $('back').onclick = () => cut(home0); $('tale').onclick = () => story(0);
  $('mailb').onclick = () => { mailbox(); };
  $('gear').onclick = () => { settings(); };
  $('feed').onclick = e => { const a = e.target.closest('[data-anew]'); if (a) { delete save.point; persist(); return cut(() => phone(+a.dataset.anew)); } const b = e.target.closest('[data-go]'); if (!b) return; const o = makeLevel(+b.dataset.go); cut(() => startRide(o)); };
  $('lv').onclick = e => { const b = e.target.closest('button'); if (b) home(+b.dataset.lv); };
  function buy(k) { // one level of an upgrade; false when there is no money for it or it is at its best
    const p = D.UP[k].price[save.up[k]]; if (save.up[k] >= D.UP[k].max || save.money < p) return false; const aim = coach(); if (aim && aim !== 'play' && aim !== k) return false;
    save.money -= p; save.up[k]++; persist(); beep(700, .12, 'triangle', .05, 1100); home(); return true;
  }
  { // tap to buy one level, or keep holding to go on as long as the money lasts
    let timer = 0, ran = 0; const box = $('ups'), stop = () => { clearTimeout(timer); timer = 0; };
    box.onclick = e => { const k = e.target.dataset.up; if (k && performance.now() - ran > 400) buy(k); };
    box.addEventListener('pointerdown', e => { const k = e.target.dataset.up; stop(); if (!k || e.button) return; const go = () => { ran = performance.now(); timer = buy(k) ? setTimeout(go, 230) : 0; }; timer = setTimeout(go, 420); });
    for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, stop); box.addEventListener('contextmenu', e => e.preventDefault());
  }

  // ---------- button taps ----------
  // FarmOnline's press: shrinks to .9 while held, springs through 1.08 and .97 when let go. What the button does waits
  // WAIT ms so the spring is seen before the popup closes; not in the ride (#mini, #team), where it must act at once.
  const WAIT = 160; let held = null, busyTap = 0;
  const press = (b, frames, ms, fill) => { const from = getComputedStyle(b).scale; if (b.tapped) b.tapped.cancel(); b.tapped = b.animate([{ scale: from === 'none' ? '1' : from }, ...frames], { duration: ms, easing: 'ease-out', fill }); };
  const spring = b => { if (!reduce && b.animate) press(b, [{ scale: '1.08', offset: .36 }, { scale: '.97', offset: .68 }, { scale: '1' }], 220, 'none'); };
  document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('button:enabled'); if (!b) return; held = b; if (!reduce && b.animate) press(b, [{ scale: '.9' }], 60, 'forwards'); }, true);
  for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, () => { if (held) spring(held); held = null; }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button:enabled'); if (!b || !e.isTrusted || b.closest('#team')) return;
    if (busyTap) { e.stopImmediatePropagation(); return; }
    tap(); if (!e.detail) spring(b); if (reduce || b.id === 'mini') return;
    e.stopImmediatePropagation(); busyTap = 1; setTimeout(() => { busyTap = 0; if (b.isConnected) b.click(); }, WAIT);
  }, true);

  // ---------- map ----------
  function along(rt, t) { let d = clamp(t, 0, 1) * rt.tot; for (let i = 0; i < rt.seg.length; i++) { if (d <= rt.seg[i] || i === rt.seg.length - 1) { const f = Math.min(1, d / rt.seg[i]), a = rt.P[i], b = rt.P[i + 1]; return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), a: Math.atan2(b[1] - a[1], b[0] - a[0]), i }; } d -= rt.seg[i]; } }
  // Map levels: every road in its own colour and width, with what stands on it. The ride so far and the roads picked are orange.
  function drawRoads(g, o, X, Y, k, S) {
    const line = (P, c, w, dash) => { g.setLineDash(dash || []); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(p), Y(p)) : g.moveTo(X(p), Y(p))); g.stroke(); g.setLineDash([]); };
    const m = o.map, picks = (R && R.o === o && R.picks) || [], kr = Math.min(k, 3.2);
    const mid = (P, f) => { const q = along(measure(P), f); return [q.x, q.y]; }, put = (p, f) => { g.save(); g.translate(X(p), Y(p)); g.scale(kr, kr); f(); g.restore(); };
    const all = []; m.parts.forEach((q, i) => q.roads.forEach((e, n) => { if (picks[i] == null || picks[i] === n) all.push([e, i, picks[i] === n]); }));
    const shared = [[m.start, m.parts[0].J], [m.parts[0].M, m.parts[1].J], [m.parts[1].M, m.parts[1].next]];
    for (const P of shared) line(P, '#fff', 9 * kr); for (const [e] of all) line(e.P, '#fff', (e.type === 'alley' ? 6 : 9) * kr);
    for (const P of shared) line(P, '#8b93a3', 5 * kr); for (const [e, , on] of all) line(e.P, on ? '#f4661b' : D.ROADS[e.type].c, (e.type === 'alley' ? 3.2 : 5.5) * kr);
    const badge = (p, img) => put(p, () => { g.fillStyle = '#fff'; g.strokeStyle = '#20242e'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 8.5, 0, TAU); g.fill(); g.stroke(); const im = A.img[img]; if (im && im.naturalWidth) { const h = 12 * Math.min(1, im.naturalHeight / im.naturalWidth), w = h * im.naturalWidth / im.naturalHeight; g.drawImage(im, -w / 2, -h / 2, w, h); } });
    const lock = p => put(p, () => { g.fillStyle = '#9a5be0'; g.strokeStyle = '#20242e'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 7.5, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -1.5, 2.3, Math.PI, 0); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-3.4, -1.5, 6.8, 5); });
    for (const [e, i] of all) { if (e.type === 'short') badge(mid(e.P, .5), D.JOBS[o.jobs[i * 2]].img); if (e.type === 'alley' && picks[i] == null) lock(mid(e.P, .5)); }
    m.parts.forEach((q, i) => { if (picks[i] == null) put(q.J, () => { g.fillStyle = '#20242e'; g.beginPath(); g.arc(0, 0, 5.5, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.font = '800 9px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.fillText(i + 1, 0, 3.2); }); });
  }
  function drawMap(c, o, t, zoom = 1) {
    const g = c.getContext('2d'), W = c.width, H = c.height, S = zoom > 1 ? Math.max(W, H) * zoom : Math.min(W, H / (o.map ? .94 : .8)), // the whole route fits when not zoomed in
       me = along(o.route, t), k = S / 184;
    const ox = zoom > 1 ? W / 2 - me.x * S : (W - S) / 2, oy = zoom > 1 ? H / 2 - me.y * S : (H - S) / 2;
    const X = p => ox + p[0] * S, Y = p => oy + p[1] * S, r = rng(o.id);
    g.fillStyle = '#e9dfc8'; g.fillRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round';
    if (!o.map) { g.fillStyle = '#b5d99a'; g.beginPath(); g.ellipse(ox + (.15 + r() * .7) * S, oy + (.15 + r() * .7) * S, S * .15, S * .1, 1, 0, TAU); g.fill(); }
    // streets run through every corner of the route so it reads as a grid
    g.strokeStyle = '#fff'; g.lineWidth = 9 * k; g.beginPath();
    if (!o.map) o.route.P.forEach(p => { g.moveTo(X(p), oy - S); g.lineTo(X(p), oy + 2 * S); g.moveTo(ox - S, Y(p)); g.lineTo(ox + 2 * S, Y(p)); }); g.stroke();
    const line = (from, col, w) => { g.strokeStyle = col; g.lineWidth = w * k; g.beginPath(); g.moveTo(X([from.x]), oy + from.y * S); o.route.P.slice(from.i + 1).forEach(p => g.lineTo(X(p), Y(p))); g.stroke(); };
    if (o.map) drawRoads(g, o, X, Y, k, S); else { line(along(o.route, 0), '#c9c2b2', 7); line(me, '#f4661b', 7); }
    const dot = (p, col, rad) => { g.fillStyle = col; g.strokeStyle = '#20242e'; g.lineWidth = 2.5 * k; g.beginPath(); g.arc(X(p), Y(p), rad * k, 0, TAU); g.fill(); g.stroke(); };
    dot(o.route.P[0], '#f4661b', 7);
    const e = o.route.P[o.route.P.length - 1], ex = clamp(X(e), 16 * k, W - 16 * k), ey = clamp(Y(e), 26 * k, H - 8 * k);
    g.fillStyle = GOAL; g.strokeStyle = '#20242e'; g.lineWidth = 2.5 * k; g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(ex - 16 * k, ey - 16 * k, ex - 9 * k, ey - 22 * k); g.quadraticCurveTo(ex, ey - 30 * k, ex + 9 * k, ey - 22 * k); g.quadraticCurveTo(ex + 16 * k, ey - 16 * k, ex, ey); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey - 16 * k, 4 * k, 0, TAU); g.fill();
    if (t > 0 || zoom > 1) { g.save(); g.translate(X([me.x]), oy + me.y * S); g.rotate(me.a + Math.PI / 2); g.scale(k, k); g.fillStyle = '#2f7fe0'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -14); g.lineTo(10, 11); g.lineTo(0, 5); g.lineTo(-10, 11); g.closePath(); g.stroke(); g.fill(); g.restore(); }
  }

  // ---------- ride: world ----------
  // V is the riding speed; speeds in DATA.KINDS are written against KV, so changing V keeps traffic in proportion.
  // Road space: x -1..1 across, z forward from the lead rider. Speeds are units per second.
  const TANK = 520, V = 6.3, KV = 9, FAR = 52, STEP = 1 / 60; let CAM = 9; // how deep the picture is: less = the street stretches away faster, see view()
  const swift = n => V * (n < 4 ? 1.15 + .05 * n : 1.4 + .02 * Math.min(n - 4, 6) + .01 * Math.max(0, n - 10)); // every level rides a little faster, with a jump on level 4: 1.2, 1.25, 1.3, 1.4 times V, 1.52 on level 10, 1.62 on 20
  let R = null, cw = 0, ch = 0, dpr = 1;
  const cv = $('cv'), ctx = cv.getContext('2d');
  // The whole game is laid out for one phone (at least 390 x 760) and drawn larger or smaller to fill the screen, see FIT in index.html. SHRINK = how much larger or smaller. Sizes read with getBoundingClientRect have to be divided by SEEN: the same, or 1 in older browsers, where such sizes leave the zoom out
  let SHRINK = 1, SEEN = 1; const fit = () => { SHRINK = window.FIT ? FIT() : 1; const a = $('app'), k = a.getBoundingClientRect().width / a.offsetWidth; SEEN = Math.abs(k - SHRINK) <= Math.abs(k - 1) ? SHRINK : 1; };
  function resize() { fit(); const b = { width: cv.clientWidth, height: cv.clientHeight }; if (!b.width) return; dpr = Math.min(2, (window.devicePixelRatio || 1) * SHRINK); cw = b.width; ch = b.height; cv.width = cw * dpr; cv.height = ch * dpr; $('ride').classList.toggle('squat', squat()); if (R && R.state !== 'home') seat(); }
  let FOOT = 0, SLOT = 0, CARD = 101, LID = 0; // under the panel at the top, close together while someone is chosen: the time bar, the sign saying what is wrong (from SLOT down), the helpers' cards (CARD high as measured, at most down to FOOT). LID = where the cards end right now, 0 while they are away: nothing is written on the street above it
  const TEXT = () => squat() ? 23 : 27, signH = two => Math.round(TEXT() * (two ? 2.55 : 1.45)); // the sign's letters and its height, with one line or two
  const underHud = () => { const y = Math.max($('hud').getBoundingClientRect().bottom, $('fuel').getBoundingClientRect().bottom) / SEEN - cv.getBoundingClientRect().top / SEEN || 165; $('ride').style.setProperty('--hud', y + 'px'); return y; }; // where the map, clock and petrol end; measured again when needed, as they are still empty at first
  const NEAR0 = D.JOB.near; // see seat()
  const posted = () => R && R.ents.length ? jobs().concat(R.ents.filter(q => q.t !== 'job' && unsolved(q))).filter(q => !q.id && q.z < D.JOB.see).sort((a, c) => a.z - c.z)[0] : null; // whose sign is up
  function stack() { LID = $('ride').classList.contains('hascrew') && calling() ? 1 : 0; const e = posted(), h = e ? signH(aside(e)) + 8 : LID ? stack.h || 0 : 0; /* the cards stay put while the helper runs there */ if (stack.h !== h || stack.at !== SLOT) { stack.h = h; stack.at = SLOT; $('ride').style.setProperty('--cards', SLOT + h + 'px'); } if (LID) LID = SLOT + h + CARD; } // the cards right below the sign, whatever its height
  const under = () => LID && LID + 26; // just below the cards: no writing on the street goes higher while they are up
  function seat(keep) { // lays out the stack, then finds how near a job must come to be seen whole below it
    view(1); const bar = underHud() + 13; CARD = $('team').offsetHeight || (squat() ? 91 : 101); SLOT = bar + 28; FOOT = SLOT + signH(1) + 8 + CARD; $('ride').style.setProperty('--bar', bar + 'px'); stack();
    // the helpers appear once the job is close enough to be seen whole below its sign: on a short screen that is nearer. The seconds to choose stay the same, see pace()
    const high = z => Math.max(.66, ...(R && R.o.jobs || []).map(k => tall({ k, z }))) + .06; /* the tallest thing on this ride */ let z = 10; /* close enough to be seen well */ while (z > 3.5 && hy + (py - hy) * sc(z) - high(z) * half * sc(z) < FOOT + 8) z -= .25; if (!keep || !LID) D.JOB.near = z; /* keep: not while the cards are up, they would vanish for a moment */
    // what a helper says meanwhile goes between the job and the rider's hearts if there is room, else to the very bottom
    const hearts = py - .95 * half, room = hearts - (hy + (py - hy) * sc(z) + 8); $('ride').style.setProperty('--say', (room > 118 ? ch - hearts : 16) + 'px'); view();
  }
  window.addEventListener('resize', () => { resize(); fitPhone(); if (fitOrder.o) fitOrder(); });
  // the panel at the top grows when a note is added to it, a card when its text wraps, the screen when the browser's own bars go: whatever changes, everything below is laid out again before it is painted
  if (window.ResizeObserver) { const see = new ResizeObserver(() => { if (!R || R.state === 'home') return; if (cv.clientWidth !== cw || cv.clientHeight !== ch) resize(); else if (cw) seat(1); }); for (const id of ['cv', 'hud', 'fuel', 'team']) see.observe($(id)); }

  // Three boards or more, two sides each: plus or minus hearts. The roadblock needs o.need of what a perfect run collects,
  // so early levels forgive a wrong side and later ones only a crash.
  const take = (p, b) => Math.max(1, b.mul ? Math.floor(p * b.mul) : p + b.add), runPath = (g, path, p) => path.reduce((q, c, i) => take(q, g[i][c]), p); // hearts after a board
  function puzzle(o) {
    const r = rng(o.id + 'puzzle'), W = D.POWER, best = [], many = Math.max(3, (o.beats || []).filter(b => b === 'pow').length);
    let p = HP(o) + Math.round(extraVit(o)); const g = o.boards ? o.boards.map(b => { const [a, c] = b.map(W), x = take(p, a), y = take(p, c); best.push(x > y ? 0 : 1); p = Math.max(x, y); return [a, c]; }) : Array.from({ length: many }, (_, i) => { const a = 4 + Math.min(i, 4) + Math.floor(r() * 4), b = r() < .5 ? -1 - Math.floor(r() * 3) : 1 + Math.floor(r() * (a - 2)), left = r() < .5; best.push(left ? 0 : 1); return left ? [W(a), W(b)] : [W(b), W(a)]; });
    if (o.spots && !o.spots.some(q => q[1] === 'wall')) return { g, need: 0, best, open: 1 }; // no roadblock at the end
    return { g, need: o.beats && !o.beats.includes('wall') ? 0 : Math.floor(runPath(g, best, HP(o) + Math.round(extraVit(o))) * o.need), best, wall: pick(r, Object.keys(D.WALLS)) };
  }
  const mixed = o => !!o.beats && o.beats.includes('pow'), HP = o => o.life || (mixed(o) ? 8 : o.crew ? 10 : 2); // hearts at the start: crew levels have no heart boards to grow from
  // Every obstacle needs a strength (req): strong enough drives it off the road, otherwise it has to be dodged.
  const kindFor = (r, o, req) => { const fit = o.kinds.filter(k => { const [a, b] = D.KINDS[k].req; return a <= req && (req <= b || o.beats && o.n > 10 && b > 9); }); /* on the long roads hearts grow past what most could carry: keep the mix */ return pick(r, fit.length ? fit : o.kinds); };
  // What stands on one road of a map level. at = where it starts.
  function stretch(o, i, at) { // the shared stretches
    const r = rng('shared' + i + roll + (o.leg || '')), long = [], end = (o.common || COMMON)[i], any = (s, hard) => { const req = harder(hard ? 6 + Math.floor(r() * 3) : 1 + Math.floor(r() * 4), o); return { s: at + s, t: 'e', k: kindFor(r, o, req), req, x: r() * 1.4 - .7 }; };
    for (let s = [64, 68, 74][i], n = i; s < end - 32; s += 19, n++) long.push(n % 3 === 1 ? { s: at + s, t: 'row' } : n % 3 === 2 && i < 2 ? { s: at + s, t: 'crate' } : any(s, 1)); // `common` makes them longer: more on the way
    return [[any(28), any(44, 1)], [{ s: at + 42, t: 'job', k: [o.jobs[1]] }, { s: at + 44, t: 'hunt' }], [o.boss ? { s: at + 54, t: 'boss' } : any(50, 1), any(32, 1), ...(o.boss ? [{ s: at + 16, t: 'crate', c: 'mend' }] : [])]][i].concat(long);
  }
  function roadside(o, i, type, at, len) {
    const r = rng(type + i + roll + (o.leg || '')), ev = [], put = (s, k, req, x) => ev.push({ s: at + s, t: 'e', k, req, x });
    if (type === 'short') {
      for (const s of [12, 26, 40]) { const req = harder(6 + Math.floor(r() * 4), o); put(s, kindFor(r, o, req), req, r() * 1.2 - .6); }
      ev.push({ s: at + 60, t: 'job', k: [o.jobs[i * 2]] }, { s: at + 60 + D.SLOT.row.after, t: 'row' });
    } else if (type === 'chill') {
      for (let s = 24; s < len - 20; s += 36) { const req = harder(1 + Math.floor(r() * 4), o); put(s, kindFor(r, o, req), req, r() * 1.2 - .6); }
      ev.push({ s: at + len * .55, t: 'crate' }, { s: at + len * .7, t: 'hunt' });
    }
    return ev;
  }
  function plan(o) {
    if (o.map) return { ev: [...stretch(o, 0, 0), { s: (o.common || COMMON)[0], t: 'junc', i: 0 }], r: rng('ride' + roll + (o.leg || '')), pz: { jobs: o.jobs, g: [], best: [], need: 0 }, picks: [] };
    const r = rng(o.id + 'plan'), ev = [], L = o.len, pz = mixed(o) ? { ...puzzle(o), jobs: o.jobs } : o.crew ? { jobs: o.jobs, g: [], best: [], need: 0 } : puzzle(o), st = o.stops || {}, mid = (st.gate || .43) * L;
    const spots = o.spots ? o.spots.map(q => [q[0] / L, q[1]]) : o.crew ? [...st.job.map(s => [s, 'job']), o.gate && [st.gate, 'gate'], o.crate && [st.crate, 'crate'], st.pump && [st.pump, 'pump']] : [[.13, 'pow'], [.28, 'pow'], o.gate && [.43, 'gate'], [.58, 'pow'], o.crate && [.665, 'crate'], [.75, 'wall']];
    const chase = spots.filter(f => f && f[1] === 'hunt').map(f => f[0]), fixed = spots.filter(f => f && f[1] !== 'hunt').map(f => ({ s: f[0] * L, t: STOPS.includes(f[1]) && f[1] !== 'pump' ? 'job' : f[1], way: f[1] === 'way' })).concat(o.lights.flatMap(p => [{ s: p, t: 'pad', x: r() < .5 ? 0 : 1 }, { s: p + 34, t: 'light' }])).sort((a, b) => a.s - b.s);
    // keep a clear stretch around boards so there is time to choose a side, then dodge
    const CLEAR = { combo: [D.JOB.see, o.minus ? 20 : 8], pump: [12, 6], job: [D.JOB.see, o.ways ? 20 : 8], gate: [12, 15], pow: [12, 15], crate: [9, 10], wall: [13, o.beats && o.n > 10 ? 24 : 14], boss: [26, 60], pad: [9, 34], light: [0, 8], row: [15, 9], way: [D.WAY.at + 14, 22] }, free = x => { for (const f of fixed) { const [a, b] = CLEAR[o.beats && f.t === 'job' ? f.way ? 'way' : 'combo' : f.t]; if (x > f.s - a && x < f.s + b) return f.s + b; } return x; };
    let nth = 0, dressed = o.leg; /* the weather changes once in a ride */ fixed.forEach(f => ev.push({ s: f.s, t: f.t, x: f.x, wx: f.t === 'gate' && !dressed && o.wx && (dressed = 1, o.wx), low: f.t === 'gate' && o.low, g: f.t === 'pow' ? pz.g[nth++] : null }));
    ev.filter(e => e.t === 'job').forEach((e, i, all) => { if (o.tasks) { Object.assign(e, o.tasks[i]); return; } e.k = i < all.length - 1 ? [o.jobs[i]] : o.jobs.slice(i); });
    if (o.ways) ev.filter(e => e.way).forEach(e => ev.push({ s: e.s - D.WAY.at, t: 'fork', k: e.way }, { s: e.s - D.WAY.at + D.WAY.row, t: 'row' })); // the side route is over before the job begins; meanwhile the main road has a row of robots on it
    if (o.wx && !o.leg) ev.push({ s: mid - 64, t: 'wx' });
    const slim = s => o.beats && o.n > 10 && chase.some(h => s > h * L - 4 && s < h * L + 44) ? { ...o, kinds: o.kinds.filter(k => D.KINDS[k].w < .27) } : o; // nothing wide where a chaser comes through: there has to be room to dodge both
    const boards = fixed.filter(f => f.t === 'pow'), power = x => runPath(pz.g, pz.best.slice(0, boards.filter(b => b.s < x).length), HP(o) + Math.round(extraVit(o)));
    for (const [s, k, q, x] of o.foes || []) if (k === 'horde') ev.push({ s, t: 'horde', n: q, x }); else if (k === 'over') ev.push({ s, t: 'over', k: pick(r, Object.keys(D.OVERTAKE)), aim: 1, x }); else ev.push({ s, t: 'e', k, req: q === 99 ? power(s) + 5 : harder(q, o), x });
    let s = o.foes ? L : 26, rest = 0; // rest: the last thing was a pothole or too strong to hit, so the next one is weak; hitting a strong one ends the ride
    while (s < L - 48) { // leave the last stretch free for spotting the customer
      const f = free(s); if (f !== s) { s = f; continue; }
      const q = r();
      if (q < o.bots) { const v = { s, t: 'horde', n: 1 + Math.floor(r() * 2), x: r() * 1.2 - .6 }; if (!o.boss || o.beats || s < L * .84 - 26) ev.push(v); } // none among the things a boss throws
      else if (q > 1 - (o.holes || .07) && o.n > 1) { ev.push({ s, t: 'hole', x: r() * 1.4 - .7 }); rest = 1; }
      else { const p = power(s), hard = r() < o.red * (1 + .15 * save.up.hat) && !rest, req = Math.max(1, Math.round(o.minus ? p * (.2 + r() * ((o.bulk || .6) - .2)) : hard ? p + 1 + r() * p * .4 : p * (.15 + r() * ((o.bulk || .5) - .15)))); ev.push({ s, t: 'e', k: kindFor(r, slim(s), req), req, x: r() * 1.4 - .7 }); rest = hard; }
      s += o.gap * (o.beats ? 1.1 - .3 * s / L : 1) + r() * 4; // the waves get thicker towards the end
    }
    if (o.boss && !o.beats) ev.push({ s: L * .84, t: 'boss' });
    for (const p of [...(o.hunts || []), ...chase]) ev.push({ s: p * L, t: 'hunt' });
    if (o.debt && !o.leg) ev.push({ s: st.debt ? st.debt * L : mid + FAR + 4, t: 'debt' }); // shows up only after the middle board is behind
    const wide = x => ev.some(e => e.t === 'e' && D.KINDS[e.k].w > .27 && (o.minus || e.req > power(e.s)) && e.s > x + 5 && e.s < x + 26); // an overtaker would draw level just where a wide one leaves a single gap
    if (o.over) for (let p = L * (.08 + r() * .06); p < Math.min(L * .9, L - 62); p += V * (o.rush ? 5 + r() * 4 : 9 + r() * 6)) { const pump = fixed.find(f => f.t === 'pump' && f.s > p + 8 && f.s < p + 45), s = pump ? pump.s + 8 : p; /* never beside the rider on the way in to the pump: it comes after */ if (!fixed.some(f => f.t !== 'crate' && f.t !== 'light' && f.s > s + 8 && f.s < s + 30) && !wide(s) && !(o.boss && !o.beats && s > L * .84 - 84)) ev.push({ s, t: 'over', k: pick(r, Object.keys(D.OVERTAKE)), aim: r() < .7, x: r() * 1.4 - .7 }); }
    ev.sort((a, b) => a.s - b.s);
    return { ev, r, pz };
  }

  // ---------- the shape of the street: straights, square corners, winding alleys ----------
  // K = road units (forward) per half road width, RAD = radius of a corner, so the house on the inside is its pivot, ARC = its length.
  const K = 4, RAD = 1.72 * K, ARC = RAD * Math.PI / 2, THIN = .56;
  const arc = q => q.r * Math.PI / 2; // length of one corner; those in an alley are tighter
  function corners(o, ev) { // moves the corners of a normal level to where nothing needs a straight view, and the map along with them
    const L = o.len, need = { job: [26, o.ways ? 19 : 7], gate: [15, 5], pow: [15, 5], pad: [15, 36], light: [30, 5], pump: [15, 5], debt: [15, 6], wall: [15, 5], boss: [30, 40], row: [18, 5], fork: [14, D.WAY.len + 3] }, clear = a => a > 11 && a + ARC < L - 38 && ev.every(e => !need[e.t] || a + ARC < e.s - need[e.t][0] || a > e.s + need[e.t][1]);
    let last = 0; const turns = o.route.turns.map(q => { const want = q.at * L; let best = null; for (let a = 12; a < L; a++) if (a > last + (last ? 24 : 0) && clear(a) && (best == null || Math.abs(a - want) < Math.abs(best - want))) best = a; last = best == null ? want : best; return { s: last, dir: q.dir, r: RAD, bad: best == null }; });
    const cut = [0, ...turns.map(q => q.s), L], tot = o.route.tot; o.route = { ...o.route, seg: cut.slice(1).map((s, i) => (s - cut[i]) / L * tot) };
    return turns;
  }
  function shape() { // the middle line of the street, worked out once and again after every choice
    const X = [0], Z = [0], H = [0], dt = .25, top = Math.max(0, ...R.turns.map(q => q.s + arc(q)), ...R.winds.map(q => q.b)) + 2; let x = 0, z = 0;
    for (let s = 0; s < top; s += dt) { const h = facing(s + dt / 2); x += Math.sin(h) * dt; z += Math.cos(h) * dt; X.push(x); Z.push(z); H.push(facing(s + dt)); }
    R.line = { X, Z, H, dt };
    // rows of houses start again after every corner and every crossing
    R.rows2 = [{ s: -1e3, id: 0, B: 7 }, ...R.turns.map(q => ({ s: q.s + arc(q), id: q.s * 3 + q.dir * 11, B: thin(q.s + arc(q) + 5) < .8 ? 5 : 7 })), ...R.xs.filter(q => !q.d).map(q => ({ s: q.s + 2 * RAD, id: q.s * 3, B: thin(q.s + 2 * RAD + 5) < .8 ? 5 : 7 }))].sort((a, b) => a.s - b.s);
  }
  function facing(s) { let h = 0; for (const q of R.turns) h += q.dir * Math.PI / 2 * clamp((s - q.s) / arc(q), 0, 1); for (const q of R.winds) h += D.ROADS.alley.swing * weave(q, s); return h; }
  function weave(q, s) { const t = (s - q.a) / (q.b - q.a) * q.n; return t <= 0 || t >= q.n ? 0 : q.dir * (Math.abs(((t + 1.5) % 2) - 1) * 2 - 1) * -1; } // 0, up to 1, down to -1 and so on, back to 0
  const steer = s => { for (const q of R.winds) if (s > q.a && s < q.b) return Math.sign(weave(q, s + .05) - weave(q, s - .05)); return 0; };
  const inTurn = s => R.turns.find(q => s > q.s && s < q.s + arc(q));
  const thin = s => { let w = 1; for (const [a, b] of R.slim) w = Math.min(w, lerp(1, THIN, clamp(Math.min(s - a, b - s) / 4, 0, 1))); return w; }; // an alley is this much of a road
  function spot(s) { const l = R.line, n = l.H.length - 1, u = s / l.dt; if (u <= 0) return [0, s, 0]; if (u >= n) { const h = l.H[n], d = s - n * l.dt; return [l.X[n] + Math.sin(h) * d, l.Z[n] + Math.cos(h) * d, h]; } const i = Math.floor(u), f = u - i; return [lerp(l.X[i], l.X[i + 1], f), lerp(l.Z[i], l.Z[i + 1], f), lerp(l.H[i], l.H[i + 1], f)]; }
  const rider = () => D.RIDERS[0], heroPic = () => rider().pic + (R ? R.wear : ''), heroW = () => .35 * (R && R.wear ? A.WIDER : 1); // the dressed pictures have room around the rider
  function newRide(o, p) {
    R = { o: { ...o }, ...p, top: swift(o.n) * (1 + swifter()), easy: 1, pin: null, legs: o.all || [o], leg: o.leg || 0, base: 0, stay: 0, wrongs: 0, clk: 0, tempo: 1, nar: 0, scrape: 0, flow: 0, road: null, maze: null, dist: 0, scroll: 0, t: 0, x: 0, tx: 0, shield: save.up.hat, buff: {}, pow: HP(o) + vigor(), used: {}, stop: 0, sid: 0, did: [], right: 0, tips: [], frozen: 0, dark: 0, stuck: 0, path: [], fuel: o.low ? o.len * o.low / (o.tank || TANK) : 1, sky: o.weather, flash: 0, wear: '', cough: 0, extra: 0, dx: 0, ents: [], fx: [], bubbles: [], coins: 0, slow: 0, inv: 0, shake: 0, boss: null, end: null, state: 'ride', bend: 0, puffs: [], puffIn: 0, sway: 0, overAt: 0, hits: 0, turns: [], winds: [], slim: [], xs: [], px: [], glow: null };
    if (!o.map && p.ev.length) R.turns = corners(R.o, p.ev); shape();
  }
  function idle() { if (R && R.state === 'home') return; /* one street for the whole home screen: it does not jump when another level is picked or something is bought */ queue = []; $('hud').classList.remove('due'); $('fuel').parentNode.classList.remove('look'); $('talk').classList.remove('on'); newRide(makeLevel(1), { ev: [], pz: null }); R.state = 'home'; R.sky = 'day'; } // the bike cruising behind the home screen, by day whatever the level
  function startRide(o) {
    if (o.hidden) { const who = [o, ...o.more].map(q => q.cust); save.seen = [...who, ...save.seen.filter(q => !who.includes(q))].slice(0, 3); persist(); }
    queue = []; const pt = o.leg ? point(o.n) : null; if (pt) o = { ...o, life: Math.max(3, Math.round(pt.pow * D.DROP.keep)) };
    newRide(o, plan(o)); if (pt) Object.assign(R, pt.has, { pow: Math.max(1, pt.pow - pt.own) + vigor(), shield: Math.max(pt.shield, save.up.hat), extra: pt.extra }); chat(); // as it was at the checkpoint, with anything bought since
    hideSheet(); show('ride'); $('pause').style.visibility = rookie() ? 'hidden' : ''; resize(); hudAt = 0; hush(); $('memo').classList.remove('on'); $('buffs').innerHTML = ''; hud(); seat(); /* once more, now that the top of the screen is filled in */
    const go = () => { if (o.n === 1 && rookie()) R.tut = 1; if (R.tut === 1) R.ev = R.ev.filter(v => v.t !== 'e' || v.s > 40); clip('engine', 0, 180, .3, 'sawtooth', .03, 420); meet(o); };
    go();
  }
  // The helpers introduce themselves as in FarmOnline: a round portrait and a speech bubble while the street waits. queue: [who, text, to tap].
  // Without `to tap` a tap anywhere goes on; with it only that person's button does, and the hand points at it.
  // A lesson of the first ride adds a fourth part: { aim, ok, way, clock, card }. card = the customer's description, at the feet of the people waiting. aim() draws what the lesson is about again, on top of the dark street; ok() = steering ends it, and the hand swipes to the side way().
  let queue = [], asked = 0;
  function talk(...lines) { queue.push(...lines); if (R.state === 'ride') { R.state = 'talk'; hush(); chat(); } }
  const framed = (who, name, text) => `<i><u style="background-image:url(&quot;${A.url(A.src['c_' + who]).replace(/'/g, '%27')}&quot;)"></u><b>${name}</b></i><div><p>${icons(clue(text))}</p></div>`; // a portrait in its frame, with the name, beside the note: helpers and bosses alike
  function chat() {
    const box = $('talk'), q = queue[0]; $('team').querySelectorAll('.hand').forEach(h => h.remove()); box.classList.toggle('on', !!q); $('hud').classList.toggle('due', !!(q && q[3] && q[3].clock)); /* the panel with the hours stands out, the rest of the top goes dark */ $('fuel').parentNode.classList.toggle('look', !!(q && q[3] && q[3].fuel));
    if (!q) { if (R && R.state === 'talk') R.state = 'ride'; return; }
    const [who, text, want, L] = q; if (L && L.ok && L.ok(L)) { queue.shift(); return chat(); } asked = performance.now(); box.classList.toggle('tut', !!L); box.classList.toggle('point', !!want || !!(L && L.ok)); team();
    if (L) { underHud(); // a command stands on the street in capitals, with the hand; anything to explain is said by the black cat beside the note
      box.innerHTML = L.spot ? `<strong class="mid">${text}</strong><span class="spot" style="left:${L.spot()[0]}px;top:${L.spot()[1]}px">${HAND}</span>` : L.ok ? `<strong${L.way() ? '' : ' class="mid"'}>${text}</strong>${swipe(L.way())}` : `<img alt="" src="${A.src[who]}"><div><p>${icons(clue(text))}</p><small>${tr`Chạm để tiếp tục`}</small></div>${L.card ? `<aside style="top:${P(0, 0, R.end.z)[1] + 5}px">${icons(L.card)}</aside>` : ''}`;
      return beep(L.ok ? 700 : 560, .09, 'triangle', .05, L.ok ? 1100 : 820);
    }
    box.innerHTML = framed(who, D.CREW[who].n, text); beep(560, .09, 'triangle', .05, 820);
    if (want) { const b = $('team').querySelector(`[data-id="${want}"]`); if (b) b.insertAdjacentHTML('beforeend', HAND); }
  }
  function nextTalk() { if (!queue.length || queue[0][2] || queue[0][3] && (queue[0][3].ok || performance.now() - asked < 350)) return; queue.shift(); chat(); } // a finger still busy steering does not skip a lesson
  function swipe(d) { const p = P(R.x, 0, 0), w = half * (d ? .62 : 1), tip = w / 2 + 28, hand = w * .42 + 72, mid = clamp(p[0] + d * w / 2, d < 0 ? hand : tip, cw - (d < 0 ? tip : hand)); /* the hand reaches past the tip of the arrow: all of it stays on screen */ return `<span class="swipe${d ? '' : ' both'}" style="left:${mid}px;top:${Math.min(p[1] + 34, ch - 62)}px;width:${w}px;--d:${d < 0 ? -1 : 1}">${HAND}</span>`; } // d: 0 = both ways
  // The first ride: standing still while the cat points at the hours (now, due) and until the first swipe, then at the first obstacle whose heart that is and what a crash costs, the first boards and the people at the finish, each when it is close.
  function tut() {
    const G = D.GUIDE, hp = () => power(...lives()), me = () => { R.hero(); hp(); }, say3 = (...l) => talk(...l.map(([t, L]) => ['guide', t, 0, L]));
    if (R.tut === 1) { R.tut = 2; say3([G.due, { aim: me, clock: 1 }], [G.swipe, { way: () => 0, ok: L => { if (L.from == null) L.from = R.tx; return Math.abs(R.tx - L.from) > .3; } }]); }
    else if (R.tut === 2 && R.t > 1) { const [, k, q] = R.o.foes[0]; R.tut = 3; spawn({ t: 'e', k, req: q, x: clamp(R.tx, -.5, .5), mid: 1 }, 27); R.foe = R.ents[R.ents.length - 1]; } // in the rider's own lane
    else if (R.tut === 3 && R.foe.z < 8.5) { const e = R.foe, w = D.KINDS[e.k].w + .16; R.tut = 4; say3([G.heart, { aim: hp }], [G.foe, { aim: () => { ent(e); me(); } }], [G.dodge, { way: () => (Math.abs(e.x) > .3 ? -e.x : R.x - e.x) < 0 ? -1 : 1, ok: () => Math.abs(R.tx - e.x) > w && Math.abs(R.x - e.x) > w }]); }
    else if (R.tut === 4) { const e = R.ents.find(q => q.t === 'pow' && !q.dead); if (!e || e.z > 10) return; const d = e.g[0].plus ? -1 : 1; R.tut = 5;
      say3([G.board, { aim: () => { ent(e); me(); } }], [G.side, { way: () => d, ok: () => R.x * d > .2 }]); }
    else if (R.tut === 5 && R.asked && R.end.z < 14) { const e = R.end; R.tut = 0; // the description comes with the note; then the cat's guess, and the ride goes on
      say3([G.wrong, { aim: me, clock: 1 }], [G.find, { aim: () => { ent(e); me(); }, card: wanted(R.o) }], [G.spot[e.ids.indexOf(R.o.cust)], { aim: () => { ent({ ...e, only: 1, ids: e.ids.map(id => id === R.o.cust && id) }); me(); } }]); }
  }
  function thirsty() { // level 9, shortly before its pump comes into sight: what the gauge means
    const p = R.ev.find(v => v.t === 'pump'); if (!p || p.s - R.dist > 72 || calling() || jobs().length || R.inv > 0) return; save.met.fuel = 1; persist(); const L = { fuel: 1, aim: lit() }; talk(['guide', D.GUIDE.thirst, 0, L], ['guide', D.GUIDE.pump, 0, L]);
  }
  function passing() { // the first time a vehicle comes up from behind, the cat explains it once
    const e = R.ents.find(q => q.t === 'over' && !q.dead && q.z > -1.7); if (!e || calling()) return; save.met.over = 1; persist();
    talk(['guide', D.GUIDE.over, 0, { aim: lit(e) }]);
  }
  function ramming() { // level 11: the first obstacle with a white number, up to level 10 all of them are red
    const e = R.ents.find(q => q.t === 'e' && !q.dead && q.z > 3 && q.z < 9 && !hurts(q) && seenAhead(q)); if (!e || calling() || R.way || R.inv > 0) return; save.met.white = 1; persist();
    talk(['guide', D.GUIDE.white, 0, { aim: lit(e) }]);
  }
  const lit = (...es) => () => { const n = tops.length; es.forEach(ent); R.hero(); power(...lives()); tops.splice(n).forEach(f => f()); }; // these and the rider, on top of the dark street
  function lights() { // the first traffic light, when the speed boards before it are close: what is coming, what the boards do, then the right side
    const e = R.ents.find(q => q.t === 'pad' && !q.dead && q.z < 9), l = R.ents.find(q => q.t === 'light' && !q.past); if (!e || !l || calling()) return; save.met.light = l.hid = 1; persist(); const G = D.GUIDE, d = e.fast ? 1 : -1;
    const big = () => { // the light larger, hanging right under the note, which would cover it on a phone; the real one is not drawn meanwhile
      const f = P(1.15, 0, l.z), top = P(1.15, 1.05, l.z)[1] - 2.8 * Math.max(half * f[2] * .15, 9), note = $('talk').querySelector('div'), low = note ? note.offsetTop + note.offsetHeight + 12 : 0, /* not its rectangle: it pops in */ n = tops.length;
      ctx.save(); ctx.translate(Math.min(f[0], cw - 100), Math.max(top, low)); ctx.scale(2.2, 2.2); ctx.translate(-f[0], -top); l.hid = 0; ent(l); tops.splice(n).forEach(q => q()); l.hid = 1; ctx.restore(); R.hero(); power(...lives());
    };
    talk(['guide', G.light, 0, { aim: big }], ['guide', G.pad, 0, { aim: () => { l.hid = 0; lit(e)(); } }], ['guide', G.hurry, 0, { aim: lit(e), clock: 1 }], ['guide', G.fast, 0, { way: () => d, ok: () => R.x * d > .2 }]);
  }
  function shade(aim) { ctx.fillStyle = 'rgba(40,16,12,.62)'; ctx.fillRect(-9, 0, cw + 18, ch); aim(); } // dark all over, then the things the lesson is about once more on top
  function meet(o) { // before the ride: only those not met yet
    if (o.all && o.all.length > 1 && !save.met.multi) { save.met.multi = 1; persist(); talk([o.crew[0], D.GUIDE.multi]); } // the first ride with several orders
    if (o.crew && !save.met.bonus) R.gift = 1; const fresh = (o.meet || []).filter(id => !save.met[id]), first = (o.meet || []).length > 1 && o.minus; if (first && (fresh.length === o.meet.length || !save.met.job && save.level <= o.n)) R.lesson = 1; if (!fresh.length) return; fresh.forEach(id => { save.met[id] = 1; }); persist();
    talk(...fresh.map(id => [id, D.CREW[id].hi]), ...(o.gossip && fresh.includes('chief') ? [['chief', D.GUIDE.gossip]] : []));
  }
  function lesson() { // the first job ever: stop in front of it and point at the right person, then explain the rest they need
    if (R.right && R.lesson < 3) { R.guide = R.guide || D.JOBS[R.did[0]].ok[0]; R.lesson = 3; R.restAt = R.t + 1.2; }
    else if (R.lesson === 1) { const e = waiting(); if (!e || e.t !== 'job' || !calling() || e.z > D.JOB.near - 1 && !tails(e)) return; const id = D.JOBS[e.k].ok[0]; R.lesson = 2; R.guide = id; talk([id, D.GUIDE.read], [id, D.GUIDE.call, id]); }
    else if (R.lesson === 3 && R.t > R.restAt) { R.lesson = 0; save.met.job = 1; persist(); talk([R.guide, D.GUIDE.rest]); } // only now is it learned: someone who quits before gets it again
  }
  function gift() { // the first roadside job ever: say that it is extra, let them try it, then warn about the rest. Where it may be bait nobody is pushed into it
    if (R.gift === 1) { const e = jobs().find(q => aside(q) && !q.id && q.z < D.JOB.near - 1); if (!e || !calling() || R.lesson) return; const id = D.JOBS[e.k].ok[0]; R.gift = 2; R.present = e; R.guide = id; save.met.bonus = 1; persist(); talk([id, D.GUIDE.bonus], ...(!R.o.bait && !away(id) && waiting() === e ? [[id, D.GUIDE.try, id]] : [])); }
    else if (R.gift === 2) { if (R.won) { R.gift = 3; R.restAt = R.t + 1.2; } else if (R.present.skip) R.gift = 0; }
    else if (R.t > R.restAt) { R.gift = 0; talk([R.guide, D.GUIDE.saved]); }
  }
  function offer() { // a side route or a junction comes into sight: a frame asks whether to take it and says what it gives, or which way to go. Nobody has to: it goes once the entrance is behind
    const e = calling() ? null : R.ents.find(q => (q.t === 'fork' && q.k !== 'fuel' || q.t === 'junc' && !q.open && !q.gave && !q.id) && !q.past && q.z > .1 && q.z < (q.t === 'junc' ? D.GATE.see : D.WAY.see)) || null; if (e === (R.offer || null)) return; R.offer = e; if (!e) return hush();
    if (e.t === 'junc') hint(`<b class="ask">${tr`Chọn lối nào?`}</b>`, 60); else { const w = D.WAYS[e.k]; hint(`<b class="ask">${e.k === 'up' ? tr`Lên cầu vượt không?` : tr`Vào hầm chui không?`}</b>${tr`+${D.WAY.heart} ❤️, sớm ${D.WAY.bonus} phút`}<span class="clues"><span>${w.but}</span></span>`, 60); } e.foot = $('hint').offsetTop + $('hint').offsetHeight; if (e.mull == null) { e.mull = ($('hint').textContent.trim().split(/\s+/).length + (e.t === 'junc' ? e.roads.map(q => D.ROADS[q.type].go).join(' ').split(/\s+/).length : 0)) / D.WAY.read + D.WAY.think; beep(440, .2, 'triangle', .05, 660); }
  }
  $('talk').addEventListener('click', () => { tap(); nextTalk(); });
  addEventListener('keydown', e => { if (queue.length && [' ', 'Enter'].includes(e.key)) { e.preventDefault(); nextTalk(); } });
  const wanted = o => tr`<b class="ask">VỊ KHÁCH CẦN GIAO</b>` + (o.gossip ? heard(R.tips) : clues(o)); // who to look for at the finish: habits only, never the name or the looks
  let hintT = 0;
  function hint(t, s = 2) { $('hint').innerHTML = icons(t); $('hint').classList.add('on'); const top = t.includes('class="ask"'); if (top) underHud(); $('hint').classList.toggle('top', top); clearTimeout(hintT); hintT = setTimeout(hush, s * 1000); }
  let memoT = 0;
  function memo(who, name, text, s = 3.4) { // somebody says something, framed as the helpers are, while the ride goes on; it leaves by itself
    underHud(); $('memo').innerHTML = framed(who, name, text); $('memo').classList.add('on'); clearTimeout(memoT); memoT = setTimeout(() => $('memo').classList.remove('on'), s * 1000);
  }
  function hush() { $('hint').classList.remove('on'); }

  const murmur = (e, t, d) => { if (!R.bubbles.length && Math.random() < .35) say(e, t, d); }; // small talk from the street: now and then, one at a time
  const say = (e, t, d = 1.9) => { if (R.bubbles.length < 2 && !(e.t === 'e' && R.ents.some(g => (g.t === 'gate' || g.t === 'pow' || g.t === 'job' || g.t === 'wall') && g.z > 0 && g.z < 24))) R.bubbles.push({ e, t, d }); };
  // Floating words and amounts, always in capitals, white with a dark outline like the hearts; \n starts a new line. Near the rider: over the hearts, never on the head
  const pop = (t, x, z, y = .5) => R.fx.push({ t, x, z, y: z < 2 ? Math.max(.95, y) : y, a: 0 });
  // The motion of FarmOnline (hud.gd there): amounts pop in a little too big, rise ever more slowly and fade; minutes won wait a moment, fly along a bend to the deadline, which jumps and counts up as they land
  const FLY = { pop: .14, set: .08, hold: .55, go: .75, drop: .45, count: .22, rise: 46, life: 1.3 }, popIn = a => a < FLY.pop ? 1.15 * (1 - (1 - a / FLY.pop) ** 3) : a < FLY.pop + FLY.set ? 1.15 - .15 * (a - FLY.pop) / FLY.set : 1, risen = a => FLY.rise * (1 - (1 - Math.min(1, a / FLY.life)) ** 2);
  let gains = [];
  // hearts won: the amount pops up, then drops into the rider's own number, which counts up once it is there. Hearts lost are only a pop above it
  const wonHearts = (n, z = 0, y = .95) => R.fx.push({ t: `+${n} ❤️`, x: R.x, z, y: Math.max(.95, y), a: 0, n, end: FLY.pop + FLY.set + FLY.hold + FLY.drop });
  const dueAt = () => R.o.time + R.extra - gains.reduce((q, g) => q + g.n, 0); // the deadline without the minutes still on their way
  function gain(n, lift = 0) { // n minutes more, starting over the rider; lift: a line higher, in pixels
    R.extra += n; const el = document.createElement('b'), p = P(R.x, .95, 0); el.className = 'gain'; el.textContent = tr`+${n} phút`.toUpperCase(); el.style.opacity = 0; $('ride').append(el); gains.push({ r: R, n, el, a: 0, x: clamp(p[0], 70, cw - 70), y: Math.max(p[1] - lift - 8, under() || SLOT + 20) });
  }
  function flyGains(dt) { // on real time
    gains = gains.filter(g => g.r === R && R.state !== 'home' || g.el.remove()); if (!['ride', 'over'].includes(R.state)) return;
    const to = $('time').lastElementChild, box = $('ride').getBoundingClientRect(), wait = FLY.pop + FLY.set + FLY.hold;
    gains = gains.filter(g => {
      g.a += dt; const k = clamp((g.a - wait) / (reduce ? .01 : FLY.go), 0, 1), e = (1 - Math.cos(Math.PI * k)) / 2, y0 = g.y - risen(Math.min(g.a, wait)), q = to.getBoundingClientRect(), X = ((q.left + q.right) / 2 - box.left) / SEEN, Y = (q.top + q.height * .68 - box.top) / SEEN, bx = lerp(g.x, X, .1), by = Y + (y0 - Y) * .1;
      g.el.style.opacity = 1; g.el.style.transform = `translate(${lerp(lerp(g.x, bx, e), lerp(bx, X, e), e)}px,${lerp(lerp(y0, by, e), lerp(by, Y, e), e)}px) translate(-50%,-50%) scale(${popIn(g.a)})`;
      if (k < 1) return true; g.el.remove(); R.due = R.due == null ? dueAt() : R.due; R.tick = 1 / FLY.count; R.jump = .3; beep(880, .14, 'triangle', .05, 1320); return false;
    });
    const goal = dueAt(); if (R.due == null || R.due > goal || !R.tick) R.due = goal; else if (R.due < goal) { R.due = Math.min(goal, R.due + dt * R.tick); hudAt = 0; if (R.due === goal) R.tick = 0; } // counted one by one
    if (R.jump > 0) { R.jump -= dt; hudAt = 0; }
    // the rider's own hearts count too, and are a little bigger meanwhile
    const own = R.pow - R.fx.reduce((q, f) => q + (f.n || 0), 0); if (R.shown == null || R.leg !== R.shownLeg) { R.shown = R.from = own; R.shownLeg = R.leg; } if (R.from !== own) { R.from = own; R.rate = Math.abs(own - R.shown) / (own > R.shown ? .55 : .3); } if (R.shown !== own) R.shown = R.shown < own ? Math.min(own, R.shown + R.rate * dt) : Math.max(own, R.shown - R.rate * dt);
  }
  // ---------- effects: chunky cartoon shapes with the same dark outline as the drawings ----------
  // puff(where, how many, look): s = shape, c = colours, v = how far they fly, up = lift, g = gravity, life in seconds, r = size, me = stays with the rider
  const STAR = ['#ffcf33', '#ffcf33', '#ff8f2e'], PARTY = ['#ffcf33', '#54cf7a', '#4aa8ff', '#ff5a8a', '#fff'];
  function puff(x, y, z, n, o = {}) {
    if (reduce) return; const q = { s: 'star', c: STAR, v: .9, up: 1.1, g: 2.4, life: .7, r: .07, ...o }, m = Math.random;
    for (let i = 0; i < n && R.px.length < 170; i++) { const a = m() * TAU, v = q.v * (.4 + m() * .8); R.px.push({ s: q.s, me: q.me, ahead: q.both && i % 2, thick: q.thick, x: x + (q.w || 0) * (m() - .5), y, z, vx: Math.cos(a) * v + (q.dx || 0), vy: q.up * (.5 + m() * .8), g: q.g, a: 0, life: q.life * (.7 + m() * .5), r: q.r * (.7 + m() * .6), c: q.c[Math.floor(m() * q.c.length)], rot: m() * TAU, spin: (m() - .5) * (q.s === 'feather' || q.s === 'leaf' ? 5 : 12), v2: m() < .35 }); }
  }
  const glow = (c, a = .55) => { R.glow = { c, a }; }, ring = (x, y, z, c, me) => { if (!reduce) R.px.push({ s: 'ring', me, x, y, z, vx: 0, vy: 0, g: 0, a: 0, life: .45, r: .5, c, rot: 0, spin: 0 }); };
  function stepPx(dt) { // runs on real time, so the last ones still fall after the finish
    flyGains(dt);
    if (R.state !== 'ride' && R.state !== 'over') return; const go = R.state === 'ride' ? R.sp || 0 : 0;
    for (const p of R.px) { p.a += dt; p.x += p.vx * dt; p.y = Math.max(.01, p.y + p.vy * dt); p.vy -= p.g * dt; p.rot += p.spin * dt; if (!p.me) p.z -= go * dt; }
    R.px = R.px.filter(p => p.a < p.life && p.z > -3); if (R.glow && (R.glow.a -= dt * .9) <= 0) R.glow = null;
    if (reduce) return; const aim = R.state === 'ride' ? clamp((go / (R.top || V) - 1.1) / .6, 0, 1) * Math.min(1, R.tempo) : 0; R.rush = (R.rush || 0) + (aim - (R.rush || 0)) * Math.min(1, dt * (aim > (R.rush || 0) ? 6 : 3)); R.breeze = (R.breeze || 0) + ((R.state === 'ride' ? .35 * clamp(go / V, 0, 1) * Math.min(1, R.tempo) : 0) - (R.breeze || 0)) * Math.min(1, dt * 4); /* the lines at the edges of the screen show at an ordinary pace too, only fainter */ // how fast it feels, 0 to 1: drives every speed effect. Calm while choosing a helper
    if (R.state !== 'ride' || R.way && R.way.k === 'down') return;
    if (aim > .3 && !R.fast) { R.fast = 1; ring(R.x, .25, 0, '#fff', 1); puff(R.x, .06, -.2, 9, { s: 'dust', c: ['#efe9dc', '#fff'], v: .9, up: .5, g: .4, life: .5, r: .09 }); } else if (aim < .1) R.fast = 0; // the kick when it takes off
    if (R.rush > .2 && (R.wake = (R.wake || 0) - dt) <= 0) { R.wake = .09 - .05 * R.rush; const s = Math.random() < .5 ? -1 : 1; R.px.push({ s: 'wind', x: R.x + s * (.2 + Math.random() * .12), y: .12 + Math.random() * .5, z: 1.4, vx: s * .25, vy: 0, g: 0, a: 0, life: .34, r: 1, c: '#fff', rot: 0, spin: 0 }); } // air parting around the rider
    if (R.scrape > 0) puff(R.x + Math.sign(R.x) * .1, .12, .1, 1, { s: 'line', me: 1, v: .5, up: .9, life: .3, r: .05, dx: -Math.sign(R.x) * .7 }); // sparks along the wall
    if ((R.dust = (R.dust || 0) - dt) <= 0 && go > 1) { const fast = quick(), turning = Math.abs(R.bend) > .5; R.dust = fast ? .035 : .08; if (fast) puff(R.x - R.bend * .03, .05, -.2, 1, { s: 'flame', c: ['#ff8f2e', '#ffb02e', '#e8352c'], v: .18, up: -.25, g: .6, life: .26, r: .055 });
      if (turning) R.px.push({ s: 'skid', x: R.x, y: .01, z: -.2, vx: 0, vy: 0, g: 0, a: 0, life: .8, r: 1, rot: 0, spin: 0 }); } // tyre marks in a corner
    if (R.o.time + R.extra - R.clk < D.HURRY && (R.sweat = (R.sweat || 0) - dt) <= 0) { R.sweat = .32; for (const s of [-1, 1]) puff(R.x + s * .15, .5, 0, 1, { s: 'drop', me: 1, c: ['#a8dcff'], v: .15, dx: s * .5, up: .8, g: 2.6, life: .5, r: .035 }); } // sweating over the deadline
  }
  const fumes = (n, r) => puff(R.x, .14, 0, n, { s: 'dust', me: 1, thick: 1, c: ['#f0f3f8', '#dde2ea', '#c3c9d4'], w: .7, v: .55, up: .75, g: .3, life: 1.1, r }); // thick smoke all round the rider: a crash, the wrong person
  const twinkle = () => { for (const y of [.08, .19, .3, .41]) puff(R.x, y, 0, 4, { s: 'glint', me: 1, both: 1, w: .56, v: .1, up: .1, g: 0, r: .052, life: .8 }); }; // golden twinkles all round the rider, the shield's: something done neatly
  const quick = () => R.sp > R.top * 1.2 && !R.stuck;
  // What flies off each thing on the road: [shape, colours]; and what each helper works with
  const BITS = { guide: ['feather', ['#2b2b30', '#fff']], mcat: ['feather', ['#ffa877', '#fff']], kitty: ['feather', ['#ffa877', '#fff']], chick: ['feather', ['#fff', '#ffcf33']], calf: ['feather', ['#fff', '#b9bcc4']], haggle: ['leaf', ['#54cf7a', '#ffcf33']], pyramid: ['chip', ['#ffcf33', '#b57bee']], tourist: ['chip', ['#fff', '#54cf7a']], armgate: ['nut', ['#aeb8c6', '#e8352c']], robodog: ['nut', ['#aeb8c6', '#58e6ff']], atm: ['chip', ['#54cf7a', '#fff']], buffCart: ['nut', ['#aeb8c6', '#a8703d']], ambulance: ['nut', ['#aeb8c6', '#e8352c']], pigs: ['leaf', ['#ff9db8', '#54cf7a']], monkey: ['leaf', ['#ffcf33', '#54cf7a']], catCar: ['feather', ['#fff', '#ffb05a']], safe: ['chip', ['#aeb8c6', '#ffcf33']], fridge: ['chip', ['#dff1fb', '#aeb8c6']], wardrobe: ['chip', ['#a8703d', '#e9c38c']], racers: ['nut', ['#aeb8c6', '#7a3ff2']], fakeFaint: ['chip', ['#ffcf33', '#fff']], chess: ['chip', ['#e8352c', '#e9c38c']], land: ['chip', ['#d9a566', '#54cf7a']], trash: ['drop', ['#ff8f2e', '#ffcf33']], candles: ['drop', ['#ffcf33', '#ff8fb3']], scrape: ['drop', ['#a8dcff', '#fff']], boxer: ['drop', ['#a8dcff', '#ffcf33']], nephew: ['chip', ['#20242e', '#ffcf33']], rumour: ['note', ['#ff5a8a', '#b57bee']], swoon: ['drop', ['#a8dcff', '#ff8fb3']], evict: ['chip', ['#a8703d', '#5b7fd1']], bill: ['chip', ['#fff', '#54cf7a']], jealous: ['chip', ['#ff4d6d', '#fff']], clash: ['chip', ['#4aa8ff', '#ffcf33']], thief: ['bone', ['#fff', '#f4ead2']], wedding: ['chip', PARTY], bride: ['leaf', ['#ff8fb3', '#e8352c']], karaoke: ['note', ['#ff4d6d', '#ffcf33']], bbq: ['drop', ['#ff8f2e', '#ffcf33']], wire: ['drop', ['#ffcf33', '#fff1b8']], bees: ['drop', ['#ffcf33', '#fff']], drunk: ['drop', ['#ffcf33', '#fff1b8']], faint: ['drop', ['#a8dcff', '#fff']], dev: ['nut', ['#58e6ff', '#aeb8c6']], bot: ['nut', ['#aeb8c6', '#4aa8ff']], chicken: ['feather', ['#fff', '#ffcf33']], cat: ['feather', ['#fff', '#f3cfba']], dog: ['feather', ['#2b2b30', '#fff']], stools: ['chip', ['#e8352c', '#4a7fd0']], walker: ['note', ['#ff8fb3', '#7cc7f0']], dancer: ['note', ['#ffcf33', '#58e6ff']], aunties: ['note', ['#ff5a8a', '#b57bee']], ninja: ['leaf', ['#ff8fb5', '#54cf7a']], balloon: ['chip', PARTY], cart: ['crumb', ['#e0a04a', '#f3c97a']], dump: ['leaf', ['#7a4a2a', '#3c4048']], barrier: ['chip', ['#cf6b66', '#fff']], buffalo: ['leaf', ['#54cf7a', '#9bd45a']], quarrel: ['chip', ['#ffcf33', '#ff8f2e']], vending: ['nut', ['#aeb8c6', '#54cf7a']], kittens: ['feather', ['#fff', '#ffb05a']], boxes: ['chip', ['#d9a566', '#f0cf96']], pipe: ['drop', ['#8fd3ff', '#4aa8ff']], papers: ['chip', ['#fff', '#4a7fd0', '#ffcf33']], client: ['note', ['#ff5a4a', '#ffcf33']], laptop: ['chip', ['#58e6ff', '#54cf7a']], cow: ['feather', ['#fff', '#b9bcc4']], goose: ['feather', ['#fff', '#e4ebf3']], candy: ['note', ['#ff5a8a', '#ffcf33']], deadCar: ['nut', ['#aeb8c6', '#e2574c']], deadBus: ['nut', ['#aeb8c6', '#ffd84a']], badBot: ['nut', ['#aeb8c6', '#ffcf33']], rock: ['chip', ['#8f98a8', '#b7bfcc']], tree: ['leaf', ['#54b04a', '#a8703d']], signGap: ['chip', ['#c98a4b', '#e0b070']], signFlood: ['drop', ['#4aa8ff', '#a8dcff']] };
  const CREWFX = { me: ['star', ['#58e6ff', '#ffcf33']], curl: ['note', ['#ff5a8a', '#ffcf33']], tank: ['nut', ['#aeb8c6', '#ffcf33']], non: ['leaf', ['#54cf7a', '#9bd45a']], gym: ['drop', ['#a8dcff', '#fff']], police: ['chip', ['#ffcf33', '#e8352c']], chief: ['note', ['#ff8c42', '#fff']], fire: ['drop', ['#7cc8ff', '#d8f1ff']], nurse: ['leaf', ['#ff8fb3', '#fff']] };
  const bits = (b, x, y, z, n, o) => { if (b) puff(x, y, z, n, { s: b[0], c: b[1], r: .075, v: .9, up: 1.5, g: 2.6, life: .95, ...o }); };
  const bam = (x, y, z, r, c, me) => { if (!reduce) R.px.push({ s: 'bam', me, x, y, z, vx: 0, vy: 0, g: 0, a: 0, life: .34, r, c, rot: Math.random() * .6 - .3, spin: 0 }); };
  const spiky = (n, a, b) => { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const t = i * Math.PI / n, l = i % 2 ? b : a; ctx.lineTo(Math.sin(t) * l, -Math.cos(t) * l); } ctx.closePath(); };
  const inked = () => { ctx.stroke(); ctx.fill(); }, dot = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }, SHINE = 'rgba(255,255,255,.75)', SHADE = 'rgba(32,36,46,.2)';
  const SHAPES = { // r = size on screen, p = the particle, k = how far through its life
    star(r, p) { const im = tinted(p.c), z = r * 2; if (im) ctx.drawImage(im, -z / 2, -z / 2, z, z * im.height / im.width); }, // the UI kit's star
    dust(r, p, k) { cloud(0, 0, r * (.6 + k * .7), p.rot); }, // the same soft puff as the exhaust: no outline, growing as it fades
    conf(r, p) { const f = Math.cos(p.rot * 1.7); if (p.v2) { ctx.strokeStyle = p.c; ctx.lineWidth = r * .42; ctx.beginPath(); for (let i = 0; i < 9; i++) ctx.lineTo((i / 4 - 1) * r * 1.3, Math.sin(i * 1.5 + p.rot) * r * .4); return ctx.stroke(); } ctx.fillRect(-r * .75, -r * .45 * Math.abs(f), r * 1.5, r * .9 * Math.abs(f) + 1); if (f < 0) { ctx.fillStyle = SHADE; ctx.fillRect(-r * .75, -r * .45 * -f, r * 1.5, r * .9 * -f + 1); } },
    line(r, p) { ctx.strokeStyle = '#702038'; ctx.fillStyle = p.c === STAR[2] ? '#ffae5c' : '#ffdc88'; ctx.beginPath(); ctx.moveTo(r * 1.2, 0); ctx.lineTo(0, r * .3); ctx.lineTo(-r * 1.6, 0); ctx.lineTo(0, -r * .3); ctx.closePath(); inked(); }, // a spark, in the colours and the outline of the kit's star
    flame(r, p) { // three tongues round a yellow heart
      for (const [c, q] of [[p.c, 1.25], ['#ffe27a', .65]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-r * .75 * q, r * .2 * q); [[-.62, -.75, -.32, -.25], [.05, -1.45, .32, -.3], [.66, -.85, .75, .2]].forEach(([x, y, a, b]) => { ctx.quadraticCurveTo(x * r * q - r * .12 * q, y * r * .4 * q, x * r * q, y * r * q); ctx.quadraticCurveTo(x * r * q + r * .12 * q, y * r * .5 * q, a * r * q, b * r * q); }); ctx.quadraticCurveTo(r * .7 * q, r * .85 * q, 0, r * .85 * q); ctx.quadraticCurveTo(-r * .7 * q, r * .85 * q, -r * .75 * q, r * .2 * q); ctx.fill(); } },
    drop(r) { ctx.beginPath(); ctx.moveTo(0, -r * 1.2); ctx.quadraticCurveTo(r * 1.1, r * .3, 0, r * .8); ctx.quadraticCurveTo(-r * 1.1, r * .3, 0, -r * 1.2); inked(); dot(-r * .15, r * .25, r * .16, SHINE); },
    feather(r) { ctx.beginPath(); ctx.moveTo(-r * 1.2, 0); ctx.quadraticCurveTo(-r * .2, -r * .8, r * 1.1, 0); ctx.quadraticCurveTo(-r * .2, r * .8, -r * 1.2, 0); inked(); ctx.lineWidth *= .6; ctx.beginPath(); ctx.moveTo(-r * 1.6, 0); ctx.lineTo(r * .6, 0); ctx.moveTo(0, 0); ctx.lineTo(-r * .3, -r * .35); ctx.moveTo(r * .35, 0); ctx.lineTo(r * .05, r * .3); ctx.stroke(); },
    leaf(r) { ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r, r, 0); ctx.quadraticCurveTo(0, r, -r, 0); inked(); ctx.lineWidth *= .6; ctx.beginPath(); ctx.moveTo(-r * 1.4, 0); ctx.lineTo(r * .6, 0); ctx.stroke(); },
    chip(r) { ctx.beginPath(); ctx.moveTo(-r, -r * .35); ctx.lineTo(r * .7, -r * .5); ctx.lineTo(r, r * .25); ctx.lineTo(-r * .6, r * .5); ctx.closePath(); inked(); ctx.fillStyle = SHADE; ctx.beginPath(); ctx.moveTo(-r * .8, r * .1); ctx.lineTo(r, r * .05); ctx.lineTo(r, r * .25); ctx.lineTo(-r * .6, r * .5); ctx.fill(); },
    crumb(r) { ctx.beginPath(); ctx.ellipse(0, 0, r, r * .62, 0, 0, TAU); inked(); ctx.lineWidth *= .7; ctx.beginPath(); for (const x of [-.4, .05, .5]) { ctx.moveTo((x - .12) * r, r * .22); ctx.lineTo((x + .1) * r, -r * .25); } ctx.stroke(); },
    nut(r) { ctx.beginPath(); for (let i = 0; i < 6; i++) ctx.lineTo(Math.cos(i * TAU / 6) * r, Math.sin(i * TAU / 6) * r); ctx.closePath(); inked(); dot(0, 0, r * .4, '#20242e'); dot(-r * .5, -r * .45, r * .16, SHINE); },
    bone(r) { ctx.beginPath(); for (const [x, y] of [[-.8, -.3], [-.8, .3], [.8, -.3], [.8, .3]]) { ctx.moveTo((x + .36) * r, y * r); ctx.arc(x * r, y * r, r * .36, 0, TAU); } ctx.rect(-r * .8, -r * .24, r * 1.6, r * .48); inked(); },
    note(r) { const w = ctx.lineWidth; for (const [c, l] of [[ctx.strokeStyle, w * 1.6 + r * .2], [ctx.fillStyle, r * .2]]) { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(r * .1, r * .6); ctx.lineTo(r * .1, -r); ctx.quadraticCurveTo(r * .3, -r * .5, r * .8, -r * .45); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-r * .25, r * .62, r * .3, r * .2, -.3, 0, TAU); ctx.stroke(); } ctx.fill(); },
    glint(r, p, k) { glint(0, 0, r * Math.sin(Math.PI * Math.min(1, k * 1.15)) * (p.v2 ? 1.35 : .9)); }, // blinks up and goes out
    shard(r) { // a splinter of the golden shield, in the same light as guard()
      ctx.beginPath(); ctx.moveTo(-r * .8, r * .5); ctx.lineTo(r * .1, -r); ctx.lineTo(r * .8, r * .6); ctx.closePath(); ctx.globalAlpha *= .8; goldLight(r / .11); },
    glass(r) { ctx.beginPath(); ctx.moveTo(-r * .8, r * .5); ctx.lineTo(0, -r); ctx.lineTo(r * .8, r * .6); ctx.closePath(); inked(); ctx.fillStyle = SHINE; ctx.beginPath(); ctx.moveTo(-r * .45, r * .35); ctx.lineTo(0, -r * .6); ctx.lineTo(-r * .05, r * .4); ctx.fill(); },
    heart(r, p) { icon('❤️', 0, 0, r); ctx.lineWidth = Math.max(1.5, r * .16); ctx.beginPath(); ctx.moveTo(0, -r * .5); ctx.lineTo(-r * .2, -r * .15); ctx.lineTo(r * .18, r * .1); ctx.lineTo(-r * .05, r * .6); ctx.stroke(); }, // a cracked heart
    bam(r, p) { spiky(11, r, r * .62); inked(); ctx.fillStyle = '#ffe27a'; spiky(11, r * .72, r * .46); ctx.fill(); ctx.fillStyle = '#fff'; spiky(9, r * .42, r * .27); ctx.fill(); },
    ring(r, p, k) { for (const [c, w] of [['#20242e', 5], [p.c, 0]]) { if (w && p.me) continue; /* the rider's own is faint, no outline */ ctx.strokeStyle = c; ctx.lineWidth = Math.max(2, r * .16 * (1 - k)) + w; ctx.beginPath(); ctx.ellipse(0, 0, r, r * .7, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; ctx.moveTo(Math.cos(a) * r * 1.16, Math.sin(a) * r * .82); ctx.lineTo(Math.cos(a) * r * (1.42 - k * .2), Math.sin(a) * r * (1 - k * .14)); } ctx.stroke(); } },
  };
  const UPRIGHT = { glint: 1, dust: 1, ring: 1, flame: 1, heart: 1, drop: 1 }, FADES = { ring: 1 };
  function drawPx() { // as [z, draw] pairs among everything on the street. What happens at the rider goes behind them and flies out from there, so that it never covers the face or the helmet; only what is already past them (z < -.15) and low enough, or off to the side, is in front. bam: behind what was hit, too
    const all = [];
    for (const p of R.px) {
      const f = () => { ctx.lineJoin = ctx.lineCap = 'round'; const q = P(p.x, p.y, p.z), k = p.a / p.life; if (q[5] < -4) return;
        if (p.s === 'wind') { const t = P(p.x - p.vx * .12, p.y, p.z + 1.1 + R.rush); ctx.strokeStyle = '#fff'; ctx.globalAlpha = .7 * Math.sin(Math.PI * k); ctx.lineWidth = Math.max(1.5, .014 * half * q[2]); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(t[0], t[1]); ctx.stroke(); ctx.globalAlpha = 1; return; }
        if (p.s === 'skid') { const t = P(p.x, .01, p.z + .5); ctx.strokeStyle = '#20242e'; ctx.globalAlpha = .4 * (1 - k); ctx.lineWidth = Math.max(1.5, .035 * half * q[2]); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(t[0], t[1]); ctx.stroke(); ctx.globalAlpha = 1; return; }
        const r = p.r * half * q[2] * (p.s === 'ring' ? .3 + k : p.s === 'dust' ? 1 : p.s === 'bam' ? Math.min(1, .45 + k * 2.4) * (k > .7 ? (1 - k) / .3 : 1) : 1 - k * k * k * .8); if (r < 1) return;
        ctx.save(); ctx.translate(q[0], q[1]); ctx.globalAlpha = p.s === 'dust' ? p.thick ? .92 * Math.min(1, (1 - k) * 1.6) * Math.min(1, k * 10) : .75 * (1 - k) * Math.min(1, k * 8) : FADES[p.s] ? (1 - k) * (p.me ? .5 : 1) : Math.min(1, (1 - k) * 5); ctx.fillStyle = p.c; ctx.strokeStyle = '#20242e'; ctx.lineWidth = clamp(r * .26, 1.5, 5);
        ctx.rotate(p.s === 'line' ? Math.atan2(-p.vy, p.vx) : p.s === 'note' ? Math.sin(p.rot) * .4 : p.s === 'flame' ? Math.PI : UPRIGHT[p.s] ? 0 : p.rot); SHAPES[p.s](r, p, k); ctx.restore(); };
      const g = p.me ? onDeck(f) : f; all.push({ z: p.ahead ? -3.58 : p.s === 'bam' ? Math.max(0, p.z) + .1 : p.z < -.15 && (p.y + p.r < .26 || Math.abs(p.x - R.x) > .24 + p.r) ? p.z : Math.max(.05, p.z - .1), f: g });
    }
    return all;
  }
  // dizzy after a crash: three small stars of the UI kit going round the helmet. Drawn in two halves, so that they pass behind the head and come round in front
  const kitPic = k => { const im = new Image(); im.src = (/url\("?([^")]+)/.exec(getComputedStyle(document.documentElement).getPropertyValue(k)) || [])[1] || ''; return im; }, KSTAR = kitPic('--k-star'), KARROW = kitPic('--k-arrow'), KPILL = kitPic('--k-pill'), dyed = {};
  function tinted(c) { // the kit's star in another colour, its shading and outline kept
    if (!KSTAR.naturalWidth) return null; if (dyed[c]) return dyed[c]; const v = document.createElement('canvas'), g = v.getContext('2d'); v.width = KSTAR.naturalWidth; v.height = KSTAR.naturalHeight; g.drawImage(KSTAR, 0, 0);
    if (c !== STAR[0]) { g.globalCompositeOperation = c === STAR[2] ? 'multiply' : 'color'; g.fillStyle = c === STAR[2] ? '#ffb27a' : c; g.fillRect(0, 0, v.width, v.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(KSTAR, 0, 0); } return dyed[c] = v;
  }
  const clearOf = (w, z) => w * (KARROW.naturalHeight / KARROW.naturalWidth + .3 || 1) + z * .55; // how far over the tip of a `pointer` words of size z have to stand, so that it never touches them, not even at the top of a hop
  function arrowPic(on) { // the kit's triangle, yellow when it marks the way being taken
    const im = KARROW; if (!on) return im;
    if (!dyed.arrow) { const v = dyed.arrow = document.createElement('canvas'), g = v.getContext('2d'); v.width = im.naturalWidth; v.height = im.naturalHeight; g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ffcb2e'; g.fillRect(0, 0, v.width, v.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); }
    return dyed.arrow;
  }
  function wayArrow(x, foot, w, dir, on) { // the same triangle pointing left (-1), ahead (0) or right (1), standing on `foot`. It hops the way it points, never towards the board below it; yellow for the way being taken
    const im = KARROW; if (!im.naturalWidth) return; const h = w * im.naturalHeight / im.naturalWidth, hop = reduce ? 0 : Math.abs(Math.sin(performance.now() / 230)) * w * .22;
    ctx.save(); ctx.translate(x + dir * hop, foot - (dir ? w : h) / 2 - (dir ? 0 : hop)); ctx.rotate(dir ? -dir * Math.PI / 2 : Math.PI); ctx.drawImage(arrowPic(on), -w / 2, -h / 2, w, h); ctx.restore();
  }
  function pointer(x, y, w, on) { // the kit's triangle, its tip at y, hopping up and down by the real clock
    if (!KARROW.naturalWidth) return; const h = w * KARROW.naturalHeight / KARROW.naturalWidth, hop = reduce ? 0 : Math.abs(Math.sin(performance.now() / 230)) * w * .3; ctx.drawImage(arrowPic(on), x - w / 2, y - h - hop, w, h);
  }
  function daze(front) {
    if (R.state !== 'ride' || !(R.dizzy > R.t) || reduce || !KSTAR.naturalWidth) return; const im = A.img[heroPic()], p = P(R.x, 0, 0), w = .35 * half * p[2], top = p[1] - heroW() * half * p[2] * im.naturalHeight / im.naturalWidth, fade = Math.min(1, (R.dizzy - R.t) * 4);
    for (let i = 0; i < 3; i++) { const a = R.t * 5 + i * TAU / 3, d = Math.sin(a); if (d > 0 !== front) continue; const z = w * (.2 + .045 * d); ctx.save(); ctx.globalAlpha = fade * (front ? 1 : .85); ctx.translate(p[0] + Math.cos(a) * w * .56, top + w * (.2 + .13 * d)); ctx.rotate(Math.sin(a * 2) * .25); ctx.drawImage(KSTAR, -z / 2, -z / 2, z, z); ctx.restore(); }
  }
  // the helmet's shield, after BombermanParty's: four golden shields of light turning round the rider, with small twinkles. Those in front stay below the head
  function glint(x, y, z) { ctx.fillStyle = '#ffe88a'; ctx.beginPath(); for (let q = 0; q < 8; q++) { const l = q % 2 ? z * .28 : z, b = q * TAU / 8; ctx.lineTo(x + Math.sin(b) * l, y - Math.cos(b) * l); } ctx.fill(); } // a golden twinkle with four points
  function goldLight(u) { ctx.fillStyle = 'rgba(255,170,30,.16)'; ctx.fill(); for (const [c, l] of [['rgba(255,150,10,.22)', .036], ['rgba(255,200,70,.7)', .016], ['#fff1b0', .006]]) { ctx.strokeStyle = c; ctx.lineWidth = u * l; ctx.stroke(); } } // fills and edges a path in golden light. u: how big one metre is
  function guard(front) {
    if (!R.shield) return; const p = P(R.x, 0, 0), u = half * p[2], T0 = reduce ? .4 : performance.now() / 1000;
    for (let i = 0; i < 4; i++) {
      const a = T0 * 2.97 + i * TAU / 4, d = Math.cos(a); if (d > 0 !== front) continue; const w = u * .115 * Math.max(.12, Math.abs(d)), h = u * .145, x = p[0] + Math.sin(a) * u * .27, y = p[1] - u * (front ? .2 : .27);
      ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-w, -h * .78); ctx.quadraticCurveTo(-w * .45, -h * .84, 0, -h); ctx.quadraticCurveTo(w * .45, -h * .84, w, -h * .78); ctx.lineTo(w, -h * .1); ctx.quadraticCurveTo(w * .9, h * .62, 0, h); ctx.quadraticCurveTo(-w * .9, h * .62, -w, -h * .1); ctx.closePath();
      ctx.globalAlpha = front ? .6 : .45; goldLight(u); ctx.restore();
    }
    for (let i = 0; i < 4; i++) { if (i % 2 === (front ? 1 : 0)) continue; const c = T0 * 1.25 + i * .27, k = c % 1, n = Math.floor(c) * 7 + i * 13, z = u * .05 * Math.sin(k * Math.PI), x = p[0] + Math.sin(n * 2.4) * u * .34, y = p[1] - u * (.12 + .5 * Math.abs(Math.sin(n * 1.7)) + k * .08); glint(x, y, z); }
  }
  function drawScreenFx() { // speed lines, and the glow around the edge: green for a good pick, red for a bad one, a red heartbeat when the deadline is close
    const gust = Math.max(R.rush || 0, R.breeze || 0); if (R.state === 'ride' && gust > .04 && !reduce) { ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; const X = cw / 2, Y = hy + 20, me = P(R.x, 0, 0); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + .2, k = (R.t * 2.6 + i * .37) % 1, l = cw * (.36 + k * .42), e = l + cw * .15; if (Math.sin(a) < -.75 || [0, .5, 1].some(q => { const m = l + (e - l) * q; return Math.abs(X + Math.cos(a) * m - me[0]) < .26 * half * me[2] && Y + Math.sin(a) * m * 1.3 > me[1] - .75 * half * me[2]; })) continue; /* none across the rider */ ctx.globalAlpha = (.1 + .75 * gust) * Math.min(1, gust * 5) * Math.sin(k * Math.PI); ctx.lineWidth = 2 + k * (2 + 3.5 * gust); ctx.beginPath(); ctx.moveTo(X + Math.cos(a) * l, Y + Math.sin(a) * l * 1.3); ctx.lineTo(X + Math.cos(a) * e, Y + Math.sin(a) * e * 1.3); ctx.stroke(); } ctx.globalAlpha = 1; }
    const left = R.o.time + R.extra - R.clk, near = R.state === 'ride' && left < D.HURRY ? (1 - Math.max(0, left) / D.HURRY) * .5 + .12 : 0, beat = near * (reduce ? .7 : .55 + .45 * Math.pow(Math.abs(Math.sin(R.t * (left < 4 ? 5 : 3))), 3));
    const edge = (c, a) => { const g = ctx.createRadialGradient(cw / 2, ch * .5, ch * .3, cw / 2, ch * .5, ch * .66); g.addColorStop(0, c + '00'); g.addColorStop(1, c + Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0')); ctx.fillStyle = g; ctx.fillRect(-9, 0, cw + 18, ch); };
    if (R.dark > 0 && R.state === 'ride') { // power cut: the headlight's cone is all there is
      const k = Math.min(1, R.dark * 3, (D.SKILLS.dark.last - R.dark) * 4), p = P(R.x, .2, 0), q = P(R.x * .6, .1, 9), g = ctx.createRadialGradient(p[0], (p[1] + q[1]) / 2, cw * .13, p[0], (p[1] + q[1]) / 2, cw * .5); g.addColorStop(0, 'rgba(8,10,28,0)'); g.addColorStop(1, `rgba(8,10,28,${.95 * k})`); ctx.fillStyle = g; ctx.fillRect(-9, 0, cw + 18, ch); }
    if (R.frozen > 0) { // everything under ice, frost growing in from the edges
      ctx.fillStyle = 'rgba(150,215,255,.3)'; ctx.fillRect(-9, 0, cw + 18, ch); edge('#e8f8ff', .95); const s = cw * .16, y = ch * .36; ctx.save(); ctx.translate(cw / 2, y); ctx.lineCap = 'round';
      for (const [c, w] of [['#5cb3e8', 13], ['#fff', 7]]) { ctx.strokeStyle = c; ctx.lineWidth = w; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s); ctx.moveTo(-s * .24, -s * .86); ctx.lineTo(0, -s * .62); ctx.lineTo(s * .24, -s * .86); ctx.stroke(); ctx.rotate(TAU / 6); } } ctx.restore(); }
    if (beat > 0) edge('#e8352c', beat); if (R.glow) edge(R.glow.c, R.glow.a);
  }
  const OUCH = () => [tr`Không sao... chắc vậy!`, tr`Ui, cái lưng của tui!`, tr`Đau hơn bị HR từ chối!`, tr`Fix sau, giao trước!`];
  const mend = n => { R.pow = Math.max(1, R.pow + n); };
  // Upgrades are answered in secret, so nobody outgrows the game: most of what they give (UP.answer) comes back as bigger numbers, more of the strong obstacles and an earlier deadline. Not on the first two levels.
  const extraVit = o => o.safe || o.leg ? 0 : save.up.box * D.UP.box.step * D.ANSWER, tough = o => o.safe ? 1 : 1 + save.up.box * D.UP.box.step * D.ANSWER / (D.LEVELS[o.n - 1].life || 20) + save.up.hat * .1, harder = (n, o = R.o) => Math.round(n * tough(o)), swifter = () => save.up.spd * D.UP.spd.step / 100;
  const vigor = () => save.up.box * D.UP.box.step + rider().hp; // hearts on top of the level's own: vitamins and the rider
  const bump = n => Math.min(R.pow, Math.max(1, n || Math.round(R.pow * .25))); // hearts lost in a crash: the number on an obstacle (n)
  function sting(e) { // little robots and potholes: always cost their hearts, however strong the rider is, but the bike rolls on
    if (R.pin != null) return; R.inv = .5; R.hits++; R.pow -= e.req; hudAt = 0; hud(); glow('#e8352c'); clip('crash', 0, 170, .12, 'sawtooth', .04, 90); pop(`−${e.req} ❤️`, R.x, 0, .9); if (R.pow <= 0) finish(false);
  }
  function crash(e, why) {
    if (R.inv > 0 || R.pin != null || R.state !== 'ride') return; // nobody is hurt by what they are not free to dodge
    R.inv = 1.3; R.shake = reduce ? 0 : .35;
    if (R.shield > 0) { puff(R.x, .13, 0, 14, { s: 'shard', me: 1, w: .6, v: .9, up: .3, g: 1.2, r: .036, life: .8 }); /* from where the shields stood */ R.shield--; R.smash = R.t + .8; hint(tr`🛡️ chặn rồi!`, 1.4); clip('bump', 0); beep(500, .2, 'triangle', .06, 250); return; }
    R.slow = 1.2; R.hits++; const lost = bump(e.req); R.pow -= lost; glow('#e8352c'); R.dizzy = R.t + 1.6; fumes(16, .11); puff(R.x, .4, 0, Math.min(5, lost + 1), { s: 'heart', me: 1, r: .06, v: .7, life: .9 }); clip('crash', 0, 150, .22, 'sawtooth', .06, 70); if (R.pow > 0) clip('dead', .15); pop(`−${lost} ❤️`, R.x, 0, 1.25); /* over what they say */
    if (why) hint(why, 1.8);
    if (R.pow <= 0) { hudAt = 0; hud(); return finish(false); }
    say({ x: R.x, z: 0, h: .695 }, OUCH()[R.hits % OUCH().length], 1.4);
  }
  function board(q, wx) {
    const b = D.BOARDS[q.k];
    if (wx) { // dressed for the weather or not
      const w = D.WEATHER[wx];
      if (b.good) { R.wear = w.wear; R.coins += 2; hint(w.ok, 2.4); clip('boost', 0, 520, .2, 'triangle', .06, 1000); } else { R.buff[w.ill] = 14; R.cough = .6; hint(w.bad, 2.6); beep(260, .3, 'triangle', .06, 110); }
      return;
    }
    if (b.buff) { delete R.buff[{ jam: 'speed', speed: 'jam' }[b.buff[0]]]; R.buff[b.buff[0]] = b.buff[1]; if (b.buff[0] === 'speed') clip('fly', 0); }
    if (b.time > 0) gain(b.time, 30); else if (b.time) R.extra += b.time; if (b.coins) R.coins += b.coins; if (b.fuel) R.fuel = 1; if (b.shield) R.shield = Math.min(2, R.shield + 1);
    if (b.hp) mend(b.hp);
    if (b.hp > 0) wonHearts(b.hp, 1); else pop(b.up, R.x, 1, .9); if (!b.buff || b.buff[0] !== 'speed') clip('boost', 0, 520, .2, 'triangle', .06, 1000); /* that one has its own */
  }
  function pickPower(op) {
    const was = R.pow, up = op.plus; R.pow = take(was, op); R.path.push(op.big);
    if (R.pow > was) wonHearts(R.pow - was, 1); else if (R.pow < was) pop(`−${was - R.pow} ❤️`, R.x, 0, .95); if (up) clip('boost', 0, 520, .22, 'triangle', .06, 1000); else beep(300, .22, 'triangle', .06, 160);
  }
  function breakWall(e) {
    e.dead = 1;
    if (R.pow < e.need) { R.shake = reduce ? 0 : .5; clip('crash', 0, 140, .5, 'sawtooth', .08, 50); return finish(false, true); }
    R.wall = null; R.pz.open = 1; R.coins += 4; R.smash = R.t + 1; R.inv = Math.max(R.inv, .8); R.shake = reduce ? 0 : .3; beep(200, .35, 'square', .06, 900);
    [-.66, 0, .66].forEach((x, i) => R.fx.push({ img: e.k, x, z: 1.2, fly: i === 1 ? .4 : x < 0 ? -1 : 1, a: 0, y: 0, dw: .7 })); pop(tr`PHÁ CHỐT!` + '\n+4 💵', R.x, 1, 1); glow('#54cf7a'); bam(0, .36, 1.1, .56, '#ff8f2e'); bits(BITS.barrier, 0, .4, 1, 14, { w: 1.4, v: 1.4 }); puff(0, .3, 1, 16, { w: 1.8, v: 1.4 });
  }
  function defeat(e, k) { // things go flying, people and animals just hop aside
    e.dead = 1; puff(e.x, .12, e.z, 5, { s: 'dust', c: ['#efe9dc', '#fff'], v: .7, up: .5, g: .4, life: .5, r: .09 }); bits(BITS[e.k], e.x, .25, e.z, 6); if (k.coin) bam(e.x, .28, e.z, .34, '#fff'); R.coins += k.coin * .25; beep(420 + Math.random() * 160, .07, 'square', .025, 760);
    R.fx.push({ img: k.img || e.k, x: e.x, z: e.z, fly: e.x < R.x ? -1 : 1, soft: k.alive, a: 0, y: 0, dw: k.dw });
    if (Math.random() < .25) R.fx.push({ t: pick(Math.random, k.bye), x: e.x, z: e.z, y: k.dw + .45, a: 0 });
  }

  const jobs = () => R.ents.filter(e => e.t === 'job' && !e.dead && !e.done && !e.skip), howOf = e => (D.JOBS[e.k] || {}).how, tails = e => howOf(e) === 'slow', aside = e => howOf(e) === 'bonus'; // tails: hold the rider back without stopping them. aside: inside the road at one edge, in nobody's way
  const unsolved = e => !e.dead && (e.t === 'job' ? !e.done && !e.skip : !e.past && !e.open && (e.t === 'junc' ? gated(e) : e.t === 'fork' && e.k === 'fuel')), // a side route asks for nobody
    laneAt = x => x < -.33 ? 0 : x > .33 ? 2 : 1, laneOf = () => laneAt(R.x), gated = e => !!e.met && !e.gave && e.roads[laneAt(R.tx)].type === 'alley'; // at a junction: only once the rider is in front of the gate, and only until they steer away
  const squad = () => R.boss && R.boss.me ? [...R.o.crew, 'me'] : R.o.crew; // the shipper joins in for the boss's last demand
  const seenAhead = e => e.z < D.JOB.blind || !R.turns.some(q => q.s < R.dist + e.z && q.s + arc(q) > R.dist); // nothing is told about what is still round a corner. Right in front of the wheels it always counts
  const close = e => e.t === 'junc' ? !!e.met : e.z < D.JOB.near && seenAhead(e), calling = () => R.ents.some(e => unsolved(e) && close(e)); // close to something that needs a helper: only then are they on screen
  function threat() { // the nearest thing the rider is about to reach with nobody sent yet: a job, a gate or the pump
    return squad().every(away) ? null : R.ents.filter(e => unsolved(e) && !e.id && close(e)).sort((a, b) => gapTo(a) - gapTo(b))[0] || null;
  }
  const pinned = () => !!R.o.crew && R.ents.some(e => unsolved(e) && close(e) && (e.id || !squad().every(away))); // while the helpers' cards are up, and until the one sent is done, the bike goes straight on: no changing lanes
  const gapTo = e => Math.max(0, e.z - (tails(e) ? 2.3 : aside(e) ? .2 : e.t === 'job' ? 1.5 : e.t === 'junc' ? D.GATE.stop : .1)); // road left until it is reached
  function step(dt) { // the camera steps back while someone has to be chosen, and comes in again more slowly once the job is behind
    const back = R.state === 'talk' ? null : R.o.crew && R.state === 'ride' && R.ents.some(e => unsolved(e) && (close(e) || e.z < D.JOB.near + 3)) ? 1 : 0; if (back != null) R.zoom = clamp((R.zoom || 0) + (back - (R.zoom || 0)) * Math.min(1, dt * (back ? 5 : 3.5)), 0, 1);
  }
  function pace(dt) { // each choice gets JOB.pick real seconds: time runs just slowly enough for the impact to come when they are up. The bar under the helpers shows them
    const e = R.state === 'ride' && R.o.crew ? threat() : null, box = $('count'); box.classList.toggle('on', !!e); if (!e) { const w = R.state === 'ride' && R.offer; let go = 1; if (w) { w.mull -= dt; go = clamp(w.z / Math.max(.5, R.sp || R.top) / D.PACE / Math.max(.05, w.mull), .35, 1); } /* the side route comes no sooner than its frame can be read */ R.tempo += (go - R.tempo) * Math.min(1, dt * 7); return; }
    const full = e.mate ? D.JOB.both : R.o.pick || D.JOB.pick; if (e.left == null) e.left = full; e.left = Math.max(0, e.left - dt); if (e.mate) e.mate.left = e.left; // a combo job has one bar for both people
    const need = gapTo(e) / Math.max(.5, R.sp || R.top) / D.PACE; const slow = clamp(need / Math.max(.05, e.left), .008, 2); R.tempo += (slow - R.tempo) * Math.min(1, dt * (slow < R.tempo ? 45 : 14)); // brakes hard: on a short screen the job is already near, and every second promised has to be there
    const k = e.left / full; box.firstElementChild.style.transform = `scaleX(${k})`; box.classList.toggle('hot', k < .35);
  }
  function waiting() { // the job that gets the next person: the nearest. In a combo job assign() works out which half they are for
    const junc = R.ents.find(e => e.t === 'junc' && unsolved(e) && !e.id), free = jobs().filter(e => !e.id);
    if (junc && !free.some(e => e.z < junc.z)) return junc;
    const dry = R.ents.find(e => e.t === 'fork' && e.k === 'fuel' && !e.past && !e.open && !e.id && e.z < D.JOB.near); if (dry && !free.some(e => e.z < dry.z)) return dry; // the broken pump can be served from any lane: assign() rides up to it
    return free[0];
  }
  // The opening in an obstacle: where it is right now, and what happens when the rider gets there without help.
  const slotted = e => e.t === 'row', slotX = e => clamp(.5 * Math.sin(R.t * .9 + e.ph) + .22 * Math.sin(R.t * 1.5 + e.ph * 2), -.7, .7); // only the row of robots has an opening. A job that blocks the road fills all of it: nobody gets past without the right person
  const around = (e, w) => { const c = slotX(e), a = .19 + w / 2, xs = []; for (let x = c - a; x > -1.05; x -= w * .92) xs.push(x); for (let x = c + a; x < 1.05; x += w * .92) xs.push(x); return xs; };
  function slip(e) { // true when the rider made it through
    e.tried = 1; const d = Math.abs(R.x - slotX(e)), S = D.SLOT;
    if (d < S.row.half) {
      twinkle(); R.coins += S.prize; pop(tr`Lách đẹp!` + `\n+${S.prize} 💵`, R.x, 0, .95); beep(700, .16, 'triangle', .06, 1300); return true;
    }
    crash({ req: 1 }, tr`Hụt rồi!`); // robots, one heart like the others. A job has its own price: see miss()
    return false;
  }
  const allDone = () => { if (R.did.length >= R.pz.jobs.length) R.pz.open = 1; hudAt = 0; };
  const RUN = .9, ran = e => clamp((R.t - e.sent) / RUN, 0, 1), spotX = e => e.t === 'junc' ? e.x + .27 : e.x, /* at the gate they stand to one side */ spotZ = e => e.t === 'junc' ? e.z - D.GATE.out : e.z, runZ = e => lerp(.2, Math.max(.7, spotZ(e) - .9), ran(e)); // the helper's way from the bike to the job
  function assign(id) { // tapped a person: they run ahead to the job.
    if (queue.length && queue[0][2] === id) { queue.shift(); chat(); }
    if (!R || R.state !== 'ride' || !R.o.crew || away(id)) return;
    let e = calling() && waiting(); const busy = R.ents.find(q => (q.t === 'fork' || q.t === 'junc') && q.id && !q.told);
    if (!e || e.stop !== R.stop) { hint(tr`Chưa có việc!`, 1.4); return beep(260, .08, 'triangle', .04); }
    if (busy) { hint(tr`Từng người thôi!`, 1.4); return beep(260, .08, 'triangle', .04); }
    if (e.k === 'fuel') R.tx = R.pin = e.side * .7;
    const m = e.mate, fits = q => D.JOBS[q.k].ok.includes(id);
    if (m && !m.dead && !m.skip && fits(m) && !fits(e)) { if (m.id) { for (const p of ['id', 'sent', 'from', 'told', 'fuss']) { e[p] = m[p]; m[p] = 0; } } e = m; } // combo: everyone goes to the half they can do, and whoever stands there by mistake moves over
    puff(R.x + .2, .06, .2, 5, { s: 'dust', c: ['#efe9dc'], v: .5, up: .3, g: .3, life: .45, r: .07 }); R.used[id] = Infinity; e.id = id; e.sent = R.t - (id === 'me' ? RUN : 0); e.from = R.x; hudAt = 0; beep(520, .16, 'triangle', .06, 1000); if (e.mate && jobs().includes(e.mate) && !e.mate.id) hint(tr`Thêm một người nữa!`, 1.6); else hush(); // the helper is seen running there
  }
  const spread = e => e.mate ? [-.5, .5] : e.thin ? (D.JOBS[e.k].xs || []).length === 1 ? [0] : [-.29, .29] : D.JOBS[e.k].xs ? D.JOBS[e.k].xs.map(x => e.x + x) : [-.66, 0, .66]; // where the drawings of one job stand
  const BASE = .9, wide1 = e => e.mate ? e.top ? D.JOBS[e.k].on : BASE : e.thin ? Math.min(D.JOBS[e.k].dw || .54, spread(e).length > 1 ? .54 : .84) : D.JOBS[e.k].dw || .62;
  const tall = e => { const im = A.img[D.JOBS[e.k].img]; return im && im.naturalWidth ? seen(wide1(e), Math.max(0, e.z)) * im.naturalHeight / im.naturalWidth + (howOf(e) && howOf(e) !== 'bonus' ? .05 : 0) : .7; }; // how high a job stands on the road
  const stopLine = () => `rgba(255,59,48,${reduce ? .5 : .16 + .5 * (.5 + .5 * Math.sin(performance.now() / 130))})`; // the line in front of whatever blocks the road, glowing on and off; by the real clock, as time runs slowly there
  const fenced = e => !!D.JOBS[e.k].flank && !e.thin; // one of a kind in the middle, a barrier on either side
  const perch = e => e.top ? seen(BASE, e.z) * D.JOBS[e.mate.k].base * e.up : 0; // combo: how high the upper half stands. It comes down once the lower half is gone
  function openRoad(e) {
    if (!e.thin && !e.toss) R.did.push(e.k); if (R.did.length === R.pz.jobs.length) R.pz.open = 1; hudAt = 0; // roadblocks in an alley and a boss's demands are extra
    if (howOf(e) === 'gap') { e.done = 1; return; } // stays there, now with a way over it
    e.dead = 1; spread(e).forEach(x => R.fx.push({ img: D.JOBS[e.k].img, x, z: Math.max(1, e.z), fly: x < 0 ? -1.2 : x > 0 ? 1.2 : .5, soft: 1, a: 0, y: 0, lift: perch(e), dw: wide1(e) })); if (fenced(e)) for (const x of [-.7, .7]) R.fx.push({ img: 'barrier', x, z: Math.max(1, e.z), fly: Math.sign(x) * 1.2, soft: 1, a: 0, y: 0, dw: .5 });
    if (e.id && e.id !== 'me') R.fx.push({ img: 'c_' + e.id, x: e.x, z: runZ(e), fly: e.x < 0 ? -1 : 1, soft: 1, a: 0, y: 0, dw: .4 * girth(e.id) });
  }
  function arrive() { // a new stop: everything that came up together (a gate and the job behind it, both halves of a combo job) counts as one
    for (const e of R.ents) if (e.gid > R.sid && close(e) && (unsolved(e) || e.t === 'junc' && !e.past)) { R.sid = e.gid; R.stop++; hudAt = 0; R.ents.forEach(q => { if (q.gid === e.gid) q.stop = R.stop; }); }
  }
  const spend = (id, e) => { R.used[id] = e.stop + 2; }; // a job well done: they sit out the next stop
  function pass(e) { // rode past someone at the roadside without the right person: nothing lost, they just stay behind
    if (e.id) { hint(tr`Sai người!`, 1.8); R.used[e.id] = 0; e.id = null; } else hush(); e.skip = 1; R.did.push(e.k); allDone(); if (Math.abs(e.x - R.x) < wide1(e) / 2 + .1) { e.dead = 1; R.fx.push({ img: D.JOBS[e.k].img, x: e.x, z: .6, fly: Math.sign(e.x) * 1.2, soft: 1, a: 0, y: 0, dw: wide1(e) }); } /* it stands on the road: out of the way at the last moment */
  }
  function miss(e) { // ran into something blocking the road without the right person: it costs minutes and hearts, then the ride goes on
    const again = R.t - (R.missAt || -9) < .3 ? R.missed : 0, lost = D.JOB.miss, hurt = Math.min(R.pow, harder(e.mate ? D.JOB.hurt2 : R.o.hurt || D.JOB.hurt)); R.missAt = R.t; R.missed = again + lost; R.pow -= hurt; hudAt = 0; // both halves of a combo job add up
    R.clk += lost; R.slow = 1; R.inv = Math.max(R.inv, 1.3); R.shake = reduce ? 0 : .35; R.dizzy = R.t + 1.6; for (const b of ['speed', 'boost']) delete R.buff[b];
    glow('#e8352c'); clip('crash', 0, 150, .3, 'sawtooth', .06, 70); clip('dead', .15); pop(`−${hurt} ❤️`, R.x, e.mate && e.top ? .6 : 0, .95);
    hint(tr`${e.id ? tr`Sai người!` : tr`Đụng rồi!`} <b class="lost">Trễ thêm ${R.missed} phút.</b>` + (tier(R.o) > 1 && !e.mate && D.JOBS[e.k].ok[0] !== 'me' ? tr` Việc này của ${`<u class="key">${D.CREW[D.JOBS[e.k].ok.find(id => R.o.crew.includes(id))].n}</u>`}.` : ''), 2.8); if (e.id) R.used[e.id] = 0; openRoad(e); if (R.pow <= 0) finish(false);
  }
  const line = (j, id) => j.say[id] || pick(Math.random, D.CREW[id].no);
  function doJob(e) { // right person: the road opens and they rest a while. Wrong person or nobody by the time the rider gets there: a penalty, see miss(), or at the roadside just no heart, see pass()
    const near = tails(e) ? !!e.on : e.z < (aside(e) ? .2 : 1.5), j = D.JOBS[e.k], how = howOf(e), ok = !!e.id && j.ok.includes(e.id), last = near && (aside(e) || ok); // last: riding past someone at the roadside is now or never, and a job the right person is on clears the moment the rider touches it, so nobody waits
    if (!e.id) { if (near) (aside(e) ? pass : miss)(e); return; }
    if (ran(e) < 1 && !last) return;
    if (!e.told || R.t - (e.fuss || 0) > .16 && ok) { e.fuss = R.t; const z = Math.max(.6, e.z), x = e.x; puff(x, .15, z, ok ? 2 : 1, { s: 'dust', c: ok ? ['#efe9dc', '#fff'] : ['#8b93a3'], w: .5, v: .5, up: .6, g: .3, life: .45, r: .1 }); if (ok || Math.random() < .4) bits(CREWFX[e.id], x, .5, z, 1, { w: .5, v: .5 }); } // busy at work
    if (!e.told) { e.told = R.t; R.bubbles = []; if (!ok) say(e.id === 'me' ? { get x() { return R.x; }, z: 0, h: .695 } : { x: e.x, get z() { return e.dead ? 3 : runZ(e); }, h: .72 }, line(j, e.id), 2.8); if (!ok) beep(260, .3, 'triangle', .06, 120); }
    if (ok) {
      if (R.t - e.told < .7 && !last) return;
      spend(e.id, e); R.right++; learn(e.id); if (how === 'bonus') { R.won = (R.won || 0) + 1; mend(D.JOB.heart); R.fuel = Math.min(1, R.fuel + sip()); wonHearts(D.JOB.heart); pop('+⛽', R.x, 0, 1.15); } else gain(D.JOB.bonus); { const z = Math.max(.6, e.z); glow('#54cf7a'); ring(e.x, .4, z, '#b8ffcb'); bam(e.x, .36, z, .42, '#54cf7a'); bits(BITS[j.img], e.x, .35, z, 9, { w: .8, v: 1.2 }); bits(CREWFX[e.id], e.x, .6, z, 4, { w: .5 }); puff(e.x, .4, z, 3, { w: .8, v: 1.2 }); puff(e.x, .6, z, 14, { s: 'conf', c: PARTY, w: .8, up: 1.7, life: 1.1, r: .05 }); } hint(how === 'bonus' ? tr`Đúng người! +${D.JOB.heart} ❤️ +⛽` : tr`Đúng người!`, 1.8); // minutes for anything in the way, a heart and petrol at the roadside
      if (how !== 'gap') clip('crash', 0, 150, .22, 'sawtooth', .06, 70); /* the thing flies off with the bang of the rider's own crashes */ beep(523, .12, 'triangle', .06); setTimeout(() => beep(784, .2, 'triangle', .06), 110); openRoad(e);
    } else if (last || near && R.t - e.told > .7) (aside(e) ? pass : miss)(e); // after they have said their line
  }

  // ---------- ride: side routes ----------
  // An overpass or a tunnel, entered from the edge of the road. rise = how far along the slope: 0 on the road, 1 at full height.
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, rise = (w, s) => smooth((s - w.s0) / 9) * smooth((w.s0 + D.WAY.len - s) / 9), HIGH = .95, OUT = .38, EDGE = .7;
  const faces = e => R.x * e.side > D.WAY.wide; // lined up with the entrance
  function takeWay(e) {
    const w = D.WAYS[e.k]; R.way = e; R.inv = 0; hudAt = 0;
    R.ents.forEach(q => { if (q.t === 'over') q.dead = 1; });
    if (w.coins) R.coins += w.coins; hint(w.go, 1.8); beep(420, .35, 'triangle', .06, e.k === 'up' ? 900 : 180);
    if (e.k === 'down') { const s = R.r() < .5 ? -1 : 1; R.ents.push({ t: 'hole', way: 1, x: lane(-s), z: 11, born: -9 }, { t: 'e', way: 1, k: 'cart', x: hug(s, D.KINDS.cart.dw), x0: hug(s, D.KINDS.cart.dw), z: 20, req: R.pow + 3, ph: 0, born: -9 }); }
  }
  function openGate(e, last) { // someone was sent to the gate: the right person opens it, anyone else is soon back. last: the rider is already there, so it opens at once
    if (!e.id || !last && ran(e) < 1) return; const L = e.k === 'fuel' ? D.PUMP : D.LOCKS[e.lock], id = e.id;
    if (!e.told) { e.told = R.t; R.bubbles = []; const at = { x: spotX(e), get z() { return Math.max(.7, spotZ(e) - .9); }, h: .72 }; if (id !== e.lock) { say(at, line(L, id), 2.4); hint(tr`Sai người!`, 2); beep(260, .3, 'triangle', .06, 120); } }
    if (!last && R.t - e.told < .6) return;
    const ok = id === e.lock; if (ok) { spend(id, e); learn(id); } else R.used[id] = e.stop + 1; e.id = null; e.told = 0; hudAt = 0;
    R.fx.push({ img: 'c_' + id, x: spotX(e), z: Math.max(.7, spotZ(e) - .9), fly: e.x < 0 ? 1 : -1, soft: 1, a: 0, y: 0, dw: .4 });
    if (ok) { const z = Math.max(.6, spotZ(e)); glow('#54cf7a', .4); ring(e.x, .4, z, '#b8ffcb'); if (e.t === 'junc') { puff(e.x, .3, z - .3, 26, { s: 'dust', thick: 1, c: ['#fff', '#f0f3f8', '#dde2ea'], w: .7, v: .6, up: .55, g: .2, life: .8, r: .15 }); puff(e.x, .4, z - .3, 10, { w: .6, v: 1.3 }); } else puff(e.x, .4, z, 12); }
    if (ok && e.k === 'fuel') { e.open = 1; R.fuel = 1; pop(tr`Đầy bình!`, R.x, 0, .95); beep(523, .12, 'triangle', .06); setTimeout(() => beep(784, .2, 'triangle', .06), 110); }
    else if (ok) { e.open = e.t === 'junc' ? R.t : 1; if (e.t === 'junc' && NEEDY[e.lock]) R.fx.push({ img: 'c_' + keeper(), x: -.2, z: Math.max(.7, spotZ(e)), fly: -1, soft: 1, a: 0, y: 0, dw: .4 }); hint(e.t === 'junc' ? tr`Mở hẻm rồi!` : faces(e) ? tr`Mở rồi!` : tr`Mở rồi! Lái sát mép ${e.side > 0 ? tr`phải` : tr`trái`}.`, 2.4); beep(523, .12, 'triangle', .06); setTimeout(() => beep(784, .2, 'triangle', .06), 110); }
  }
  // ---------- ride: junctions on a map level ----------
  const keeper = () => D.GATE.who.find(id => !R.legs.some(o => o.cust === id)) || D.GATE.who[0]; // one of the neighbours, but nobody who is waiting for food on this ride
  function atGate(e) { // the alley's locked gate. Only on reaching it does the rider learn what is wrong and choose somebody; without help it is left or right
    if (e.open || e.gave) return;
    if (!e.met && e.z < D.GATE.ask && e.roads[laneOf()].type === 'alley') { e.met = 1; hudAt = 0; beep(330, .2, 'triangle', .05, 440); }
    if (!e.id && e.z < D.GATE.stop + .02 && gated(e)) { e.gave = 1; hudAt = 0; R.tx = (e.roads.findIndex(q => q.type === 'chill') - 1) * .66; if (drag) drag.t = R.tx; hint(tr`Cổng chưa mở, đi lối vắng!`, 2.4); }
  }
  function choose(e) { // the lane the rider is in decides the road; a locked alley sends them the long way
    const m = R.o.map.parts[e.i]; let n = laneOf(); const shut = m.roads[n].type === 'alley' && !e.open; if (shut) n = m.roads.findIndex(q => q.type === 'chill');
    const q = m.roads[n], at = e.s, end = at + q.len, w = D.ROADS[q.type]; e.past = 1; e.took = n; R.picks[e.i] = n; follow(R.o, R.picks);
    R.road = { type: q.type, at, end, flip: Math.random() < .5 ? 1 : -1 }; hudAt = 0;
    const d = n - 1, a1 = at + q.seg[0], a2 = end - q.seg[q.seg.length - 1]; R.xs.push({ s: at, d, roads: m.roads });
    if (d) R.turns.push({ s: at, dir: d, r: RAD, open: 1 }, { s: a1, dir: -d, r: RAD }, { s: a2, dir: -d, r: RAD }, { s: end, dir: d, r: RAD });
    if (q.type === 'alley') { R.road.end = 1e6; R.slim.push([at + 2 * RAD, 1e6]); R.maze = { i: e.i, q, at, left: D.ROADS.alley.splits, job: 0 }; nextTee(at + D.ROADS.alley.first); }
    shape();
    if (q.type !== 'short') { R.did.push(R.o.jobs[e.i * 2]); allDone(); } // that job is on a road not taken
    if (!R.maze) { R.ev.push(...roadside(R.o, e.i, q.type, at, q.len)); beyond(e.i, end); }
    hint(shut ? tr`Hẻm còn khóa! Đi đường xanh.` : w.tip || w.n, 2); beep(520, .2, 'triangle', .06, 900);
  }
  function beyond(i, end) { R.ev.push(...stretch(R.o, i + 1, end)); if (!i) R.ev.push({ s: end + (R.o.common || COMMON)[1], t: 'junc', i: 1 }); } // what comes after the roads of a junction
  // Inside an alley the street splits left and right a few times. What waits on each side is drawn at random every time, and shown on the boards:
  // job = a roadblock for one of the crew, mess = two strong obstacles to dodge, bend = a clear way round with two more corners.
  function nextTee(s) {
    const M = R.maze, rnd = Math.random, two = ['job', 'mess', 'bend'].sort(() => rnd() - .5).slice(0, 2); if (M.left === 1 && !M.job && !two.includes('job')) two[rnd() < .5 ? 0 : 1] = 'job'; // at least one roadblock in every alley
    const K2 = D.ROADS.alley.kinds, sides = two.map(k => k === 'job' ? { k, job: pick(rnd, drawn(R.o, j => !j.how && R.o.crew.includes(j.ok[0])).filter(k => !R.o.jobs.includes(k))) } : k === 'mess' ? { k, kinds: [pick(rnd, K2), pick(rnd, K2)] } : { k });
    if (two.includes('job')) M.job++; M.left--; R.ev.push({ s, t: 'tee', sides });
  }
  function takeTee(e) { // the side of the road the rider is on decides
    const M = R.maze, A = D.ROADS.alley, d = R.x < 0 ? -1 : 1, c = e.sides[d < 0 ? 0 : 1], r = RAD * THIN, s = e.s, f = Math.random() < .5 ? -1 : 1, foe = (q, k) => R.ev.push({ s: s + q, t: 'e', k, req: 4 + Math.floor(Math.random() * 5), x: (Math.random() < .5 ? -1 : 1) * (.22 + Math.random() * .12) }); /* always leaves room on the other side */
    e.past = 1; R.turns.push({ s, dir: d, r, open: 1 }); R.xs.push({ s, d, tee: 1 }); let next = s + A.leg;
    if (c.k === 'job') R.ev.push({ s: s + 18, t: 'job', thin: 1, k: [c.job] });
    else if (c.k === 'mess') { foe(12, c.kinds[0]); foe(19, c.kinds[1]); }
    else { R.turns.push({ s: s + 13, dir: f, r }, { s: s + 24, dir: -f, r }); next += A.detour; }
    if (M.left) { nextTee(next); M.q.len = next - M.at + M.left * A.leg + A.leg; }
    else { R.maze = null; R.road.end = next; M.q.len = next - M.at; R.slim[R.slim.length - 1][1] = next; }
    const t = M.q.seg.reduce((a, b) => a + b, 0); M.q.seg = M.q.seg.map(v => v * M.q.len / t); follow(R.o, R.picks); if (!R.maze) beyond(M.i, next);
    shape(); hudAt = 0; beep(480, .14, 'triangle', .05, 760);
  }
  function tee(e) { // two boards: which way, and what is waiting there
    if (e.past) return; const now = R.x < 0 ? 0 : 1;
    e.sides.forEach((c, i) => {
      const x0 = i ? .02 : -.76, on = i === now, a = P(x0, .74, e.z), b = P(x0 + .74, 1.76, e.z), w = b[0] - a[0], h = a[1] - b[1], cx = a[0] + w / 2;
      ctx.fillStyle = on ? '#12924f' : '#1c78d0'; ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1.5, 4 * a[2]); ctx.beginPath(); ctx.roundRect(a[0], b[1], w, h, h * .14); ctx.fill(); ctx.stroke();
      const arrow = (x, y, r, rot) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * .9, r * .05); ctx.lineTo(r * .35, r * .05); ctx.lineTo(r * .35, r); ctx.lineTo(-r * .35, r); ctx.lineTo(-r * .35, r * .05); ctx.lineTo(-r * .9, r * .05); ctx.closePath(); ctx.fill(); ctx.restore(); };
      arrow(cx, b[1] + h * .16, h * .12, (i ? 1 : -1) * Math.PI / 2);
      const my = b[1] + h * .755, box = h * .36, wy = b[1] + h * .44; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(cx - w * .43, b[1] + h * .3, w * .86, h * .65, h * .07); ctx.fill();
      { const u = h * .22, x = cx; // the yellow warning triangle
        ctx.lineJoin = 'round'; ctx.fillStyle = '#ffcf33'; ctx.strokeStyle = '#20242e'; ctx.lineWidth = u * .13; ctx.beginPath(); ctx.moveTo(x, wy - u * .46); ctx.lineTo(x + u * .54, wy + u * .44); ctx.lineTo(x - u * .54, wy + u * .44); ctx.closePath(); ctx.stroke(); ctx.fill();
        ctx.fillStyle = '#20242e'; ctx.fillRect(x - u * .06, wy - u * .17, u * .12, u * .32); ctx.fillRect(x - u * .06, wy + u * .22, u * .12, u * .12); }
      if (c.k === 'bend') { ctx.strokeStyle = '#20242e'; ctx.lineWidth = h * .06; ctx.lineJoin = 'round'; ctx.beginPath(); [[-.32, .15], [-.12, .15], [-.12, -.13], [.12, -.13], [.12, .15], [.32, .15]].forEach(([x, y], j) => j ? ctx.lineTo(cx + x * w, my + y * h) : ctx.moveTo(cx + x * w, my + y * h)); ctx.stroke(); }
      else (c.k === 'job' ? [D.JOBS[c.job].img] : c.kinds).forEach((k, j, all) => { const im = A.img[k]; if (!im || !im.naturalWidth) return; const q = Math.min(w * .8 / all.length / im.naturalWidth, box * .88 / im.naturalHeight), W = im.naturalWidth * q, H = im.naturalHeight * q; ctx.drawImage(im, cx + (j - (all.length - 1) / 2) * w * .4 - W / 2, my - H / 2, W, H); });
      // no words here: what is wrong is only told once the rider has turned in and sees it, see seenAhead()
    });
  }
  function onWay() { // keep the rider on the slope, and let them off at the end
    const e = R.way, k = rise(e, R.dist);
    if (e.k === 'up') { const c = e.side * EDGE * (1 - k); R.tx = clamp(R.tx, c - .16, c + .16); }
    if (R.dist < e.s0 + D.WAY.len) return;
    const w = D.WAYS[e.k]; R.way = null; R.ents.forEach(q => { if (q.way || (q.t !== 'end' && q.t !== 'light' && q.t !== 'pad' && q.z < 6)) q.dead = 1; }); // nothing right under the wheels
    if (w.speed) { R.buff.speed = w.speed; clip('fly', 0); } gain(D.WAY.bonus, 30); mend(D.WAY.heart); hudAt = 0; glow('#54cf7a', .4); wonHearts(D.WAY.heart); // under the minutes
    beep(520, .2, 'triangle', .06, 1000);
  }

  let gid = 0;
  function spawn(v, z = FAR) {
    const n = R.ents.length; place(v, z); gid++; for (const e of R.ents.slice(n)) { e.gid = gid; e.born = z < FAR - 3 && z > 0 ? R.t : -9; }
  }
  // An obstacle on the left or right stands against the edge of the road, so nobody slips by on the outside; the others stand in the middle. wide = how wide it is drawn, walk = how far it wanders
  const POT = .28, lane = (x, W = 1) => beside(x) ? Math.sign(x) * Math.min(.63, W - POT - .02) : 0; // a pothole: half its width, and the middle of the lane it lies in. It never reaches into the next one
  const beside = x => Math.abs(x) > .2, hug = (x, wide, W = 1, walk = 0) => beside(x / W) ? Math.sign(x) * (W - wide / 2 - walk) : x * .4;
  function place(v, z) {
    if (v.t === 'e') { const k = D.KINDS[v.k], W = thin(R.dist + z); if (k.w > .27 && !v.mid && !beside(v.x / W)) v.x = (v.x < 0 ? -.3 : .3) * W; /* wide ones never in the middle, a touch can end the ride */ const walk = beside(v.x / W) ? Math.min(k.walk || 0, .08) : k.walk || 0, x = hug(v.x, k.dw, W, walk); R.ents.push({ t: 'e', k: v.k, x, z, req: v.req, ph: R.r() * 6, x0: x, walk }); }
    else if (v.t === 'horde') { // one little robot, or two: by turns one at each edge with the middle free, and side by side with the other side free. Never closer than a robot is wide, or one covers the other's hearts
      const W = thin(R.dist + z), two = v.n > 1 && W > .9, side = v.x < 0 ? -1 : 1; if (two) R.duo = !R.duo;
      const xs = !two ? [v.x * W] : R.duo ? [-.78, .78] : [side * .78, side * .28]; const all = D.LITTLE, k = all[R.herd = R.herd == null ? R.o.n === 4 ? 0 : Math.floor(R.r() * all.length) : (R.herd + 1) % all.length].replace(...R.o.n === 4 ? ['bot', 'khu'] : ['', '']); xs.forEach((x, i) => R.ents.push({ t: 'e', k, x, z, req: 1, ph: R.r() * 6, x0: 0 })); }
    else if (v.t === 'hole') R.ents.push({ t: 'hole', req: D.HOLE, x: lane(v.x, thin(R.dist + z)), z });
    else if (v.t === 'wx') { const w = D.WEATHER[R.o.wx]; R.sky = R.o.wx; R.flash = 1; hint(w.say, 3.2); beep(140, .5, 'sawtooth', .04, 80); }
    else if (v.t === 'pow') { R.ents.push({ t: 'pow', z, g: v.g, x: 0 }); }
    else if (v.t === 'job') {
      const two = v.k.length > 1; hudAt = 0; const made = v.k.map((k, i) => ({ t: 'job', thin: v.thin, z, x: two ? i - .5 : D.JOBS[k].how === 'bonus' ? (Math.random() < .5 ? -1 : 1) * (.93 - D.JOBS[k].dw / 2) : 0, k, ph: Math.random() * 6.3 })); R.ents.push(...made);
      if (two) { const [a, b] = made; a.mate = b; b.mate = a; b.top = b.up = 1; } // combo job: one roadblock, the second thing on top of the first, one person for each
      const first = R.ents.find(e => e.t === 'job' && e.k === v.k[0] && !e.dead && !e.id && !e.skip); first.ask = [two ? tr`Cần hai người! Chạm cả hai.` : D.JOBS[v.k[0]].how === 'bonus' ? tr`Giúp thì được ❤️ và ⛽, rồi nghỉ lượt sau!` : tr`Cần giúp! Chạm một người để nhờ.`, two ? 5 : 3.5]; /* said once the helpers are on screen */ beep(330, .2, 'triangle', .05, 440); if (two) setTimeout(() => beep(440, .2, 'triangle', .05, 560), 160);
    }
    else if (v.t === 'wall') { R.wall = { t: 'wall', k: R.pz.wall, need: R.pz.need, z, x: 0 }; R.ents.push(R.wall); if (R.pow < R.pz.need) hint(tr`Thiếu ❤️!`, 2); beep(120, .5, 'sawtooth', .05, 90); }
    else if (v.t === 'gate' && v.wx) { const w = D.WEATHER[v.wx], g = [w.right, pick(R.r, w.wrong)]; if (R.r() < .5) g.reverse(); R.ents.push({ t: 'gate', z, g: g.map(k => ({ k })), x: 0, wx: v.wx }); }
    else if (v.t === 'gate') { // a trade: skip sides that make no sense right now
      const ok = Object.keys(D.BOARDS).filter(k => !D.BOARDS[k].wx && k !== 'fuel' && !(k === 'shortcut' && R.pow < 4)), a = v.low ? 'fuel' : pick(R.r, ok), g = [a, pick(R.r, ok.filter(k => k !== a))];
      if (R.r() < .5) g.reverse(); hint(v.low ? tr`Sắp hết xăng!` : tr`Chọn một bên!`, 2); R.ents.push({ t: 'gate', z, g: g.map(k => ({ k })), x: 0 });
    }
    else if (v.t === 'crate') { const c = v.c || pick(R.r, ['mend', 'shield']); const left = R.r() < .5, big = { mend: '+2 ❤️', shield: '+1 🛡️' }[c], one = { big, plus: 1 }; R.ents.push({ t: 'crate', x: left ? -.55 : .55, z, c, g: left ? [one, null] : [null, one] }); } // a gift: one blue board on one side, nothing to lose on the other
    else if (v.t === 'fork') { const side = R.r() < .5 ? -1 : 1; R.ents.push({ t: 'fork', k: v.k, side, x: side * .42, z, s0: v.s, open: 1 }); }
    else if (v.t === 'pump') { const side = R.r() < .5 ? -1 : 1; R.ents.push({ t: 'fork', k: 'fuel', lock: 'tank', side, x: side * .5, z, s0: v.s }); hint(tr`Đổ xăng: lái sát mép ${side > 0 ? tr`phải` : tr`trái`}, gọi người sửa.`, 3.5); beep(330, .2, 'triangle', .05, 440); }
    else if (v.t === 'row') R.ents.push({ t: 'row', x: 0, z, ph: Math.random() * 6.3 });
    else if (v.t === 'junc') { const roads = R.o.map.parts[v.i].roads, a = roads.findIndex(q => q.type === 'alley'); R.ents.push({ t: 'junc', i: v.i, z, s: v.s, roads, lock: R.o.locks[v.i], x: (a - 1) * .66 }); }
    else if (v.t === 'tee') { R.ents.push({ t: 'tee', x: 0, z, s: v.s, sides: v.sides }); beep(440, .15, 'triangle', .05, 600); }
    else if (v.t === 'pad') R.ents.push({ t: 'pad', x: 0, fast: v.x, z }); // fast = the side with x2
    else if (v.t === 'light') R.ents.push({ t: 'light', x: 0, z, go: v.go || 5.2, stop: 5.5 });
    else if (v.t === 'debt') R.ents.push({ t: 'debt', x: 0, z: 34, at: 0, c: 0 });
    else if (v.t === 'over') R.ents.push({ t: 'over', k: v.k, req: harder(D.OVERTAKE[v.k].req), z: -2.75, v: .75, x: aimX(v), x0: null, ph: R.r() * 6 });
    else if (v.t === 'hunt') { const k = pick(R.r, Object.keys(D.HUNT.KINDS).filter(q => q !== R.hunted && (D.HUNT.KINDS[q].from || 1) <= tier(R.o))); R.hunted = k; R.ents.push({ t: 'hunt', k, req: harder(D.HUNT.KINDS[k].req), x: clamp(R.x + (R.x > 0 ? -.5 : .5), -.8, .8), z, at: 0 }); }
    else if (v.t === 'boss') { const b = D.BOSSES[R.o.boss], road = R.o.crew && !R.o.calm ? b.road : null, hp = R.o.hp || b.hp; R.boss = { t: 'boss', k: R.o.boss, x: 0, z, hp, max: hp, at: 0, shot: 2.6, cast: R.o.skill ? D.SKILLS[R.o.skill].first : Infinity, road, off: 0 }; R.ents.push(R.boss); hint(road ? tr`Né giấy, gọi đúng người!` : tr`Né hết giấy nó ném!`, 2.5); beep(110, .6, 'sawtooth', .05, 90); say(R.boss, b.say, 3); }
  }
  // Vehicles from behind mostly pick the rider's line, but never one already taken by another vehicle.
  function aimX(v) { const busy = R.ents.filter(e => e.t === 'over' && e.z < 6).map(e => e.x); let x = v.aim ? clamp(R.x, -.74, .74) : v.x; if (busy.some(b => Math.abs(b - x) < .55)) x = busy[0] > 0 ? -.6 : .6; return x; }

  // exhaust: small puffs left behind on the road; two or three at a time, fewer at a red light, none when out of petrol
  // the same little clouds behind every other scooter on the street (fume in data.js), worked out from the clock alone
  const fume = (x, z, id = 0, big = 1) => { if (reduce) return; for (let i = 0; i < 3; i++) { const a = (R.t * 1.3 + i / 3 + id * .37) % 1, v = Math.sin(id * 7 + i * 5), p = P(x + v * .09 * a, .1 + a * .03, z - .1 - a * .7); if (p[5] < NEAR) continue; ctx.fillStyle = `rgba(240,243,248,${.75 * (1 - a) * Math.min(1, a * 8)})`; cloud(p[0], p[1], half * p[2] * (.024 + a * .046) * big, v * 3); } };
  function exhaust(dt, sp) {
    for (const p of R.puffs) { p.a += dt / .75; p.z -= (.5 + sp * .3) * dt; p.x += p.v * dt; } R.puffs = R.puffs.filter(p => p.a < 1);
    if (reduce || !R.fuel || (R.puffIn -= dt) > 0) return;
    R.puffIn = sp < 1 ? .45 : .3; R.puffs.push({ x: R.x, z: -.12, a: 0, v: (Math.random() - .5) * .26, r: .8 + Math.random() * .4 });
  }

  function update(dt) {
    if (R.frozen > 0) { R.frozen -= dt; return; } R.dark -= dt; // the boss has stopped time, for the clock too
    R.t += dt; R.scrape -= dt; R.flow -= dt; R.inv -= dt; R.slow -= dt; R.shake -= dt;
    const o = R.o, held = !!R.boss; R.easy = R.asked ? Math.max(.5, R.easy - dt * .23) : Math.min(1, R.easy + dt * .5); /* braking gently for the people at the finish */ let calm = R.easy, sp = R.top * rider().speed * R.easy * (R.way ? D.WAY.fast : 1) * (R.nar > .5 ? D.ROADS.alley.fast : 1) * (R.scrape > 0 ? D.ROADS.alley.scrape[0] : R.flow > 0 ? D.ROADS.alley.clean[0] : 1) * (R.slow > 0 ? .4 : 1) * (R.buff.half ? .5 : R.buff.boost ? 1.9 : R.buff.speed ? 1.35 : 1) * (R.buff.jam || R.buff.broken ? .7 : 1) * (R.fuel > 0 ? 1 : .55) * (R.buff.sick || R.buff.sun || R.buff.cold ? .62 : 1);
    // a light starts counting when it is close: riding normally just misses the green, the speed pad makes it
    if (R.lesson) { lesson(); if (R.state !== 'ride') return; }
    if (R.tut) { tut(); if (R.state !== 'ride') return; }
    if (R.gift) { gift(); if (R.state !== 'ride') return; }
    offer();
    if (!save.met.light && R.o.n === 3 && !R.lesson) { lights(); if (R.state !== 'ride') return; }
    if (R.o.n === 9 && !save.met.fuel) { thirsty(); if (R.state !== 'ride') return; }
    if (R.o.n === 11 && !save.met.white) { ramming(); if (R.state !== 'ride') return; }
    if (!save.met.over && R.o.n <= 10 && !R.lesson) { passing(); if (R.state !== 'ride') return; }
    const lamp = R.ents.find(e => e.t === 'light' && e.z > 1);
    if (lamp && lamp.z < 44) {
      if (lamp.go > 0) lamp.go -= dt * R.top / V; /* an ordinary ride just misses it at any speed */ else if (lamp.stop > 0) { lamp.stop -= dt; if (lamp.stop <= 0 && lamp.held) beep(660, .15, 'triangle', .06, 990); }
      if (lamp.go <= 0 && lamp.stop > 0 && lamp.z < 7) {
        delete R.buff.boost; sp = lamp.z < 2 ? 0 : sp * clamp((lamp.z - 1) / 6, .12, 1);
        if (!lamp.held) { lamp.held = 1; beep(300, .25, 'triangle', .05, 200); say({ x: R.x, z: 0, h: .695 }, pick(Math.random, [tr`Đèn này dài hơn sprint!`, tr`Trễ giờ cũng không vượt đèn!`, tr`Đứng chờ, tranh thủ check mail...`]), 2.4); }
      }
    }
    R.stuck = jobs().some(e => !tails(e) && !aside(e) && e.z < 1.5) || R.ents.some(e => e.t === 'junc' && (e.id && e.z < D.GATE.stop + .2 && unsolved(e) || e.open && R.t - e.open < D.GATE.show)); /* also while somebody works at the gate, and until it has been seen whole again */ if (R.stuck) sp = 0; else if (jobs().some(e => e.on)) sp *= D.JOB.drag; else if (R.ents.some(e => e.t === 'tee' && !e.past && e.z < 15)) { sp *= D.JOB.slow; calm *= D.JOB.slow; }
    if (R.stay > 0) { sp = calm = 0; R.inv = Math.max(R.inv, .6); if ((R.stay -= dt) <= 0) rideOn(); } // handing over the food: the street and the clock wait
    const hold = !!R.o.crew && !!threat(); R.hold = hold; // the delivery clock stands still while the helpers wait to be chosen
    if (!hold) R.clk += dt * calm; // slowing down to give time to think slows the clock just as much; being stuck, held up or hurt does not
    if (R.flash > 0) R.flash -= dt * 1.5;
    if (R.buff.sick || R.buff.sun || R.buff.cold) { if ((R.cough -= dt) <= 0) { R.cough = 3.4; say({ x: R.x, z: 0, h: .695 }, pick(Math.random, D.WEATHER[R.o.wx].moan), 1.5); beep(700, .12, 'sawtooth', .03, 200); } }
    for (const k in R.buff) if ((R.buff[k] -= dt) <= 0) delete R.buff[k];
    if (R.back > 0) { sp = -Math.min(R.back / dt, 6 + R.back); R.back += sp * dt; if (R.back < .1) R.back = 0; } // rolling back from the finish, see askAgain
    R.sp = sp; R.scroll += sp * dt; if (!held) R.dist += sp * dt;
    if (!held && R.fuel > 0) { R.fuel -= sp * dt / (o.tank || TANK); if (R.fuel <= 0) { R.fuel = 0; R.cough = .5; hint(tr`Hết xăng!`, 2); beep(200, .7, 'sawtooth', .05, 50); } }
    if (!R.fuel && (R.cough -= dt) <= 0) { R.cough = 3.6; say({ x: R.x, z: 0, h: .695 }, pick(Math.random, [tr`Dắt bộ cho khỏe chân!`, tr`Biết vậy đổ xăng...`, tr`Xe ơi, cố lên xe!`]), 1.6); }
    if (R.way) onWay(); else { const f = R.ents.find(e => e.t === 'fork' && e.k === 'up' && e.z < -D.WAY.late && R.dist < e.s0 + 9); if (f) R.tx = f.side * Math.min(R.tx * f.side, D.WAY.wide); } // not under the slope
    if (!pinned()) R.pin = null; else { if (R.pin == null) R.pin = R.tx; R.tx = R.pin; } // nothing on the road hurts meanwhile, see crash()
    const px = R.x; R.x += (R.tx - R.x) * Math.min(1, dt * 16);
    const vx = (R.x - px) / dt;
    R.dx += (clamp(vx * .09, -.2, .2) - R.dx) * Math.min(1, dt * 8);
    exhaust(dt, sp); R.sway += dt * (1.2 + 3 * Math.min(1.3, sp / R.top)); // slow sway on the suspension, calmer when stopped
    // road bends as a turn comes up
    const fork3 = o.map ? Math.min(...[...R.ents, ...R.ev].filter(q => q.t === 'junc' && !q.past).map(q => q.s), 1e9) : 1e9; R.junc = fork3 - R.dist; // nothing beyond an open choice is known yet
    const nt = R.turns.find(q => q.s + arc(q) > R.dist), now = inTurn(R.dist), tight = now && now.r < RAD ? now : null;
    if (R.road && R.dist > R.road.end) R.road = null;
    const slim = !!R.road && R.road.type === 'alley'; R.nar = (1 - thin(R.dist)) / (1 - THIN);
    const dTurn = nt ? nt.s - R.dist : 1e9;
    const wind = steer(R.dist) * D.ROADS.alley.bend; R.wind = wind;
    R.bend += ((now ? now.dir : wind) - R.bend) * Math.min(1, dt * 5);
    // corners push the rider outward; never while a board is close enough to be choosing
    if (Math.abs(R.bend) > .25 && !held && !R.ents.some(e => (e.t === 'gate' || e.t === 'pow' || e.t === 'end' || e.t === 'fork' || e.t === 'junc' || e.t === 'row') && e.z > 0 && e.z < 26) && !R.way) { const d = -R.bend * dt * (tight ? D.ROADS.alley.skid : slim ? D.ROADS.alley.push : .3); R.tx = clamp(R.tx + d, -.86, .86); if (drag) drag.t += d; }
    if (R.nar > .02) { const m = lerp(.86, .46, R.nar); R.tx = clamp(R.tx, -m, m); R.x = clamp(R.x, -m, m); }
    if (tight && !tight.done) { // a square corner in the alley: the inside is quick, the outer wall slows down
      const out = -tight.dir * R.x, u = (R.dist - tight.s) / arc(tight), A = D.ROADS.alley;
      if (u > .3 && out > .41) { tight.done = 1; R.flow = 0; R.scrape = A.scrape[1]; R.shake = reduce ? 0 : .2; glow('#ff8f2e', .4); puff(R.x, .2, 0, 7, { s: 'line', me: 1, v: 1, dx: -Math.sign(R.x) * .8, r: .06, life: .4 }); pop(tr`Quẹt tường!`, R.x, 0, .95); beep(190, .25, 'sawtooth', .05, 80); }
      else if (u > .85) { tight.done = 1; if (out < .05) { R.scrape = 0; R.flow = A.clean[1]; clip('fly', 0); twinkle(); pop(tr`Cua đẹp!`, R.x, 0, .95); beep(620, .14, 'triangle', .05, 1100); } }
    }
    R.next = nt ? { dir: nt.dir, d: Math.max(0, dTurn) } : null;
    // at most two obstacles ahead: the next one shows up once an earlier one is behind
    const solid = { e: 1, hole: 1, crate: 1, wall: 1, horde: 1 }, ahead = () => new Set(R.ents.filter(e => !e.dead && (solid[e.t] ? e.z > -.5 : e.t === 'over' && e.z > -1 && e.z < 22)).map(e => e.gid || e)).size;
    R.ev = R.ev.filter(e => {
      if (e.t === 'hunt') { // something from behind waits for a quiet stretch: nothing to choose, no helpers, room to steer
        if (e.s > R.dist) return true; const busy = R.way || held || R.nar > .05 || jobs().length || ahead() > 1 || R.ents.some(q => q.t === 'hunt' || q.t === 'over' && q.z < 6 || (q.t === 'gate' || q.t === 'pad' || q.t === 'light' || q.t === 'junc' || q.t === 'fork' || q.t === 'row' || q.t === 'end') && !q.past && q.z > 0 && q.z < 30);
        if (busy) return e.s > R.dist - 40; spawn(e, -3.3); return false;
      }
      if (e.t === 'over' || e.t === 'wx') { if (e.s > R.dist) return true; if (e.t === 'over' && (R.way || jobs().length || ahead() > 1 || R.ents.some(q => q.t === 'hunt'))) return e.s > R.dist - 12; spawn(e); return false; }
      const own = e.t === 'horde' ? D.KINDS.bot.v : e.t === 'e' ? D.KINDS[e.k].v : 0, z = (e.s - R.dist) * (1 - own / KV);
      if ((e.t === 'job' || e.t === 'pump' || e.t === 'fork') && z > (e.t === 'fork' ? D.WAY.see : e.thin ? D.ROADS.alley.see : D.JOB.see)) return true;
      if (e.t === 'boss' && R.turns.some(q => q.s < R.dist + 26 && q.s + arc(q) > R.dist - 3)) return true; // the ride stays where it is during the fight: only ever on a straight street
      if (held || z > FAR || (solid[e.t] && z > (e.t === 'wall' ? 24 : 14) && ahead() > 1)) return true;
      spawn(e, z); return false;
    });
    // finish line: three people wait, only one ordered
    if (!R.end && !held && !R.stay && !R.ev.some(e => e.t === 'boss') && togo() < FAR) {
      const ids = [o.cust, ...(o.others || [])]; while (ids.length < 3) { const q = pick(R.r, A.CUST).id; if (q !== foe(o) && !ids.some(p => p === q || alike(p, q))) ids.push(q); }
      ids.sort(() => R.r() - .5); R.end = { t: 'end', s: R.base + o.len, z: togo(), ids }; R.end.born = -9; R.ents.push(R.end); beep(660, .1); setTimeout(() => beep(880, .14), 120);
    }
    move(dt); if (R.o.crew) arrive(); hud();
    if (R.end && !R.asked && R.pz.open && R.end.z < (o.n < 3 ? 30 : 36)) { R.asked = 1; if (!R.tut) hint(wanted(o), 12); } // once the roadblock is gone, so nothing covers it
    if (R.end && R.end.z <= 2.2 && !R.back && R.state === 'ride') { const i = R.x < -.33 ? 0 : R.x > .33 ? 2 : 1; const got = R.end.ids[i]; if (got !== o.cust && (!R.wrong || o.safe)) askAgain(got); else if (got === o.cust && R.legs[R.leg + 1]) handOver(); else { R.got = got; finish(true); } }
    if (o.safe) R.clk = Math.min(R.clk, o.time + R.extra - 1); // nobody is late on the first two levels, so the clock never shows it either
    const left = o.time + R.extra - R.clk; if (left < D.HURRY && !R.warned && !R.asked) { R.warned = 1; hint(`<b class="ask">${tr`Sắp trễ giờ!`}</b>`, 1.6); }
    if (left < 0 && R.state === 'ride' && !o.safe) { R.late = 1; finish(false); }
  }
  const gone = () => R.dist - R.base, togo = () => R.base + R.o.len - R.dist; // how far on the way to this customer, and what is left of it
  // Several orders on one ride: the right customer has theirs, and the same street goes on to the next one with new jobs, new clues and a new deadline.
  function handOver() {
    const o = R.o, e = R.end, i = e.ids.indexOf(o.cust), next = R.legs[++R.leg], G = D.DROP, who = { x: (i - 1) * .66, get z() { return e.z + .5; }, h: .92 };
    mend(G.hp); R.stay = G.stay; R.bubbles = [{ e: who, t: pick(Math.random, D.TALK[o.cust].ok)[0], d: G.stay }]; hush(); glow('#54cf7a', .6); wonHearts(G.hp); for (const x of [-.7, 0, .7]) puff(x, .9, 1.2, 12, { s: 'conf', c: PARTY, v: .8, up: 1.9, g: 1.8, life: 1.7, r: .06 }); beep(523, .2, 'triangle', .07, 1046);
    R.served = e; R.end = null; R.base = e.s; Object.assign(R, { asked: 0, wrong: 0, warned: 0, wall: null, road: null, maze: null, used: {}, did: [], tips: [], path: [] }); // everyone is rested again
    R.o = { ...next, life: Math.max(3, Math.round(R.pow * G.keep)) }; const p = plan(R.o), turns = R.o.map ? [] : corners(R.o, p.ev), on = q => ({ ...q, s: q.s + R.base }); // the road is planned for the hearts the rider has by now
    Object.assign(R, { ...p, ev: p.ev.map(on) }); R.turns.push(...turns.map(on)); shape(); hudAt = 0;
    { const rest = R.legs.slice(R.leg).reduce((q, l) => q + l.len, 0), left = R.o.time - R.legs[R.leg - 1].time; R.fuel = Math.max(R.fuel, Math.min(1, rest * 1.08 / (R.o.tank || TANK))); R.extra += Math.max(0, Math.ceil(12 - (R.o.time + R.extra - R.clk - left))); } // never save a ride that can no longer be won: enough petrol for the rest, and 12 minutes in hand
    const { clk, fuel, coins, hits, wrongs, won, right, wear, sky } = R; // the checkpoint. own: hearts that come from upgrades and the rider, counted again on the next try
    save.point = { v: ROADS_V, n: o.n, done: R.legs.slice(0, R.leg).map(q => ({ cust: q.cust, jobs: q.jobs })), pow: R.pow, own: vigor(), shield: R.shield, extra: R.extra, has: { clk, fuel, coins, hits, wrongs, won, right, wear, sky } }; persist();
  }
  function rideOn() { // the three step aside
    const e = R.served; R.stay = 0; e.dead = 1; e.ids.forEach((id, i) => { if (id) R.fx.push({ img: 'c_' + id, x: (i - 1) * .66, z: e.z + .5, fly: i ? 1.2 : -1.2, soft: 1, a: 0, y: 0, dw: .56 * girth(id) }); });
    const n = R.legs.length - R.leg; hint(`<b class="ask">${tr`Còn ${n} đơn, chạy tiếp!`}</b>`, 2.2); clip('engine', 0, 180, .3, 'sawtooth', .03, 420);
  }

  function askAgain(id) { // the first wrong person at the finish only costs time and a star: they stay where they are with a ❌ over the head (e.no), the scooter rolls back and the rider chooses again. Riding into the same person again is a wrong choice too. Always leaves time for that second try
    const lost = Math.round(clamp(R.o.time + R.extra - R.clk - 5, 0, D.JOB.miss)); (R.end.no = R.end.no || {})[id] = 1; R.wrong = 1; R.wrongs++; R.back = 20; R.clk += lost;
    glow('#e8352c'); fumes(16, .12); beep(300, .25, 'triangle', .07, 150); if (lost) pop(tr`−${lost} phút`, R.x, 0, .95); hint(`<b class="ask">${tr`Hỏi nhầm rồi! Thử người khác.`}</b>` + (R.o.gossip ? heard(R.tips) : clues(R.o)), 9);
  }
  const asksFor = id => Object.keys(D.JOBS).find(q => D.JOBS[q].boss === R.o.boss && D.JOBS[q].ok[0] === id); // what this boss can demand of this person, if anything
  function demand(b) { // one of the boss's demands comes up the road: an ordinary roadblock, so the helpers, the bar and the penalty work as always. A different person each time, then the one only the shipper can do
    const last = !!b.who && !b.who.length, k = D.BOSSES[b.k]; if (!b.who) { b.who = R.o.crew.filter(asksFor).sort(() => Math.random() - .5); const i = b.who.findIndex(id => !(R.used[id] > R.stop + 1)); if (i > 0) b.who.unshift(...b.who.splice(i, 1)); } // whoever still rests from the road is not asked first
    if (last) { R.o.crew.forEach(id => { R.used[id] = R.stop + 2; }); b.me = 1; R.bubbles = []; say(b, k.last, 2.6); }
    const id = last ? 'me' : b.who.shift(); gid++; hudAt = 0;
    R.ents.push({ t: 'job', k: asksFor(id), toss: 1, x: 0, z: 34, ph: 0, gid, born: R.t, ask: [last ? tr`Việc này là của mình!` : tr`Cần giúp! Chạm một người để nhờ.`, 2.5] });
    beep(330, .2, 'triangle', .05, 440);
  }
  function onRoad(b, dt) { // a boss with `road`: its demands are roadblocks on the way. True while one is due: nothing new is thrown until the air is clear
    if (b.me || jobs().length || (b.road -= dt) > 0 || R.dark > 0) return false;
    if (!b.act && !R.ents.some(q => q.t === 'jd' && !q.dead)) { demand(b); b.road = D.BOSSES[b.k].road; } return true;
  }
  const hit = () => R.o.hit && harder(R.o.hit) || Math.max(4, Math.round(R.pow * .2)); // hearts a boss's shot costs, shown on it: `hit` of the level, else a fifth of what the rider has when it is thrown
  const toss = (b, to = R.x, late = 0) => R.ents.push({ t: 'jd', req: hit(), born: -9, x: b.x, z: b.z - .5 + late, vx: clamp((to - b.x) / ((b.z - .5 + late) / 6.5), -.7, .7), s: pick(Math.random, D.BOSSES[b.k].shots) });
  function skill(b, dt) { // see SKILLS
    if (!R.o.skill) return; const k = b.act ? b.act.k : R.o.rage && b.hp <= b.max / 2 && !b.raged ? R.o.rage : R.o.skill, S = D.SKILLS[k];
    if (!b.act) { if (R.o.rage && !b.mad && b.hp <= b.max / 2) { b.mad = 1; b.cast = Math.min(b.cast, .8); } if ((b.cast -= dt) > 0) return; b.act = { k, t: 0, x: clamp(R.x, -.62, .62) }; b.cast = S.every; b.raged = k === R.o.rage; hint(`<b class="ask">${S.n}</b>`, 1.3); beep({ wad: 700, quake: 90, freeze: 1400, dark: 220, slipper: 500 }[k], .35, k === 'quake' ? 'sawtooth' : 'triangle', .06, { wad: 1000, quake: 50, freeze: 500, dark: 60, slipper: 950 }[k]);
      if (k === 'freeze') { R.frozen = S.last; glow('#8fd8ff', .7); [0, .52, -.52].forEach((x, i) => R.ents.push({ t: 'jd', req: hit(), born: -9, x: clamp(b.act.x + x, -.85, .85), z: 6.2 + i * 2.2, vx: 0, s: pick(Math.random, D.BOSSES[b.k].shots) })); }
      if (k === 'dark') R.dark = S.last; return; }
    const a = b.act; a.t += dt; const on = a.t >= S.wait;
    if (k === 'quake') { R.shake = reduce ? 0 : .2; if (on && !a.done) { a.done = 1; const gap = pick(Math.random, [0, 1, 2, 3, 4]); let one = 0; [-.8, -.4, 0, .4, .8].forEach((x, i) => { if (i !== gap) R.ents.push({ t: 'jd', req: hit(), born: -9, img: 'stone', free: one++ ? 1 : 0, x, z: b.z - 1, vx: 0 }); }); } }
    if (k === 'slipper' && on && !a.done) { a.done = 1; for (const s of [-1, 1]) R.ents.push({ t: 'jd', req: hit(), born: -9, img: 'slipper', x: s * .8, z: b.z - (s < 0 ? 1 : 5), vx: 0, side: s, ph: 0 }); }
    if (k === 'wad' && on && !a.done) { a.done = 1; beep(200, .5, 'triangle', .07, 80); R.ents.push({ t: 'jd', req: Math.round(hit() * 1.5), born: -9, img: 'wad', dw: .62, w: .3, x: a.x, z: b.z - .5, vx: 0 }); }
    if (a.t > S.wait + S.last && !R.ents.some(e => e.img === 'wad' && !e.dead)) b.act = null; // nothing else is thrown until the ball is past
  }
  function bossOut() { // out of patience
    const b = R.boss; if (!b) return; b.dead = 1; R.boss = null; R.dark = Math.min(R.dark, .3); const k = D.BOSSES[b.k];
    R.coins += 6;
    R.fx.push({ img: b.k, x: b.x, z: b.z, fly: 1, a: 0, y: 0, dw: k.dw * 1.35 }); R.bubbles = []; if (k.note) memo(k.who, k.n, k.bye); else say({ x: b.x * .5, z: b.z, h: .7 }, k.bye, 2.6);
    R.ents.forEach(e => { if (e.t === 'jd') e.dead = 1; else if (e.toss && !e.done) { e.dead = 1; if (e.id) R.used[e.id] = 0; } }); // a demand still on the road goes with it
    beep(300, .4, 'triangle', .07, 900);
  }

  function openCrate(e) {
    e.dead = 1; R.fx.push({ loot: e.c, x: e.x, z: e.z, a: 0 }); glow('#54cf7a', .5); clip('boost', 0, 600, .2, 'triangle', .06, 1200);
    if (e.c === 'mend') { mend(2); wonHearts(2, 1); } else { R.shield = Math.min(2, R.shield + 1); pop('+1 🛡️', R.x, 1, .9); }
  }
  function move(dt) {
    const near = (e, w, dz) => (!R.way || e.way) && Math.abs(R.x - e.x) < w + .09 && Math.abs(e.z) < dz;
    for (const e of R.ents) {
      if (e.dead) continue; if (e.f > 0) e.f -= dt;
      if (e.t === 'e') {
        const k = D.KINDS[e.k]; e.z -= R.sp * (1 - k.v / KV) * dt; if (e.walk) e.x = clamp(e.x0 + Math.sin(R.t * 1.3 + e.ph) * e.walk, -.9, .9);
        if (k.sting) { if (near(e, k.w, .4) && R.inv <= 0) { sting(e); if (R.state !== 'ride') return; defeat(e, k); } }
        else if (R.pow >= e.req && !R.o.minus) { if (near(e, k.w, k.alive ? 1.3 : .7)) { clip('bump', 0); defeat(e, k); } }
        else if (near(e, k.w, .4) && R.inv <= 0) { const hits = R.hits; crash(e); if (R.state !== 'ride') return; if (R.hits > hits) R.buff.broken = 4; defeat(e, { ...k, coin: 0 }); }
      } else if (e.t === 'hole') { e.z -= R.sp * dt; if (!e.hit && (!R.way || e.way) && Math.abs(e.x - R.x) < POT && Math.abs(e.z) < .5) { e.hit = 1; if (R.inv <= 0) { sting(e); if (R.state !== 'ride') return; R.slow = .5; } } }
      else if (e.t === 'light') {
        e.z -= R.sp * dt;
        if (e.z < .3 && !e.past) { e.past = 1; if (!e.held) { R.bubbles = []; say({ get x() { return R.x; }, z: 0, h: .695 }, pick(Math.random, D.PHEW), 1.7); beep(700, .14, 'triangle', .05, 1200); } } // made the green
      }
      else if (e.t === 'pad') { e.z -= R.sp * dt; if (e.z < .1) { e.dead = 1; const up = (R.x < 0 ? 0 : 1) === e.fast; for (const b of ['jam', 'speed', 'boost', 'half']) delete R.buff[b]; R.buff[up ? 'boost' : 'half'] = 3.4; if (up) { const l = R.ents.find(q => q.t === 'light' && q.z > 1), next = R.ev.find(q => q.t === 'light'); if (l) l.go = Math.max(l.go, 5.2); else if (next) next.go = 7; } if (up) clip('fly', 0, 400, .4, 'sawtooth', .04, 1400); else beep(400, .4, 'sawtooth', .04, 120); } }
      else if (e.t === 'gate') { e.z -= R.sp * dt; if (e.z < .1) { e.dead = 1; board(e.g[R.x < 0 ? 0 : 1], e.wx); } }
      else if (e.t === 'pow') { e.z -= R.sp * dt; if (e.z < .1) { e.dead = 1; pickPower(e.g[R.x < 0 ? 0 : 1]); } }
      else if (e.t === 'job') {
        const how = howOf(e); if (e.ask && calling()) { if (!e.id && !e.skip) hint(...e.ask); e.ask = null; }
        if (e.top && e.mate.dead) e.up = Math.max(0, e.up - dt * 4);
        if (e.skip) e.z -= R.sp * (how === 'slow' ? .7 : 1) * dt;
        else if (e.done) e.z -= R.sp * dt;
        else {
          if (how === 'slow') { e.z = Math.max(2.3, e.z - R.sp * dt); if (e.z === 2.3) e.on = 1; }
          else e.z -= R.sp * dt;
          doJob(e);
        }
      }
      else if (e.t === 'row') { e.z -= R.sp * dt; if (e.z < .3 && !e.tried && !R.way) { slip(e); if (R.state !== 'ride') return; } }
      else if (e.t === 'junc') { e.z -= R.sp * dt; if (!e.past) { atGate(e); openGate(e); } if (e.z < .1 && !e.past) { if (e.id === e.lock) openGate(e, 1); if (e.id) { R.used[e.id] = 0; e.id = null; } choose(e); } }
      else if (e.t === 'tee') { e.z = e.s - R.dist; if (e.z < .1 && !e.past) takeTee(e); }
      else if (e.t === 'fork') { e.z -= R.sp * dt; if (!e.past) openGate(e); if (e.z < .1 && !e.past) { if (e.id === e.lock) openGate(e, 1); e.past = 1; if (e.id) { R.used[e.id] = 0; e.id = null; } } if (e.past && !e.in && !R.way && e.k !== 'fuel' && e.z > -D.WAY.late && faces(e)) { e.in = 1; takeWay(e); } if (e.k === 'up' && R.dist < e.s0 + D.WAY.len + 3) continue; }
      else if (e.t === 'wall') { e.z -= R.sp * dt; if (e.z < 1.1) breakWall(e); }
      else if (e.t === 'crate') { e.z -= R.sp * dt; if (e.z < .1) { if (!R.way && R.x * e.x > 0) openCrate(e); else e.dead = 1; } }
      else if (e.t === 'end') e.z = e.s - R.dist;
      else if (e.t === 'over') {
        // peek in slowly at the bottom edge, draw level, then pull ahead
        const past = e.z > .9; e.v = Math.min(past ? 7 : 1.8, e.v + dt * (past ? 3 : .4)); e.z += (e.v + (R.top - R.sp) * .6) * dt; // others keep rolling when we slow down
        e.x0 = e.x0 == null ? e.x : e.x0; { const m = .98 - D.OVERTAKE[e.k].dw / 2; e.x = clamp(e.x0 + Math.sin(R.t * 1.1 + e.ph) * .05, -m, m); } /* all of it on the road */
        if (!e.said && e.z > -2.3) { e.said = 1; murmur(e, pick(Math.random, D.OVERTAKE[e.k].say), 2); honk(e.k); }
        if (!e.hit && Math.abs(e.z) < .55 && Math.abs(e.x - R.x) < D.OVERTAKE[e.k].w + .1) { e.hit = 1; e.v = 3.2; e.x0 = clamp(e.x0 + (e.x0 >= R.x ? .4 : -.4), -.8, .8); crash(e, tr`Bị quẹt xe!`); }
        if (e.z > FAR) e.dead = 1;
      } else if (e.t === 'hunt') { // closes in from behind and lines up with the rider, its lane turns red, then it shoots forward: be somewhere else
        const k = D.HUNT.KINDS[e.k], H = { ...D.HUNT, ...k }; e.at += dt; if (k.say && !e.said) { e.said = 1; say(e, k.say, 1.8); if (HORN[e.k]) honk(e.k); }
        if (e.at < H.aim) { e.z += (-1.25 - e.z) * Math.min(1, dt * 3); { const m = .98 - k.dw / 2; e.x = clamp(e.x + clamp(R.x - e.x, -H.turn * dt, H.turn * dt), -m, m); } }
        else if (e.at < H.aim + H.lock) { if (!e.lock) { e.lock = 1; beep(300, .3, 'square', .05, 520); } }
        else { e.z += H.dash * dt; if (!e.hit && Math.abs(e.z) < .45 && Math.abs(e.x - R.x) < k.w + .09) { e.hit = 1; crash(e, tr`Thấy vệt đỏ thì né!`); if (R.state !== 'ride') return; } else if (!e.hit && !e.free && e.z > .6) { e.free = 1; pop(tr`Né đẹp!`, R.x, 0, .9); beep(700, .14, 'triangle', .05, 1200); } if (e.z > 34) e.dead = 1; }
      } else if (e.t === 'debt') { // runs ahead; tail him to get the money back, then he escapes
        e.at += dt; e.z += (e.at < 7 ? (13 - e.z) * Math.min(1, dt * 2) : 16 * dt); e.x = Math.sin(e.at * 1.5) * .6;
        if (!e.said && e.z < 18) { e.said = 1; say(e, tr`Tháng sau tao trả mà!`, 2.6); hint(tr`Bám sau lưng nó để đòi nợ!`, 2.6); }
        if (e.z < 18 && e.c < 12 && Math.abs(e.x - R.x) < .24 && (e.owe = (e.owe || 0) + dt) > .25) { e.owe = 0; e.c++; e.f = .1; R.coins++; pop('+1 💵', e.x, e.z); beep(980, .06, 'triangle', .03, 1300); }
        if (e.z > 46) e.dead = 1;
      } else if (e.t === 'boss') {
        e.z += ((jobs().some(q => q.toss) ? 21 : 15) - e.z) * Math.min(1, dt * 1.5); e.at += dt; e.x = Math.sin(e.at * .9) * .5; // steps back while someone deals with its demand
        if (e.road != null) { e.off += ((jobs().some(q => q.z > e.z - 2) ? 1 : 0) - e.off) * Math.min(1, dt * 4); e.x = lerp(e.x, .5, e.off); } // steps aside for a roadblock coming up behind it
        const due = e.road != null && onRoad(e, dt), busy = jobs().length; if (!busy && (!due || e.act)) skill(e, dt); // never on top of a demand
        if (e.act && e.act.k !== 'dark') e.shot = Math.max(e.shot, .9); // busy with the skill
        if (e.road != null && (due || busy)) e.shot = Math.max(e.shot, .6); else if ((e.shot -= dt) <= 0) { // a full boss gets worse as it loses patience, like LastZ's: one sheet, then two at once, then faster
          const left = e.hp / e.max, mood = R.o.mini && !(left <= R.o.mad) ? 1 : left; e.shot = mood > .3 ? 1.5 : 1.25; toss(e); if (mood <= .6) { const mid = Math.abs(R.x) < .3; toss(e, mid ? .66 * (Math.random() < .5 ? -1 : 1) : R.x > 0 ? -.72 : .72, mid ? 4.5 : 0); } // the second one never beside the first: over at the other edge with the middle free, or, for a rider in the middle, well behind it
        }
      } else if (e.t === 'jd') { e.z -= 6.5 * dt; if (e.side) { const was = e.x; e.x = e.side * .8 * Math.cos((e.ph += dt) * 2.6); e.vx = (e.x - was) / Math.max(dt, 1e-4); } else e.x += e.vx * dt; if (Math.abs(e.x - R.x) < (e.w || .22) && Math.abs(e.z) < .4) { e.dead = 1; crash(e); } else if (e.z < -.5 && e.free) e.dead = 1; else if (e.z < -.5 && R.boss) { e.dead = 1; pop(tr`Né đẹp!`, R.x, 0, .9); R.boss.f = .15; if (--R.boss.hp <= 0 && !R.boss.dead) bossOut(); } }
      if (e.z < -3.4) e.dead = 1;
    }
    R.ents = R.ents.filter(e => !e.dead);
    for (const f of R.fx) { f.a += dt; if (f.fly) { f.x += f.fly * dt * 1.7; f.z -= R.sp * .35 * dt; } }
    R.fx = R.fx.filter(f => f.a < (f.end || (f.t ? FLY.life : 1.1)));
    for (const b of R.bubbles) b.d -= dt; R.bubbles = R.bubbles.filter(b => b.d > 0 && !b.e.dead);
  }

  // ---------- ride: hud ----------
  let hudAt = 0; const arrow = d => d > 0 ? '→' : '←';
  let head = 0; // the shipper on the progress bar: moved every frame and by transform, so it glides between whole pixels
  function progress(dt) {
    if (!R || !R.o || R.state === 'home') return; const goal = clamp(gone() / R.o.len, 0, 1); head += (goal - head) * Math.min(1, dt * 8);
    const [bar, face] = $('prog').children; bar.style.transform = `scaleX(${head.toFixed(5)})`; face.style.transform = `translateX(${(head * 100).toFixed(3)}%)`;
  }
  function hud() {
    if (R.t < hudAt) return; hudAt = R.t + .1;
    const o = R.o, left = o.time + R.extra - R.clk, t = $('time');
    t.innerHTML = `<span><small>${tr`Bây giờ`}</small>${clock(o, R.clk)}</span><span${R.jump > 0 || R.due < dueAt() ? ' class="up"' : ''}><small>${tr`Giao trước`}</small>${clock(o, R.due == null ? dueAt() : R.due)}</span>`; t.classList.toggle('hot', left < D.HURRY && !o.safe);
    $('turn').textContent = R.boss ? D.BOSSES[R.o.boss].n : R.junc < 70 ? tr`Ngã tư · ${meters(Math.max(0, R.junc))} m` : R.road && R.road.type === 'alley' && (R.wind || !R.next || R.next.d > 20) ? (R.wind ? arrow(R.wind) : '') : R.next ? arrow(R.next.dir) + (R.next.d < 8 ? '' : ` ${meters(R.next.d)} m`) : ''; // empty on a straight road: the pin on the horizon has the distance
    $('title').textContent = tr`CẤP ĐỘ ${o.n}` + (R.legs[1] ? ` · ${R.leg + 1}/${R.legs.length}` : ''); // which order of how many
    $('hpbox').innerHTML = R.shield ? icons(`<b>🛡️ ${R.shield}</b>`) : ''; cv.setAttribute('aria-label', tr`Đường phố. Còn ${R.pow} tim`);
    $('fuelBar').style.width = R.fuel * 100 + '%'; $('fuel').className = R.fuel < .25 ? 'low' : R.fuel < .55 ? 'mid' : ''; $('fuel').setAttribute('aria-label', tr`Bình xăng còn ${Math.round(R.fuel * 100)}%`);
    $('buffs').innerHTML = Object.entries(R.buff).map(([k, v]) => `<span class="${D.BUFFS[k][1] ? '' : 'bad'}">${D.BUFFS[k][0]} · ${Math.ceil(v)}s</span>`).join('');
    team();
    drawMap($('mapS'), o, Math.max(.001, gone() / o.len), 1.7);
  }
  // The crew, right above the job: tap to send, grey while they help or rest, glowing while a job waits.
  function team() {
    const o = R.o, box = $('team'); $('ride').classList.toggle('hascrew', !!o.crew && R.state !== 'home'); if (!o.crew) return;
    const all = squad(), key = o.id + all.length + set.lang; if (box.dataset.key !== key) { box.dataset.key = key; box.innerHTML = all.map(id => `<button data-id="${id}" aria-label="${tr`Giao việc cho ${D.CREW[id].n}: ${D.CREW[id].skill.replace(/\*/g, '')}`}"><i style="background-image:url(&quot;${A.url(A.src['c_' + id]).replace(/'/g, '%27')}&quot;)"></i><b>${D.CREW[id].n}</b><span></span></button>`).join(''); }
    stack(); const call = !!waiting(); box.classList.toggle('call', call); box.classList.toggle('done', !calling()); // out of the way until something is close
    for (const b of box.children) { const id = b.dataset.id, t = R.used[id] === Infinity ? D.CREW[id].skill : away(id) ? sits(id) : call || calling() ? D.CREW[id].skill : ''; b.disabled = away(id); if (b.dataset.t !== t) { b.dataset.t = t; b.lastElementChild.innerHTML = clue(t); } } // what they are good at only shows when someone is needed
  }
  $('team').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) assign(b.dataset.id); });
  $('team').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !e.detail) assign(b.dataset.id); }); // keyboard and screen readers
  // Everything on the phone is seen at once, never scrolled: the map takes the room that is left, and on a very low screen the words get a little smaller too.
  function fitPhone() {
    const big = $('big'); if (!big || !R || !$('sheet').classList.contains('on')) return; const box = $('box'), inn = box.querySelector('.in'), full = () => box.scrollHeight > box.clientHeight;
    inn.classList.remove('tight'); Object.assign(inn.style, { width: '', transform: '', marginBottom: '' }); if (full()) inn.classList.add('tight'); // roomy first, then closer together, then smaller
    for (let z = .97; z > .6 && full(); z -= .03) { Object.assign(inn.style, { width: 100 / z + '%', transform: `scale(${z})` }); inn.style.marginBottom = (z - 1) * inn.offsetHeight + 'px'; }
    big.width = big.clientWidth * 2; big.height = big.clientHeight * 2; drawMap(big, R.o, Math.max(.001, gone() / R.o.len));
  }
  function openPhone() {
    if (!R || R.state !== 'ride') return; R.state = 'pause'; const o = R.o, c = custOf(o), late = o.time + R.extra - R.clk;
    const tile = (k, v, bad) => `<span><small>${k}</small><b${bad ? ' class="neg"' : ''}>${v}</b></span>`, wall = !(o.crew && !mixed(o) || !R.pz.need || !R.wall && gone() > o.len * .9 || !o.crew && R.pz.open);
    sheet(`<div class="bh"><span>${tr`Cấp độ ${o.n}`}</span></div><div class="chart${o.map ? ' tall' : ''}"><canvas id="big"></canvas></div><div class="in">${o.map ? legend() : ''}<h2>${mystery(o) ? tr`Khách là ai đây?` : tr`Giao cho ${c.n}`}</h2><b class="to">${o.to}</b>${mystery(o) ? '' : `<p class="to">${c.d}</p>`}<p class="q">“${o.note}”</p>
      <div class="tiles">${tile(tr`Còn lại`, `${meters(Math.max(0, togo()))} m`)}${tile(tr`Bây giờ`, clock(o, R.clk))}${tile(tr`Giao trước`, clock(o, o.time + R.extra), late < 10)}${wall ? tile(D.WALLS[R.pz.wall].n, R.pow >= R.pz.need ? tr`đủ ❤️ phá` : tr`thiếu ${R.pz.need - R.pow} ❤️`, R.pow < R.pz.need) : ''}</div>
      ${!mystery(o) ? '' : o.gossip ? about(o) : `<div class="prof"><small>${tr`Hồ sơ khách`}</small>${clues(o)}</div>`}
      <div class="two">${rookie() ? `<button class="btn" id="go">${tr`Đóng`}</button>` : `<button class="btn line" id="quit">${tr`Về nhà`}</button><button class="btn" id="go">${tr`Chạy tiếp`}</button>`}</div></div>`);
    fitPhone();
    $('go').onclick = () => { hideSheet(); R.state = 'ride'; }; if ($('quit')) $('quit').onclick = () => cut(home0);
  }
  $('mini').onclick = openPhone; $('pause').onclick = () => settings(1);
  function comeBack() { // the player left the game in the middle of a ride: ask before going on
    if (!R || R.state !== 'ride') return; R.state = 'pause'; const at = Math.max(0, Math.min(100, gone() / R.o.len * 100));
    sheet(`<div class="in"><img class="cust" alt="" src="${A.url(A.src[heroPic()])}"><h2>${tr`Mừng bạn quay lại!`}</h2><p class="q">${tr`Chơi tiếp chuyến đang chạy dở?`}</p>
      <div class="trip"><p><b>${tr`Cấp độ ${R.o.n}`}</b><span>${tr`Còn ${meters(Math.max(0, togo()))} m`}</span></p><div><i style="width:${at}%"></i><s style="left:${at}%;background-image:url(&quot;${A.url(A.src.face).replace(/'/g, '%27')}&quot;)"></s>${$('prog').querySelector('svg').outerHTML}</div></div>
      <div class="two"><button class="btn line" id="quit">${tr`Không`}</button><button class="btn" id="go">${tr`Có`}</button></div></div>`);
    $('go').onclick = () => { hideSheet(); R.state = 'ride'; }; $('quit').onclick = () => cut(home0);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) comeBack(); });

  // ---------- results ----------
  const again = () => tr`Chơi lại`;
  function finish(ok, wall) {
    if (R.state === 'over') return; R.state = 'over'; $('hint').classList.remove('on');
    if (!ok) { // lost: same order, same boards, try another way
      const run = R, w = D.WALLS[R.pz.wall]; hushEngine(); clip('dead', .15, 200, .3, 'triangle', .07, 90);
      setTimeout(() => { if (R !== run) return;
        sheet(`<div class="in"><img class="cust" alt="" src="${A.url(A.src[wall ? R.pz.wall : heroPic()])}"><h2 class="bad">${wall ? tr`Không đủ tim!` : run.late ? tr`Trễ giờ rồi!` : tr`Hết tim rồi!`}</h2><p class="q">${wall ? w.hit : run.late ? tr`Đồ nguội hết, khách hủy đơn. Thử lại nha!` : tr`Hết sức giao hàng rồi!`}</p>
          <button class="btn" id="again">${again()}</button><button class="btn line" id="give">${tr`Về nhà`}</button></div>`);
        $('again').onclick = () => cut(() => run.o.crew && run.o.n > 4 ? phone(run.o.n) : startRide(run.o)); $('give').onclick = () => cut(home0);
      }, 900); return;
    }
    const o = R.o, right = R.got === o.cust, first = o.n >= save.level, rows = [], face = `<img class="cust" alt="" src="${A.url(A.src['c_' + R.got])}">`;
    const title = !right ? tr`Giao nhầm người!` : tr`Giao đúng hẹn!`, talk = pick(Math.random, D.TALK[R.got][right ? 'ok' : 'wrong']);
    const chat = [[{ x: (R.end.ids.indexOf(R.got) - 1) * .66, z: R.end.z + .5, h: .92 }, talk[0]], [{ x: R.x, z: 0, h: .695 }, talk[1]]], slips = R.hits + R.wrongs, stars = !right ? 0 : slips ? slips < 3 ? 2 : 1 : 3;
    if (right) {
      const pay = first ? o.pay : Math.round(o.pay / 2); rows.push([first ? R.legs[1] ? tr`Phí ship (${R.legs.length} đơn)` : tr`Phí ship` : tr`Phí ship (chạy lại)`, pay]);
      if (Math.round(R.coins)) rows.push([R.coins > 0 ? tr`Nhặt dọc đường` : tr`Tiêu dọc đường`, Math.round(R.coins)]);
      if (R.won) rows.push([tr`Thưởng giúp người: ${R.won}`, R.won * D.JOB.pay]);
      rows.push([tr`Tip đúng giờ`, 5]);
      save.stars[o.n] = Math.max(save.stars[o.n] || 0, stars); if (first) save.level = o.n + 1; if (point(o.n)) delete save.point;
    }
    const sum = rows.reduce((q, w) => q + w[1], 0); save.money = Math.max(0, save.money + sum); persist();
    if (right) { glow('#54cf7a', .6); for (const x of [-.7, 0, .7]) puff(x, .9, 1.2, 18, { s: 'conf', c: PARTY, v: .8, up: 1.9, g: 1.8, life: 1.7, r: .06 }); } else { glow('#e8352c'); fumes(16, .12); }
    beep(right ? 523 : 200, .2, 'triangle', .07, right ? 1046 : 90);
    const run = R, receipt = () => {
      if (R !== run || run.closed) return; run.closed = 1; run.skip = null; const next = o.n < LAST;
      sheet(`<div class="in">${face}<h2${right ? '' : ' class="bad"'}>${title}</h2>${right ? `<p class="big">${starRow(stars)}</p>` : ''}${right ? rows.map(q => `<div class="kv"><span>${q[0]}</span><b class="${q[1] < 0 ? 'neg' : 'pos'}">${signed(q[1])}</b></div>`).join('') + `<div class="kv t"><span>${tr`Tổng`}</span><b>${signed(sum)}</b></div>` : `<p class="q">${mystery(o) ? tr`Không phải người này rồi! Đơn sau nhớ đọc kỹ hồ sơ nha.` : tr`Đơn này của ${custOf(o).n}: ${custOf(o).d}`}</p>`}<button class="btn" id="ok">${!right ? again() : next ? tr`Cấp độ tiếp theo` : tr`Về nhà`}</button></div>`);
      $('ok').onclick = () => right && first && o.n > 1 ? night(o.n) : cut(() => !right ? (o.crew && o.n > 4 || o.hidden ? phone(o.n) : startRide(o)) : home(next ? o.n + 1 : o.n));
    };
    R.bubbles = [];
    chat.forEach((c, i) => setTimeout(() => { if (!run.closed) { run.bubbles = [{ e: c[0], t: c[1], d: 9 }]; beep(i ? 420 : 600, .08, 'triangle', .05); } }, 150 + i * 1900));
    setTimeout(receipt, chat.length ? 3900 : 700); run.skip = chat.length ? receipt : null; // tap to skip the chat
  }
  function mailIn() { // the mailbox button shows itself in the middle of the screen, then flies to the left
    const b = $('mailb'), h = $('home'); if (reduce || !b.animate) return; const q = b.getBoundingClientRect(), w = h.getBoundingClientRect(), x = (w.left + w.width / 2 - q.left - q.width / 2) / SEEN, y = (w.top + w.height * .45 - q.top - q.height / 2) / SEEN, to = (a, c, z) => `translate(${x * a}px,${y * c}px) scale(${z})`;
    h.classList.add('fly'); const fly = b.animate([{ transform: to(1, 1, 0), easing: 'ease-out' }, { transform: to(1, 1, 2.5), offset: .14 }, { transform: to(1, 1, 2.1), offset: .2 }, { transform: to(1, 1, 2.2), offset: .48, easing: 'ease-in' }, { transform: to(.55, .8, 1.8), offset: .66, easing: 'ease-out' }, { transform: to(0, 0, 1), offset: .88 }, { transform: 'scale(1.18)', offset: .94 }, { transform: 'none' }], { duration: 1900, delay: CUT, fill: 'backwards' });
    setTimeout(() => beep(660, .16, 'triangle', .05, 990), CUT + 100); fly.finished.catch(() => { /* cut short */ }).then(() => { h.classList.remove('fly'); beep(880, .09, 'triangle', .05, 1100); });
  }
  function mailbox() { // job replies so far, newest first; opening it clears the red dot
    save.read = save.level - 1; persist(); $('mailb').classList.remove('new');
    sheet(`<div class="bh"><span>${tr`Hộp thư`}</span></div><div class="in mails">${D.MAIL.slice(POST - 1 /* only letters that have come as a popup */, save.level - 1).reverse().map(m => `<h3>${m[0]}</h3><p class="q">${m[1]}</p>`).join('')}</div><div class="foot"><button class="btn" id="ok">${tr`Đóng`}</button></div>`);
    $('ok').onclick = hideSheet;
  }
  const KNOBS = { music: 'Nhạc nền', sound: 'Âm thanh' };
  function settings(riding) { // also the pause menu of a ride, as in LastZ: the same sheet, with the way on and the way home
    if (riding) { if (!R || R.state !== 'ride') return; R.state = 'pause'; }
    sheet(`<div class="bh"><span>${riding ? tr`Tạm dừng` : tr`Cài đặt`}</span></div><div class="in setts">${Object.keys(KNOBS).map(k => `<label><b>${tr(KNOBS[k])}</b><input type="range" min="0" max="100" step="5" data-knob="${k}"></label>`).join('')}
      <div class="lang"><b>${tr`Ngôn ngữ`}</b><span role="group" aria-label="${tr`Ngôn ngữ`}"><button data-lang="en" lang="en" aria-label="English">ENG</button><button data-lang="vi" lang="vi" aria-label="Tiếng Việt">VN</button></span></div><button class="btn" id="ok">${riding ? tr`Chạy tiếp` : tr`Đóng`}</button>${riding ? `<button class="btn line" id="quit">${tr`Về nhà`}</button>` : ''}</div>`);
    document.querySelectorAll('[data-knob]').forEach(q => {
      const k = q.dataset.knob, shown = () => { q.style.setProperty('--v', q.value + '%'); };
      q.value = Math.round(set[k] * 100); shown(); q.oninput = () => { set[k] = q.value / 100; shown(); volume(); }; q.onchange = () => { keepSet(); if (k === 'sound') beep(620, .14, 'triangle', .06, 900); };
    });
    document.querySelectorAll('[data-lang]').forEach(q => { q.setAttribute('aria-pressed', q.dataset.lang === set.lang); q.onclick = () => { if (q.dataset.lang === set.lang) return; set.lang = q.dataset.lang; keepSet(); speak(); if (riding) retell(); else home(); settings(riding); beep(520, .06); }; });
    $('ok').onclick = () => { hideSheet(); if (riding) R.state = 'ride'; }; if (riding) $('quit').onclick = () => cut(home0);
  }
  function retell() { // the ride goes on in the other language: whatever is on the screen is said again
    [R.o, ...R.legs].forEach(reword); R.state = 'ride'; R.bubbles = []; R.offer = null; $('memo').classList.remove('on'); hush(); if (R.asked) hint(wanted(R.o), 12); hudAt = 0; hud();
  }
  const FIXED = [...document.querySelectorAll('[aria-label]')].map(q => [q, q.getAttribute('aria-label')]); // texts written in index.html
  function speak() { window.LANG.set(set.lang); FIXED.forEach(([q, v]) => q.setAttribute('aria-label', tr(v))); $('skip').textContent = tr`Bỏ qua`; $('next').textContent = tr`Chạm để tiếp tục`; $('app-n').textContent = tr`Giao Lẹ`; }
  speak();
  function night(n) { // a job reply after every new level
    const m = D.MAIL[n - 1], end = n >= LAST;
    sheet(`<div class="bh"><span>${tr`Hộp thư mới`}</span></div><div class="in"><h2>${tr`${`<span style="display:${m[0].length < 8 ? 'inline' : 'block'}">${m[0]}</span>`} đã phản hồi`}</h2><p class="q">${m[1]}</p>${end ? `<p class="q">${tr`Bạn đã qua hết ${LAST} cấp độ. Chạy lại để gom đủ 3 sao nhé!`}</p>` : ''}<button class="btn" id="ok">OKAY</button></div>`);
    $('ok').onclick = () => cut(() => { home(n + 1); if (n === POST) mailIn(); });
  }

  // ---------- ride: drawing ----------
  const SKY = { day: ['#5db4ee', '#d5f0ff', '#8fb9d9', '#6c727f'], dusk: ['#f07f5a', '#ffd9a0', '#b9718f', '#6a6678'], rain: ['#7d93a8', '#c3ced8', '#8898a8', '#575f6d'], heat: ['#ff9d2e', '#ffeeb0', '#e3a35c', '#857a74'], cold: ['#9fb4c6', '#e9f0f4', '#a3b4c4', '#69737f'], night: ['#1b2350', '#55508f', '#333a6e', '#444a5e'] };
  // old Saigon shophouses: faded walls [face, trim, end wall], louvred shutters, tin awnings
  const HOUSE = [['#f3cb72', '#fdeab8', '#b8975a'], ['#eebb62', '#fbe2a6', '#b08a4c'], ['#f5dca0', '#fff3d2', '#b9a274'], ['#e8b38a', '#fbdcc0', '#ab8163'], ['#c9d8b6', '#eaf2dc', '#94a184'], ['#f1c981', '#fdebc4', '#b5935c']], SHUT = [['#3f8f78', '#2f7462'], ['#4a86a0', '#386b82'], ['#3f8f78', '#2f7462'], ['#96603c', '#784a2c']], AWN = [['#cf5f45', '#b34c36'], ['#4f978a', '#3e7d72'], ['#c4523c', '#a8422f'], ['#dd9445', '#c07a30']];
  let hy, py, half; // horizon, the line the rider is on, half the road's width there
  const squat = () => ch < 760; // a short screen: the helpers' cards are smaller (see ui.css), the rider sits lower, the signs are a little smaller
  function view(zoom = R.zoom || 0) { // zoom: 1 = the camera has stepped back to show a job whole, 0 = riding as usual
    CAM = 9 - 1.5 * (R.rush || 0) + 4 * zoom; hy = R.state === 'home' ? ch * .31 : Math.max(ch * .31, 250); py = R.state === 'home' ? Math.max(hy + (ch - hy) * .345 /* any less and the road ends above the lower edge */, Math.min(ch * .64, ch - 206 - Math.min(cw * .22, ch * .102, 96))) /* above PLAY */ : ch * ((squat() ? .9 : .86) + .035 * zoom); half = Math.min(cw * .43, ch * .27) * (1 - .07 * zoom); }
  const sc = z => CAM / (CAM + z);
  let SX = 0, SY = 0; // how far an overpass has carried the rider sideways and up: the city is drawn that much away
  const onDeck = f => () => { const a = SX, b = SY; SX = SY = 0; f(); SX = a; SY = b; }; // draws things that ride along
  // The camera sits behind the rider and turns with the street. P: a point given along the street -> [screen x, screen y, scale, and its place as the camera sees it].
  // FR: another street to measure along instead, for the side streets of a crossing: { p: [X, Z, heading], thin }
  let EYE = [0, 0, 0], FR = null, NEAR = -3.6;
  function aim3() { const a = spot(R.dist); let h = 0; for (let i = 0; i < 6; i++) h += spot(R.dist + i * 1.5 - .5)[2] / 6; EYE = [a[0], a[1], h]; } // looks a little ahead, into the corner
  const proj = (x, y, z) => { const s = sc(Math.max(z, -6)); return [cw / 2 + x * half * s, hy + (py - hy) * s - y * half * s, s, x, y, z]; };
  const slimAt = z => FR ? FR.thin === 2 ? THIN : FR.thin ? lerp(1, THIN, clamp(z / 4, 0, 1)) : 1 : thin(R.dist + z);
  function ground(x, z) { // where that is on the ground
    if (FR) { const [X, Z, h] = FR.p; return [X + Math.sin(h) * z + Math.cos(h) * x * K, Z + Math.cos(h) * z - Math.sin(h) * x * K]; }
    const s = R.dist + z, t = inTurn(s), out = t ? -t.dir * x : 0;
    if (out > .4) { const w = out / thin(s); if (w > .86) { // the outside of a corner is square, the way the rider takes is round
      const [X, Z, h] = spot(t.s), a = (s - t.s) / t.r, f = lerp(1, 1 / Math.max(Math.cos(a), Math.sin(a)), clamp((w - .86) / .1, 0, 1)), r = (t.r + out * K) * f, side = t.dir * (t.r - r * Math.cos(a)), fwd = r * Math.sin(a);
      return [X + Math.sin(h) * fwd + Math.cos(h) * side, Z + Math.cos(h) * fwd - Math.sin(h) * side]; } }
    const [X, Z, h] = spot(s); return [X + Math.cos(h) * x * K, Z - Math.sin(h) * x * K];
  }
  function P(x, y, z) { const [X, Z] = ground(x - SX, z), dx = X - EYE[0], dz = Z - EYE[1], c = Math.cos(EYE[2]), n = Math.sin(EYE[2]); return proj((dx * c - dz * n) / K - R.x * .16, y - SY, dx * n + dz * c); }
  const askew = z => Math.abs(spot(R.dist + z)[2] - EYE[2]); // how far something is turned away from the camera
  function quad(a, b, c, d, f) {
    if (a[5] < NEAR || b[5] < NEAR || c[5] < NEAR || d[5] < NEAR) { // cut off what is behind the camera
      const q = [a, b, c, d], o = []; q.forEach((u, i) => { const v = q[(i + 1) % 4], iu = u[5] >= NEAR, iv = v[5] >= NEAR; if (iu) o.push(u); if (iu !== iv) { const k = (NEAR - u[5]) / (v[5] - u[5]); o.push(proj(lerp(u[3], v[3], k), lerp(u[4], v[4], k), NEAR)); } });
      if (o.length > 2) { ctx.fillStyle = f; ctx.beginPath(); o.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); } return; } ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill(); }
  function strip(x0, x1, z0, z1, f, y = 0) { quad(P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1), f); }
  function sprite(name, x, z, w, o = {}) {
    const im = A.img[name]; if (!im.complete || !im.naturalWidth) return; const p = P(x, o.y || 0, z), W = w * half * p[2], H = W * im.naturalHeight / im.naturalWidth;
    if (o.shadow !== 0) { ctx.fillStyle = 'rgba(20,24,34,.22)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], W * .46, W * .1, 0, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.translate(p[0], p[1]); if (o.rot) { ctx.translate(0, -H * (o.piv || 0)); ctx.rotate(o.rot); ctx.translate(0, H * (o.piv || 0)); } if (o.alpha != null) ctx.globalAlpha = o.alpha; if (o.flip) ctx.scale(-1, 1); if (o.sq) ctx.scale(1 - o.sq * .5, 1 + o.sq);
    if (o.flash) ctx.filter = 'brightness(1.6)';
    ctx.drawImage(im, -W / 2, -H, W, H); if (o.over) o.over(W, H); ctx.restore(); return [p[0], p[1] - H, W, H];
  }
  const HW = 1.02; for (const k in ICONS) ICONS[k].p = new Path2D(ICONS[k].d); // HW: width of an icon inside text, in font sizes
  function icon(k, x, y, rad) { const pic = A.img[PICS[k]]; if (pic && pic.naturalWidth) { const w = rad * (k === '⛽' ? 2 : 2.45), h = w * pic.naturalHeight / pic.naturalWidth; /* the pump is tall */ ctx.drawImage(pic, x - w / 2, y - h / 2, w, h); return; } ctx.save(); ctx.translate(x, y); ctx.scale(rad / 13, rad / 13); ctx.lineJoin = 'round'; ctx.strokeStyle = '#20242e'; ctx.lineWidth = 6; ctx.stroke(ICONS[k].p); ctx.fillStyle = ICONS[k].c; ctx.fill(ICONS[k].p); ctx.restore(); }
  const air = (all, i) => /^\d/.test(all[i + 1] || '') ? 2 : 0; // a little air between an icon and the number right after it
  const wide = (t, size) => String(t).split(ICON).reduce((w, p, i, all) => w + (ICONS[p] ? size * HW + air(all, i) : ctx.measureText(p.replace(/\*/g, '')).width), 0); // uses the current font
  function rich(t, x, y, size, paint) { // centred text with the icons drawn in place
    let l = x - wide(t, size) / 2; ctx.textAlign = 'left'; for (const [i, p] of String(t).split(ICON).entries()) { if (ICONS[p]) { icon(p, l + size * HW / 2, y - size * .34, size * .4); l += size * HW + air(String(t).split(ICON), i); } else p.split('*').forEach((q, i) => { if (q) { paint(q, l, i % 2); l += ctx.measureText(q).width; } }); } ctx.textAlign = 'center';
  }
  const BROWN = '#5a2a24'; // outline of white writing, as on the kit
  function label(t, x, y, size, fill = '#fff', stroke = '#20242e', free) { // free: drawn in a frame of its own, checked by the caller
    if (!free && LID && y - size < LID) return;
    ctx.font = `800 ${size}px "Baloo 2",sans-serif`; rich(t, x, y, size, (p, l, key) => { ctx.lineJoin = 'round'; ctx.lineWidth = size * .19; ctx.strokeStyle = stroke; ctx.strokeText(p, l, y); ctx.fillStyle = key ? '#6fe0ff' : fill; ctx.fillText(p, l, y); });
  }
  const sip = () => D.JOB.fuel * (R.o.beats && R.o.tank ? TANK / R.o.tank : 1); // petrol for a bonus, as a share of the tank: the same distance from any tank
  function plate(t, x, y, size, fill = '#fffdee', sub) { // sub: a second, smaller line on the same plate
    let air = 0; if (sub) { size *= .9; y += size * .1; air = size * .24; const z = size * .8; ctx.font = `800 ${z}px "Baloo 2",sans-serif`; sub = { t: sub, z, w: wide(sub, z) }; } // two lines: a little smaller with more air around them, so the sign grows no taller and covers no more of the job
    // what a job needs, on the same frame as the hint about the customer: cream, wooden edge, pink lip. Kept on screen, smaller if it has to be
    const font = '800 $px "Baloo 2",sans-serif'; ctx.font = font.replace('$', size); let w = wide(t, size); const k = Math.min(1, (cw - 44 - air * 4) / w); size *= k; w = Math.max(w * k, sub ? sub.w : 0) + size * 1.1 + air * 3; x = clamp(x, w / 2 + 8, cw - w / 2 - 8);
    const top = y - size * .98 - air * .7, h = size * 1.42 + (sub ? sub.z * 1.2 : 0) + air * 1.7, r = size * .3; ctx.fillStyle = '#f6c9bd'; ctx.strokeStyle = '#98523f'; ctx.lineWidth = Math.max(3, size * .17); ctx.beginPath(); ctx.roundRect(x - w / 2, top, w, h, r); ctx.stroke(); ctx.fill(); ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x - w / 2, top, w, h - size * .19, r); ctx.fill();
    ctx.font = font.replace('$', size); rich(t, x, y, size, (p, l, key) => { ctx.fillStyle = key ? '#c2410c' : '#5a2a24'; ctx.fillText(p, l, y); });
    if (sub) { ctx.font = `800 ${sub.z}px "Baloo 2",sans-serif`; rich(sub.t, x, y + sub.z * 1.22, sub.z, (p, l) => { ctx.fillStyle = '#5a2a24'; ctx.fillText(p, l, y + sub.z * 1.22); }); }
  }
  function bar3(im, x, y, w, h) { const c = im.naturalHeight * .55, e = c * h / im.naturalHeight, W = im.naturalWidth, H = im.naturalHeight; ctx.drawImage(im, 0, 0, c, H, x, y, e, h); ctx.drawImage(im, c, 0, W - 2 * c, H, x + e - .5, y, w - 2 * e + 1, h); ctx.drawImage(im, W - c, 0, c, H, x + w - e, y, e, h); } // a bar of the kit at any length, its round ends kept
  function hpBar(x, y, w, f) { // a boss's patience: the kit's cream bar, its red one as far as it still goes, and the heart in front
    const a = A.img.barback, b = A.img.barred, h = clamp(w * .16, 17, 26); if (!a.naturalWidth || !b.naturalWidth) return; w = Math.max(w, 120); const l = clamp(x - w / 2, h * .8, cw - w - 6); y = Math.max(y - h, LID ? LID + 4 : 0);
    bar3(a, l, y, w, h); if (f > 0) { ctx.save(); ctx.beginPath(); ctx.rect(l, y, h * .5 + (w - h * .5) * clamp(f, 0, 1), h); ctx.clip(); bar3(b, l, y, w, h); ctx.restore(); } icon('❤️', l, y + h * .5, h * .62);
  }

  // Vietnamese flags on slanted poles fixed to the house fronts; the cloth hangs over the pavement, never over the road
  const FSTAR = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? .115 : .3; return [Math.cos(a) * q, Math.sin(a) * q]; });
  function flag(s, z, k) {
    const wall = P(s * 1.72, .68, z), tip = P(s * 1.21, 1.07, z), u = half * wall[2], w = Math.max(1, u * .024), dx = wall[0] - tip[0], dy = wall[1] - tip[1], t = reduce ? k : R.t * 2.6 + k * 2;
    if (Math.min(wall[0], tip[0]) > cw + u * .2 || Math.max(wall[0], tip[0]) < -u * .2) return;
    const at = (a, b) => [tip[0] + dx * (.05 + a * .56) + s * u * b * (-.07 + Math.sin(b * 3.2 + a * 1.5 - t) * .035), tip[1] + dy * (.05 + a * .56) + u * b * (.52 + Math.sin(a * 5 - t) * .015)]; // a: along the pole, b: down the cloth
    const shape = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](...q)); ctx.closePath(); ctx.fill(); }, n = 6, side = a => Array.from({ length: n + 1 }, (_, i) => at(a, i / n)), hem = Array.from({ length: n + 1 }, (_, i) => at(i / n, 1));
    shape([...side(0), ...hem, ...side(1).reverse()], '#e3312a');
    shape([...side(.68), ...side(.86).reverse()], 'rgba(120,10,20,.16)'); // a soft fold down the cloth
    shape(FSTAR.map(([x, y]) => at(.5 + y, .5 + x / 1.5)), '#ffd92e'); // the star points along the pole, as on a real flag
    ctx.lineCap = 'round'; ctx.strokeStyle = '#5b6270'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(wall[0], wall[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
    ctx.fillStyle = '#ffd92e'; ctx.beginPath(); ctx.arc(tip[0], tip[1], w * .95, 0, TAU); ctx.fill();
  }
  function cloud(x, y, r, turn) { // a round puff with a bumpy edge: one outline, filled once so the lumps never show through
    ctx.beginPath(); ctx.arc(x, y, r * .85, 0, TAU);
    for (let i = 0; i < 6; i++) { const a = turn + i * TAU / 6, cx = x + Math.cos(a) * r * .72, cy = y + Math.sin(a) * r * .72, c = r * (i % 2 ? .5 : .43); ctx.moveTo(cx + c, cy); ctx.arc(cx, cy, c, 0, TAU); } ctx.fill();
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); if (R.shake > 0) ctx.translate(Math.sin(R.t * 90) * 5 * R.shake, 0);
    view();
    NEAR = R.state === 'home' ? -7 : -3.6; FR = null; aim3();
    const w = R.way, k = w ? rise(w, R.dist) : 0, dark = w && w.k === 'down' ? clamp((R.dist - w.s0) / 3, 0, 1) * clamp((w.s0 + D.WAY.len - R.dist) / 3, 0, 1) : 0, inside = dark > .5, list = [];
    SX = w && w.k === 'up' ? w.side * (EDGE + OUT) * k : 0; SY = w && w.k === 'up' ? HIGH * k : 0;
    if (inside) tunnel(w); else {
    const sky = SKY[R.sky], g = ctx.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); ctx.fillStyle = g; ctx.fillRect(-9, 0, cw + 18, hy + 2); const far0 = sc(160), rim = hy + ((py - hy) + SY * half) * far0; /* where the road ends: ground and skyline meet there, a little below the true horizon, or a bare strip shows above the road */ ctx.fillStyle = sky[1]; ctx.fillRect(-9, hy, cw + 18, rim - hy + 1);
    R.pan = EYE[2] * 9 * half / K; /* not CAM: the skyline must not slide when the view deepens */ ctx.fillStyle = sky[2]; ctx.globalAlpha = .75;
    for (let i = -1; i < 12; i++) { const w = cw / 8, x = ((i * w - R.pan) % (cw + w * 2) + cw + w * 2) % (cw + w * 2) - w, h = 24 + (i * 37 % 5 + 2) * 9; ctx.fillRect(x, rim - h, w * .8, h); } ctx.globalAlpha = 1;
    ctx.fillStyle = '#c9bda8'; ctx.fillRect(-9, rim, cw + 18, ch - rim);
    // crossings: chosen ones, and the next one still ahead
    const cross = [...R.xs, ...[...R.ents, ...R.ev].filter(q => q.t === 'junc' && !q.past).map(q => ({ s: q.s, d: 0, roads: R.o.map.parts[q.i].roads })), ...[...R.ents, ...R.ev].filter(q => q.t === 'tee' && !q.past).map(q => ({ s: q.s, d: 0, tee: 1 }))].filter(q => q.s - R.dist < 62 && q.s - R.dist > -30), hit = (a, b) => cross.find(q => b > q.s && a < q.s + q.n);
    for (const q of cross) { q.w = q.tee ? THIN : 1; q.r = RAD * q.w; q.n = q.d ? q.r * Math.PI / 2 : 2 * q.r; } // half width, corner size and length of each crossing
    const split = cross.find(q => q.tee && !q.d); // nothing goes straight on from there
    const after = R.turns.filter(q => q.s > R.dist), far = split ? split.s - R.dist + .02 : after[1] ? Math.min(160, after[1].s + arc(after[1]) - R.dist) : 160; // what lies past the second corner cannot be seen
    // ground in slices: fine ones where the street turns
    const cuts = new Set([far, -8, -3.6, 0, 3.5, 9, 18, 35, 70].filter(z => z <= far)), put = (a, b, n) => { for (let i = 0; i <= n; i++) { const z = lerp(a, b, i / n) - R.dist; if (z > -8 && z < far) cuts.add(z); } };
    for (const q of R.turns) put(q.s, q.s + arc(q), 12); for (const q of R.winds) put(q.a, q.b, Math.ceil(q.b - q.a)); for (const [a, b] of R.slim) { put(a, a + 4, 2); put(b - 4, b, 2); } for (const q of cross) put(q.s, q.s + q.n, 1);
    const zs = [...cuts].sort((a, b) => a - b), arms = [];
    const ribbon = (x0, x1, a, b, c) => { const p = slimAt(a), q = slimAt(b); quad(P(x0 * p, 0, a), P(x1 * p, 0, a), P(x1 * q, 0, b), P(x0 * q, 0, b), c); };
    const LAYERS = [[-1.72, 1.72, '#d8cdb8'], [-1.12, 1.12, '#efe9dc'], [-1.06, 1.06, sky[3]], [-1, -.975, '#e8ebf0'], [.975, 1, '#e8ebf0']];
    for (const q of cross) { const p = spot(q.s), [X, Z, h] = p, S = Math.sin(h), C = Math.cos(h), RAD = q.r, W = q.w, mid = 1.06 * K * W; // the square itself and the streets that leave it
      for (const d of [-1, 0, 1]) if (d !== q.d && (d || !q.tee)) { const g = { p: d ? [X + S * RAD + C * d * RAD, Z + C * RAD - S * d * RAD, h + d * Math.PI / 2] : [X + S * 2 * RAD, Z + C * 2 * RAD, h], thin: q.tee ? 2 : q.roads[d + 1].type === 'alley', d, q }; arms.push(g); FR = g; for (const [x0, x1, c] of LAYERS) for (const [a, b] of [[24, 44], [4, 24.2], [0, 4.2]]) ribbon(x0, x1, a, b, c); }
      FR = { p }; strip(-1.72 * W, 1.72 * W, 0, 2 * RAD, '#d8cdb8'); strip(-1.06 * W, 1.06 * W, -.4, q.tee ? RAD : 2 * RAD + .4, sky[3]); strip(-1.72 * W - .1, 1.72 * W + .1, RAD - mid, RAD + mid, sky[3]); FR = null; } // a little too long, so no hairlines show
    for (let [x0, x1, c] of [[-1.72, 1.72, '#d8cdb8'], [-1.12, 1.12, '#efe9dc'], [-1.06, 1.06, sky[3]], [-1, -.975, '#e8ebf0'], [.975, 1, '#e8ebf0']])
      for (let i = zs.length - 2; i >= 0; i--) if (!hit(R.dist + zs[i] + .01, R.dist + zs[i + 1] - .01)) ribbon(x0, x1, zs[i] - Math.max((CAM + zs[i]) ** 2 / 3000, c === sky[3] && hit(R.dist + zs[i] - .3, R.dist + zs[i] - .1) ? .8 : .25), zs[i + 1] + (c === sky[3] && hit(R.dist + zs[i + 1] + .1, R.dist + zs[i + 1] + .3) ? .5 : 0), c); // overlapping, so no hairlines show between them
    for (let z = Math.min(125, far - 6) - R.scroll % 4 + 3; z > -8; z -= 4) if (thin(R.dist + z) > .95 && !hit(R.dist + z, R.dist + z + 1.7)) for (const x of [-.345, .32]) strip(x, x + .025, z, z + 1.7, '#e8ebf0');
    // houses: rows along the straights, four around the outside of a corner
    const slip2 = R.scroll - R.dist, add = (z, f) => list.push({ z, f });
    const shy = R.ents.filter(e => e.t === 'fork'); // no flags where a gate or the petrol station stands
    R.rows2.forEach((q, i) => {
      const nxt = R.rows2[i + 1], stop = nxt ? Math.max(...R.turns.filter(t => t.s < nxt.s - 1).map(t => t.s), ...R.xs.filter(t => !t.d && t.s < nxt.s - 1).map(t => t.s)) : 1e9, open = cross.find(t => !t.d && t.s > q.s && t.s < stop), end = Math.min(stop, R.dist + Math.min(far, 58));
      const base = q.s < 0 ? 0 : q.s, lo = Math.max(q.s, R.dist - 12);
      for (let n = Math.floor((lo + slip2 - base) / q.B); ; n++) { let a = base + n * q.B - slip2, b = a + q.B; if (a >= end) break; a = Math.max(a, q.s); b = Math.min(b, stop); if (open) { if (a >= open.s && b <= open.s + 2 * RAD) continue; if (a < open.s) b = Math.min(b, open.s); else if (a < open.s + 2 * RAD) a = open.s + 2 * RAD; } const first = a === q.s || open && a === open.s + 2 * RAD; if (b - a > .4) for (const s of [-1, 1]) { const f = part => () => house(n * 7 + Math.round(q.id), s, a - R.dist, b - a, part), z = (a + b) / 2 - R.dist; if (first) add(z + 9, f(1)); add(z, f(first ? 2 : 0)); if (s === (n % 2 ? 1 : -1) && b - a > 6) { const y = a - R.dist + .25; if (y > -3.4 && thin(a) > .95 && !shy.some(e => e.side === s && y > e.z - 3 && y < e.z + 14)) add(y, () => flag(s, y, n)); } } }
    });
    for (const t of R.turns) if (!t.open && t.s - R.dist < far && t.s + arc(t) > R.dist - 8) { const ARC = arc(t);
      for (let i = 0; i < 4; i++) add(t.s + ARC * (i + .5) / 4 - R.dist, () => house(Math.round(t.s) + i * 5, -t.dir, t.s + ARC * i / 4 - R.dist, ARC / 4));
      if (t.r - RAD * thin(t.s + ARC / 2) > .4) add(t.s + ARC / 2 - R.dist, () => house(Math.round(t.s) + 2, t.dir, t.s - R.dist, ARC));
    }
    for (const g of arms) if (g.q.tee) for (const n of [0, 1]) add(g.q.s - R.dist + 2 * g.q.r + 4, () => { FR = g; house(Math.round(g.q.s) + n * 5 * (g.d) + 9, -g.d, (n - 2) * g.q.r, g.q.r); FR = null; }); // the wall straight ahead where the alley splits
    for (const g of arms) for (const s of [-1, 1]) for (let n = 0, B = g.thin ? 5 : 7, RAD = g.q.r; n * B < 36; n++) { const f = part => () => { FR = g; house(n * 7 + Math.round(g.q.s * 3 + g.d * 11), s, n * B, B, part); FR = null; }, z = g.q.s - R.dist + 2 * RAD + n * B + (g.d ? 2 : 3); if (!n) add(z + 9, f(1)); add(z, f(n ? 0 : 2)); }
    if (R.rush > .04) { // streaks rushing by on the asphalt, longer and brighter with the speed
      for (let i = 0; i < 16; i++) { const z = 42 - (R.scroll * 1.7 + i * 11.3) % 46, x = ((i * .618) % 1 * 1.9 - .95) * thin(R.dist + z), l = 1.5 + 4.5 * R.rush; ctx.globalAlpha = .42 * R.rush * clamp((42 - z) / 12, 0, 1); strip(x, x + .02, z, z + l, '#fff'); } ctx.globalAlpha = 1; }
    // zebra crossings and potholes lie flat on the road: painted first, so they never cover the rider
    for (const e of R.ents) if (e.t === 'light' && e.z > -3.6) { ctx.globalAlpha = clamp((R.t - e.born) * 2.5, 0, 1); for (let x = -.94; x < .9; x += .27) strip(x, x + .15, e.z + .5, e.z + 1.7, '#eef0f4'); strip(-1, 1, e.z, e.z + .16, '#eef0f4'); ctx.globalAlpha = 1; }
    for (const e of R.ents) if (e.t === 'job' && howOf(e) === 'gap' && e.z > -6) gap(e);
    }
    const hop = R.ents.find(e => e.done && e.k === 'bridge' && e.z < .3 && e.z > -2.8), jump = hop && !reduce ? Math.sin((.3 - hop.z) / 3.1 * Math.PI) * .22 : 0;
    for (const e of R.ents) if ((e.z > -3.6 || e.t === 'fork') && !!e.way === inside) list.push({ z: e.t === 'hole' ? 99 : e.t === 'fork' ? w ? -3.5 : Math.max(e.z, .05) : e.z, f: () => { const away = askew(e.z), n = tops.length; if (away > 1 && FLAT[e.t]) return; ctx.save(); ctx.globalAlpha = clamp((R.t - e.born) * 2.5, 0, 1); ent(e); ctx.restore(); if (away > .8) tops.length = n; } }); // round the corner: no signs yet
    R.hero = onDeck(() => { daze(false); guard(false); const q = sprite(heroPic(), R.x, 0, heroW(), { rot: R.dx + R.bend * .13 + (reduce ? 0 : Math.sin(R.sway) * .012), sq: reduce ? 0 : Math.sin(R.sway * 2) * .012, y: jump, alpha: /* no blinking while something flies about behind them: it would show through the head */ R.inv > 0 && R.state === 'ride' && !R.buff.broken && !(R.smash > R.t) && !R.px.some(p => p.y + p.r > .26 && Math.abs(p.z) < 1.2 && Math.abs(p.x - R.x) < .5) ? .7 + .3 * Math.cos(R.inv * 20) : 1 }); guard(true); daze(true); }); // kept for `tut`, which draws the rider again on top of the dark
    list.push({ z: w || R.nar > .3 || Math.abs(R.bend) > .1 ? -3.55 : 0, f: R.hero });
    list.push({ z: w || R.nar > .3 || Math.abs(R.bend) > .1 ? -3.56 : -.02, f: onDeck(() => { for (const q of R.puffs) { const p = P(q.x, .1 + q.a * .03, q.z); if (p[5] < NEAR) continue; ctx.fillStyle = `rgba(240,243,248,${.75 * (1 - q.a) * Math.min(1, q.a * 8)})`; cloud(p[0], p[1], half * p[2] * (.024 + q.a * .046) * q.r, q.v * 20); } }) });
    for (const e of R.ents) if (e.done) { if (e.id && e.z > -3) list.push({ z: e.z, f: () => sprite('c_' + e.id, .8, e.z - .3, .4, { rot: Math.sin(R.t * 7) * .05 }) }); } // standing by the way they made
    else if (e.id && e.id !== 'me' && !e.dead && !e.done) { const k = ran(e), z = runZ(e); list.push({ z, f: () => sprite('c_' + e.id, lerp(e.from + .25, spotX(e), k), z, .4 * girth(e.id), { y: k < 1 && !reduce ? Math.abs(Math.sin(R.t * 14)) * .05 : 0, rot: k < 1 ? Math.sin(R.t * 14) * .08 : 0 }) }); } // the person who was sent
    if (R.buff.broken) list.push({ z: .04, f: onDeck(() => { for (let i = 0; i < 6; i++) { const k = reduce ? i / 6 : (R.t * .8 + i / 6) % 1, p = P(R.x + (i % 2 ? 1 : -1) * (.15 + k * .2), .12 + k * .62, 0); ctx.fillStyle = `rgba(28,30,38,${.9 * (1 - k) * Math.min(1, k * 8)})`; cloud(p[0], p[1], half * p[2] * (.06 + k * .1), i); } }) }); // a broken bike smokes on both sides, behind the rider
    if (R.state !== 'home') list.push(...drawPx());
    for (const f of R.fx) if (f.img) list.push({ z: f.z, f: () => sprite(f.img, f.x, f.z, f.dw || .36, { rot: f.soft ? 0 : f.fly * f.a * 7, piv: .5, y: (f.lift || 0) * Math.max(0, 1 - f.a * 2) + Math.sin(Math.min(1, f.a) * Math.PI) * (f.soft ? .18 : .7), alpha: 1 - Math.max(0, f.a - .7) * 2.4, shadow: 0 }) });
    if (R.o.crew) stack(); /* every frame: time runs slowly while someone is chosen, and hud() goes by it */ tops = []; list.sort((a, b) => b.z - a.z).forEach(q => { if (q.z > -3.6) q.f(); });
    if (R.sky === 'night') { const p = P(R.x, 0, 0), h = ctx.createRadialGradient(p[0], p[1] - ch * .2, cw * .2, p[0], p[1] - ch * .2, ch * .7); h.addColorStop(0, 'rgba(16,20,50,0)'); h.addColorStop(1, 'rgba(16,20,50,.5)'); ctx.fillStyle = h; ctx.fillRect(-9, 0, cw + 18, ch); }
    // destination pin on the horizon, under all signs
    const far = R.far = R.offer || LID && posted() ? 0 : Math.min((R.far || 0) + .06, clamp(1.25 - 2 * (R.zoom || 0), 0, 1)); // gone at once when a sign comes up in its place or a helper is chosen (its distance would seem to belong to the time bar in front of it), and back little by little
    if (!R.end && !R.boss && !$('memo').classList.contains('on') /* its health bar and its last words are there */ && R.state !== 'home' && !inside && far > 0) { ctx.save(); ctx.globalAlpha = far; const p = P(0, 0, 60); p[0] = clamp(p[5] < 0 ? (p[3] < 0 ? 0 : cw) : p[0], 24, cw - 24); const y = hy - 14 + (reduce ? 0 : Math.sin(R.t * 3) * 3); ctx.fillStyle = GOAL; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p[0], y - 22, 12, Math.PI * .85, Math.PI * .15); ctx.lineTo(p[0], y); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p[0], y - 23, 4.5, 0, TAU); ctx.fill(); p[0] = clamp(p[0], 70, cw - 70); label(meters(Math.max(0, togo())) + ' m', p[0], y - 41, 15); ctx.restore(); }
    tops.forEach(f => f()); // signs and hearts stay bright at night
    if (dark > 0) { const a = 1 - Math.abs(2 * dark - 1); if (a > 0) { ctx.fillStyle = `rgba(16,18,28,${a})`; ctx.fillRect(-9, 0, cw + 18, ch); } }
    SX = SY = 0; // everything below belongs to the rider
    for (const f of R.fx) if (f.loot && f.a < .6) { // what was inside flies over to the rider
      const k = (f.a / .6) ** 2, p = P(f.x + (R.x - f.x) * k, .78 - .3 * k + Math.sin(k * Math.PI) * .3, f.z * (1 - k)); loot(f.loot, p[0], p[1], half * .17 * (1 - k * .5));
    }
    for (const f of R.fx) if (f.t) { const p = P(f.x, f.y, Math.max(-.5, f.z)), z = f.z < 2 ? 28 : clamp(34 * p[2], 16, 28) /* one size for all that is said at the rider, however the camera turns */, k = f.n ? clamp((f.a - f.end + FLY.drop) / FLY.drop, 0, 1) : 0, e = k * k, up = risen(f.n ? Math.min(f.a, f.end - FLY.drop) : f.a), l = f.t.toUpperCase().split('\n'); ctx.globalAlpha = f.n ? 1 : clamp((FLY.life - f.a) / .8, 0, 1); ctx.font = `800 ${z}px "Baloo 2",sans-serif`; const m = Math.max(...l.map(t => wide(t, z))) / 2 + 8; ctx.save(); const home = lives(), px = clamp(p[0], m, cw - m), py = p[1] - up; ctx.translate(lerp(px, home[1], e) + Math.sin(Math.PI * k) * 34, lerp(py, home[2], e) - Math.sin(Math.PI * k) * 12); ctx.scale(popIn(f.a) * (1 - .25 * e), popIn(f.a) * (1 - .25 * e)); if (!LID || py - z * l.length > LID) l.forEach((t, i) => label(t, 0, (i - l.length + 1) * z * 1.08, z, '#fff', '#20242e', 1)); ctx.restore(); ctx.globalAlpha = 1; }
    if (R.state !== 'home') power(...lives());
    R.bubbles.forEach(bubble); // what is said lies over the hearts
    if (R.sky === 'rain' && !reduce && !inside) { ctx.strokeStyle = 'rgba(235,245,255,.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 46; i++) { const x = (i * 97.3 + R.t * 60) % (cw + 40), y = (i * 53.7 + R.t * 760) % ch; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17); } ctx.stroke(); }
    if (R.sky === 'heat') { const sx = cw * .78, sy = hy * .52; ctx.fillStyle = 'rgba(255,250,210,.35)'; ctx.beginPath(); ctx.arc(sx, sy, 48 + (reduce ? 0 : Math.sin(R.t * 3) * 4), 0, TAU); ctx.fill(); ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(sx, sy, 28, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,170,40,.13)'; ctx.fillRect(-9, 0, cw + 18, ch); }
    if (R.sky === 'cold') { ctx.fillStyle = 'rgba(215,232,245,.2)'; ctx.fillRect(-9, 0, cw + 18, ch); if (!reduce) { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = (i * 143 + R.t * 330) % (cw + 200) - 100, y = ch * (.2 + (i * 37 % 60) / 100); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y - 9, x + 64, y); ctx.stroke(); } } }
    if (R.state !== 'home') drawScreenFx();
    if (R.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${R.flash * .7})`; ctx.fillRect(-9, 0, cw + 18, ch); }
    const L = R.state === 'talk' && queue[0] && queue[0][3]; if (L && L.aim) shade(L.aim);
  }
  function tunnel(w) { // tiled walls, lamps rushing by, daylight at the far end
    ctx.fillStyle = '#1d212e'; ctx.fillRect(-9, 0, cw + 18, ch); const far = 60, W = 1.22, H = 2.5, end = Math.min(far, w.s0 + D.WAY.len - R.dist + 2), B = 3, off = R.scroll % B;
    for (let i = Math.ceil(far / B); i >= -2; i--) {
      const z0 = Math.max(i * B - off, -3.6), z1 = i * B - off + B; if (z1 < -3.5 || z0 > end) continue; const odd = Math.abs(Math.floor(R.scroll / B) + i) % 2;
      for (const s of [-1, 1]) { quad(P(s * W, 0, z0), P(s * W, 0, z1), P(s * W, H, z1), P(s * W, H, z0), odd ? '#4a5568' : '#434d60'); quad(P(s * W, .5, z0), P(s * W, .5, z1), P(s * W, .62, z1), P(s * W, .62, z0), '#ffcf33'); }
      quad(P(-W, H, z0), P(W, H, z0), P(W, H, z1), P(-W, H, z1), '#2b3140'); strip(-W, W, z0, z1, '#3a4050');
      if (odd) { quad(P(-.25, H, z0 + .6), P(.25, H, z0 + .6), P(.25, H, z1 - .6), P(-.25, H, z1 - .6), '#ffe9a8'); for (const x of [-.345, .32]) strip(x, x + .025, z0, z0 + 1.7, '#cfd5de'); }
    }
    quad(P(-W, 0, end), P(W, 0, end), P(W, H, end), P(-W, H, end), end < far ? '#eaf7ff' : '#11141d');
    const p = P(R.x, .2, 2), h = ctx.createRadialGradient(p[0], p[1], cw * .12, p[0], p[1], ch * .55); h.addColorStop(0, 'rgba(14,16,26,0)'); h.addColorStop(1, 'rgba(14,16,26,.62)'); ctx.fillStyle = h; ctx.fillRect(-9, 0, cw + 18, ch); // only the headlight
  }
  function gap(e) { // a hole across the whole road, or water; with boards or a pump it can be crossed
    const a = Math.max(e.z, -3.6), b = e.z + 2.6, flood = e.k === 'flood', al = clamp((R.t - e.born) * 2.5, 0, 1); if (b < -3.4) return; ctx.globalAlpha = al;
    if (flood && e.done) { strip(-1, -.6, a, b, '#6fb4dc'); strip(.62, .95, a, b, '#6fb4dc'); }
    else {
      strip(-1.12, 1.12, a, b, flood ? '#4f9fd0' : '#20242e'); if (!flood) strip(-1.12, 1.12, Math.min(b, a + .5), b, '#2c5f86');
      for (let i = 0; i < 4; i++) { const z = e.z + .7 + i * .5, x = -.8 + (i * .47) % 1.3 + (reduce ? 0 : Math.sin(R.t * 2 + i) * .06); if (z > -3.5) strip(x, x + .32, z, z + .1, '#a9d8f0'); }
      if (!e.done && !e.id && !e.tried) { const c = slotX(e); strip(c - .14, c + .14, Math.max(-3.6, e.z - .3), b + .3, '#c98d4e'); } // one loose board, swaying
      if (e.done) for (const x of [-.95, -.31, .33]) { strip(x, x + .6, Math.max(-3.6, e.z - .3), b + .3, '#c98d4e'); for (let z = e.z; z < b; z += .65) if (z > -3.5) strip(x, x + .6, z, z + .07, '#8d5a2c'); }
    }
    ctx.globalAlpha = 1;
  }
  const cap = t => t.replace(/\p{L}/u, c => c.toUpperCase());
  const NEEDY = { curl: 1, chief: 1, nurse: 1 }; // here somebody stands at the gate, being the trouble themselves; elsewhere nobody, so that the helper is the only person there
  const GATEKEEP = { tank: ['armgate', .56], non: ['mcat', .42], fire: ['trash', .5], police: ['car1', .41] }; // what is wrong at the gate, by the person who can deal with it
  function mended(e, c, gz) { // the gate made whole: hidden by a burst of smoke, then there it is with a little bounce, and its arm goes up
    const t = R.t - e.open; if (t < .16) return false; const k = reduce ? 1 : 1 + .28 * Math.exp(-7 * (t - .16)) * Math.cos((t - .16) * 20), up = smooth((t - .4) / .35) * 1.35, at = (x, y) => P(c + x * k, y * k, gz);
    const box = (a, b, lo, hi, f) => { const l = at(a, lo), h = at(b, hi); ctx.fillStyle = f; ctx.fillRect(l[0], h[1], h[0] - l[0], l[1] - h[1]); };
    box(.25, .31, 0, .24, '#6b7280'); box(.21, .35, 0, .03, '#444a55'); // the rest on the far side
    const o = at(-.28, .27), end = at(.3, .27), len = end[0] - o[0], w = len * .15; ctx.save(); ctx.translate(o[0], o[1]); ctx.rotate(-up); ctx.fillStyle = '#20242e'; ctx.fillRect(-w * .2, -w * .68, len + w * .4, w * 1.36); for (let j = 0; j < 6; j++) { ctx.fillStyle = j % 2 ? '#fff' : '#e8352c'; ctx.fillRect(j * len / 6, -w / 2, len / 6 + .5, w); } ctx.restore();
    box(-.37, -.21, 0, .38, '#20242e'); box(-.355, -.225, .015, .365, '#ffb02e'); const l = at(-.29, .29), r0 = Math.abs(at(-.25, .29)[0] - l[0]); ctx.fillStyle = '#54cf7a'; ctx.strokeStyle = '#20242e'; ctx.lineWidth = Math.max(1, r0 * .3); ctx.beginPath(); ctx.arc(l[0], l[1], r0, 0, TAU); ctx.fill(); ctx.stroke(); return true; // the post, its light green
  }
  function junction(e) { // the alley's gate with what is wrong there, and for each way an arrow with a few words on what it is like; the one the rider is heading for is yellow.
    if (e.past) return; const a = e.roads.findIndex(q => q.type === 'alley'), c = (a - 1) * .66;
    const gz = spotZ(e); if (e.open && gz > -3.4) { if (mended(e, c, gz)) return; } if ((!e.open || R.t - e.open < .16) && gz > -3.4) {
      for (const x of [c - .27, c + .27]) { const q = (a, b, lo, hi, k) => { const l = P(x + a, lo, gz), t = P(x + b, hi, gz); ctx.fillStyle = k; ctx.fillRect(l[0], t[1], t[0] - l[0], l[1] - t[1]); }; q(-.02, .02, 0, .36, '#6b7280'); q(-.07, .07, 0, .03, '#444a55'); } // its two legs, standing on the road
      if (e.lock !== 'gym') for (let j = 0; j < 6; j++) { const d = .64 / 6, l = P(c - .32 + j * d, .2, gz), t = P(c - .32 + (j + 1) * d, .32, gz); ctx.fillStyle = j % 2 ? '#fff' : '#e8352c'; ctx.fillRect(l[0], t[1], t[0] - l[0] + 1, l[1] - t[1]); }
      const g = GATEKEEP[e.lock], who = NEEDY[e.lock]; if (g) sprite(g[0], c, gz - .2, g[1]);
      if (who) sprite('c_' + keeper(), c - .08, gz - .2, .38 * girth(keeper()), e.lock === 'nurse' ? { rot: -1.45, piv: .5 } : { rot: reduce ? 0 : Math.sin(R.t * 3) * .03 });
      if (e.lock === 'gym') { const q = (a, b, lo, hi, k) => { const l = P(c + a, lo, gz - .1), t = P(c + b, hi, gz - .1); ctx.fillStyle = k; ctx.fillRect(l[0], t[1], t[0] - l[0], l[1] - t[1]); }; for (let j = 0; j < 7; j++) q(-.29 + j * .09, -.25 + j * .09, 0, .54, '#3a4152'); for (const y of [.06, .44]) q(-.31, .31, y, y + .05, '#565f73'); } // a heavy iron gate
    }
    if (LID && posted() === e) { const z = TEXT() * (.8 + .2 * smooth(Math.min(1, (R.zoom || 0) * 1.25))), t = wording(D.LOCKS[e.lock], R.o, e.lock); tops.push(() => plate(cap(t), cw / 2, SLOT + z * .98, z)); }
    if (LID || e.open || e.gave || e.id || R.state === 'ride' && R.offer !== e) return; // somebody is being chosen: nothing else to read
    const now = laneOf(), z = clamp(cw * .045, 15, 19), s = z * 2, note = R.state === 'talk' && $('talk').querySelector('div'), top = note ? note.offsetTop + note.offsetHeight + 8 : R.offer === e ? e.foot : 0;
    const y = Math.max(Math.min(P(0, .78, gz)[1], lives()[2] - 40) - s - z * 3, top + 10); // clear of the gate
    e.roads.forEach((q, i) => {
      const on = i === now, [t, sub] = D.ROADS[q.type].go.split('\n'), x = cw / 2 + (i - 1) * Math.min(cw * .33, Math.max(cw * .3, P(.66, 0, e.z)[0] - P(0, 0, e.z)[0]));
      tops.push(() => { wayArrow(x, y + s - z * .45, s * (on ? 1 : .85), i - 1, on); 
        plate(t, x, y + s + z * 1.35, z, on ? '#ffd23c' : '#fffdee', sub); }); // the frame of the hint, yellow for the way being taken
    });
  }
  function pump(e) { // the petrol station at the edge of the road
    const s = e.side, on = waiting() === e; if (e.z < -3) return; strip(s > 0 ? .98 : -1.5, s > 0 ? 1.5 : -.98, Math.max(-3.6, e.z - 1.2), e.z + 1.4, on ? '#ffcf33' : '#b9c0cc'); sprite('pump', s * 1.24, e.z, seen(.42, e.z), { rot: e.open || reduce ? 0 : Math.sin(R.t * 20) * .02 });
    if (e.past || e.id) return; const p = P(s * 1.1, .95, e.z), z = clamp(44 * p[2], 16, 23);
    if (e.open) { const t = tr`Đầy bình!`; ctx.font = `800 ${z}px "Baloo 2",sans-serif`; const h = wide(t, z) / 2 + 10; tops.push(() => label(t, clamp(p[0], h, cw - h), Math.max(p[1], under()), z, '#8dffb0')); return; }
    const into = LID && posted() === e, size = into ? TEXT() * (.8 + .2 * smooth(Math.min(1, (R.zoom || 0) * 1.25))) : z; if (into) tops.push(() => plate(D.PUMP.n, cw / 2, SLOT + size * .98, size)); // only once it is close, the same sign as at a job, up over the helpers' cards
  }
  function fork(e) { // the entrance at the edge of the road, and for an overpass the whole deck
    const w = D.WAYS[e.k], hot = !e.past && faces(e), s = e.side, box = (x0, x1, y0, y1, z, c) => quad(P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z), c);
    if (e.k === 'down') {
      if (e.z < -3) return; const c = s * EDGE, z = e.z + 3.4, a = Math.max(e.z, -3.6);
      box(c - .37, c + .37, 0, .74, z, '#8b93a3'); box(c - .29, c + .29, 0, .56, z, '#11141d'); box(c - .37, c + .37, .6, .74, z, '#1c78d0');
      strip(c - .3, c + .3, a, z, hot ? '#2f8f5a' : '#2b303d'); for (const x of [-.32, .28]) strip(c + x, c + x + .04, a, z, '#ffcf33');
    } else {
      const HWID = .3, from = Math.max(e.s0, R.dist - 7), to = Math.min(e.s0 + D.WAY.len, R.dist + 70), cut = []; for (let q = from; q < to; q += q - R.dist < 12 ? .8 : 2.5) cut.push(q); cut.push(to);
      const at = q => { const k = rise(e, q); return [s * (EDGE + OUT * k), HIGH * k, q - R.dist, k]; };
      for (let i = cut.length - 2; i >= 0; i--) {
        const [c0, y0, z0, k] = at(cut[i]), [c1, y1, z1] = at(cut[i + 1]), side = (d, lo, hi, c) => quad(P(c0 + d, lo(y0), z0), P(c1 + d, lo(y1), z1), P(c1 + d, hi(y1), z1), P(c0 + d, hi(y0), z0), c);
        side(s * HWID, y => y, y => y + .13, '#cfd5de'); // outer rail
        side(-s * HWID, y => k < .97 ? 0 : Math.max(0, y - .2), y => y, '#8b93a3'); if (k >= .97 && i % 5 === 0) box(c0 - .07, c0 + .07, 0, y0 - .15, z0, '#6d7585');
        quad(P(c0 - HWID, y0, z0), P(c0 + HWID, y0, z0), P(c1 + HWID, y1, z1), P(c1 - HWID, y1, z1), hot ? '#2f8f5a' : '#626978'); if (Math.floor(cut[i] / 2) % 2) quad(P(c0 - .015, y0, z0), P(c0 + .015, y0, z0), P(c1 + .015, y1, z1), P(c1 - .015, y1, z1), '#e8ebf0');
        side(-s * HWID, y => y, y => y + .13, '#ffcf33');
      }
    }
    if (e.past) return;
    { // the bar beside the entrance, always up
      const c = s * EDGE; box(c - s * .36, c - s * .3, 0, .4, e.z, '#5b6270'); for (let i = 0; i < 6; i++) box(c - s * .36, c - s * .3, .4 + i * .09, .49 + i * .09, e.z, i % 2 ? '#fff' : '#e8352c');
    }
    const p = P(s * EDGE, e.k === 'up' ? .2 : .8, e.z + 3), z = clamp(44 * p[2], 17, 25), t = w.n + (hot ? ' ✓' : ''); ctx.font = `800 ${z}px "Baloo 2",sans-serif`; const h = wide(t, z) / 2 + 10, x = clamp(p[0], h, cw - h); y = Math.max(p[1], R.offer === e ? e.foot + clearOf(z * 1.6, z) + z * .9 + 4 : 0); /* clear of the frame that asks */ tops.push(() => { pointer(x, y, z * 1.6, hot); label(t, x, y - clearOf(z * 1.6, z), z, hot ? '#ffd23c' : '#fff', BROWN); }); // the triangle hops right under the middle of the name
  }
  // Strength reads the same everywhere: a heart and a number, over the rider and over every obstacle.
  function lives() { const p = P(R.x, .62, 0); const n = R.state === 'ride' && R.shown != null ? R.shown : R.pow; return [Math.round(n), p[0], p[1] - 3, n === R.from || R.state !== 'ride' ? 32 : 37]; } // the rider's own hearts, just clear of the helmet
  const shown = (q, up, size) => LID && q[1] + q[3] > LID + size ? Math.max(q[1] - up, LID + size + 4) : q[1] - up; // where the hearts of a vehicle go: over it, or, while the cards cover that spot, on it just below them. Always there as long as the vehicle is, also after a crash
  const HURTS = '#ff4a3d', hurts = e => D.KINDS[e.k].sting || R.o.minus || R.pow < e.req; // red number: running into it costs hearts, white: it is knocked away. Same rule as in move()
  function power(n, x, y, size, fill) {
    if (LID && y - size < LID) return; // half behind the cards: it shows once it has come closer
    ctx.font = `800 ${size}px "Baloo 2",sans-serif`; const rad = size * .42, gap = size * .16 + 2, w = ctx.measureText(n).width, all = rad * 2 + gap + w; x = clamp(x, all / 2 + 6, cw - all / 2 - 6);
    label(n, x - all / 2 + rad * 2 + gap + w / 2, y, size, fill);
    icon('❤️', x - all / 2 + rad, y - size * .34, rad);
  }
  let batch = new Map(); // same-coloured shapes of one layer go out in a single fill; anything off screen is skipped
  function face4(...q) { const f = q.pop(); if (q.every(p => p[5] < NEAR)) return;
    if (q.some(p => p[5] < NEAR)) { const o = []; q.forEach((u, i) => { const v = q[(i + 1) % 4], iu = u[5] >= NEAR, iv = v[5] >= NEAR; if (iu) o.push(u); if (iu !== iv) { const k = (NEAR - u[5]) / (v[5] - u[5]); o.push(proj(lerp(u[3], v[3], k), lerp(u[4], v[4], k), NEAR)); } }); q = o; }
    if (q.every(p => p[0] < 0) || q.every(p => p[0] > cw) || q.every(p => p[1] < 0)) return; if (!batch.has(f)) batch.set(f, []); batch.get(f).push(q); }
  function flush() { for (const [f, l] of batch) { ctx.fillStyle = f; ctx.beginPath(); for (const q of l) { q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); } ctx.fill(); } batch.clear(); }
  function house(k, s, z, B, part = 0) { // from z to z + B along the street, on side s. part 1: only the side wall (behind the shops round the corner), 2: all but that
    const id = Math.abs(k + (s > 0 ? 3 : 0)), floors = [2, 3, 4, 3][id % 4], top = .98 + floors * .56, h = top + .34, za = z + .01, zb = z + B - .01, ka = slimAt(za), kb = slimAt(zb), x = s * 1.72 * ka, night = R.sky === 'night';
    const [face, trim, end] = HOUSE[id % HOUSE.length], [sh, shd] = SHUT[(id >> 1) % 4], [tin, tind] = AWN[id % 4];
    // a flat front, also in a bend. row(o): the line of the front moved o towards the road; at(line, f, y): a point on it
    const row = o => [P(x - s * o * ka * ka, 0, za), P(s * 1.72 * kb - s * o * kb * kb, 0, zb)], at = ([p, q], f, y) => proj(lerp(p[3], q[3], f), y - SY, lerp(p[5], q[5], f)), wall = row(0), [A0, B0] = wall;
    if (A0[5] < NEAR && B0[5] < NEAR) return; const pane = (l, f0, f1, y0, y1, c) => face4(at(l, f0, y0), at(l, f1, y0), at(l, f1, y1), at(l, f0, y1), c), win = (...q) => pane(wall, ...q);
    if (s * ((B0[3] - A0[3]) * (-CAM - A0[5]) + (B0[5] - A0[5]) * A0[3]) <= 0) { win(0, 1, 0, h, end); return flush(); } // seen from the back
    if (part !== 2 && (z > -3.4 || part)) quad(P(x, 0, z), P(x + s * 2, 0, z), P(x + s * 2, h, z), P(x, h, z), end); // end wall
    if (part === 1 || z > -3.4 && SX * s > 0) for (let y = 1.06; y + .4 < h; y += .56) for (const d of [.2, .62, 1.04]) quad(P(x + s * d, y, z), P(x + s * (d + .24), y, z), P(x + s * (d + .24), y + .34, z), P(x + s * d, y + .34, z), sh); // seen up close from the overpass
    if (part === 1) return; win(0, 1, 0, h, face); flush(); if (B < 1.5) return;
    const far = z > 24, near = clamp((17 - z) / 7, 0, 1), fine = f => { flush(); if (near) { const g = ctx.globalAlpha; ctx.globalAlpha = g * near; f(); flush(); ctx.globalAlpha = g; } }; // small details fade in as the house comes closer
    const lip = row(.06), ledge = (y, t) => { flush(); if (z > -3.4) { const a = at(wall, 0, y), b = at(lip, 0, y); quad(a, b, at(lip, 0, y + t), at(wall, 0, y + t), end); } face4(at(wall, 0, y), at(wall, 1, y), at(lip, 1, y), at(lip, 0, y), end); flush(); pane(lip, 0, 1, y, y + t, trim); };
    const cols = B > 5.5 ? 3 : B > 3 ? 2 : 1, hw = .7 / Math.max(B, 3), mid = j => .5 + (j - (cols - 1) / 2) * (cols === 3 ? .3 : .44), doors = Math.max(2, Math.round(B * .72));
    // folding wooden doors with a barred transom
    win(.1, .9, 0, .74, night ? '#ffdf94' : '#2f5b50'); win(.1, .9, .54, .74, night ? '#e8b95e' : '#234740');
    const each = f => { for (let i = 0; i < floors; i++) for (let j = 0; j < cols; j++) f(mid(j), 1.06 + i * .56, night && (id + i * 3 + j) % 3 === 0); };
    each((f, y, lit) => { win(f - hw, f + hw, y, y + .36, lit ? '#ffdf94' : sh); if (!far) win(f - hw * 1.2, f + hw * 1.2, y + .385, y + .42, trim); });
    fine(() => {
      for (let i = 0; i < doors; i++) { const d = .8 / doors, f = .1 + i * d; if (i) win(f - .006, f + .006, 0, .74, '#1b3831'); win(f + d * .22, f + d * .78, .06, .22, night ? '#f2cb78' : '#3f7567'); }
      each((f, y, lit) => { if (lit) return; for (let l = 0; l < 3; l++) win(f - hw * .8, f + hw * .8, y + .05 + l * .1, y + .09 + l * .1, shd); win(f - hw * .06, f + hw * .06, y, y + .36, trim); });
    });
    ledge(.92, .06); ledge(top - .02, .07);
    if (!far) for (let j = 0; j < cols; j++) win(mid(j) - hw, mid(j) + hw, top + .11, top + .23, trim); // parapet panels
    if (!far) ledge(h - .05, .05); flush();
    // corrugated tin awning
    const edge = row(.28), slope = (f0, f1, c) => face4(at(wall, f0, .92), at(wall, f1, .92), at(edge, f1, .77), at(edge, f0, .77), c), waves = Math.round(B * 1.4);
    slope(0, 1, tin); fine(() => { for (let i = 0; i < waves; i++) slope(i / waves, (i + .45) / waves, tind); }); pane(edge, 0, 1, .745, .775, tind); flush();
  }
  const even = z => Math.min(1, 1 / sc(z)); // behind the rider nothing grows any further, so overtakers stay the shipper's size
  const seen = (w, z) => w * (1 + .45 * (1 - sc(Math.max(0, z)))); // draw far things a little bigger than true perspective so they read early
  const FLAT = { gate: 1, pow: 1, crate: 1, pad: 1, junc: 1, tee: 1, wall: 1, light: 1 }; // boards that only make sense from the front
  function loot(c, x, y, s) { icon(c === 'mend' ? '❤️' : '🛡️', x, y, s * .55); }
  // the cat breathes, blinks, and its pupils follow the rider; eye positions are in the picture's own pixels (532 wide)
  function catLife(e) {
    const t = R.t + e.ph, shut = !reduce && t % 2.8 < .14;
    return { sq: reduce ? 0 : Math.sin(t * 3.4) * .05, over: (W, H) => {
      const near = Math.max(0, 1 - e.z / 14), px = clamp((R.x - e.x) * 1.6, -1, 1) * 18, py = near * 5; ctx.translate(-W / 2, -H); ctx.scale(W / 532, W / 532); ctx.strokeStyle = '#050a14'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      for (const [x, y, tilt, skin] of [[139, 196, -.27, '#f3cfba'], [264, 155, -.13, '#fff']]) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.beginPath(); ctx.ellipse(0, 0, shut ? 45 : 40, shut ? 25 : 19, 0, 0, TAU); ctx.fillStyle = shut ? skin : '#fff'; ctx.fill();
        if (shut) { ctx.beginPath(); ctx.moveTo(-36, 0); ctx.quadraticCurveTo(0, 14, 36, 0); ctx.stroke(); }
        else { ctx.save(); ctx.clip(); ctx.beginPath(); ctx.arc(px, py, 16, 0, TAU); ctx.fillStyle = '#050a14'; ctx.fill(); ctx.restore(); ctx.beginPath(); ctx.ellipse(0, 0, 40, 19, 0, 0, TAU); ctx.stroke(); }
        ctx.restore();
      } } };
  }
  let tops = [];
  function ent(e) {
    if (e.t === 'e') { const k = D.KINDS[e.k]; if (k.fume) fume(e.x, e.z, e.ph, k.fume); const q = sprite(k.img || e.k, e.x, e.z, seen(k.dw, e.z), { ...(e.k === 'cat' ? catLife(e) : 0), flash: e.f > 0, flip: k.walk && k.face && Math.cos(R.t * 1.3 + e.ph) * k.face < 0, y: k.dance && !reduce ? Math.abs(Math.sin(R.t * 7 + e.ph)) * .06 : 0, rot: k.dance ? reduce ? 0 : Math.sin(R.t * 7 + e.ph) * .13 : k.walk || k.sting ? Math.sin(R.t * 8 + e.ph) * .06 : e.k === 'cat' && !reduce ? Math.sin(R.t * 1.7 + e.ph) * .03 : 0 }); if (q) power(...(e.tag = [e.req, q[0], q[1] - 2, clamp(q[2] * .38, 18, 34), hurts(e) ? HURTS : '#fff'])); }
    else if (e.t === 'over') { if (D.OVERTAKE[e.k].fume) fume(e.x, e.z, e.ph, D.OVERTAKE[e.k].fume); const q = sprite(e.k, e.x, e.z, D.OVERTAKE[e.k].dw * even(e.z), { rot: Math.cos(R.t * 1.1 + e.ph) * .03 }); if (q) { const s = clamp(q[2] * .38, 18, 34); tops.push(() => power(e.req, q[0], shown(q, 2, s), s, HURTS)); } /* over the rider it is behind */ }
    else if (e.t === 'hole') { const p = P(e.x, 0, e.z), w = POT * half * p[2], im = A.img.pothole; if (im.naturalWidth) ctx.drawImage(im, p[0] - w, p[1] - w * .5, w * 2, w * 1.1); /* flatter than drawn: it lies on the road */ if (!e.hit) power(e.req, p[0], p[1] - w * .5, clamp(w * .8, 18, 30), HURTS); }
    else if (e.t === 'pad') { // speed boards: x2 on one side, /2 on the other
      [0, 1].forEach(k => {
        const x0 = k ? .03 : -1, p = P(x0, 0, e.z), b = P(x0 + .97, 0, e.z), t = P(x0, .82, e.z), w = b[0] - p[0], h = p[1] - t[1];
        ctx.fillStyle = k === e.fast ? '#1c78d0' : '#d03a2b'; ctx.fillRect(p[0], t[1], w, h);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, 5 * p[2]); ctx.strokeRect(p[0], t[1], w, h);
        label(k === e.fast ? 'x2' : '/2', p[0] + w / 2, t[1] + h * .5, h * .46); label('SPEED', p[0] + w / 2, t[1] + h * .84, h * .28);
      });
    } else if (e.t === 'light') {
      if (e.hid) return; const red = e.go <= 0 && e.stop > 0, soon = e.go > 0 && e.go < 1.6;
      const f = P(1.15, 0, e.z), t = P(1.15, 1.05, e.z), u = Math.max(half * f[2] * .15, 9);
      const fs = clamp(u * 1.3, 17, 40); // the lamp keeps room for the seconds on its right, and is painted after the houses so they never cover it
      // held inside the picture while it matters; close by it is let go, so that it slides off to the right with the street and never drifts back
      const big = Math.max(half * P(1.15, 0, 2)[2] * .15, 9), edge = cw - big - clamp(big * 1.3, 17, 40) * 1.75, /* as wide as it gets while waiting, so the limit itself never moves */ want = red ? 1 : clamp((e.z - 1.5) / 5, 0, 1); e.keep = e.keep == null ? want : e.keep + (want - e.keep) * .2;
      const x = Math.max(0, f[0] > edge ? lerp(f[0], edge, e.keep) : f[0]), y = t[1]; e.sx = x; 
      // the picture in three pieces, so that only the post gets longer: the box with the lamps, the post, the foot
      const im = A.img.lightPole, k = u * 3 / 452, part = (from, to, top, h) => { if (im.naturalWidth) ctx.drawImage(im, 0, from, 226, to - from, x - 113 * k, top, 226 * k, h); }, foot = 85 * k;
      part(470, 660, y + u * .1, f[1] - foot - y - u * .1 + 1); part(673, 758, f[1] - foot, foot); tops.push(() => { part(0, 452, y - u * 2.8, u * 3);
      [['lampRed', red], ['lampAmber', soon], ['lampGreen', !red && !soon]].forEach(([n, on], i) => { const q = A.img[on ? n : 'lampOff'], w = 108 * k; if (q.naturalWidth) ctx.drawImage(q, x - w / 2, y - u * 2.8 + (116 + 115 * i) * k - w / 2, w, w); });
      if (e.z < 44 && !e.past && (red || e.go > 0)) label(Math.ceil(red ? e.stop : e.go) + 's', x + u * .85 + fs * .8, y - u, fs); });
    }
    else if (e.t === 'hunt') {
      const k = D.HUNT.KINDS[e.k], H = { ...D.HUNT, ...k }, hot = e.at > H.aim && e.z < .5; if (hot) { ctx.globalAlpha *= reduce ? .6 : .45 + .3 * Math.sin(e.at * 26); strip(e.x - k.w, e.x + k.w, Math.max(-1, e.z), 13, '#e8352c'); ctx.globalAlpha = 1; }
      if (k.fume) fume(e.x, e.z, 1, k.fume); const q = sprite(k.img, e.x, e.z, k.dw * even(e.z), { y: k.roll || reduce ? 0 : Math.abs(Math.sin(R.t * 11)) * .04, piv: k.roll ? .5 : 0, rot: k.roll ? reduce ? 0 : -R.t * 7 % TAU : 0 }); if (q) tops.push(() => { power(e.req, q[0], shown(q, 6, 28), 28, HURTS); if (e.z < 0 && !e.hit) label('!', q[0], q[1] - 36, 34, '#ff5a4a', '#fff'); });
    }
    else if (e.t === 'debt') sprite('debt', e.x, e.z, seen(.5, e.z), { flash: e.f > 0, rot: Math.sin(R.t * 14) * .1 });
    else if (e.t === 'boss') { const a = e.act; if (a && a.k === 'wad' && !a.done) { ctx.fillStyle = `rgba(255,60,50,${.28 + .3 * Math.abs(Math.sin(a.t * 9))})`; ctx.beginPath(); [[-.3, -1], [-.3, e.z], [.3, e.z], [.3, -1]].forEach(([x, z], i) => { const p = P(a.x + x, .02, z); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fill(); }
      const q = sprite(e.k, e.x, e.z, D.BOSSES[e.k].dw * 1.35, { flash: e.f > 0, rot: Math.sin(R.t * 3) * .03 }); if (q) { const f = e.hp / e.max; e.bar = e.bar == null ? f : e.bar + (f - e.bar) * .15; tops.push(() => hpBar(q[0], q[1] - 6, q[2], e.bar)); } }
    else if (e.t === 'jd' && e.img) { const q = sprite(e.img, e.x, e.z, e.dw || .36, { rot: e.dw ? reduce ? 0 : -R.t * 7 % TAU : e.side ? R.t * 11 : Math.sin(R.t * 6 + e.x * 9) * .3, piv: .5 }); if (q) power(e.req, q[0], q[1] - 2, clamp(q[2] * .38, 12, 30), HURTS); }
    else if (e.t === 'jd') { const p = P(e.x, .2, e.z), s = clamp(30 * p[2], 11, 21); ctx.font = `800 ${s}px "Baloo 2",sans-serif`; const w = wide(e.s, s) + s; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#d92d20'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(p[0] - w / 2, p[1] - s * 1.1, w, s * 1.6, 5); ctx.fill(); ctx.stroke(); rich(e.s, p[0], p[1] + s * .05, s, (t, l) => { ctx.fillStyle = '#d92d20'; ctx.fillText(t, l, p[1] + s * .05); }); power(e.req, p[0], p[1] - s * 1.35, s * 1.25, HURTS); }
    else if (e.t === 'fork') e.k === 'fuel' ? pump(e) : fork(e);
    else if (e.t === 'junc') junction(e); else if (e.t === 'tee') tee(e);
    else if (e.t === 'row') {
      const S = D.SLOT.row, c = slotX(e); if (!e.tried) strip(c - S.half, c + S.half, e.z - .5, e.z + .6, '#3fdc6a'); around(e, S.dw).forEach((x, i) => sprite(S.img, x, e.z, S.dw, { rot: Math.sin(R.t * 8 + i) * .06 }));
      const k = smooth((S.see - e.z) / 3.5); // said only once it is close, the words coming down into place; the triangle follows the opening
      if (k > 0 && !e.tried && !jobs().some(q => q.z < e.z)) { const p = P(c, .3, e.z), z = clamp(44 * p[2], 17, 26), y = Math.min(P(0, .62, e.z)[1], p[1] - clearOf(z * 1.4, z)); tops.push(() => { ctx.globalAlpha = k; pointer(p[0], p[1], z * 1.4); label(S.n, cw / 2 + (p[0] - cw / 2) * .4, y - (1 - k) * z, z, '#fff', BROWN); ctx.globalAlpha = 1; }); }
    }
    else if (e.t === 'job') {
      const j = D.JOBS[e.k], how = howOf(e), x1 = e.thin ? 1.06 * THIN : 1.06, duo = e.mate && !e.mate.dead;
      if (!how && !(e.top && duo)) strip(-x1, x1, e.z - .15, e.z + .35, stopLine()); if (fenced(e)) for (const x of [-.7, .7]) sprite('barrier', x, e.z, seen(.46, e.z)); if (!(how === 'gap' && e.done)) spread(e).forEach((x, i) => sprite(j.img, x, e.z + (how && i % 2 ? .35 : 0), seen(wide1(e), e.z), { y: e.top ? perch(e) : how && how !== 'gap' && !reduce && !j.still ? Math.abs(Math.sin(R.t * 9 + i * 2)) * .03 : 0, piv: j.roll ? .5 : 0, rot: j.roll ? reduce ? 0 : R.scroll * 1.6 % TAU : how === 'gap' ? 0 : Math.sin(R.t * 4 + i) * .03 }));
      if (j.fume && !e.done) spread(e).forEach((x, i) => fume(x, e.z + (i % 2 ? .35 : 0), i));
      if (e.done || e.skip) return; if (!e.id && !aside(e) && !(e.top && duo) && e.z > 0) { const f = P(0, (duo ? perch(e.mate) + tall(e.mate) : tall(e)) + .04, e.z), fz = clamp(48 * f[2], 18, 30), n = !e.mate ? harder(R.o.hurt || D.JOB.hurt) : harder(D.JOB.hurt2) * (duo && !e.mate.done ? 2 : 1); const l = lives(), hit = Math.abs(l[1] - f[0]) < 90 && f[1] > l[2] - l[3] - 4 && f[1] - fz < l[2]; if (!hit) tops.push(() => power(n, f[0], f[1], fz, HURTS)); /* fixed on top of the thing itself, never pushed along by the rider; it goes when the rider's own hearts get there */ }
      const p = P(0, e.mate ? 1.2 : e.thin ? .95 : Math.max(.55, tall(e) + .05), e.z), into = LID && posted() === e ? 1 : 0, s = into ? TEXT() * (.8 + .2 * smooth(Math.min(1, (R.zoom || 0) * 1.25))) : clamp(48 * p[2], 18, TEXT()), y = into ? SLOT + s * .98 : p[1] - (aside(e) ? s * 1.75 : s * .55), t = e.id || !into ? '' : wording(j, R.o); // what is wrong: only once it is close, together with the helpers, until someone takes it. A second line with what it gives: a bonus, not in the way
      if (t) { ctx.font = `800 ${s}px "Baloo 2",sans-serif`; tops.push(() => plate(t, lerp(p[0], cw / 2, into), y, s, '#fffdee', aside(e) && `Bonus: +${D.JOB.heart} ❤️, +${Math.round(sip() * 100)}%⛽`)); }
    }
    else if (e.t === 'wall') { strip(-1.06, 1.06, e.z - .15, e.z + .35, stopLine()); [-.66, 0, .66].forEach((x, i) => sprite(e.k, x, e.z, .7, { flash: e.f > 0, rot: Math.sin(R.t * 5 + i) * .025 })); if (e.f > 0) e.f -= STEP; const p = P(0, .55, e.z); power(e.need, p[0], p[1], clamp(64 * p[2], 24, 50)); }
    else if (e.t === 'gate' || e.t === 'pow' || e.t === 'crate') e.g.forEach((q, i) => {
      if (!q) return;
      const x0 = i ? .03 : -1, x1 = i ? 1 : -.03, a = P(x0, 0, e.z), b = P(x1, 0, e.z), t = P(x0, .82, e.z), bd = q.big ? q : D.BOARDS[q.k], w = b[0] - a[0], h = a[1] - t[1];
      // blue = plus, red = minus; navy = trade, purple = weather
      ctx.fillStyle = e.t !== 'gate' ? q.plus ? '#1c78d0' : '#d03a2b' : e.wx ? '#5c3ea0' : '#1d3f72'; ctx.fillRect(a[0], t[1], w, h);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, 5 * a[2]); ctx.strokeRect(a[0], t[1], w, h);
      const mx = a[0] + w / 2, fit = (t, f, max) => { ctx.font = f.replace('$', 20); return Math.min(max, 20 * w * .9 / wide(t, 20)); }, BF = '700 $px "Be Vietnam Pro",sans-serif';
      const row = (x, y, c, k) => { const z = fit(x, BF, h * k); ctx.font = BF.replace('$', z); rich(x, mx, t[1] + h * y, z, (p, l) => { ctx.fillStyle = c; ctx.fillText(p, l, t[1] + h * y); }); };
      ctx.textAlign = 'center'; const f = '800 $px "Baloo 2",sans-serif';
      if (!bd.up) { const z = fit(bd.big, f, h * .42); label(bd.big, mx, t[1] + h * .5 + z * .34, z); }
      else { label(bd.big, mx, t[1] + h * .4, fit(bd.big, f, h * .28)); if (h > 36) { row('▲ ' + bd.up, .67, '#9dffb4', .15); row('▼ ' + bd.down, .87, '#ffb9ae', .15); } }
    });
    else if (e.t === 'end') { if (!e.only) strip(-1.06, 1.06, e.z, e.z + .7, GOAL); e.ids.forEach((id, i) => { if (!id) return; const q = sprite('c_' + id, (i - 1) * .66, e.z + .5, (.56 + Math.min(.06, e.z * .003)) * girth(id), { rot: Math.sin(R.t * 6 + i * 2) * .04 }); if (e.no && e.no[id] && !e.only) { const p = P((i - 1) * .66, 1.08, e.z + .5); const k = clamp(p[2] * 26, 11, 22); tops.push(() => { ctx.lineCap = 'round'; for (const [c, w] of [['#20242e', .95], ['#fff', .72], ['#e8352c', .45]]) { ctx.strokeStyle = c; ctx.lineWidth = k * w; ctx.beginPath(); ctx.moveTo(p[0] - k, p[1] - k); ctx.lineTo(p[0] + k, p[1] + k); ctx.moveTo(p[0] + k, p[1] - k); ctx.lineTo(p[0] - k, p[1] + k); ctx.stroke(); } ctx.lineCap = 'butt'; }); } }); }
  }
  function bubble(b) {
    const e = b.e, kind = D.KINDS[e.k] || D.OVERTAKE[e.k] || D.BOSSES[e.k], h = e.h || (e.t === 'debt' ? .72 : 0) || (e.t === 'boss' ? kind.dw * 1.35 * A.img[e.k].naturalHeight / A.img[e.k].naturalWidth + .2 : kind ? kind.dw * (e.t === 'over' ? A.img[e.k].naturalHeight / A.img[e.k].naturalWidth * even(e.z) : .95) : .55), p = P(e.x, h, Math.max(-2.4, e.z));
    ctx.font = '700 14px "Be Vietnam Pro",sans-serif'; const w = Math.min(cw - 12, Math.max(64, ctx.measureText(b.t).width + 34)), x = clamp(p[0], w / 2 + 6, cw - w / 2 - 6); let y = clamp(p[1] - (e.t === 'boss' ? 46 : e.req ? 54 : 12), LID ? LID + (e.req ? 72 : 34) : Math.max(128, SLOT - 7), ch - 50); // stay clear of the number, the panel at the top and the helpers' cards
    { const [, hx, hy0] = lives(); if (R.state === 'ride' && Math.abs(x - hx) < w / 2 + .2 * half) y = Math.min(y, hy0 - 46); } // over the rider's hearts, never on the rider
    // the UI kit's pill with the kit's triangle for a tail
    const H = 38, top = y - 32, g = KPILL, k = H / (g.naturalHeight || 1), e0 = 110, e1 = Math.min(e0 * k, w / 2); if (!g.naturalWidth || !KARROW.naturalWidth) return; ctx.globalAlpha = Math.min(1, b.d * 4);
    ctx.drawImage(g, 0, 0, e0, g.naturalHeight, x - w / 2, top, e1, H); ctx.drawImage(g, e0, 0, g.naturalWidth - 2 * e0, g.naturalHeight, x - w / 2 + e1 - .5, top, w - 2 * e1 + 1, H); ctx.drawImage(g, g.naturalWidth - e0, 0, e0, g.naturalHeight, x + w / 2 - e1, top, e1, H);
    const tx = clamp(p[0], x - w / 2 + 24, x + w / 2 - 24), a = KARROW, cut = a.naturalHeight * .26, tw = 28; ctx.drawImage(a, 0, cut, a.naturalWidth, a.naturalHeight - cut, tx - tw / 2, top + H - 2.6, tw, tw * (a.naturalHeight - cut) / a.naturalWidth);
    ctx.fillStyle = BROWN; ctx.textAlign = 'center'; ctx.fillText(b.t, x, top + 21.5, w - 26); ctx.globalAlpha = 1;
  }

  // ---------- input and loop ----------
  let drag = null; const keys = {};
  cv.addEventListener('pointerdown', e => { if (!R) return; if (R.skip) { R.skip(); return; } drag = { x: e.clientX, t: R.tx }; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* synthetic pointer */ } });
  const steerTo = e => { if (drag && R && R.pin != null) { drag.x = e.clientX; drag.t = R.tx; } else if (drag && R) R.tx = clamp(drag.t + (e.clientX - drag.x) / SHRINK / half * 1.35, -.86, .86); }; cv.addEventListener('pointermove', steerTo);
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { drag = null; }));
  addEventListener('keydown', e => { keys[e.key.toLowerCase()] = 1; if (e.key === 'Escape' && !(R && R.state !== 'home' && rookie())) settings(1); if (R && R.o.crew && !e.repeat && squad()[e.key - 1]) assign(squad()[e.key - 1]); }); addEventListener('keyup', e => { keys[e.key.toLowerCase()] = 0; });
  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000); last = now; if (!R) return;
    const L = R.state === 'talk' && queue[0] && queue[0][3]; // the street waits, but this one is about steering
    if (L && L.ok) { R.sway += dt * 1.2; const d = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0); if (d) R.tx = clamp(R.tx + d * dt * 2.3, -.86, .86); R.x += (R.tx - R.x) * Math.min(1, dt * 16); if (L.ok(L)) { queue.shift(); chat(); } }
    // split the real frame time evenly: every frame moves exactly as far as the time it stays on screen
    step(dt); if (R.state === 'ride') pace(dt);
    const run = dt * D.PACE * (R.state === 'ride' ? R.tempo : 1), n = Math.max(1, Math.ceil(run / STEP - .05)), h = run / n;
    for (let i = 0; i < n; i++) {
      if (R.state === 'ride') { const d = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0); if (d) R.tx = clamp(R.tx + d * h / R.tempo * 2.3, -.86, .86); update(h); }
      else if (R.state === 'home') { R.t += h; R.scroll += V * .6 * h; R.sway += h * 3; exhaust(h, V * .6); }
    }
    stepPx(dt); progress(dt); draw();
  }
  // ---------- new editions ----------
  // The page may come from the browser's cache or stay open for days. It asks the server which files are current, and once the player is at home it reloads itself with the new ones; the save stays.
  const stamps = t => (t.match(/\?v=[0-9a-f]{8}/g) || []).sort().join(''), mine = stamps([...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(q => q.getAttribute('src') || q.getAttribute('href')).join(' '));
  let newer = '', asked1 = 0; const free = () => R && R.state === 'home' && $('home').classList.contains('on') && !$('sheet').classList.contains('on');
  function renew() {
    if (!newer || !free()) return; try { if (sessionStorage.getItem('edition') === newer) return; sessionStorage.setItem('edition', newer); } catch (e) { return; /* no way to tell a second try from a first: never loop */ }
    const u = new URLSearchParams(location.search); u.set('u', Date.now().toString(36)); location.replace(location.pathname + '?' + u); // an address the cache has never seen
  }
  async function lookUp() {
    if (!location.protocol.startsWith('http') || document.hidden) return; if (Date.now() - asked1 > 20e3) { asked1 = Date.now(); try { const v = stamps(await (await fetch(location.pathname + '?' + asked1, { cache: 'no-store' })).text()); if (v && mine && v !== mine) newer = v; } catch (e) { /* offline: next time */ } } renew();
  }
  if (/[?&]u=/.test(location.search)) { const u = new URLSearchParams(location.search); u.delete('u'); history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : '')); }
  document.addEventListener('visibilitychange', lookUp); setInterval(lookUp, 5e3); lookUp();
  // The loading screen (in index.html, so that it is there before anything else) stays until the pictures and letters are in. A new player then goes: story, the app, level 1; everyone else goes home.
  { const pics = Object.values(A.img), wait = ms => new Promise(r => setTimeout(r, ms)); let n = 0; const one = q => new Promise(r => { if (q.complete) r(); else { q.addEventListener('load', r); q.addEventListener('error', r); } }).then(() => window.LOAD(60 + 40 * ++n / pics.length));
    Promise.all([wait(reduce ? 300 : 1500), Promise.race([wait(6000), Promise.all([document.fonts && document.fonts.ready, ...pics.map(one)])])]).then(() => { window.LOAD(100); return wait(350); }).then(() => rookie() && !TRY && !(ac && ac.state === 'running') ? new Promise(r => { $('lb').innerHTML = `<p class="go">${tr`Chạm để bắt đầu`}</p>`; $('load').onclick = () => { $('load').onclick = null; tap(); r(); }; }) : 0 /* no browser plays music before the first tap, and the story should have it from its first page */).then(() => cut(() => { $('load').remove(); if (rookie() && !TRY) story(); })); }
  if (TRY) { save.story = 1; save.level = Math.max(save.level, Math.min(TRY, LAST)); home(TRY); phone(TRY); } else home();
  requestAnimationFrame(frame);
}
