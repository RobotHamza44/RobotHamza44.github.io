// What RobotHamza does with himself for each project. Every posture is a small function of time that says where his parts should be; robot.js eases him there.
// p: legs (a leg picture), x y rot (all of him), dx dy lean (upper body, about the hips), hx hy tilt (head), lid (0 open, 1 shut), look [turn 0-2, height 0-4], arm [elbow x y, hand x y, hand angle], g (guitar angle; leave it out and he keeps aiming at the project)
// chest(f, t) draws on his 55 x 25 screen. under/over draw on the stage; behind/front turn with him; held is in front of his body but behind his hand; strings is in the guitar's own space; face is at the eye.
// at: the moment to freeze on for people who asked for less motion. keep: he stays in the posture while he fires. say: how far his speech bubble moves with his head
// len: how long the show lasts. While someone reads a project's page (bot.calm) he does it once per section and then rests: that is bot.done
import { lampOn } from './signals.js';
const { sin, cos, floor, abs, max, min, round: R, PI } = Math, clamp = (v, a, b) => max(a, min(b, v)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1), dice = n => { const v = sin(n * 127.1 + 3.7) * 43758.5453; return v - floor(v); };
const INK = '#2a0b0e', W = '#ffffff', P = '#f3aaa6', C = '#f0777a', RED = '#cf1820', DARK = '#a81019', SOFT = '#dccdca', GOLD = '#edb347';
// ---------- drawing helpers. y is up, like everywhere on him ----------
const box = (c, f, x, y, w, h) => { c.fillStyle = f; c.fillRect(R(x), -R(y) - h, w, h); }, inked = (c, f, x, y, w, h) => { box(c, INK, x - 1, y - 1, w + 2, h + 2); box(c, f, x, y, w, h); };
const art = (rows, pal) => { const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length; const x = c.getContext('2d'); rows.forEach((r, j) => [...r].forEach((k, i) => { if (pal[k]) { x.fillStyle = pal[k]; x.fillRect(i, j, 1, 1); } })); return c; };
const PAL = { k: INK, w: '#f6efec', W, g: SOFT, r: RED, d: DARK, p: C, y: GOLD, n: '#5e2f36', b: '#a4552f', B: '#c97b45', h: '#e3a36e' };
const put = (c, i, x, y) => { c.imageSmoothingEnabled = false; c.drawImage(i, R(x), -R(y) - i.height); };      // bottom left corner at x, y
const GLYPH = { 0: 'xxxx.xx.xx.xxxx', 1: '.x.xx..x..x.xxx', 2: 'xxx..xxxxx..xxx', 3: 'xxx..xxxx..xxxx', 4: 'x.xx.xxxx..x..x', 5: 'xxxx..xxx..xxxx', 6: 'xxxx..xxxx.xxxx', 7: 'xxx..x..x.x..x.', 8: 'xxxx.xxxxx.xxxx', 9: 'xxxx.xxxx..xxxx', x: '...x.x.x.x.x...', '=': '...xxx...xxx...', '?': 'xxx..x.xx....x.', '/': '..x..x.x.x..x..', K: 'x.xx.xxx.x.xx.x', C: 'xxxx..x..x..xxx', A: '.x.x.xxxxx.xx.x', L: 'x..x..x..x..xxx', M: 'x.xxxxxxxx.xx.x', F: 'xxxx..xx.x..x..', E: 'xxxx..xx.x..xxx', D: 'xx.x.xx.xx.xxx.', R: 'xx.x.xxx.x.xx.x', O: 'xxxx.xx.xx.xxxx', N: 'xx.x.xx.xx.xx.x', ',': '..........x.x..', ' ': '...............', H: 'x.xx.xxxxx.xx.x', W: 'x.xx.xxxxxxxx.x' };
export const text = (f, s, x, y, z = 1, col = W) => { for (const k of String(s)) { const g = GLYPH[k] || GLYPH[' ']; for (let i = 0; i < 15; i++) if (g[i] === 'x') f(col, x + (i % 3) * z, y + floor(i / 3) * z, z, z); x += (k === ',' ? 3 : 4) * z; } };
const wide = (s, z) => [...String(s)].reduce((n, k) => n + (k === ',' ? 3 : 4) * z, -z), centred = (f, s, y, z, col) => text(f, s, R((55 - wide(s, z)) / 2), y, z, col);
// letters on the stage have to be turned back around when he faces left
const facing = (c, bot, x, fn) => { c.save(); c.translate(R(x), 0); c.scale(bot.face, 1); fn(); c.restore(); };
const on = (bot, u, v) => { const E = bot.E(), g = bot.deg * PI / 180; return [E[0] + cos(g) * u - sin(g) * v, E[1] + sin(g) * u + cos(g) * v]; };       // a spot on the guitar, in his upper body's space
const thread = (c, col, a, b, sag = 0) => { const n = R(max(abs(a[0] - b[0]), abs(a[1] - b[1]), 1)); c.fillStyle = col; for (let i = 0; i <= n; i++) { const t = i / n; c.fillRect(R(mix(a[0], b[0], t)), -R(mix(a[1], b[1], t) - sag * 4 * t * (1 - t)) - 1, 1, 2); } };
const HIPHAND = [-56, 98, -29, 86, -20];

