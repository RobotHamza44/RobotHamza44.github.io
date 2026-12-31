import { titleCell } from './blocks.js';
import { RobotHamza, load, RED as PAINT } from './robot.js';
import { SIGNALS } from './signals.js';
import { POSES, SHOW, HAUL } from './poses.js';
const $ = id => document.getElementById(id), all = (q, e = document) => [...e.querySelectorAll(q)], root = document.documentElement;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width: 760px), (max-width: 1000px) and (orientation: portrait)');       // the same rule as in style.css

// ---------- The name: plain letters. A shot turns them into blocks for a moment ----------
const HOLD = 1500, STEP = 40, name = $('name');
function blockTitle(h) {
  const TEXT = h.textContent, COLOUR = [...TEXT].map((c, i) => c === ' ' ? null : i < TEXT.indexOf(' ') ? 2 : 0); h.innerHTML = `<span class="sr">${TEXT}</span><span aria-hidden="true">${[...TEXT].map(c => `<i>${c}</i>`).join('')}</span><canvas aria-hidden="true"></canvas>`;
  const letters = all('i', h), nc = h.querySelector('canvas'), ng = nc.getContext('2d'); let zap = null;
  return {
    hit(x) {
      const b = h.getBoundingClientRect(), d = dpr / Q, u = Math.floor(Math.min(h.parentElement.clientWidth * d / TEXT.length, b.height * d * 1.02)), at = clamp((x - b.left) / b.width, 0, 1) * (TEXT.length - 1);
      nc.width = u * TEXT.length; nc.height = u * 2; nc.style.cssText = `width:${nc.width / d}px;height:${nc.height / d}px;margin-top:${-Math.round(u * 1.5) / d}px`; zap = { t: performance.now(), at, u, on: letters.map(l => l.classList.contains('off')) };
    },
    stop() { zap = null; ng.clearRect(0, 0, nc.width, nc.height); for (const l of letters) l.classList.remove('off'); },
    draw(now) {
      if (!zap) return; const { u, at, on } = zap, t = now - zap.t; let busy = false; ng.clearRect(0, 0, nc.width, nc.height);
      letters.forEach((l, i) => {
        if (COLOUR[i] === null || l.classList.contains('fly')) return; const a = t - Math.abs(i - at) * STEP, block = (a >= 0 || on[i]) && a < HOLD; if (a < HOLD) busy = true; l.classList.toggle('off', block); if (!block) return;
        const q = clamp(a / 240, 0, 1), hop = Math.round(Math.sin(q * Math.PI) * 9) / 20; titleCell(ng, i, 1 - hop, u, COLOUR[i], TEXT[i].toUpperCase(), (dx, dy) => !dy && hop === 0 && COLOUR[i + dx] === COLOUR[i] && t - Math.abs(i + dx - at) * STEP > 240 && t - Math.abs(i + dx - at) * STEP < HOLD);
      });
      if (!busy) { zap = null; ng.clearRect(0, 0, nc.width, nc.height); }
    },
  };
}
const titles = new Map(all('h1').map(h => [h, blockTitle(h)]));

