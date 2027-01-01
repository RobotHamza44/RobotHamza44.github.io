import { titleCell } from './blocks.js';
import { RobotHamza, load, RED as PAINT } from './robot.js';
import { SIGNALS } from './signals.js';
import { POSES, SHOW, HAUL } from './poses.js';
import { fly, land, drop, Litter } from './components.js';
const $ = id => document.getElementById(id), all = (q, e = document) => [...e.querySelectorAll(q)], root = document.documentElement;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width: 760px), (max-width: 1000px) and (orientation: portrait)');       // the same rule as in style.css

// ---------- Hamza's name and the project titles ----------
// These can't be broken. The first shot turns one into blocks for the rest of the visit. Every shot after that plays a little animation: a hop, a flip, or a shake like a plucked string
const name = $('name'), changed = new Set(), FX = { turn: 240, hop: 430, flip: 440, pluck: 1000, tap: 180 };       // changed: the titles that are blocks by now. A project's name in the list and on its page are one title
const wave = (q, h) => q <= 0 || q >= 1 ? 0 : Math.round(Math.sin(q * Math.PI) * h) / 20;       // up and down again, in steps of one block pixel
let longest = 18;       // letters on one line in the list, 18 at most. Titles up to that long get blocks of one size
function blockTitle(h) {
  const link = h.closest('.cover'), row = h.closest('.goes'), here = h.closest('main'), id = link ? link.hash : '#' + (h.closest('.project') || h).id, TEXT = h.textContent, first = TEXT.includes(' ') ? TEXT.indexOf(' ') : TEXT.length;
  h.innerHTML = `${link ? '' : `<span class="sr">${TEXT}</span>`}<span aria-hidden="true">${[...TEXT].map(c => `<i>${c}</i>`).join('')}</span>`; link?.setAttribute('aria-label', TEXT);
  const letters = all('i', h); let cv = null, g = null, u = 0, lineH = 0, at = [], fx = [], shots = 0, drawn = '';       // u: the side of a block in device pixels. at: each letter's line, and its place on that line
  return {
    get end() { return u && changed.has(id) ? h.getBoundingClientRect().left + (cv.width - 2 * u) * Q / dpr : 0; },       // where its blocks stop, on the right
    lines() { let r = -1, c = 0, y = -1e9; at = letters.map((l, i) => { if (TEXT[i] !== ' ' && l.offsetTop > y + 4) { r++; c = 0; y = l.offsetTop; } return [r, c++]; }); return Math.max(...at.map(([, n], i) => TEXT[i] === ' ' ? 0 : n + 1)); },
    fit() {
      const b = h.getBoundingClientRect(), d = dpr / Q; if (!b.width || !changed.has(id)) return; if (!cv) { cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); h.append(cv); g = cv.getContext('2d'); }
      const most = this.lines(), n = at.at(-1)[0] + 1, left = link ? 0 : parseFloat(getComputedStyle(h).fontSize) * .05; lineH = b.height / n; u = Math.floor(Math.min((link || h.parentElement).clientWidth * d / (link ? Math.max(longest, most) : most), lineH * d * 1.02));
      cv.width = (most + 2) * u; cv.height = Math.ceil((n - 1) * lineH * d) + 3 * u; const top = b.top + scrollY; cv.style.cssText = `width:${cv.width / d}px;height:${cv.height / d}px;left:${(Math.round((b.left + left) * d) - u) / d - b.left}px;top:${Math.round((top + lineH / 2) * d - 1.5 * u) / d - top}px`; drawn = '';
    },
    // the top edge of each of its lines, for things to bounce on
    shelves() {
      const z = Q / dpr, out = []; if (u && changed.has(id)) { const c = cv.getBoundingClientRect(); for (let r = 0; r <= at.at(-1)[0]; r++) out.push({ title: this, key: id + r, l: c.left + u * z, r: c.left + (Math.max(...at.map(([q, n], i) => q === r && TEXT[i] !== ' ' ? n : 0)) + 2) * u * z, y: c.top + u * z + r * lineH }); return out; }
      const fs = parseFloat(getComputedStyle(h).fontSize); this.lines(); letters.forEach((l, i) => { if (TEXT[i] === ' ') return; const b = l.getBoundingClientRect(), o = out[at[i][0]] ||= { title: this, key: id + at[i][0], l: b.left, r: b.right, y: b.top + fs * .19 }; o.r = Math.max(o.r, b.right); }); return out.filter(Boolean);
    },
    // something bounces on it: the block under it dips
    tap(x) { if (!u || !changed.has(id)) return; const now = performance.now(), c = Math.round((x - h.getBoundingClientRect().left) * dpr / Q / u - .5); fx = [...fx.slice(-6), { k: 'tap', r: 0, c, n: 9, t: now, step: 0, end: now + FX.tap }]; },
    hit(x, y, step = 40) {
      const isNew = !changed.has(id), b = h.getBoundingClientRect(), now = performance.now(); if (isNew) { changed.add(id); this.fit(); reach(); } const r = clamp(Math.floor((y - b.top) / lineH), 0, at.at(-1)[0]), n = at.filter(a => a[0] === r).length, c = clamp(isNew ? (x - b.left) / b.width * (n - 1) : (x - b.left) * dpr / Q / u - .5, 0, n - 1);
      const k = isNew ? 'turn' : still ? 'flip' : ['hop', 'flip', 'pluck'][shots++ % 3], f = { k, r, c, n, t: now, step: k === 'turn' ? step : k === 'pluck' ? 0 : 24 }; f.end = now + FX[k] + (k === 'pluck' ? 0 : f.step * (Math.max(c, n - c) + 3)); if (still) { f.step = 0; f.end = now + (isNew ? 0 : 200); } fx = [...fx.slice(-4), f];
    },
    draw(now) {
      if (!u || here.hidden || !changed.has(id)) return; fx = fx.filter(f => now < f.end); const lit = !!row?.classList.contains('on'), key = fx.length ? '' : 'still' + lit; if (key && key === drawn) return; drawn = key; g.clearRect(0, 0, cv.width, cv.height);
      const now1 = at.map(([r, c]) => {       // where each block is this moment: how far up, how much of it faces us, and whether we see its back
        const o = { on: true, up: 0, side: 1, back: false, busy: false }; for (const f of fx) {
          const a = now - f.t - (Math.abs(c - f.c) + 2 * Math.abs(r - f.r)) * f.step; if (a < 0) { if (f.k === 'turn') o.on = false; continue; } if (a >= FX[f.k]) continue; if (f.k === 'tap') { if (Math.abs(c - f.c) < 1) o.up -= wave(a / 180, 4); continue; } o.busy = true;
          if (still) o.back = true; else if (f.k === 'turn') o.up += wave(a / 240, 9); else if (f.k === 'hop') o.up += wave(a / 270, 13) + wave((a - 270) / 160, 3); else if (f.k === 'flip') { const s = Math.cos(ease(a / 440) * 2 * Math.PI); o.side *= Math.abs(s); if (s < 0) o.back = !o.back; }
          else if (r === f.r) o.up += Math.round(9 * (c < f.c ? (c + 1) / (f.c + 1) : (f.n - c) / (f.n - f.c)) * Math.cos(a / 150 * 2 * Math.PI) * Math.exp(-a / 280)) / 20;
        } return o;
      }), colour = i => TEXT[i] === ' ' || TEXT[i] === undefined ? null : (link ? lit : i < first) !== now1[i].back ? 2 : 0;
      letters.forEach((l, i) => {
        const c = colour(i), o = now1[i], on = o.on || still; if (c === null) return; if (l.classList.contains('off') !== on) l.classList.toggle('off', on); if (!on) return;
        const X = at[i][1] + 1, Y = Math.round(u + at[i][0] * lineH * dpr / Q) / u - clamp(o.up, -.9, .95), same = (dx, dy) => !dy && !o.busy && colour(i + dx) === c && at[i + dx][0] === at[i][0] && now1[i + dx].on && !now1[i + dx].busy; if (o.side > .99) return titleCell(g, X, Y, u, c, TEXT[i].toUpperCase(), same);
        g.save(); g.translate((X + .5) * u, 0); g.scale(Math.max(.08, o.side), 1); titleCell(g, -.5, Y, u, c, TEXT[i].toUpperCase(), same); g.restore();
      });
    },
  };
}
const titles = new Map(all('h1, .goes b').map(h => [h, blockTitle(h)]));