// ---------- the pictures some of them need ----------
const DRUMSTICK = art(['......kkkkk....', '....kkBBBBBkk..', '...kBhhBBBBBbk.', '..kBhhBBBBBBbbk', '..kBhBBBBBBBbbk', '..kBBBBBBBBBbbk', '..kBBBBBBBBbbbk', '..kbBBBBBBbbbk.', '...kbbBBbbbbk..', '...kkbbbbbkk...', '..kWgkkkkk.....', '.kWgk..........', 'kWWgk..........', 'kgWWk..........', '.kkk...........'], PAL);
const BULB = art(['...kkkkk...', '..kLLLLLk..', '.kLWWLLLLk.', 'kLWLLLLLLLk', 'kLWLLLLLLLk', 'kLLLLLLLLLk', '.kLLLLLLLk.', '..kLLLLLk..', '...kgggk...', '...kgggk...', '....kkk....'], { ...PAL, L: '#ffd36b' });
const BOW = art(['kkkk.........kkkk', 'krrrkk.....kkrrrk', 'krrrrrkkkkkrrrrrk', 'krpprrrkrkrrrpprk', 'krpprrrkrkrrrpprk', 'krrrrrrkrkrrrrrrk', 'krdddrrkdkrrdddrk', 'krdddkkkkkkkdddrk', 'krrkk.......kkrrk', 'kkk...........kkk'], PAL);
const PAD = art(['..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..', '.kWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWk.', 'kWwwwwwwwwwkkkkkkkkkkkkkkkkkkwwwwwwwwwwk', 'kwwwwwwwwwwknnnnnnnnnnnnnnnnkwwwwwwwwwwk', 'kwwwrrwwwwwknppnnnnnnnnnnnnnkwwwwwwrrwwk', 'kwwwrrwwwwwknppnnnnnnnnnnnnnkwwwwwwrrwwk', 'kwrrrrrrwwwknnnnnnnnnWWnnnnnkwwwrrwwwwwk', 'kwrrrrrrwwwknnnnnnnnnnWWnnnnkwwwrrwwwwwk', 'kwwwrrwwwwwknnnnnnnnnnnnnnnnkwwwwwwwwwwk', 'kwwwrrwwwwwknppWWWnnnppppnnnkwwwwwwwwwwk', 'kwwwwwwwwwwknpppWppWWWpppWWnkwwwwwwwwwwk', 'kgwwwwwwwwwkkkkkkkkkkkkkkkkkkwwwwwwwwwgk', '.kggggggggggggggggggggggggggggggggggggk.', '..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..'], PAL);
const BALLOON = art(['..kkkkk..', '.kpprrrk.', 'kpWprrrrk', 'kpprrrrrk', 'krrrrrrdk', 'krrrrrrdk', '.krrrrdk.', '..krddk..', '...kkk...', '...krk...'], PAL);
const shade = (c, y) => { for (let i = 0; i < 22; i++) { const w = 15 + R(i * .72); box(c, INK, -1 - w - 1, y + 21 - i, w * 2 + 2, 1); if (i) { box(c, i > 18 ? '#f6efec' : RED, -1 - w, y + 21 - i, w * 2, i > 20 ? 0 : 1); if (i < 19) { box(c, C, 1 - w, y + 21 - i, 3, 1); box(c, DARK, w - 7, y + 21 - i, 6, 1); } } } };

// ---------- Game Boy console: falling blocks that clear a line every 4.8 seconds ----------
const PIECES = [[0, [[0, 0], [1, 0], [2, 0], [3, 0]]], [4, [[0, 0], [1, 0], [0, 1], [1, 1]]], [6, [[0, 0], [1, 0], [2, 0], [2, 1]]], [9, [[0, 0], [0, 1], [1, 0], [2, 0]]], [12, [[0, 0], [1, 0], [0, 1], [1, 1]]], [14, [[0, 0], [1, 0], [2, 0], [1, 1]]]], EACH = .8, LINE = EACH * 6;
const blocks = (f, t) => {      // 17 columns, 8 rows, 3 pixels a square. The six pieces fill the bottom row, which flashes and goes
  const u = t % (LINE + .7), n = floor(u / EACH), clear = u > LINE, sq = (x, y, col) => f(col, 2 + x * 3, 22 - y * 3, 2, 2); f('#4d212a', 1, 24, 53, 1);
  PIECES.forEach(([x, cells], i) => { if (i > n && !clear) return; const fall = i === n && !clear ? max(0, 7 - floor(seg(u, i * EACH, i * EACH + EACH * .82) * 7)) : 0, gone = clear && u > LINE + .45; for (const [a, b] of cells) { if (b === 0 && gone) continue; if (b === 0 && clear && floor(u * 12) % 2) { sq(x + a, 0, C); continue; } sq(x + a, b + fall - (gone ? 1 : 0), i % 3 === 0 ? W : i % 3 === 1 ? C : P); } });
};
const cleared = t => { const u = t % (LINE + .7) - LINE; return u > 0 ? sin(min(1, u / .5) * PI) : 0; };

// ---------- Flash Attack: the card he keeps missing. 9 seconds a round ----------
const ROUND = 9, card = (f, t, bot) => {
  const u = bot.done ? 8.5 : t % ROUND, again = u > 4.1, k = again ? 4.1 : 0, slide = R((1 - ease(seg(u, k, k + .3))) * 46) + (u > 3.5 && u < 4.1 ? -R(ease(seg(u, 3.5, 3.9)) * 60) : 0), a = again ? (u > 5.6 ? '42' : '?') : u > 1.7 ? '41' : '?', ok = again && u > 5.6, no = !again && u > 1.7;
  const g = (col, x, y, w, h) => { const l = max(0, x + slide), r = min(55, x + slide + w); if (r > l) f(col, l, y, r - l, h); }; g(ok ? W : no ? C : '#f6efec', 3, 3, 49, 19); g('#2b0f15', 4, 4, 47, 17); text(g, '6x7=' + a, 6, 7, 2, ok ? W : no ? C : P);
};