// ---------- Where he stands ----------
const stage = $('stage'), rc = $('robot'), r2 = rc.getContext('2d'), front = $('front'), f2 = front.getContext('2d'), say = $('say');
const bot = new RobotHamza(await load('parts/'), still, PAINT);
const BAR = 92, REACH = 207;       // REACH: art pixels he needs, from the tip of the guitar to the edge of the window
let dpr = 1, Q = 1, W = 0, H = 0, S = 3, FLOOR = 0, stageBox = null, spot = 0, home = 0, middleX = 0, hop = { t: 1, a: 0, b: 0, y: 0 }, fall = 0, V = { S: 3, x: 0, y: 0 };
let mini = false, S2 = 1, sink = 0, rise = 0;       // on a phone he shrinks into the bar at the top once you scroll
function fit() {
  const d = dpr = devicePixelRatio || 1, w = root.clientWidth, set = (k, v) => stage.style.setProperty(k, `${v}px`); Q = 1;
  if (phone.matches) root.style.removeProperty('--stage');
  else {       // about 60% of the window's height. On an ordinary screen he may also be a half step in size, such as 2.5: then he is drawn twice as big (Q) and the browser halves it
    const q = d < 2 ? 2 : 1, k = d * q; S = Math.max(1, Math.floor(k * 1.2), Math.min(Math.round(innerHeight * k * .64 / 180), Math.floor((w - clamp(w * .55, 440, 900)) * k / REACH)));
    if (q === 2 && S % 2) dpr = d * (Q = 2); else S /= q; root.style.setProperty('--stage', `${Math.ceil(Math.max((REACH + 5) * S / dpr, Math.min(420, w * .36)))}px`);
  }
  const b = stage.getBoundingClientRect(); W = Math.round(b.width * dpr); H = Math.round(b.height * dpr); if (phone.matches) S = Math.max(2, Math.floor(Math.min(H / 200, W / 186))); FLOOR = phone.matches ? 8 : 0;
  rc.width = W; rc.height = H; rc.style.cssText = `width:${W / dpr}px;height:${H / dpr}px${Q > 1 ? ';image-rendering:auto' : ''}`; front.width = Math.round(innerWidth * d); front.height = Math.round(innerHeight * d); front.style.cssText = `width:${front.width / d}px;height:${front.height / d}px`;
  const near = Math.abs(spot - middleX) < 3 && spot; home = Math.round(W / S - 67); middleX = phone.matches ? home - 27 : Math.min(home - 27, Math.round(W / S / 2)); if (hop.t >= 1) spot = near ? middleX : home;
  S2 = Math.ceil(BAR * dpr / 138); sink = Math.round(180 - BAR * dpr / S2);
  set('--px', Math.max(1, Math.round(S / Q)) / d); saidAt = '';
  const range = document.createRange(); wordsEnd = Math.max(...all("#top p, #top .links > *, .goes b, .goes > span").map(e => { range.selectNodeContents(e); return range.getBoundingClientRect().right; }));
}
let chat = false, line = '', typed = 0; let saidAt = '', wordsEnd = 0;
const wide = () => (saidNow ? bot.want <= 27 : zone === 'top') && !picOn && !phone.matches && !document.querySelector('details.row[open]');       // while nothing is open, his motto may use the empty space beside the text
function placeSay() {       // it fills the space left of his head, wherever his head is in this posture
  const w = wide(), [ox, oy] = bot.po?.say || [0, 0], key = [spot, w, ox, oy, phone.matches && $('words').textContent].join(); if (saidAt === key) return; saidAt = key;
  const headLeft = (spot - 34 - ox) * S / dpr, low = (FLOOR + 144 + oy) * S / dpr, room = w ? stageBox.left + headLeft - wordsEnd - 28 : 0, set = (k, v) => stage.style.setProperty(k, `${Math.floor(v)}px`);
  set('--sr', W / dpr - headLeft); set('--sw', phone.matches ? headLeft - 8 : Math.max(headLeft - 4, Math.min(220, headLeft + 22), room)); set('--sb', phone.matches ? Math.min(low, H / dpr - say.offsetHeight - 46) : low); set('--sv', Math.min(320, H / dpr - low - 16 - 30));
}
const toStage = (x, y) => [((x - stageBox.left) * dpr - V.x) / V.S, (V.y - (y - stageBox.top) * dpr) / V.S];
const place = () => { V = mini ? { S: S2, x: Math.round(W - 70 * S2), y: H + sink * S2 + Math.round(rise * 150) * S2 } : { S, x: spot * S, y: H - FLOOR * S - Math.round(hop.y + fall) * S }; };

// ---------- What he is looking at ----------
let rows = all('#home [data-sig]'), page = null; const top = $('top'), hi = $('hi');       // page: the project that is open, or null on the front page
let mouse = null, active = null, zone = 'top', free = 0, freeAt = null, holding = 0, down = false, picOn = null, pin = null;
const middle = e => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, point = r => { const b = r.querySelector('h1, h2, b').getBoundingClientRect(); return [b.left + b.width * .8, b.top + b.height / 2]; };
let over = 0; const onSay = ([x, y]) => { const b = say.getBoundingClientRect(); return !say.hidden && x > b.left - 24 && x < b.right + 24 && y > b.top - 24 && y < b.bottom + 24; };       // over: when the mouse was last on a row
function choose() {
  if (ride) return look(ride.r, 'list');
  const max = root.scrollHeight - innerHeight, p = max > 0 ? clamp(scrollY / max, 0, 1) : 0, head = phone.matches ? BAR : 0, line = head + (innerHeight - head) * (.2 + .62 * p), now = performance.now(), going = now - heading < 160; let r = null, z = 'list';
  if (mouse && (phone.matches ? mouse[1] > stageBox.bottom : mouse[0] < stageBox.left)) {
    r = rows.find(e => { const b = e.getBoundingClientRect(); return mouse[1] >= b.top && mouse[1] < b.bottom; }) || null; if (active && r !== active && going) r = active;
    if (r) over = now; else if (active && now - over < 400) r = active; pin = r && { r, y: scrollY };
  } else if (mouse && pin && !pin.stay && !going && now - over > 700 && !onSay(mouse)) pin = null;       // he goes back to following the mouse
  if (pin && now - (pin.t || 0) < 700) pin.y = scrollY; if (pin && (Math.abs(scrollY - pin.y) > 90 || (r && r !== pin.r))) pin = null; if (!r && pin) r = pin.r;
  if (!r && page) r = rows.find(e => e.getBoundingClientRect().bottom > line) || rows.at(-1); if (!r) { if (top.getBoundingClientRect().bottom > line) z = 'top'; else if (hi.getBoundingClientRect().top < line) z = 'end'; else r = rows.find(e => e.getBoundingClientRect().bottom > line) || null; }
  look(r, r ? 'list' : z);
}
function look(r, z) {
  zone = z; if (r === active) return; active?.classList.remove('on'); active = r; r?.classList.add('on'); if (!chat) bot.show(r && SIGNALS[r.dataset.sig]); saidNow = ''; next = r; settle = performance.now() + (picOn || words ? 90 : 0);
}
// his speech bubble: the project's picture, a few words, or nothing
const MOTTO = $('words').textContent; let words = MOTTO, next = null, settle = 0;       // next: what he is about to talk about, once the mouse has settled
function speak(r) { words = r ? r.dataset.says || '' : MOTTO; if (page && r?.querySelector('.wave')) words = ''; picture(r?.querySelector('.pic') || null); if (words) $('words').textContent = words; if (r && !picOn && words) pop(); }
const pop = () => { say.style.animation = 'none'; void say.offsetWidth; say.style.animation = ''; };
function picture(a) {
  if (phone.matches) a = null;       // no room beside him on a phone: the photos sit inside the open project
  if (a === picOn) return; picOn?.classList.remove('on'); picOn = a; a?.classList.add('on'); const box = $('shot'); all('video', box).forEach(v => v.pause()); $('view').hidden = !a; $('words').hidden = !!a; if (!a) { box.replaceChildren(); return; }
  const img = a.querySelector('img'), tall = 'pos' in a.dataset; let el; if ('video' in a.dataset && !still) el = film(a); else { el = new Image(); el.src = img.src; } el.alt = img.alt; if (tall) { el.className = 'tall'; el.style.objectPosition = a.dataset.pos; } box.replaceChildren(el); $('cap').textContent = a.dataset.cap; $('view').setAttribute('aria-label', 'Enlarge: ' + a.dataset.cap); pop();
}
function film(a, full = false) { const v = document.createElement('video'); v.muted = true; v.setAttribute('playsinline', ''); v.loop = !full; v.controls = full; v.poster = full || !a.dataset.clip ? a.querySelector('img').src : a.dataset.clip.replace('.mp4', '.jpg'); v.src = full ? a.href : a.dataset.clip || a.href; v.autoplay = true; return v; }
function shoot(x, y) { if (x !== undefined) { freeAt = [x, y]; free = .9; } bot.wave = 0; bot.fire(); }