// ---------- Where he stands ----------
const stage = $('stage'), rc = $('robot'), r2 = rc.getContext('2d'), front = $('front'), f2 = front.getContext('2d'), say = $('say');
const bot = new RobotHamza(await load('parts/'), still, PAINT);
const BAR = 92, REACH = 207;       // REACH: art pixels he needs, from the tip of the guitar to the edge of the window
let dpr = 1, Q = 1, W = 0, H = 0, S = 3, FLOOR = 0, stageBox = null, spot = 0, home = 0, middleX = 0, hop = { t: 1, a: 0, b: 0, y: 0 }, fall = 0, V = { S: 3, x: 0, y: 0 };
let mini = false, S2 = 1, sink = 0, rise = 0;       // on a phone he shrinks into the bar at the top once you scroll
function fit() {
  const d = dpr = devicePixelRatio || 1, w = root.clientWidth, set = (k, v) => stage.style.setProperty(k, `${v}px`); Q = 1;
  if (phone.matches) root.style.removeProperty('--stage');
  else {       // about 73% of the window's height. On an ordinary screen he may also be a half step in size, such as 2.5: then he is drawn twice as big (Q) and the browser halves it
    const q = d < 2 ? 2 : 1, k = d * q; S = Math.max(1, Math.floor(k * 1.2), Math.min(Math.round(innerHeight * k * .736 / 180), Math.floor((w - clamp(w * .55, 440, 900)) * k / REACH)));
    if (q === 2 && S % 2) dpr = d * (Q = 2); else S /= q; root.style.setProperty('--stage', `${Math.ceil(Math.max((REACH + 5) * S / dpr, Math.min(420, w * .36)))}px`);
  }
  const b = stage.getBoundingClientRect(); W = Math.round(b.width * dpr); H = Math.round(b.height * dpr); if (phone.matches) S = Math.max(2, Math.floor(Math.min(H / 194, W / 186))); FLOOR = phone.matches ? 8 : 0;
  rc.width = W; rc.height = H; rc.style.cssText = `width:${W / dpr}px;height:${H / dpr}px${Q > 1 ? ';image-rendering:auto' : ''}`; front.width = Math.round(innerWidth * d); front.height = Math.round(innerHeight * d); front.style.cssText = `width:${front.width / d}px;height:${front.height / d}px`;
  const near = Math.abs(spot - middleX) < 3 && spot; home = Math.round(W / S - 67); middleX = phone.matches ? home - 27 : Math.min(home - 27, Math.round(W / S / 2)); if (hop.t >= 1) spot = near ? middleX : home;
  S2 = Math.ceil(BAR * dpr / 138); sink = Math.round(180 - BAR * dpr / S2);
  set('--px', Math.max(1, Math.round(S / Q)) / d); saidAt = '';
  if (!page) longest = Math.min(18, Math.max(...all('.goes b').map(b => titles.get(b).lines()))); for (const t of titles.values()) t.fit(); reach();
}
function reach() {       // how far to the right the words go, so his speech bubble never covers them
  const range = document.createRange(); wordsEnd = Math.max(...all('#top p, #top .links > *, .goes b > span, .goes > span').map(e => { range.selectNodeContents(e); return range.getBoundingClientRect().right; }), ...[...titles.values()].map(t => t.end)); saidAt = '';
}
let chat = false, line = '', typed = 0; let saidAt = '', wordsEnd = 0;
const wide = () => (saidNow ? bot.want <= 27 : zone === 'top') && !picOn && !phone.matches;       // at the top of the page he may use the empty space beside the text
function placeSay() {       // it fills the space left of his head, wherever his head is in this posture
  const w = wide(), [ox, oy] = bot.po?.say || [0, 0], key = [spot, w, ox, oy, phone.matches && $('words').textContent, $('ask').hidden].join(); if (saidAt === key) return; saidAt = key;
  const headLeft = (spot - 34 - ox) * S / dpr, low = (FLOOR + 144 + oy) * S / dpr, room = w ? stageBox.left + headLeft - wordsEnd - 28 : 0, set = (k, v) => stage.style.setProperty(k, `${Math.floor(v)}px`);
  set('--sr', W / dpr - headLeft); set('--sw', phone.matches ? headLeft - 8 : Math.max(headLeft - 4, Math.min(220, headLeft + 22), room)); set('--sb', phone.matches ? Math.min(low, H / dpr - say.offsetHeight - 10) : low); set('--sv', Math.min(320, H / dpr - low - 16 - 30));
}
const toStage = (x, y) => [((x - stageBox.left) * dpr - V.x) / V.S, (V.y - (y - stageBox.top) * dpr) / V.S];
const place = () => { V = mini ? { S: S2, x: Math.round(W - 70 * S2), y: H + sink * S2 + Math.round(rise * 150) * S2 } : { S, x: spot * S, y: H - FLOOR * S - Math.round(hop.y + fall) * S }; };