const waves = (c, t, h, col, room) => { for (let x = -72; x < room - 2; x += 2) { const e = min(1, (room - 2 - x) / 34), y = R((h + 2.4 * sin(x * .11 + t * 2.4) + 1.4 * sin(x * .23 - t * 3.1)) * Math.sqrt(e)); if (y < 1) continue; box(c, INK, x, y, 2, 1); box(c, W, x, y - 2, 2, 2); box(c, col, x, -8, 2, y + 6); } };       // room: how far the stage goes. The water runs out before the text starts
const bottle = (c, x, y) => { inked(c, '#f6efec', x, y, 34, 11); box(c, W, x + 2, y + 8, 28, 1); box(c, SOFT, x, y, 34, 2); box(c, RED, x + 12, y, 9, 11); inked(c, '#f6efec', x + 35, y + 3, 4, 5); inked(c, RED, x + 40, y + 2, 4, 7); };
const DRIFT = 11, raft = (t, done) => { if (done) return { u: 1, rock: sin(t * 2.2) * 2.4, tip: 0, sink: 0, back: 0 }; const u = t % DRIFT, back = seg(u, 8.1, 8.9), a = min(1, u / 5.6); return { u, rock: u < 5.9 ? sin(u * 2.6) * (2 + 9 * a * a) : 0, tip: ease(seg(u, 5.75, 6.5)), sink: ease(seg(u, 6.0, 7.0)), back }; };
const SPIN = 12.5;

// ---------- the front page: he sits on his amp with his feet off the floor ----------
const disc = (c, f, x, y, r) => { c.fillStyle = f; for (let i = -r; i <= r; i++) { const w = R(Math.sqrt(r * r + r * .6 - i * i)); if (w > 0) c.fillRect(R(x) - w, -R(y) + i, w * 2 + 1, 1); } };
const amp = (c, v, bot) => {       // v: how far it has come up through the floor, 0 to 1
  const y = -R((1 - v) * 66), loud = bot.ring(), push = loud > .5 ? 2 : loud > .15 ? 1 : 0; for (const x of [-46, 35]) box(c, INK, x, y, 12, 4);
  inked(c, RED, -52, y + 3, 104, 57); box(c, C, -52, y + 59, 104, 1); box(c, DARK, -52, y + 3, 104, 2); box(c, DARK, 50, y + 3, 2, 56); inked(c, '#3f171d', -47, y + 8, 94, 35); for (let i = 0; i < 24; i++) box(c, '#54262d', -47 + i * 4, y + 8, 1, 35); for (let i = 0; i < 9; i++) box(c, '#54262d', -47, y + 9 + i * 4, 94, 1);
  disc(c, INK, 0, y + 25, 16); disc(c, '#5e2f36', 0, y + 25, 13 + (push > 1 ? 1 : 0)); disc(c, '#3f171d', 0, y + 25, 9 + push); disc(c, '#96807f', 0, y + 25, 4 + push); box(c, SOFT, -2, y + 27, 2, 2);
  inked(c, '#f6efec', -47, y + 47, 94, 9); box(c, SOFT, -47, y + 47, 94, 2); for (const [i, x] of [-43, -35, 32, 40].entries()) { box(c, INK, x, y + 49, 5, 5); box(c, W, x + [1, 3, 2, 3][i], y + 52 - (i & 1), 1, 2); } inked(c, loud > .1 || (!bot.still && bot.t % 1.6 < .8) ? C : DARK, -2, y + 50, 4, 3);
  for (const [a, b] of [[-52, 3], [46, 3], [-52, 54], [46, 54]]) { box(c, INK, a - 1, y + b - 1, 8, 8); box(c, SOFT, a, y + b, 6, 6); box(c, W, a + 1, y + b + 3, 2, 2); }
};
const LICK = [0, .3, .6, .75, 1.05, 1.35];       // when he strums, in seconds