// fetch the photos for his speech bubble early, so they are there the moment a project is pointed at
if (!phone.matches && !navigator.connection?.saveData) setTimeout(() => { for (const p of all('#home .pic')) new Image().src = p.dataset.clip?.replace('.mp4', '.jpg') || p.querySelector('img').src; }, 1200);

// ---------- What he does with himself ----------
// Each project has its own posture (poses.js), on its row and on its page
const POSE = { 'game-boy': 'game', 'lightning-v': 'power', 'function-generator': 'dance', 'ivey-automation': 'lazy', 'brushless-motor': 'spin', 'flash-attack': 'card', 'pattern-detector': 'stare', rungry: 'run', 'floating-platform': 'raft', 'cosplay-chainsaw': 'saw', 'ivey-case-competition': 'pitch', 'spool-winder': 'wind', 'course-projects': 'course' };
const COURSE = { winder: 'knee', sea: 'measure', dimmer: 'lamp' }, HOBBY = { drum: POSES.groove, heart: POSES.runner, music: SHOW.guitar };
const poseOf = r => page ? POSES[(page.id === 'course-projects' && r.matches('section') && COURSE[r.dataset.sig]) || POSE[page.id]] : POSES[POSE[r.querySelector('.cover')?.hash.slice(1)]] || HOBBY[r.dataset.sig] || null;
const TALKS = { 'lightning-v': ['snake', 'alone', 'faster'], 'game-boy': ['crackle', 'clean', 'processor'] };       // here the page itself is about what's on his chest, so the posture leaves it alone
let posed = null, posedAt = 0, again = false;
function posture() {
  const now = performance.now(); if (active !== posed) { posed = active; posedAt = now; again = true; }
  bot.calm = !!page; bot.room = spot; bot.focus = MADE[hovering] ? hovering : chat ? part : '';
  if (ride && !ride.there) return bot.pose(HAUL); if (chat) return bot.pose(SHOW[part]); if (mini || intro < 9 || !active) return bot.pose(null);
  if (now - posedAt < 110) return;       // the mouse is only passing by
  bot.pose(poseOf(active), !page || !TALKS[page.id]?.includes(active.dataset.sig), again); again = false;
}
// Every part of him came from a project. Put the mouse on one and he names it; click it and he offers to take you there
const MADE = {       // the project, what he says when the mouse is on it, what he says when it's clicked, and the question
  chip: ['lightning-v', 'My LIGHTNING-V chip. Click it.', 'OH, that’s my LIGHTNING-V processor!', 'Wanna see where it came from?'],
  screen: ['function-generator', 'My screen. Click it.', 'OH, that’s my screen! It plays the waves from Hamza’s function generator.', 'Wanna see the board that makes them?'],
  board: ['game-boy', 'My ESP32. Click it.', 'OH, that’s my ESP32! It’s the brain of Hamza’s Game Boy console too.', 'Wanna see it?'],
  motor: ['brushless-motor', 'My elbow is a motor. Click it.', 'OH, that’s my elbow! It’s the brushless motor Hamza’s team wound by hand.', 'Wanna see it?'],
  eye: ['pattern-detector', 'My eye. Click it.', 'OH, that’s my eye! It waits for the right pattern, like the circuit Hamza designed.', 'Wanna see it?'],
  knee: ['course-projects', 'My knees. Click them.', 'OH, those are my knees! Hamza’s team designed a brace for one that bends too far back.', 'Wanna see it?'],
  boots: ['rungry', 'My running shoes. Click them.', 'OH, those are my running shoes! Running makes me hungry, so there’s RUNGRY.', 'Wanna see it?'],
  guitar: ['music', 'My guitar. Click it.', 'OH, that’s my guitar! Hamza has the real one.', 'Wanna see it?'],
};
let hovering = '', hoverAt = 0, part = '';       // hovering: the part under the mouse. part: the one he's talking about
const partAt = (x, y, pad) => mini || stageBox.width === 0 ? '' : bot.part(...toStage(x, y), pad);
function hover() {
  const el = mouse && !phone.matches && intro === 9 && !ride && !$('big').open && mouse[0] >= stageBox.left && document.elementFromPoint(...mouse), p = el === stage || el === rc ? partAt(...mouse) : '';
  if (p !== hovering) { hovering = p; hoverAt = performance.now(); stage.style.cursor = p ? 'pointer' : ''; }
}