// ---------- What he is looking at ----------
let rows = all('#home [data-sig]'), page = null; const top = $('top'), hi = $('hi');       // page: the project that is open, or null on the front page
let mouse = null, movedAt = 0, active = null, zone = '', atTop = false, free = 0, freeAt = null, holding = 0, down = false, picOn = null, pin = null;
const middle = e => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, point = r => { const b = r.querySelector('h1, h2, b').getBoundingClientRect(); return [b.left + b.width * .8, b.top + b.height / 2]; };
let over = 0; const onSay = ([x, y]) => { const b = say.getBoundingClientRect(); return !say.hidden && x > b.left - 24 && x < b.right + 24 && y > b.top - 24 && y < b.bottom + 24; };       // over: when the mouse was last on a row
function choose() {
  if (ride) return look(ride.r, 'list');
  const max = root.scrollHeight - innerHeight, p = max > 0 ? clamp(scrollY / max, 0, 1) : 0, head = phone.matches ? BAR : 0, line = head + (innerHeight - head) * (.2 + .62 * p), now = performance.now(), going = now - heading < 160; let r = null, z = 'list';
  atTop = !page && top.getBoundingClientRect().bottom > line;
  if (mouse && !(wide() && onSay(mouse)) && (phone.matches ? mouse[1] > stageBox.bottom : mouse[0] < stageBox.left)) {
    r = rows.find(e => { const b = e.getBoundingClientRect(); return mouse[1] >= b.top && mouse[1] < b.bottom; }) || null; if (active && r !== active && going) r = active;
    if (r) over = now; else if (active && now - over < 400) r = active; pin = r && { r, y: scrollY };
  } else if (mouse && pin && !pin.stay && !going && now - over > 700 && !onSay(mouse)) pin = null;       // he goes back to following the mouse
  if (pin && now - (pin.t || 0) < 700) pin.y = scrollY; if (pin && (Math.abs(scrollY - pin.y) > 90 || (r && r !== pin.r))) pin = null; if (!r && pin) r = pin.r;
  if (!r && page) r = rows.find(e => e.getBoundingClientRect().bottom > line) || rows.at(-1); if (!r) { if (atTop) z = 'top'; else if (hi.getBoundingClientRect().top < line) z = 'end'; else r = rows.find(e => e.getBoundingClientRect().bottom > line) || null; }
  look(r, r ? 'list' : z);
}
function look(r, z) {
  const same = z === zone; zone = z; if (r === active && (r || same)) return; active?.classList.remove('on'); active = r; r?.classList.add('on'); if (!chat) bot.show(r && SIGNALS[r.dataset.sig]); saidNow = ''; next = r; settle = performance.now() + (picOn || words ? 90 : 0);
}
// his speech bubble: the project's picture, a few words, or nothing
const MOTTO = 'Be yourself or die dreaming.'; let words = '', next = null, settle = 0;       // next: what he is about to talk about, once the mouse has settled
function speak(r) {
  words = r ? r.dataset.says || '' : zone === 'top' ? LINES[nth] : MOTTO; if (page && r?.querySelector('.wave')) words = ''; picture(r?.querySelector('.pic') || null); if (!words) return;
  if (r || zone !== 'top') $('words').textContent = words; else introduce(0, true); if (!picOn) pop();
}
// At the top of the page he says who he is, then what he's made of, then what to do about it. Once per visit: after that only the last line stays
const LINES = ['I’m RobotHamza. Hamza can’t be everywhere at once, so I’m here to cover.', 'Each part of me is a piece of one of his projects.', 'Click a piece to find out more.'], PAUSE = [3.4, 2.7], ORDER = ['eye', 'screen', 'chip', 'motor', 'board', 'guitar', 'knee', 'boots'];
let nth = 0, told = 0, showing = '', knows = false;       // nth: the line he's on. told: seconds on that line. showing: the part he's pointing out. knows: someone has clicked a part
function introduce(dt, again = false) {
  const on = zone === 'top' && !active && !chat && !picOn && !saidNow && !settle && !say.hidden; if (!on && !again) { showing = ''; return; } told += dt; if (nth < 2 && told > LINES[nth].length / 48 + PAUSE[nth]) { nth++; told = 0; again = true; pop(); }
  const text = LINES[nth], n = still ? text.length : Math.min(text.length, Math.floor(told * 48)), was = $('words').dataset.n; if (again || was !== `${nth},${n}`) { spell($('words'), text, n); $('words').dataset.n = `${nth},${n}`; words = text; if (!still) bot.show(n < text.length ? SIGNALS.voice : null); }
  showing = nth === 1 ? ORDER[Math.floor((told - .45) / .38)] || '' : nth === 2 && !knows && told > 1.2 && (told - 1.2) % 2.6 < 1.3 ? ORDER[Math.floor((told - 1.2) / 2.6) % ORDER.length] : '';       // his parts light up one by one, and later now and then, until someone clicks one
}
const offerAsk = () => { const no = !(zone === 'top' && !active && nth === 2 && !picOn && !saidNow && !chat); if ($('ask').hidden !== no) $('ask').hidden = no; };       // "Or ask me something", under his last line
const spell = (p, text, n) => { if (n >= text.length) { p.textContent = text; return; } const rest = document.createElement('span'); rest.textContent = text.slice(n); p.replaceChildren(text.slice(0, n), rest); };       // the letters he hasn't said yet are there already, unseen, so the bubble keeps its size
$('words').addEventListener('click', () => { if (zone === 'top' && !active && !saidNow && nth < 2) { const t = LINES[nth].length / 48; told = told < t && !still ? t : t + PAUSE[nth]; } });       // a click on the bubble hurries him along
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
  const idle = atTop && !mini && !ride && (chat || !active); bot.calm = !!page; bot.room = spot; bot.edge = mini ? 67 : W / S - spot; bot.focus = MADE[hovering] ? hovering : chat ? part : showing; bot.rest = idle && (chat || (!hovering && !down && free <= 0 && (!mouse || now - movedAt > 2500))); bot.low = spot < 138 ? -28 : 9; bot.top = idle && free <= 0 && !down ? phone.matches ? bot.low : 20 : 118;       // while he talks, the guitar stays below his speech bubble. Where there's no room for it to lie flat, he lets it hang
  if (ride && !ride.there) return bot.pose(HAUL); if (chat || idle) return bot.pose((chat && SHOW[part]) || (idle ? POSES.idle : null)); if (mini || !active) return bot.pose(null);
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
let heading = 0, trail = null; addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouse = [e.clientX, e.clientY]; movedAt = performance.now(); trail ||= mouse; if (Math.hypot(mouse[0] - trail[0], mouse[1] - trail[1]) > 8) { if (picOn && !say.hidden && towards(trail, mouse, say.getBoundingClientRect())) heading = performance.now(); trail = mouse; } }, { passive: true });
function towards(a, b, r) { let near = 0, far = 1e9; for (const [i, lo, hi] of [[0, r.left - 20, r.right + 20], [1, r.top - 20, r.bottom + 20]]) { const d = b[i] - a[i] || 1e-6, p = (lo - b[i]) / d, q = (hi - b[i]) / d; near = Math.max(near, Math.min(p, q)); far = Math.min(far, Math.max(p, q)); } return near <= far; }      // does the line from a through b run into the box?
root.addEventListener('pointerleave', () => { mouse = null; });
// click anything and he fires at it. Hold on him, or on the name, and he keeps playing
for (const el of [stage, ...all('h1')]) el.addEventListener('pointerdown', e => { if (e.button || e.target.closest('#say, #bar, #fix')) return; const p = el === stage && (mini ? onBody(e) && 'body' : partAt(e.clientX, e.clientY, e.pointerType === 'mouse' ? 0 : 5)); if (p) { MADE[p] && !(chat && part === p) ? offer(p) : chat ? hush() : meet(); return; } intro = 9; down = e.pointerType === 'mouse'; holding = 0; shoot(e.clientX, e.clientY); });
for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { down = false; });
for (const v of all('main')) v.addEventListener('click', e => { if (e.target.closest('a, button, summary, h1, .pics, .cover') || !getSelection().isCollapsed) return; intro = 9; shoot(e.clientX, e.clientY); });
for (const r of all('details.row')) r.firstElementChild.addEventListener('click', () => { if (!r.open) { intro = 9; free = 0; pin = { r, y: scrollY, t: performance.now() }; shoot(...point(r)); } });
document.addEventListener('focusin', e => { const r = e.target.closest('[data-sig]'); if (r && e.target.matches(':focus-visible')) { mouse = null; pin = { r, y: scrollY, t: performance.now() }; } });
for (const b of all('header a, footer a, footer button')) b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { freeAt = middle(b); free = 1.5; } });
for (const a of all('.photo')) a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); enlarge(a); });
// a stage of the circuit: his chest shows it, and he fires at the button
for (const b of all('[data-wave]')) b.addEventListener('click', () => { const s = b.closest('.stop'), k = b.dataset.wave; s.dataset.sig = k; for (const o of all('[data-wave]', s)) o.setAttribute('aria-pressed', o === b); for (const w of all('.wave', s)) w.hidden = w.dataset.for !== k; intro = 9; bot.show(SIGNALS[k]); shoot(...middle(b)); });
for (const a of all('.cover')) a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey || still) return; e.preventDefault(); intro = 9; pin = null; const r = a.closest('.row'), to = point(r); shoot(...to); titles.get(r.querySelector('b')).hit(...to, 14); setTimeout(() => { location.hash = a.hash; }, 430); });       // the page opens soon, so the title doesn't wait for the shot to land
let homeY = 0, going = ''; const TITLE = document.title;
function route() {
  ride = null; const id = location.hash.slice(1), to = all('.project').find(p => p.id === id) || null; if (to !== page) {
    const from = scrollY, air = still ? [] : bot.shots.map(o => { const d = Math.max(0, o.t) * o.v; return [o, ...onWall(o.a[0] + o.dx * d, o.a[1] + o.dy * d)]; }); if (!page) homeY = scrollY; page = to; for (const v of all('main')) v.hidden = v !== (page || $('home')); rows = all('[data-sig]', page || $('home')); active?.classList.remove('on'); active = null; pin = null; mouse = page ? null : mouse; next = null; settle = 0; zone = ''; picture(null); words = ''; $('words').textContent = ''; bot.show(null); bot.shots = []; bot.queue = 0; bot.strum = null; shelfAt = -1e9; free = 0; if (page || homeY) intro = 9;
    mendAll(); if (chat) hush(); document.title = page ? `${page.querySelector('.sr').textContent}, ${TITLE}` : TITLE; fit(); scrollTo({ top: page ? 0 : homeY, behavior: 'instant' }); if (!page && id !== 'projects') $(id)?.scrollIntoView({ behavior: 'instant' });       // back to the same place in the list
    world.litter.carry(scrollY - from); for (const [o, x, y] of air) drop(o, x, y + scrollY, o.dx * o.v * world.z * .4, -o.dy * o.v * world.z * .4, world);       // a part that was on its way bounces down the new page instead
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
const SHELF = 'h2, .lede, .links > *, .goes > span, .row:not(.goes) b, .row:not(.goes) span, .more p, .project p, .project li, .project figcaption, .project dd, .project dt, .photo img, td, th'; let shelf = [], shelfAt = -1e9;
// The page as the circuit parts see it, in CSS pixels from its top left corner. z: CSS pixels per art pixel. floor: the bottom edge of the window
const world = {
  litter: new Litter(), z: 1, floor: 0, wide: 0, tap(s, x) { s.title?.tap(x); },
  // the top edge of every line of text in sight, for things to bounce on. His speech bubble counts too, and hides what's behind it
  shelves() {
    const now = performance.now(); if (now - shelfAt < 900) return shelf; shelfAt = now; shelf = []; const range = document.createRange(), here = page || $('home'), box = say.hidden ? null : say.getBoundingClientRect();
    const add = s => { const m = (s.l + s.r) / 2; if (s.y > -40 && s.y < innerHeight + 200 && !(box && s.y > box.top && s.y < box.bottom && m > box.left && m < box.right)) shelf.push({ key: Math.round(s.l) + '.' + Math.round(s.y + scrollY), ...s, y: s.y + scrollY }); }; if (box) add({ l: box.left, r: box.right, y: box.top });
    for (const [h, t] of titles) if (here.contains(h)) t.shelves().forEach(add);
    for (const e of all(SHELF, here)) {
      if (e.tagName === 'IMG') { const b = e.getBoundingClientRect(); add({ l: b.left, r: b.right, y: b.top }); continue; }
      range.selectNodeContents(e); const up = parseFloat(getComputedStyle(e).fontSize) * .2; let was = null; for (const b of range.getClientRects()) { if (b.width < 3) continue; if (was && Math.abs(was.y - b.top - up) < 4) { was.l = Math.min(was.l, b.left); was.r = Math.max(was.r, b.right); } else { if (was) add(was); was = { l: b.left, r: b.right, y: b.top + up }; } } if (was) add(was);
    }
    return shelf.sort((a, b) => a.y - b.y);
  },
};
const onWall = (x, y) => [(V.x + x * V.S) / dpr + stageBox.left, stageBox.top + (V.y - y * V.S) / dpr];       // from his space to the window
bot.ammo = fly; bot.onhit = (x, y, o) => {
  const [px, py] = onWall(x, y); if (!still) land(o, px, py + scrollY, world); const el = document.elementFromPoint(clamp(px, 1, innerWidth - 2), clamp(py, 1, innerHeight - 2)); if (!el) return;
  const g = target(el, px, py); if (titles.has(g)) return titles.get(g).hit(px, py); if (g && !still) return smash(g, px, py); const m = el.closest('.links a, .links button, .next a, .row, #say, h2, main p'); if (m) { m.classList.remove('hit'); void m.offsetWidth; m.classList.add('hit'); setTimeout(() => m.classList.remove('hit'), 340); }
};

// ---------- Every frame ----------
let intro = still ? 9 : 0, clock = 0, last = performance.now(), flew = 0, auto = 0;
function act(dt) {
  // he drops in, waves and says who he is. One shot at the name, then he is all yours
  if (intro < 9) {
    clock += dt; if (scrollY > 60 || !atTop) intro = 9; else if (intro === 0) { spot = home; bot.wave = 9; intro = 1; }
    const drop = clamp(clock / .45, 0, 1), after = clamp((clock - .45) / .16, 0, 1); fall = intro === 1 ? drop < 1 ? (H / S + 20) * (1 - drop * drop) : Math.sin(after * Math.PI) * 5 : 0;
    if (intro === 1 && drop === 1 && !bot.bits.length && after < .5) { bot.burst(-34, 2, 1); bot.burst(34, 2, 4); bot.riff(); }
    if (intro === 1 && clock > 2.2) { bot.wave = 0; intro = 2; } else if (intro === 2 && clock > 2.45) { shoot(...middle(name)); intro = 3; } else if (intro === 3 && clock > 3.5) intro = 9; if (intro === 9) { fall = 0; if (bot.wave > 3) bot.wave = 0; }
  } else if (fall) fall = Math.max(0, fall - dt * 900);       // someone clicked before he had landed
  if (phone.matches) { const small = stageBox.bottom < stageBox.height * (mini ? .62 : .5); if (small !== mini) { mini = small; rise = mini ? 1 : 0; bot.shots = []; bot.bits = []; stage.classList.toggle('mini', mini); bot.quick = mini ? 2.6 : 1; intro = 9; } } else mini = false; rise = Math.max(0, rise - dt / .22);
  hover(); const said = overlay(); if (said !== saidNow && !settle && !chat) { saidNow = said; if (said) { picture(null); $('words').textContent = said; pop(); } else speak(active); }
  const quiet = !chat && ((intro < 9 && clock < .7) || mini || !(picOn || words || saidNow) || (!picOn && (bot.deg > 34 || (bot.want > 27 && wide()))));       // never behind the guitar
  if (say.hidden !== quiet) say.hidden = quiet; if (!quiet) placeSay();
  introduce(dt); offerAsk(); placeFix();
  const bye = zone === 'end' && free <= 0; if (bye && hop.t >= 1 && (mini || spot === middleX) && bot.wave <= 0 && auto <= 0 && !still) { bot.hello(); auto = 9; } auto = Math.max(0, auto - dt);
  type(dt); posture();
  // where he aims
  free = Math.max(0, free - dt); if (down) { holding += dt; if (holding > .34) { holding -= .21; firing(); shoot(...(mouse || freeAt)); } }
  const frozen = hovering && free <= 0 && !chat && zone === 'top', at = free > 0 ? freeAt : chat || (ride && !ride.there) ? null : zone === 'list' && active ? point(active) : zone === 'top' && mouse && intro === 9 ? mouse : zone === 'end' ? bye ? null : point(hi) : middle(name); if (frozen) { if (!/guitar|board|motor/.test(hovering) && (bot.want > 27 || bot.want < -35)) bot.lookAt(-165, 132); }       // he holds still while the mouse is on him
  else if (at) { const p = toStage(...at); p[0] = Math.min(p[0], -30); bot.lookAt(...p); } else bot.lookAt(-70, 20);
  // a small hop to the middle to say goodbye at the end of the page, and back
  const goal = bye && !mini ? middleX : home; if (hop.t >= 1 && Math.abs(goal - spot) > 2 && !bot.strum && !bot.shots.length) hop = { t: 0, a: spot, b: goal, y: 0 }; if (hop.t < 1) { hop.t = Math.min(1, hop.t + dt / (still ? .001 : .34)); spot = Math.round(hop.a + (hop.b - hop.a) * ease(hop.t)); hop.y = Math.sin(hop.t * Math.PI) * 12; } else hop.y = 0;
}
function frame(now) {
  requestAnimationFrame(frame); let dt = clamp((now - last) / 1000, 0, .05); last = now; stageBox = stage.getBoundingClientRect(); driving(dt); choose(); if (settle && now > settle) { settle = 0; if (!chat && !overlay()) speak(next); } act(dt); fall2(dt); place(); world.z = V.S / dpr; world.floor = scrollY + innerHeight; world.wide = innerWidth; world.litter.step(dt, world); for (const t of titles.values()) t.draw(now); for (; dt > 1e-4; dt -= 1 / 120) bot.step(Math.min(dt, 1 / 120));
  const { x, y } = V, S = V.S; r2.setTransform(1, 0, 0, 1, 0, 0); r2.clearRect(0, 0, W, H); bot.draw(r2, x, y, S); r2.setTransform(1, 0, 0, 1, 0, 0);
  const busy = bot.shots.length + bot.bits.length + world.litter.all.length; if (busy || flew) { f2.setTransform(1, 0, 0, 1, 0, 0); f2.clearRect(0, 0, front.width, front.height); world.litter.draw(f2, dpr / Q, scrollY, world.z); bot.flying(f2, (Math.round(stageBox.left * dpr) + x) / Q, (Math.round(stageBox.top * dpr) + y) / Q, S / Q); } flew = busy;
}

// ---------- Pieces that break ----------
// Every shot knocks letters off. Grey text is gone after one, black text after three. Fallen letters fade out, and grow back after a pause, or at once when someone asks him to fix it.
// A normal click on a link still opens it: links only take damage while the mouse is held down. Hamza's name and the project titles never break (blockTitle, above)
const GREY = '.row>span, .breaks, .project figcaption, .project .note, .project dt, .next span, thead th', BLACK = '.lede, .row:not(.goes) b, #home h2, #home .links a, #home .links button, footer>p:not(.links), .back a, .project h2, .project .links button, .project p:not(.links, .back), .project dd, .project li, tbody th, td, .picks button', broken = new Map();
function target(el, x, y) {
  const row = el.closest('.goes'); if (row) return [...row.querySelectorAll('b, :scope>span')].find(e => { const b = e.getBoundingClientRect(); return y >= b.top - 3 && y <= b.bottom + 3; });
  return el.closest('h1') || el.closest(`${GREY}, ${BLACK}`);
}
function split(g) {
  const b = { html: g.innerHTML, ch: [], t: 0, hits: 0 }, add = el => b.ch.push({ el, x: 0, y: 0, r: 0, cx: 0, cy: 0, cr: 0, on: false }); broken.set(g, b);
  const walk = document.createTreeWalker(g, NodeFilter.SHOW_TEXT), texts = []; while (walk.nextNode()) if (walk.currentNode.data.trim()) texts.push(walk.currentNode);
  for (const n of texts) { const f = document.createDocumentFragment(); for (const w of n.data.split(/(\s+)/)) { if (!w.trim()) { f.append(w); continue; } const u = document.createElement('u'); u.className = 'w'; for (const c of w) { const i = document.createElement('i'); i.className = 'ch'; i.textContent = c; u.append(i); add(i); } f.append(u); } n.replaceWith(f); }
  return b;
}
const HEAL = 8, REGROW = .7;       // seconds until it grows back, and how long that takes
function smash(g, x, y) {
  const b = broken.get(g) || split(g), left = []; if (b.t > HEAL) { for (const c of b.ch) grow(c); b.hits = 0; }       // shot again while it was growing back
  for (const c of b.ch) if (!c.on) { const q = c.el.getBoundingClientRect(), dx = q.left + q.width / 2 - x, dy = q.top + q.height / 2 - y; left.push([c, dx, dy, Math.hypot(dx, dy), q]); }
  b.t = 0; b.hits++; const need = g.matches(GREY) ? 1 : 3, go = need - b.hits, all3 = go <= 0;
  const far = Math.max(1, ...left.map(l => l[3])); left.sort((p, q) => p[3] / far + Math.random() * .7 - q[3] / far - Math.random() * .7);       // mostly the letters near the shot, plus a few others
  for (const [c, dx, , d, q] of left.slice(0, all3 ? left.length : Math.ceil(left.length / (go + 1)))) { const k = Math.max(.35, 1 - d / 260); Object.assign(c, { on: true, x: 0, y: 0, r: 0, age: -d / 1400, floor: Math.max(60, innerHeight - q.bottom - 4 - Math.random() * 14), vx: clamp(dx * 2.2, -260, 260) * k + (Math.random() - .5) * 240, vy: -520 * k * (.4 + Math.random() * .7), vr: (Math.random() - .5) * 900 }); c.el.classList.remove('back'); c.el.classList.add('fly'); }
  $('fix').hidden = false;
}
function grow(c) { if (!c.on) return; c.on = false; c.el.style.cssText = ''; c.el.classList.remove('fly'); c.el.classList.add('back'); }
function mend(g, b) { broken.delete(g); g.innerHTML = b.html; }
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
// "Fix the page" floats just above his head while something is broken
let fixAt = ''; function placeFix() { const b = $('fix'); if (b.hidden || mini) return; const [, y] = bot.out(0, 196), key = [spot, Math.round(y / 4), S, H].join(); if (key === fixAt) return; fixAt = key; b.style.cssText = `left:${spot * S / dpr}px;bottom:${Math.min((FLOOR + Math.max(y, 150)) * S / dpr, H / dpr - 34)}px`; }
// Hold the mouse on anything and he keeps firing at it. Letting go after that doesn't count as a click
let held = false, from = null; for (const v of all('main')) { v.addEventListener('pointerdown', e => { held = false; if (e.button || e.pointerType !== 'mouse' || still) return; from = [e.clientX, e.clientY]; if (!e.target.closest('h1')) { down = true; holding = 0; } }); v.addEventListener('click', e => { if (held && e.detail) { held = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true); }
addEventListener('pointermove', e => { if (down && !held && from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 7) down = false; }, { passive: true });       // that's someone selecting text
for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { from = null; root.classList.remove('firing'); }); addEventListener('dragstart', e => { if (down || held) e.preventDefault(); });
function firing() { if (!held && from) { held = true; intro = 9; root.classList.add('firing'); getSelection().removeAllRanges(); } }

// ---------- Talking to him ----------
// Every line is written here. There is no chatbot
const HELLO = LINES.join(' '), AGAIN = 'What do you want to know?';       // his introduction in one go, for someone who clicks him before he has said it
const ANSWERS = {
  why: ['He wants you to remember him after you close this page. Hard to forget a robot with a guitar for an arm.', ''],
  cool: ['The Game Boy console. As a kid he spent hours running old Nintendo games on his iPad. Now he’s building his own handheld for them.', '<a href="#game-boy">See the console</a>'],
  work: ['He says a leader’s number one goal isn’t the deadline. It’s helping the team work at its best, so they can meet it.', '<a href="#hi">Say hi to him</a>'],
};
const onBody = e => { const [x, y] = toStage(e.clientX, e.clientY); return Math.abs(x) < 46 && y > 0 && y < 178; };
function tell(text) { const p = $('line'); typed = still ? 1e9 : 0; line = text; p.setAttribute('aria-label', text); type(0); if (!still) bot.show(SIGNALS.voice); }
function type(dt) { if (!line) return; typed += dt * 48; const n = Math.floor(typed); spell($('line'), line, n); if (n >= line.length) { line = ''; bot.show(active && SIGNALS[active.dataset.sig]); } }
let opener = null;       // what had the keyboard's attention before he started talking
function openChat() { if (!chat) opener = document.activeElement; intro = 9; fall = 0; clock = 9; noteTill = 0; saidNow = ''; picture(null); chat = true; say.classList.add('chat'); $('chat').hidden = false; $('words').hidden = true; $('more').textContent = ''; say.hidden = false; pop(); setTimeout(() => { shelfAt = -1e9; }, 200); }
function meet() { part = ''; openChat(); $('yn').hidden = true; $('bye').hidden = false; $('asks').hidden = false; for (const b of all('#asks button')) b.hidden = b.id === 'mendIt' && !broken.size; bot.hello(); tell(nth < 2 ? HELLO : AGAIN); nth = 2; told = 9; }
// someone clicked a part of him
function offer(k) { const [id, , oh, ask] = MADE[k], here = page?.id === id; part = k; knows = true; openChat(); bot.wave = 0; $('asks').hidden = true; $('yn').hidden = false; $('yes').hidden = here; $('bye').hidden = true; $('no').textContent = here ? 'Close' : 'No thanks'; tell(`${oh} ${here ? 'You’re looking at that project right now.' : ask}`); }
function hush() { chat = false; part = ''; line = ''; say.classList.remove('chat'); $('chat').hidden = true; $('words').hidden = false; bot.show(active && SIGNALS[active.dataset.sig]); speak(active); }
function leave() { const back = opener; hush(); offerAsk(); if (back !== document.body) back?.focus({ preventScroll: true }); }       // and the keyboard goes back to where it was
for (const b of [$('ask'), $('ask2')]) b.addEventListener('click', () => { meet(); $('asks').firstElementChild.focus({ preventScroll: true }); }); $('bye').addEventListener('click', leave);
addEventListener('keydown', e => { if (e.key === 'Escape' && chat && !$('big').open) leave(); });
for (const b of [$('fix'), $('mendIt')]) b.addEventListener('click', () => { if (!chat) meet(); repair(); $('mendIt').hidden = true; $('more').textContent = ''; $('asks').querySelector('button:not([hidden])').focus({ preventScroll: true }); tell('Fixed it. Good as new. Go on, break it again.'); });
for (const b of all('#asks [data-ask]')) b.addEventListener('click', () => { const [t, more] = ANSWERS[b.dataset.ask]; $('more').innerHTML = more; for (const o of all('#asks button')) o.hidden = o === b || (o.id === 'mendIt' && !broken.size); $('asks').querySelector('button:not([hidden])').focus({ preventScroll: true }); tell(t); });
$('more').addEventListener('click', e => { if (e.target.closest('a')) hush(); });
$('yes').addEventListener('click', () => { const id = MADE[part][0]; hush(); take(id); }); $('no').addEventListener('click', leave);
for (const b of all('#parts [data-part]')) b.addEventListener('click', () => { offer(b.dataset.part); ($('yes').hidden ? $('no') : $('yes')).focus({ preventScroll: true }); });       // the same parts, for the keyboard

await Promise.allSettled(['80px "Press Start 2P"', '20px Archivo', '700 20px Archivo'].map(f => document.fonts.load(f))); addEventListener('resize', fit); phone.addEventListener('change', () => { picture(null); fit(); speak(active); }); fit(); route(); requestAnimationFrame(frame);
Object.assign(window, { bot, site: { get active() { return active?.querySelector('h1 .sr, h2, b')?.textContent; }, get line() { return nth; }, get showing() { return showing; }, blocks: changed, get zone() { return zone; }, get intro() { return intro; }, get S() { return V.S; }, get mini() { return mini; }, get ride() { return ride; }, get hovering() { return hovering; } } }); root.dataset.ready = 1;
addEventListener('load', () => setTimeout(() => { for (const a of all('.pic:first-child')) { const i = new Image(); i.src = a.querySelector('img').src; } }, 1500));