export const POSES = {
  // sitting around. bot.rest: nobody is pointing at anything, so the guitar lies in his lap. After a few quiet seconds he plays a little to himself
  sit: {
    at: 0, keep: true, say: [0, -8], seat: amp,
    fn(p, t, bot) {
      const T = bot.still ? 0 : bot.t, s = sin(T * 2.3); Object.assign(p, { legs: s > .5 ? 'sitl' : s < -.5 ? 'sitr' : 'sit', lean: sin(T * 1.15) * 1.5, hx: 0, tilt: 0 }); if (!bot.rest) return;
      p.g = 9 + 2 * sin(T * .8); p.look = [1, 2]; const u = (bot.idle - 5) % 8; if (bot.still || bot.idle < 5 || u > 1.9) { this.n = -1; return; }
      const n = LICK.findLastIndex(a => u >= a); if (n !== this.n) { this.n = n; bot.riff(); } Object.assign(p, { look: [2, 1], tilt: sin(u * 10) * 5, arm: [-22, 84, ...on(bot, 29, n % 2 ? 11 : -11), bot.deg - 40], sp: 45 });
    },
  },
  // Ivey automation. The computer does the work, so he doesn't
  lazy: {
    at: 3, keep: true, say: [6, -44],
    fn(p, t) { const nap = t % 9, nod = nap > 5 ? ease(seg(nap, 5, 7.6)) * (1 - ease(seg(nap, 8.1, 8.25))) : 0; Object.assign(p, { legs: 'lounge', x: 10, lean: 28, tilt: -18 - 9 * nod, hy: -3 * nod + (sin(t * 1.6) > 0 ? 1 : 0), lid: nod > .6 ? 1 : .55, look: [1, 2], arm: [-50, 151, -20, 161, 10], back: true, g: 2, k: 10, sp: 10, pick: false }); },
    chest(f, t) { const n = min(8032, floor(t * 460) % 11000); centred(f, `${n > 999 ? floor(n / 1000) + ',' : ''}${n > 999 ? String(n % 1000).padStart(3, '0') : n}`, 6, 2, W); f('#783d47', 4, 19, 47, 4); f(n < 8032 ? C : W, 4, 19, R(47 * n / 8032), 4); },
    under(c, t) { for (let i = 0; i < 9; i++) { const o = R(dice(i) * 4 - 2); inked(c, i % 4 === 1 ? P : W, 54 + o, i * 3, 40, 2); } const u = t % 1.1 / 1.1; if (u < .8) inked(c, W, 56 + sin(u * 9) * 6, 27 + (1 - u / .8) * 46, 36, 2); },       // the finished pile keeps growing by itself
    over(c, t, bot) { const [x, y] = bot.out(-6, 182); facing(c, bot, x + 12, () => { for (let i = 0; i < 3; i++) { const u = (t * .45 + i / 3) % 1, z = u < .35 ? 1 : 2, o = R((6 + u * 26) * bot.face), h = R(y + u * 34); for (const [f, d] of [[INK, 1], [W, 0]]) for (const [a, b, w] of [[0, 4, 5], [3, 3, 1], [2, 2, 1], [1, 1, 1], [0, 0, 5]]) box(c, f, o + a * z - d, h + b * z - d, w * z + 2 * d, z + 2 * d); } }); },
  },
  // the console. Hunched over, both eyes on the game. Well, the one eye
  game: {
    at: 2, say: [0, -26],
    fn(p, t) { const j = cleared(t); Object.assign(p, { legs: 'crouch', y: j * 14, dy: 4, lean: -5, tilt: -6, hy: -5 + j * 5, hx: 3, look: j > .2 ? [1, 3] : [1, 0], arm: [-57, 93, -27 + (floor(t * 9) % 2) * 2, 82 + j * 8 + (floor(t * 13) % 2) * 3, 0], g: j ? 14 : -36, sp: 30, pick: false }); },
    chest: blocks,
    held(c, t) { const j = cleared(t); put(c, PAD, -22 + (floor(t * 9) % 2), 76 + j * 8); },
  },
  // LIGHTNING-V. The chip switches on
  power: {
    at: 1, len: 6.5, say: [0, 8],
    fn(p, t, bot) { if (bot.done) return; const u = seg(t, 0, .7); Object.assign(p, { y: ease(u) * (11 + 3 * sin(t * 3)), dx: u === 1 ? 0 : sin(t * 70) * 1.5, hy: 2, arm: [-53, 98, -48, 68 + 3 * sin(t * 3 + 1), -85], open: true, sp: 16 }); },
    chest(f, t) { for (let i = 0; i < 4; i++) { const v = [9, 14, 7, 18][i], s = floor(t * v) + i * 40; for (let k = 0; k < 14; k++) { const n = floor(dice(s + k * 1.7 + i * 91) * 10); text(f, n > 4 ? 1 : 0, 1 + k * 4, 1 + i * 6, 1, (s + k) % 7 === 0 ? W : i % 2 ? C : P); } } },
    under(c, t, bot) { if (bot.done) return; for (let i = 0; i < 9; i++) { const u = (t * (.7 + dice(i) * .6) + dice(i + 9)) % 1, x = (dice(i + 20) - .5) * 104; box(c, u < .5 ? RED : C, x, u * 60, 2, R(4 + 6 * (1 - u))); } const w = R(24 - bot.U.y / 2); box(c, '#cfc2c0', -w, 0, w * 2, 2); },
    face(c, t, bot, x, y) { if (bot.done) return; const r = 12 + (floor(t * 10) % 2) * 3; for (let i = 0; i < 8; i++) { const a = i * PI / 4, X = R(x + cos(a) * r), Y = R(y + sin(a) * r); c.fillStyle = INK; c.fillRect(X - 2, Y - 2, 4, 4); c.fillStyle = i % 2 ? GOLD : W; c.fillRect(X - 1, Y - 1, 2, 2); } },
    held(c, t, bot) { if (bot.done) return; const n = floor(t * 13); for (let i = 0; i < 3; i++) { if (dice(n + i * 7) < .35) continue; let x = -26 + i * 15, y = 95; for (const [f, z] of [[INK, 4], [GOLD, 2]]) { let a = x, b = y; for (let k = 0; k < 5; k++) { box(c, f, a - z / 2, b - 5, z, 6); const d = (dice(n * 3 + i * 5 + k) - .5) * 14 + (i - 1) * 5; box(c, f, min(a, a + d) - z / 2, b - 5 - z / 2 + 1, R(abs(d)) + z, z); a += d; b -= 5; } } } },
  },
  // the function generator. He moves in the shape of the wave on his chest
  dance: {
    at: .4, keep: true,
    fn(p, t, bot) { const s = bot.sig, T = bot.still ? .4 : bot.t, a = v => Array.isArray(v) ? v[0] : v, v = a(s(27, T)); if (this.of !== s) { this.of = s; this.top = 1; for (let i = 0; i < 90; i++) this.top = max(this.top, abs(a(s(27, i / 18)))); } let u = v / this.top; if (bot.calm) u *= mix(1, .5, seg(t, 8, 11)); if (abs(a(s(28, 0)) - a(s(27, 0))) > 12 && abs(a(s(29, 0)) - a(s(27, 0))) < 1) u = floor(t * 24) % 2 ? .5 : -.5;
      Object.assign(p, { legs: 'wide', dx: u * 10, lean: -u * 8, tilt: u * 12, hx: u * 2, arm: [-56, 98 + u * 6, -50 - u * 6, 112 + u * 24, 90 - u * 30], open: true, k: 40, sp: 40 }); },
  },
  // the motor. It needed a push to start, and it never got up to speed
  spin: {
    at: 0, len: 9,
    fn(p, t, bot) { const u = bot.done ? 10 : t % SPIN; if (u < .5) { p.dx = -3 * sin(u * 20); p.legs = 'wide'; } const q = seg(u, .5, 4.2), turns = 9; if (u > .5 && u < 4.2) { p.spin = turns * 2 * PI * (q < .6 ? q * q / .6 / 1.4 : (.6 + (q - .6) * 2 - (q - .6) ** 2 / .4) / 1.4); p.g = -70; p.arm = [-50, 86, -40, 60, -80]; }
      const wob = seg(u, 3.2, 5) * (1 - seg(u, 5, 5.1)); p.rot = sin(u * 7) * 9 * wob; const fall = seg(u, 5, 5.45) ** 2, up = ease(seg(u, 8, 8.5)), d = fall * (1 - up); if (u > 4.2 && u < 8.5) { p.arm = [-54, 112, -56, 138, 100]; p.open = true; p.g = 60; }
      if (d) { Object.assign(p, { rot: mix(p.rot, -76, d), x: -59 * d, y: 27 * d + (u > 5.45 && u < 5.75 ? sin((u - 5.45) / .3 * PI) * 7 : 0), g: 118, look: [0, 2], arm: [-60, 150, -44, 172, 80] }); } p.k = u > .5 && u < 9 ? 45 : 13; this.dizzy = u > 4 && u < 8.2; },
    face(c, t, bot, x, y) { if (!this.dizzy) return; c.fillStyle = INK; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.fillStyle = C; for (let i = 0; i < 26; i++) { const a = i * .5 + t * 9, r = i * .24; c.fillRect(R(x + cos(a) * r - .5), R(y + sin(a) * r - .5), 1, 1); } },
    over(c, t, bot) { if (!this.dizzy) return; const [x, y] = bot.out(0, 158); for (let i = 0; i < 5; i++) { const a = t * 4 + i * PI * .4, X = x + cos(a) * 34, Y = y + sin(a) * 11 + (t % SPIN > 5 ? 26 : 30); box(c, INK, X - 2, Y - 2, 5, 5); box(c, i % 2 ? W : RED, X - 1, Y - 1, 3, 3); } },
  },
  // Flash Attack. Wrong answer, facepalm, and the same card comes back
  card: {
    at: 2.8, len: 7.6,
    fn(p, t, bot) { const u = bot.done ? 8.5 : t % ROUND, palm = u > 2.1 && u < 4.1, yes = u > 5.6 && u < 7.4, think = !palm && !yes && u < 5.6; if (palm) Object.assign(p, { hy: -6, tilt: 11, lean: 3, look: [0, 0], lid: 1, arm: [-60, 122, -22, 147, 28], open: true, g: -62, sp: 16 }); else if (yes) Object.assign(p, { y: abs(sin((u - 5.6) * 7)) * 9, hy: 2, look: [0, 4], arm: [-52, 138, -46, 170, 95], sp: 18, pick: false }); else if (think) Object.assign(p, { tilt: -9, hy: -1, look: [0, 1], arm: [-54, 98, -24, 134, 70], g: -40, pick: false }); },
    chest: card,
  },
  // the pattern detector. He stares until the right pattern goes by
  stare: {
    at: 0, keep: true, say: [4, 0],
    fn(p, t, bot) { const T = bot.still ? 0 : bot.t, lit = lampOn(T); let since = 9; if (lit) for (let i = 1; i < 14; i++) if (!lampOn(T - i / 11)) { since = i / 11; break; } if (lit && since > 1.2) since = 1.2; const j = lit && since < .55 ? sin(since / .55 * PI) : 0; this.lit = lit;
      if (lit) Object.assign(p, { legs: j > .15 ? 'crouch' : 'stand', dy: j > .15 ? 20 : 0, y: j * 34, hy: 2, look: [1, 3], arm: [-52, 138, -46, 172, 95], pick: false, k: 40, sp: 22 }); else Object.assign(p, { legs: 'wide', dx: 9, dy: -3, lean: -9, hx: 6, hy: -3, tilt: -5, lid: .3, look: [2, 2], arm: HIPHAND, k: 9 }); },
    over(c, t, bot) { if (!this.lit) return; const [x, y] = bot.out(-1, 184); put(c, BULB, x - 5, y); for (let i = 0; i < 5; i++) { const a = PI * (.05 + i * .225), r = 11 + (floor(t * 8) % 2) * 2; box(c, RED, x + cos(a) * r, y + 6 + sin(a) * r, 2, 2); } },
  },
  // RUNGRY. Running, because he's hungry
  run: {
    at: .1, keep: true, len: 10, say: [0, 8],
    fn(p, t, bot) {
      const u = t % 10, s = t * 11, i = floor(s) % 8; this.go = !bot.done && u < 7.4; if (bot.done) return;
      if (this.go) Object.assign(p, { legs: ['stand', 'l1', 'l2', 'l1', 'stand', 'r1', 'r2', 'r1'][i], y: abs(sin(s / 8 * 2 * PI)) * 7, lean: -5, tilt: 4, hx: 2, look: [2, 2], arm: i < 4 ? [-58, 94, -42, 116, 70] : [-57, 96, -49, 72, -65], g: 25 + sin(s / 4 * PI) * 2, k: 30, sp: 22, pick: false });
      else { const h = sin(t * 13); Object.assign(p, { legs: 'wide', dy: -5 + h * 2, lean: -7, hy: -5 + h, tilt: 9, look: [1, 0], lid: .4, arm: HIPHAND, g: -2, k: 16 }); }       // out of breath
    },
    chest(f, t, bot) { const u = bot.done ? 7.4 : t % 10, n = floor((bot.done ? 0 : floor(t / 10) * 22) + min(u, 7.4) * 3) % 1000, v = u < 7.4 ? 30 : 44; text(f, 'KCAL', 2, 5, 1, C); text(f, n, 20, 2, 2, W); let y0 = 18; for (let x = 0; x < 55; x++) { const q = ((x + t * v) % 22) / 22, y = 18 - R(abs(q - .42) < .03 ? 5 : abs(q - .5) < .03 ? -4 : abs(q - .75) < .07 ? 1.6 : 0); f(P, x, min(y, y0), 1, abs(y - y0) + 1); y0 = y; } },
    front(c, t, bot) { if (bot.hot || bot.done) return; const a = bot.tip(), x = a[0] * bot.face - bot.U.x - 6, y = a[1] - bot.U.y - 4, w = sin(t * 5.4) * (this.go ? .3 : .1), L = 24; for (let i = 0; i < L; i++) box(c, INK, x + sin(w) * i, y - i, 1, 1); put(c, DRUMSTICK, x + sin(w) * L - 8, y - L - 14); },
  },
  runner: { at: .1, keep: true, fn(p, t, b) { POSES.run.fn(p, t % 7.4, b); p.g = null; } },
  // the floating platform. It held the weight. Then it tipped
  raft: {
    at: .3, len: 9.5, say: [0, 14],
    fn(p, t, bot) { const { u, rock, tip, sink, back } = raft(t, bot.done), s = u < 7.6; Object.assign(p, { legs: 'wide', pivot: [0, 4], x: s ? -56 * tip : 0, rot: s ? rock - tip * 74 : 0, y: s ? 15 + sin(t * 2) * 2 - sink * 210 : mix(-190, 15, 1 - (1 - back) ** 2) + sin(back * PI) * 26, lean: s ? -rock * .75 : 0, tilt: s ? -rock * .5 : 0, dx: s ? rock * .4 : 0, k: 60, arm: tip > 0 && s ? [-54, 118, -58, 144, 110] : [-54, 104 + rock, -60, 122 + rock * 2.2, 110 - rock * 3], open: true }); if (tip && s) { p.g = 50; p.look = [1, 4]; } },
    behind(c) { bottle(c, -56, 1); bottle(c, 10, 1); put(c, BALLOON, 50, 12); inked(c, '#c9a27a', -52, 12, 104, 3); for (const x of [-34, -2, 30]) box(c, SOFT, x, 11, 7, 5); },
    over(c, t, bot) { waves(c, t, 8, C, bot.room); const { u } = raft(t, bot.done); for (const at of [6.4, 8.15]) { const v = u - at; if (v > 0 && v < .8) for (let i = 0; i < 16; i++) { const a = PI * (.1 + .8 * i / 15), s = 90 + 80 * dice(i), X = (at < 7 ? 30 : 0) + cos(a) * s * v, Y = 8 + sin(a) * s * v * 1.3 - 210 * v * v; if (Y > 0) { box(c, INK, X - 1, Y - 1, 5, 5); box(c, i % 2 ? W : C, X, Y, 3, 3); } } } },
  },
  // the chainsaw. Two pulls to start it
  saw: {
    at: 3, len: 7.6,
    fn(p, t, bot) { const u = bot.done ? 8.5 : t % 9, go = u > 1.9 && u < 7.4, pull = u < 1.9 ? max(...[.45, 1.4].map(a => ease(seg(u, a, a + .13)) * (1 - ease(seg(u, a + .28, a + .7))))) : 0, h = on(bot, 16, 15), far = [-49, 146]; this.go = go; this.pull = pull; this.hand = [mix(h[0], far[0], pull), mix(h[1], far[1], pull)];
      Object.assign(p, { legs: 'wide', lean: pull * 7 + (go ? 2 : 0), dx: go ? sin(t * 90) * 1.2 : 0, hy: go ? floor(t * 30) % 2 : 0, look: go ? [2, 2] : [1, 1], arm: go ? [-34, 90, ...on(bot, 22, 12), 20] : u > 7.4 ? null : [-50, mix(92, 120, pull), ...this.hand, mix(10, 150, pull)], sp: 45, k: 40, pick: false }); if (go && !bot.still) bot.kick += sin(t * 110) * .7; },
    held(c) { if (!this.go && this.pull > .02) thread(c, INK, this.from || [0, 100], this.hand); },
    strings(c, t, bot) { this.from = on(bot, 16, 12); const o = this.go ? (t * 90) % 6 : 0; c.fillStyle = INK; c.fillRect(38, -10, 80, 20); c.fillRect(118, -7, 3, 14); c.fillStyle = '#bdaaa7'; c.fillRect(38, -9, 80, 18); c.fillRect(118, -6, 2, 12); c.fillStyle = SOFT; c.fillRect(38, -6, 80, 3); for (let i = 0; i < 13; i++) for (const s of [-1, 1]) { const u = 40 + (s > 0 ? i * 6 + o : 78 - i * 6 - o); if (u < 40 || u > 117) continue; c.fillStyle = INK; c.fillRect(u - 1, s > 0 ? 8 : -14, 5, 6); c.fillStyle = W; c.fillRect(u, s > 0 ? 9 : -13, 3, 4); } },
    over(c, t, bot) { if (!this.go) return; const [x, y] = bot.out(...on(bot, 34, 18)); for (let i = 0; i < 4; i++) { const u = (t * 1.6 + i / 4) % 1, z = R(3 + u * 6); box(c, '#cfc2c0', x + u * 30 + sin(i * 9) * 5, y + u * 17, z, z); } },
  },
  // the case competition. Tie straight, then the pitch
  pitch: {
    at: 3.4,
    fn(p, t) { const u = t % 7; if (u < 1.9) { const w = R(sin(u * 14)) * 2; Object.assign(p, { hy: 3, look: [0, 4], arm: [-52, 112, -11 + w, 131, 40], sp: 18, pick: false }); this.w = w; } else { this.w = 0; const s = sin(u * 5); Object.assign(p, { tilt: s * 4, look: [floor(u) % 2, 2], arm: floor(u / 1.3) % 2 ? [-60, 100, -38 + s * 3, 114, 20] : [-56, 98, -58, 124 + s * 5, 95], open: true, sp: 14 }); } },
    chest(f, t) { const u = max(0, t % 7 - 1.4); f(P, 4, 2, 1, 21); f(P, 4, 22, 48, 1); for (let i = 0; i < 6; i++) { const h = R(ease(seg(u, i * .22, i * .22 + .5)) * [4, 6, 5, 10, 13, 18][i]); f(i === 5 ? W : C, 8 + i * 7, 22 - h, 5, h); } },
    held(c, t, bot) { put(c, BOW, -9 + (this.w || 0) / 2, 129 + bot.bob()); },
  },
  // the spool winder. The guitar feeds the wire side to side, so it winds evenly
  wind: {
    at: 6, keep: true, len: 16,
    fn(p, t, bot) { if (bot.done) { this.s = 0; return; } const a = t * 6.5, s = 1 - 4 * abs((t / 4 + .25) % 1 - .5); this.s = s; Object.assign(p, { look: [1, 0], hy: -3, tilt: s * 4, arm: [-60, 92, -31 + cos(a) * 7, 83 + sin(a) * 7, 0], g: 6 + s * 7, sp: 60, k: 20, pick: false }); },
    chest(f, t, bot) { const n = bot.done ? .999 : t % 16 / 16, full = floor(n * 4), part = n * 4 % 1; f(P, 8, 2, 2, 21); f(P, 45, 2, 2, 21); f('#783d47', 10, 11, 35, 3); const row = (k, w, l) => { for (let x = 0; x < w; x++) { const X = l ? 10 + x : 44 - x; f(x % 2 ? W : C, X, 10 - k * 2, 1, 2); f(x % 2 ? W : C, X, 14 + k * 2, 1, 2); } }; for (let k = 0; k < full; k++) row(k, 35, true); row(full, floor(part * 35), full % 2 === 0); },
    held(c, t, bot) { const E = bot.E(), g = bot.deg * PI / 180, a = [E[0] + cos(g) * 114, E[1] + sin(g) * 114], b = [this.s * 11 - 1, 86]; if (!bot.hot && !bot.done) thread(c, RED, a, b, 9);
      const fat = bot.done ? 10 : 5 + R(t % 16 / 16 * 5); inked(c, SOFT, -26, 81, 6, 3); inked(c, W, -20, 72, 4, 22); inked(c, W, 14, 72, 4, 22); box(c, INK, -16, 82 - fat, 30, fat * 2 + 2); for (let x = 0; x < 28; x++) box(c, (x + (bot.done ? 0 : floor(t * 12))) % 3 ? RED : C, -15 + x, 83 - fat, 1, fat * 2); },
  },
  // the three course projects
  knee: {
    at: 1.6, keep: true,
    fn(p, t) { const u = t % 2.4, i = u < .9 ? 0 : u < 1.1 ? 1 : u < 2 ? 2 : 1; this.i = i; Object.assign(p, { legs: ['stand', 'l1', 'l2'][i], dx: 4, lean: -3, look: [1, 0], tilt: -5, arm: HIPHAND, g: -28 }); },
    front(c) { const lo = [30, 42, 54][this.i], hi = [56, 66, 74][this.i], x = [-32, -33, -34][this.i]; for (const y of [lo, hi]) { box(c, INK, x, y - 1, 27, 6); box(c, GOLD, x + 1, y, 25, 4); } const h = hi - lo - 5; for (let i = 0; i < 5; i++) { const Y = lo + 5 + i * h / 5; box(c, INK, x - 3 + (i % 2) * 4, Y - 1, 7, 4); box(c, W, x - 2 + (i % 2) * 4, Y, 5, 2); } },
  },
  measure: {
    at: 2, keep: true,
    fn(p, t) { Object.assign(p, { legs: 'wide', lean: -4, hx: 3, lid: .35, look: [2, 2], arm: HIPHAND, k: 9 }); },
    chest(f, t) { const u = t % 5 / 5, n = 5 - floor(u * 5); f(W, 3, 2, 26, 10); f('#2b0f15', 4, 3, 24, 8); f(W, 29, 5, 2, 4); for (let i = 0; i < n; i++) f(n === 1 ? C : P, 5 + i * 5, 4, 3, 6); for (let x = 3; x < 52; x += 4) f('#783d47', x, 20, 2, 1); f(C, 3, 19, R(48 * ease(u)), 3); f(W, 3 + R(46 * ease(u)), 16, 3, 7); },
    strings(c, t) { const n = floor(t % 5 * 4.4); c.fillStyle = INK; c.fillRect(43, -15, 72, 9); c.fillStyle = W; c.fillRect(44, -14, 70, 7); for (let i = 0; i < 14; i++) { c.fillStyle = i <= n ? RED : '#bdaaa7'; c.fillRect(46 + i * 5, -14, 1, i % 3 ? 3 : 5); if (i <= n) c.fillRect(44, -8, 3 + i * 5, 1); } },       // a tape along the neck
  },
  lamp: {
    at: 1.4, keep: true, say: [0, 0],
    fn(p, t) { const u = t % 1.6, tug = u < .22 ? sin(u / .22 * PI) : 0; this.on = floor(t / 1.6) % 3; Object.assign(p, { hy: -2 * tug, look: [1, 2], lid: this.on ? 0 : .5, arm: [-53, 118, -36, 141 - tug * 7, 80], sp: 40, pick: false }); this.tug = tug; },
    held(c, t, bot) { const b = bot.bob(); if (this.on) { c.fillStyle = this.on > 1 ? '#fff1cf90' : '#fff1cf50'; c.beginPath(); c.moveTo(-30, -167 - b); c.lineTo(28, -167 - b); c.lineTo(52, -100); c.lineTo(-54, -100); c.fill(); } for (let y = 0; y < 26 + this.tug * 7; y += 3) box(c, y % 2 ? GOLD : INK, -33 - y * .2, 168 - y, 2, 2); shade(c, 166 + b - this.tug * 3); },
  },
  course: { at: 1.6, keep: true, now(t) { return POSES[['knee', 'measure', 'lamp'][floor(t / 4.8) % 3]]; } },
  // off the clock
  groove: { at: .2, keep: true, fn(p, t) { const s = t * 5.2 / PI * 2, i = floor(s) % 4; Object.assign(p, { legs: ['l1', 'crouch', 'r1', 'crouch'][i], dx: [-7, 0, 7, 0][i], lean: [6, 0, -6, 0][i], tilt: [-8, 0, 8, 0][i], arm: i % 2 ? [-56, 98, -40, 120, 60] : [-52, 134, -48, 168, 95], k: 24, sp: 22, pick: false }); } },
};
// three postures that take turns
for (const k of ['fn', 'chest', 'under', 'behind', 'held', 'strings', 'front', 'over', 'face']) { const o = POSES.course; if (k === 'chest') { o.chest = (f, t, b) => { const c = o.now(t).chest; c ? c(f, t, b) : centred(f, floor(t / 4.8) % 3 ? 'LAMP' : 'KNEE', 7, 2, W); }; continue; } o[k] = (...a) => { const t = k === 'fn' ? a[1] : a[1]; o.now(t)[k]?.(...a); }; }
// Someone clicked a part of him: he shows it off
const tap = t => sin(t * 6) > 0 ? 2 : 0;
export const SHOW = {
  chip: { at: .1, fn(p, t) { Object.assign(p, { look: [1, 0], tilt: -7, hy: -2, arm: [-58, 90, -46 + tap(t), 101, 4], sp: 18 }); } },
  screen: { at: .1, fn(p, t) { Object.assign(p, { look: [1, 0], tilt: -7, hy: -2, arm: [-58, 98, -42 + tap(t), 121, 6], sp: 18 }); } },
  board: { at: .1, fn(p, t, bot) { bot.led = max(bot.led, .3 + .3 * sin(t * 9)); Object.assign(p, { look: [2, 0], hy: -1, arm: [-34, 84, ...on(bot, 13, 27 - tap(t)), bot.deg - 90], sp: 18, lean: -3 }); } },
  motor: { at: .1, fn(p, t, bot) { bot.spinV = 15; Object.assign(p, { look: [2, 0], hy: -1, arm: [-34, 88, ...on(bot, -4, 21 - tap(t)), bot.deg - 90], sp: 18, lean: -3 }); } },
  guitar: { at: .1, fn(p, t, bot) { const n = floor(t / .42); if (n !== this.n && !bot.still) { this.n = n; bot.riff(); } Object.assign(p, { look: [2, 1], tilt: sin(t * 7.5) * 6, dy: -abs(sin(t * 7.5)) * 2, arm: [-22, 84, ...on(bot, 29, 12 * cos(t / .42 * PI)), bot.deg - 90 + 50], sp: 45 }); } },
  eye: { at: .1, fn(p, t, bot) { const [x, y] = bot.eyeAt(); Object.assign(p, { look: [0, 2], tilt: 5, arm: [-56, 126, x - 27 + tap(t), y - 3, 8], sp: 18 }); } },
  knee: { at: 1.4, fn(p, t) { Object.assign(p, { legs: ['stand', 'l1', 'l2', 'l1'][floor(t * 3.2) % 4], look: [0, 0], dx: 4, lean: -3, arm: HIPHAND, sp: 16 }); } },
  boots: { at: .1, fn(p, t) { Object.assign(p, { legs: sin(t * 13) > 0 ? 'l1' : 'stand', look: [1, 0], tilt: -5, arm: HIPHAND, sp: 16 }); } },
};
// The same, but without getting up from the amp. '' is just sitting
export const SEAT = Object.fromEntries(['', ...Object.keys(SHOW)].map(k => [k, k ? { at: SHOW[k].at, keep: true, say: POSES.sit.say, seat: amp, fn(p, t, bot) { POSES.sit.fn(p, t, bot); SHOW[k].fn.call(this, p, t, bot); if (!p.legs.startsWith('sit')) p.legs = bot.still || t * 3 % 2 < 1 ? 'sitl' : 'sitr'; } } : POSES.sit]));
// He hauls the page along by hand. bot.tug is how far through a pull he is, 0 to 1, and which way the page goes
export const HAUL = { at: 0, keep: true, fn(p, t, bot) { const { u, down } = bot.tug, s = down ? u : 1 - u; Object.assign(p, { legs: 'wide', dy: -7 + s * 9, lean: (s - .5) * -9, look: [1, down ? 0 : 4], arm: [-54, mix(82, 138, s), -50, mix(54, 174, s), mix(-70, 95, s)], k: 45, sp: 60, pick: false }); } };