// ---------- Things people do ----------
// heading: when the mouse is on its way to the photo, the rows it crosses don't count
let heading = 0, trail = null; addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouse = [e.clientX, e.clientY]; trail ||= mouse; if (Math.hypot(mouse[0] - trail[0], mouse[1] - trail[1]) > 8) { if (picOn && !say.hidden && towards(trail, mouse, say.getBoundingClientRect())) heading = performance.now(); trail = mouse; } }, { passive: true });
function towards(a, b, r) { let near = 0, far = 1e9; for (const [i, lo, hi] of [[0, r.left - 20, r.right + 20], [1, r.top - 20, r.bottom + 20]]) { const d = b[i] - a[i] || 1e-6, p = (lo - b[i]) / d, q = (hi - b[i]) / d; near = Math.max(near, Math.min(p, q)); far = Math.min(far, Math.max(p, q)); } return near <= far; }      // does the line from a through b run into the box?
root.addEventListener('pointerleave', () => { mouse = null; });
// click anything and he fires at it. Hold on him, or on the name, and he keeps playing
for (const el of [stage, ...titles.keys()]) el.addEventListener('pointerdown', e => { if (e.button || e.target.closest('#say, #bar, #ask, #fix')) return; const p = el === stage && (mini ? onBody(e) && 'body' : partAt(e.clientX, e.clientY, e.pointerType === 'mouse' ? 0 : 5)); if (p) { MADE[p] && !(chat && part === p) ? offer(p) : chat ? hush() : meet(); return; } intro = 9; down = e.pointerType === 'mouse'; holding = 0; shoot(e.clientX, e.clientY); });
for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { down = false; });
for (const v of all('main')) v.addEventListener('click', e => { if (e.target.closest('a, button, summary, h1, .pics, .cover') || !getSelection().isCollapsed) return; intro = 9; shoot(e.clientX, e.clientY); });
for (const r of all('details.row')) r.firstElementChild.addEventListener('click', () => { if (!r.open) { intro = 9; free = 0; pin = { r, y: scrollY, t: performance.now() }; shoot(...point(r)); } });
document.addEventListener('focusin', e => { const r = e.target.closest('[data-sig]'); if (r && e.target.matches(':focus-visible')) { mouse = null; pin = { r, y: scrollY, t: performance.now() }; } });
for (const b of all('header a, footer a, footer button')) b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { freeAt = middle(b); free = 1.5; } });
for (const a of all('.photo')) a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); enlarge(a); });
// a stage of the circuit: his chest shows it, and he fires at the button
for (const b of all('[data-wave]')) b.addEventListener('click', () => { const s = b.closest('.stop'), k = b.dataset.wave; s.dataset.sig = k; for (const o of all('[data-wave]', s)) o.setAttribute('aria-pressed', o === b); for (const w of all('.wave', s)) w.hidden = w.dataset.for !== k; intro = 9; bot.show(SIGNALS[k]); shoot(...middle(b)); });
for (const a of all('.cover')) a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey || still) return; e.preventDefault(); intro = 9; pin = null; shoot(...point(a.closest('.row'))); setTimeout(() => { location.hash = a.hash; }, 430); });
let homeY = 0, going = ''; const TITLE = document.title;
function route() {
  ride = null; const id = location.hash.slice(1), to = all('.project').find(p => p.id === id) || null; if (to !== page) {
    if (!page) homeY = scrollY; page = to; for (const v of all('main')) v.hidden = v !== (page || $('home')); rows = all('[data-sig]', page || $('home')); active?.classList.remove('on'); active = null; pin = null; mouse = page ? null : mouse; next = null; settle = 0; picture(null); words = page ? '' : MOTTO; $('words').textContent = words; bot.show(null); bot.shots = []; bot.queue = 0; bot.strum = null; free = 0; if (page || homeY) intro = 9;
    mendAll(); if (chat) hush(); document.title = page ? `${page.querySelector('.sr').textContent}, ${TITLE}` : TITLE; fit(); scrollTo({ top: page || id !== 'projects' ? 0 : homeY, behavior: 'instant' }); if (!page && id !== 'projects') $(id)?.scrollIntoView({ behavior: 'instant' });
  }
  if (going && !page) drive(going); going = '';
}
addEventListener('hashchange', route);
// ---------- He takes over ----------
// He hauls the page along by hand until it's at the right project, fires at it and opens it. Touching anything gives the page back
const HELD = 'Hold on, I’m driving. Touch anything to stop.'; let ride = null, note = '', noteTill = 0;
const rowOf = id => all('#home .row').find(e => id === 'music' ? e.dataset.sig === 'music' : e.querySelector('.cover')?.hash === '#' + id);
const landing = r => { const b = r.getBoundingClientRect(), head = phone.matches ? BAR : 0; return clamp(scrollY + b.top + b.height / 2 - head - (innerHeight - head) * .42, 0, root.scrollHeight - innerHeight); };
function take(id) { if (page) { going = id; location.hash = '#projects'; } else drive(id); }
function drive(id) {
  const r = rowOf(id), to = landing(r); if (still) { if (id === 'music') { scrollTo({ top: to, behavior: 'instant' }); pin = { r, y: to, t: performance.now(), stay: true }; } else location.hash = '#' + id; return; }
  const far = Math.abs(to - scrollY); ride = { r, id, from: scrollY, to, last: scrollY, pulls: far < 30 ? 0 : clamp(Math.round(far / 640), 1, 5), t: 0, wait: 0, there: false }; intro = 9; pin = null; free = 0;
}
const PULL = .68;       // seconds for one pull
function driving(dt) {
  const k = ride; if (!k) return; if (Math.abs(scrollY - k.last) > 4) return letGo();       // someone moved the scroll bar
  if (!k.there) {
    k.t += dt; const q = k.t / PULL, i = Math.floor(q), u = q - i, pull = ease(clamp(u / .64, 0, 1)), down = k.to >= k.from; bot.tug = { u: u < .64 ? pull : 1 - ease((u - .64) / .36), down };
    if (i < k.pulls) { scrollTo({ top: k.from + (k.to - k.from) * (i + pull) / k.pulls, behavior: 'instant' }); k.last = scrollY; return; }
    scrollTo({ top: landing(k.r), behavior: 'instant' }); k.last = scrollY; k.there = true; pin = { r: k.r, y: scrollY, t: performance.now(), stay: true }; return;
  }
  k.wait += dt; if (k.wait > .3 && !k.shot) { k.shot = true; shoot(...point(k.r)); } if (k.wait > (k.id === 'music' ? .5 : 1.05)) { ride = null; if (k.id !== 'music') location.hash = '#' + k.id; }
}
function letGo() { if (!ride) return; pin = null; ride = null; note = 'Okay, you drive.'; noteTill = performance.now() + 1500; }
for (const n of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(n, letGo, { passive: true, capture: true });
// a line that goes over whatever his bubble was showing
let saidNow = ''; const overlay = () => { const now = performance.now(); return ride && !ride.there ? HELD : now < noteTill ? note : hovering && !chat && !mini && now - hoverAt > 200 ? MADE[hovering]?.[1] || 'Click me.' : ''; };
for (const a of all('.pic')) { a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') picture(a); }); a.addEventListener('focus', () => picture(a)); a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); enlarge(a); }); }
$('view').addEventListener('click', () => picOn && enlarge(picOn));
function enlarge(a) { let el; if ('video' in a.dataset) el = film(a, true); else { el = new Image(); el.src = a.href; el.alt = a.querySelector('img')?.alt || a.dataset.cap; if ('read' in a.dataset) el.className = 'read'; } openBig(a.dataset.cap, el); }
$('copy').addEventListener('click', async () => { const b = $('copy'), t = b.textContent; try { await navigator.clipboard.writeText('hamzaabbas0519@gmail.com'); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren($('mail')); b.textContent = 'Selected, now copy'; } setTimeout(() => { b.textContent = t; }, 1800); });
function openBig(title, el) { $('bigName').textContent = title; $('bigBody').replaceChildren(el); $('big').showModal(); $('bigBody').scrollTop = 0; }
$('bigClose').addEventListener('click', () => $('big').close()); $('big').addEventListener('close', () => $('bigBody').replaceChildren()); $('big').addEventListener('click', e => { if (e.target === $('big')) $('big').close(); });
const PLAY = { snake: 'Snake, running on my processor', digits: 'Draw a digit and my processor reads it' }; for (const b of all('[data-play]')) b.addEventListener('click', () => { const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts'); f.src = `demos/${b.dataset.play}.html`; f.title = PLAY[b.dataset.play]; f.addEventListener('load', () => f.focus()); openBig(f.title, f); });
addEventListener('message', e => { if (e.data === 'close' && e.source === $('bigBody').querySelector('iframe')?.contentWindow) $('big').close(); });       // Escape pressed inside a game
bot.onhit = (x, y) => {
  const px = (V.x + x * V.S) / dpr + stageBox.left, py = stageBox.top + (V.y - y * V.S) / dpr, el = document.elementFromPoint(clamp(px, 1, innerWidth - 2), clamp(py, 1, innerHeight - 2)); if (!el) return;
  const t = el.closest('h1'), soft = still || opening; opening = false; if (t && (soft || t.closest('.project'))) return titles.get(t).hit(px);       // on a project's page the title can't be broken
  const g = !still && target(el, px, py); if (g) return smash(g, px, py); const m = el.closest('.links a, .links button, .row, #say, h2, main p'); if (m) { m.classList.remove('hit'); void m.offsetWidth; m.classList.add('hit'); setTimeout(() => m.classList.remove('hit'), 340); }
};

// ---------- Every frame ----------
let opening = false;       // his first shot of the visit only turns the name into blocks. It doesn't break it
let intro = still ? 9 : 0, clock = 0, last = performance.now(), flew = 0, auto = 0;
function act(dt) {
  // he drops in, waves, steps aside, one shot at the name, then he is all yours
  if (intro < 9) {
    clock += dt; if (scrollY > 60) intro = 9; else if (intro === 0) { spot = middleX; bot.wave = 9; intro = 1; }
    const drop = clamp(clock / .45, 0, 1), after = clamp((clock - .45) / .16, 0, 1); fall = intro === 1 ? drop < 1 ? (H / S + 20) * (1 - drop * drop) : Math.sin(after * Math.PI) * 5 : 0;
    if (intro === 1 && drop === 1 && !bot.bits.length && after < .5) { bot.burst(-34, 2, 1); bot.burst(34, 2, 4); }
    if (intro === 1 && clock > 2.1) { bot.wave = 0; intro = 2; } else if (intro === 2 && hop.t >= 1 && clock > 2.55) { shoot(...middle(name)); opening = true; intro = 3; } else if (intro === 3 && clock > 3.6) intro = 9; if (intro === 9) { fall = 0; if (bot.wave > 3) bot.wave = 0; }
  }
  if (phone.matches) { const small = stageBox.bottom < stageBox.height * (mini ? .62 : .5); if (small !== mini) { mini = small; rise = mini ? 1 : 0; bot.shots = []; bot.bits = []; stage.classList.toggle('mini', mini); bot.quick = mini ? 2.6 : 1; intro = 9; } } else mini = false; rise = Math.max(0, rise - dt / .22);
  hover(); const said = overlay(); if (said !== saidNow && !settle && !chat) { saidNow = said; if (said) { picture(null); $('words').textContent = said; pop(); } else speak(active); }
  const quiet = !chat && ((intro < 9 && clock < .7) || mini || !(zone === 'top' || picOn || (zone === 'list' && words) || saidNow) || (!picOn && (bot.deg > 34 || (bot.want > 27 && wide()))));       // never behind the guitar
  if (say.hidden !== quiet) say.hidden = quiet; if (!quiet) placeSay();
  const sit = intro === 1 || (zone === 'end' && free <= 0); if (sit && zone === 'end' && hop.t >= 1 && (mini || spot === middleX) && bot.wave <= 0 && auto <= 0 && !still) { bot.hello(); auto = 9; } auto = Math.max(0, auto - dt);
  type(dt); posture();
  // where he aims
  free = Math.max(0, free - dt); if (down) { holding += dt; if (holding > .34) { holding -= .21; firing(); shoot(...(mouse || freeAt)); } }
  const frozen = hovering && free <= 0 && !chat && zone === 'top', at = free > 0 ? freeAt : chat || (ride && !ride.there) ? null : zone === 'list' && active ? point(active) : zone === 'top' && mouse && intro === 9 ? mouse : zone === 'end' && !sit ? point(hi) : sit ? null : middle(name); if (frozen) { if (!/guitar|board|motor/.test(hovering) && (bot.want > 27 || bot.want < -35)) bot.lookAt(-165, 132); }       // he holds still while the mouse is on him
  else if (at) { const p = toStage(...at); p[0] = Math.min(p[0], -30); bot.lookAt(...p); } else bot.lookAt(-70, 20);
  // small hops between waving and pointing
  const goal = sit && !mini ? middleX : home; if (hop.t >= 1 && Math.abs(goal - spot) > 2 && !bot.strum && !bot.shots.length) hop = { t: 0, a: spot, b: goal, y: 0 }; if (hop.t < 1) { hop.t = Math.min(1, hop.t + dt / (still ? .001 : .34)); spot = Math.round(hop.a + (hop.b - hop.a) * ease(hop.t)); hop.y = Math.sin(hop.t * Math.PI) * 12; } else hop.y = 0;
}
function frame(now) {
  requestAnimationFrame(frame); let dt = clamp((now - last) / 1000, 0, .05); last = now; stageBox = stage.getBoundingClientRect(); driving(dt); choose(); if (settle && now > settle) { settle = 0; if (!chat && !overlay()) speak(next); } act(dt); fall2(dt); place(); for (const t of titles.values()) t.draw(now); for (; dt > 1e-4; dt -= 1 / 120) bot.step(Math.min(dt, 1 / 120));
  const { x, y } = V, S = V.S; r2.setTransform(1, 0, 0, 1, 0, 0); r2.clearRect(0, 0, W, H); bot.draw(r2, x, y, S); r2.setTransform(1, 0, 0, 1, 0, 0);
  const fly = bot.shots.length + bot.bits.length; if (fly || flew) { f2.setTransform(1, 0, 0, 1, 0, 0); f2.clearRect(0, 0, front.width, front.height); bot.flying(f2, (Math.round(stageBox.left * dpr) + x) / Q, (Math.round(stageBox.top * dpr) + y) / Q, S / Q); } flew = fly;
}

// ---------- Pieces that break ----------
// Every shot knocks letters off. Grey text is gone after one, black text after three. Fallen letters fade out, and grow back after a pause, or at once when someone asks him to fix it.
// A normal click on a link still opens it: links only take damage while the mouse is held down
const GREY = '.row>span, .breaks, .project figcaption, .project .note, .project dt, .next span, thead th', BLACK = '.lede, .row b, #home h2, #home .links a, #home .links button, footer>p:not(.links), .back a, .project h2, .project .links button, .project p:not(.links, .back), .project dd, .project li, tbody th, td, .picks button, .next b', broken = new Map();
function target(el, x, y) {
  const row = el.closest('.goes'); if (row) return [...row.querySelectorAll('b, :scope>span')].find(e => { const b = e.getBoundingClientRect(); return y >= b.top - 3 && y <= b.bottom + 3; });
  return el.closest('h1') || el.closest(`${GREY}, ${BLACK}`);
}
function split(g) {
  const b = { html: g.innerHTML, ch: [], t: 0, hits: 0, title: g.matches('h1') }, add = el => b.ch.push({ el, x: 0, y: 0, r: 0, cx: 0, cy: 0, cr: 0, on: false }); broken.set(g, b);
  if (b.title) { for (const i of all('i', g)) if (i.textContent.trim()) { i.classList.add('ch'); add(i); } return b; }
  const walk = document.createTreeWalker(g, NodeFilter.SHOW_TEXT), texts = []; while (walk.nextNode()) if (walk.currentNode.data.trim()) texts.push(walk.currentNode);
  for (const n of texts) { const f = document.createDocumentFragment(); for (const w of n.data.split(/(\s+)/)) { if (!w.trim()) { f.append(w); continue; } const u = document.createElement('u'); u.className = 'w'; for (const c of w) { const i = document.createElement('i'); i.className = 'ch'; i.textContent = c; u.append(i); add(i); } f.append(u); } n.replaceWith(f); }
  return b;
}
const HEAL = 8, REGROW = .7;       // seconds until it grows back, and how long that takes
function smash(g, x, y) {
  const b = broken.get(g) || split(g), left = []; if (b.t > HEAL) { for (const c of b.ch) grow(c); b.hits = 0; }       // shot again while it was growing back
  for (const c of b.ch) if (!c.on) { const q = c.el.getBoundingClientRect(), dx = q.left + q.width / 2 - x, dy = q.top + q.height / 2 - y; left.push([c, dx, dy, Math.hypot(dx, dy), q]); }
  b.t = 0; b.hits++; const need = g.matches(GREY) ? 1 : 3, go = need - b.hits, all3 = go <= 0; if (b.title) all3 ? titles.get(g).stop() : titles.get(g).hit(x);
  const far = Math.max(1, ...left.map(l => l[3])); left.sort((p, q) => p[3] / far + Math.random() * .7 - q[3] / far - Math.random() * .7);       // mostly the letters near the shot, plus a few others
  for (const [c, dx, , d, q] of left.slice(0, all3 ? left.length : Math.ceil(left.length / (go + 1)))) { const k = Math.max(.35, 1 - d / 260); Object.assign(c, { on: true, x: 0, y: 0, r: 0, age: -d / 1400, floor: Math.max(60, innerHeight - q.bottom - 4 - Math.random() * 14), vx: clamp(dx * 2.2, -260, 260) * k + (Math.random() - .5) * 240, vy: -520 * k * (.4 + Math.random() * .7), vr: (Math.random() - .5) * 900 }); c.el.classList.remove('off', 'back'); c.el.classList.add('fly'); }
  $('fix').hidden = false;
}
function grow(c) { if (!c.on) return; c.on = false; c.el.style.cssText = ''; c.el.classList.remove('fly'); c.el.classList.add('back'); }
function mend(g, b) { broken.delete(g); if (b.title) for (const c of b.ch) { c.el.classList.remove('ch', 'fly', 'back'); c.el.style.cssText = ''; } else g.innerHTML = b.html; }
function mendAll() { for (const [g, b] of broken) mend(g, b); $('fix').hidden = true; }
function repair() { for (const b of broken.values()) b.t = HEAL; $('fix').hidden = true; }
function fall2(dt) {
  for (const [g, b] of broken) {
    b.t += dt; if (b.t > HEAL) { const q = (b.t - HEAL) / REGROW; if (q > 1.5) { mend(g, b); if (!broken.size) $('fix').hidden = true; continue; } b.ch.forEach((c, i) => { if (c.on && q > (i * 7 % 10) / 10) grow(c); }); }
    for (const c of b.ch) {
      if (!c.on || c.age > 1.6) continue; c.age += dt; if (c.age < 0) continue; c.vy += 1900 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt; if (c.y > c.floor) { c.y = c.floor; c.vy *= -.38; c.vx *= .6; c.vr *= .4; }
      c.el.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) rotate(${(c.r % 360).toFixed(0)}deg)`; c.el.style.opacity = clamp((1.6 - c.age) / .4, 0, 1);
    }
  }
}
// Hold the mouse on anything and he keeps firing at it. Letting go after that doesn't count as a click
let held = false, from = null; for (const v of all('main')) { v.addEventListener('pointerdown', e => { held = false; if (e.button || e.pointerType !== 'mouse' || still) return; from = [e.clientX, e.clientY]; if (!e.target.closest('h1')) { down = true; holding = 0; } }); v.addEventListener('click', e => { if (held && e.detail) { held = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true); }
addEventListener('pointermove', e => { if (down && !held && from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 7) down = false; }, { passive: true });       // that's someone selecting text
for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { from = null; root.classList.remove('firing'); }); addEventListener('dragstart', e => { if (down || held) e.preventDefault(); });
function firing() { if (!held && from) { held = true; intro = 9; root.classList.add('firing'); getSelection().removeAllRanges(); } }

// ---------- Talking to him ----------
// Every line is written here. There is no chatbot
const HELLO = 'I’m RobotHamza. Hamza can’t be everywhere at once, so I’m here to cover. I’m made of everything he’s built. Click a part of me to see where it came from.';
const ANSWERS = {
  why: ['He wants you to remember him after you close this page. Hard to forget a robot with a guitar for an arm.', ''],
  cool: ['The Game Boy console. As a kid he spent hours running old Nintendo games on his iPad. Now he’s building his own handheld for them.', '<a href="#game-boy">See the console</a>'],
  work: ['He says a leader’s number one goal isn’t the deadline. It’s helping the team work at its best, so they can meet it.', '<a href="#hi">Say hi to him</a>'],
};
const onBody = e => { const [x, y] = toStage(e.clientX, e.clientY); return Math.abs(x) < 46 && y > 0 && y < 178; };
function tell(text) { const p = $('line'); typed = still ? 1e9 : 0; line = text; p.setAttribute('aria-label', text); type(0); if (!still) bot.show(SIGNALS.voice); }
function type(dt) { if (!line) return; typed += dt * 48; const n = Math.floor(typed), p = $('line'); if (n >= line.length) { p.textContent = line; line = ''; bot.show(active && SIGNALS[active.dataset.sig]); return; } const rest = document.createElement('span'); rest.textContent = line.slice(n); p.replaceChildren(line.slice(0, n), rest); }
function openChat() { intro = 9; fall = 0; clock = 9; noteTill = 0; saidNow = ''; picture(null); chat = true; say.classList.add('chat'); $('chat').hidden = false; $('words').hidden = true; $('more').textContent = ''; say.hidden = false; pop(); }
function meet() { part = ''; openChat(); $('yn').hidden = true; $('bye').hidden = false; $('asks').hidden = false; for (const b of all('#asks button')) b.hidden = b.id === 'mendIt' && !broken.size; bot.hello(); tell(HELLO); }
// someone clicked a part of him
function offer(k) { const [id, , oh, ask] = MADE[k], here = page?.id === id; part = k; openChat(); bot.wave = 0; $('asks').hidden = true; $('yn').hidden = false; $('yes').hidden = here; $('bye').hidden = true; $('no').textContent = here ? 'Close' : 'No thanks'; tell(`${oh} ${here ? 'You’re looking at that project right now.' : ask}`); }
function hush() { chat = false; part = ''; line = ''; say.classList.remove('chat'); $('chat').hidden = true; $('words').hidden = false; bot.show(active && SIGNALS[active.dataset.sig]); speak(active); }
$('ask').addEventListener('click', () => { if (chat) return hush(); meet(); $('asks').firstElementChild.focus({ preventScroll: true }); }); $('bye').addEventListener('click', () => { hush(); $('ask').focus({ preventScroll: true }); });
addEventListener('keydown', e => { if (e.key === 'Escape' && chat && !$('big').open) hush(); });
for (const b of [$('fix'), $('mendIt')]) b.addEventListener('click', () => { if (!chat) meet(); repair(); $('mendIt').hidden = true; $('more').textContent = ''; $('asks').querySelector('button:not([hidden])').focus({ preventScroll: true }); tell('Fixed it. Good as new. Go on, break it again.'); });
for (const b of all('#asks [data-ask]')) b.addEventListener('click', () => { const [t, more] = ANSWERS[b.dataset.ask]; $('more').innerHTML = more; for (const o of all('#asks button')) o.hidden = o === b || (o.id === 'mendIt' && !broken.size); $('asks').querySelector('button:not([hidden])').focus({ preventScroll: true }); tell(t); });
$('more').addEventListener('click', e => { if (e.target.closest('a')) hush(); });
$('yes').addEventListener('click', () => { const id = MADE[part][0]; hush(); take(id); }); $('no').addEventListener('click', hush);
for (const b of all('#parts button')) b.addEventListener('click', () => { offer(b.dataset.part); ($('yes').hidden ? $('no') : $('yes')).focus({ preventScroll: true }); });       // the same parts, for the keyboard

await Promise.allSettled(['80px "Press Start 2P"', '20px Archivo', '700 20px Archivo'].map(f => document.fonts.load(f))); addEventListener('resize', fit); phone.addEventListener('change', fit); fit(); route(); requestAnimationFrame(frame);
Object.assign(window, { bot, site: { get active() { return active?.querySelector('h1 .sr, h2, b')?.textContent; }, get zone() { return zone; }, get intro() { return intro; }, get S() { return V.S; }, get mini() { return mini; }, get ride() { return ride; }, get hovering() { return hovering; } } }); root.dataset.ready = 1;
addEventListener('load', () => setTimeout(() => { for (const a of all('.pic:first-child')) { const i = new Image(); i.src = a.querySelector('img').src; } }, 1500));
