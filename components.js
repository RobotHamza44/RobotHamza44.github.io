// The circuit parts his guitar shoots: their pictures, pixel by pixel, and how they bounce down the page
import { pix, big } from './robot.js';
const PAL = {
  k: '#2a0b0e', r: '#cf1820', d: '#a81019', R: '#f25a55', L: '#ff8d86', W: '#ffffff', w: '#f6efec', g: '#dccdca', G: '#bdaaa7', m: '#96807f',       // ink, reds, whites, and m for the metal legs
  n: '#3f171d', N: '#5e2f36', c: '#c96f35', C: '#f0ab68', q: '#8a4326', o: '#d98a2b', O: '#f5bd5a', y: '#edb347', Y: '#ffd98c', s: '#f3d6b4', S: '#e3b98e', t: '#c48f5f', b: '#8d4a2c', x: '#4c1519',       // black plastic, copper, orange, gold, sand, brown
};
const art = (rows, pal = {}) => pix(rows, { ...PAL, ...pal });
// small print, 3 by 5
const FONT = { 0: 'xxxx.xx.xx.xxxx', 1: '.x.xx..x..x.xxx', 4: 'x.xx.xxxx..x..x', A: 'xxxx.xxxxx.xx.x', B: 'xx.x.xxx.x.xxx.', E: 'xxxx..xx.x..xxx', F: 'xxxx..xx.x..x..', J: '..x..x..xx.x.x.', M: 'x.xxxxxxxx.xx.x', O: 'xxxx.xx.xx.xxxx', P: 'xxxx.xxxxx..x..', T: 'xxx.x..x..x..x.' };
const print = (rows, text, x, y, f) => { const out = rows.map(r => [...r]); for (const ch of text) { if (ch === '.') { out[y + 4][x] = f; x += 2; continue; } [...FONT[ch]].forEach((p, i) => { if (p === 'x') out[y + Math.floor(i / 3)][x + i % 3] = f; }); x += 4; } return out.map(r => r.join('')); };

// ---------- resistors. The bands are real values, and every one that comes out is the next one: 1k, 220, 10k, 330, 100k, 2.2k ----------
const resistor = bands => art([
  '......kkkkk.....kkkkk......',
  '.....ksssssk...ksssssk.....',
  '.....ks11sskkkkkssyysk.....',
  '.....kS11SS22S33SSyySk.....',
  'mmmmmkS11SS22S33SSyySkmmmmm',
  'mmmmmkS11SS22S33SSyySkmmmmm',
  '.....kS11SS22S33SSyySk.....',
  '.....kt11ttkkkkkttyytk.....',
  '.....ktttttk...ktttttk.....',
  '......kkkkk.....kkkkk......'].map(r => r.replace(/[123]/g, n => bands[n - 1])));
export const RESISTORS = ['bkr', 'rrb', 'bko', 'oob', 'bky', 'rrr'].map(resistor);

// ---------- capacitors: an electrolytic one with its minus stripe and a longer plus leg, and a ceramic one ----------
export const CAP = art([
  '.kkkkkkkkkkk.',
  'kWgggggggggGk',
  'kggggggggGGGk',
  'kkkkkkkkkkkkk',
  'kYyyyyyyNNNNk',
  'kYyyyyyyNNNNk',
  'kYyyyyyyNWWNk',
  'kYyyyyyyNNNNk',
  'kYyyyyyyNNNNk',
  'kYyyyyyyNWWNk',
  'kYyyyyyyNNNNk',
  'kYyyyyyyNNNNk',
  'kYyyyyyoNWWNk',
  'kYyyyyyoNNNNk',
  'kyooooooNNNNk',
  '.kkkkkkkkkkk.',
  '...m.....m...',
  '...m.....m...',
  '...m.........',
  '...m.........']);
export const DISC = art(print([
  '.....kkkkk.....',
  '...kkOOOOokk...',
  '..kOOOooooook..',
  '.kOOoooooooook.',
  '.kOooooooooook.',
  'kOooooooooooook',
  'koooooooooooook',
  'koooooooooooook',
  'koooooooooooook',
  'koooooooooooock',
  '.koooooooooock.',
  '.koooooooooock.',
  '..kooooooocck..',
  '...kkcccckkk...',
  '.....kkkkk.....',
  '....m.....m....',
  '....m.....m....',
  '....m.....m....',
  '...m.......m...'], '104', 2, 5, 'k'));

// ---------- the op amp: the OPA chip from the function generator board ----------
export const OPAMP = art(print([
  '..mm..mm...mm..mm..',
  '..mm..mm...mm..mm..',
  'kkkkkkkkkkkkkkkkkkk',
  'kNNNNNNNNNNNNNNNNNk',
  'knnnnnnnnnnnnnnnnnk',
  'knnnnnnnnnnnnnnnnnk',
  'kkknnnnnnnnnnnnnnnk',
  'k.knnnnnnnnnnnnnnnk',
  'kkknnnnnnnnnnnnnnnk',
  'knnnnnnnnnnnnnnnnnk',
  'knGnnnnnnnnnnnnnnnk',
  'kkkkkkkkkkkkkkkkkkk',
  '..mm..mm...mm..mm..',
  '..mm..mm...mm..mm..'], 'OPA', 5, 5, 'W'));

// ---------- transistors ----------
export const MOSFET = art(print([
  '..kkkkkkkkkkk..',
  '.kWggggggggggk.',
  'kWgggkkkkkgggGk',
  'kggggk...kgggGk',
  'kggggk...kgggGk',
  'kggggkkkkkgggGk',
  'kggggggggggGGGk',
  'kkkkkkkkkkkkkkk',
  'kNNNNNNNNNNNNNk',
  'knnnnnnnnnnnnnk',
  'knnnnnnnnnnnnnk',
  'knnnnnnnnnnnnnk',
  'knnnnnnnnnnnnnk',
  'knnnnnnnnnnnnnk',
  'knnnnnnnnnnnnnk',
  'kkkkkkkkkkkkkkk',
  '.mmm..mmm..mmm.',
  '.mmm..mmm..mmm.',
  '..m....m....m..',
  '..m....m....m..',
  '..m....m....m..',
  '..m....m....m..'], 'FET', 2, 9, 'W'));
export const BJT = art(print([
  '...kkkkkkkkk...',
  '..kNNNNNNNNNk..',
  '.kNnnnnnnnnnnk.',
  'kNnnnnnnnnnnnnk',
  'knnnnnnnnnnnnnk',
  'knnnnnnnnnnnnnk',
  'knnnnnnnnnnnnnk',
  'knnnnnnnnnnnnnk',
  'knnnnnnnnnnnnnk',
  'kkkkkkkkkkkkkkk',
  '...m...m...m...',
  '...m...m...m...',
  '...m...m...m...',
  '..m....m....m..',
  '..m....m....m..'], 'BJT', 2, 3, 'W'));

// ---------- an LED, off and on. One leg is longer ----------
const LEDS = [
  '....kkkkk....',
  '..kkrrrrrkk..',
  '.krWWrrrrrrk.',
  '.krWrrrrrrdk.',
  '.krWrrrrrrdk.',
  '.krrrrrrrrdk.',
  '.krrrrrrrrdk.',
  '.krrrrrrrddk.',
  'kkkkkkkkkkkkk',
  'kdrrrrrrrrddk',
  'kkkkkkkkkkkkk',
  '....m...m....',
  '....m...m....',
  '....m...m....',
  '....m...m....',
  '....m........'];
export const LED = art(LEDS), LIT = art([
  '..........R..........',
  '...R......R......R...',
  '....R...........R....',
  ...LEDS.map((r, y) => ({ 5: 'RR..', 6: '..R.' }[y - 1] || '....') + r + ({ 5: '..RR', 6: '.R..' }[y - 1] || '....'))], { r: '#ff8d86', d: '#f25a55' });

// ---------- a diode ----------
export const DIODE = art([
  '......kkkkkkkkkkk......',
  '......kNNNNNNNggk......',
  '......knnnnnnnggk......',
  'mmmmmmknnnnnnnggkmmmmmm',
  'mmmmmmknnnnnnnGGkmmmmmm',
  '......knnnnnnnGGk......',
  '......knnnnnnnGGk......',
  '......kkkkkkkkkkk......']);

// ---------- a crystal: 40 MHz, like the one that keeps time for the ESP32 ----------
export const CRYSTAL = art(print([
  '..kkkkkkkkkkkkk..',
  '.kWWWWWWWWWWWggk.',
  'kWgggggggggggggGk',
  'kggggggggggggggGk',
  'kggggggggggggggGk',
  'kggggggggggggggGk',
  'kggggggggggggggGk',
  'kggggggggggggGGGk',
  'kkkkkkkkkkkkkkkkk',
  'kGGGGGGGGGGGGGGGk',
  'kkkkkkkkkkkkkkkkk',
  '....m.......m....',
  '....m.......m....',
  '....m.......m....',
  '....m.......m....'], '40.0', 2, 2, 'k'));

// ---------- a seven segment display ----------
const SEG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
const seven = n => { const rows = ['kkkkkkkkkkkkk', ...Array.from({ length: 17 }, () => 'knnnnnnnnnnnk'), 'kkkkkkkkkkkkk'].map(r => [...r]), on = l => SEG[n].includes(l) ? 'R' : 'x';
  const bar = (l, x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) rows[y + j][x + i] = on(l); };
  bar('a', 4, 3, 5, 2); bar('g', 4, 9, 5, 1); bar('d', 4, 14, 5, 2); bar('f', 3, 4, 1, 5); bar('e', 3, 10, 1, 5); bar('b', 9, 4, 1, 5); bar('c', 9, 10, 1, 5); return art(['..m.m.m.m.m..', ...rows.map(r => r.join('')), '..m.m.m.m.m..']); };
export const DIGITS = SEG.map((_, i) => seven(i));

// ---------- a LIGHTNING-V chip ----------
export const CHIP = art([
  '....m.m.m.m.m....',
  '....m.m.m.m.m....',
  '..kkkkkkkkkkkkk..',
  '..kNNNNNNNNNNNk..',
  'mmknnnnnnnnnnnkmm',
  '..knnnnnnyynnnk..',
  'mmknnnnnyynnnnkmm',
  '..knnnnyynnnnnk..',
  'mmknnnyyyyynnnkmm',
  '..knnnnnyynnnnk..',
  'mmknnnnyynnnnnkmm',
  '..knnnyynnnnnnk..',
  'mmknGnnnnnnnnnkmm',
  '..knnnnnnnnnnnk..',
  '..kkkkkkkkkkkkk..',
  '....m.m.m.m.m....',
  '....m.m.m.m.m....']);

// ---------- inductors: copper wire around a ring, and a coil ----------
export const RING = art([
  '.......kkkkk.......',
  '.....kkNqcCNkk.....',
  '....kNNNqcCNNNk....',
  '...kCNNNqcCNNnqk...',
  '..kqcCnnqcCnnqcCk..',
  '.kNNqcCkqcCkqcCnnk.',
  '.kNNnqckkkkkcCnnnk.',
  'kNNNnkk.....kknnnnk',
  'kCCCCCk.....kCCCCCk',
  'kccccck.....kccccck',
  'kqqqqqk.....kqqqqqk',
  'kNNNnkk.....kknnnnk',
  '.kNNnqckkkkkcCnnnk.',
  '.kNnqcCkqcCkqcCnnk.',
  '..kqcCnnqcCnnqcCk..',
  '...kCnnnqcCnnnqk...',
  '....knnnqcCnnnk....',
  '.....kknqcCnkk.....',
  '......ckkkkkc......',
  '......c.....c......',
  '......c.....c......',
  '......c.....c......',
  '......c.....c......']);
export const COIL = art([
  '.....kkk.kkk.kkk.kkk....',
  '....kCCCkCCCkCCCkCCCk...',
  '...kCcckCcckCcckCcccck..',
  '...kCckkCckkCckkCckcck..',
  '...kCck.kCk.kCk.kCk.ck..',
  'mmmkCck.kCk.kCk.kCk.cmmm',
  '...kcck.kck.kck.kck.ck..',
  '...kqckkqckkqckkqckcck..',
  '....kqqkkqqkkqqkkqqqk...',
  '.....kkk.kkk.kkk.kkk....']);

// ---------- in his guitar and down the page ----------
const { sin, cos, min, max, abs, atan2, round: R, floor, random, PI } = Math, D = PI / 180, clamp = (v, a, b) => max(a, min(b, v)), any = (a, b) => a + (b - a) * random();
// One part per shot, in this order. rest: the angles it can lie still at. round: its radius, if it rolls. lit: how it looks just after a bump. digits: it counts its bumps
const LYING = [0, 180], SIDE = [90, 270], ANY = [0, 90, 180, 270];
const KIT = [{ rest: LYING }, { i: CAP, rest: SIDE }, { i: RING, round: 9.5 }, { i: OPAMP, rest: LYING }, { i: MOSFET, rest: SIDE }, { i: BJT, rest: SIDE }, { i: LED, lit: LIT, rest: SIDE }, { i: DIODE, rest: LYING }, { i: DISC, rest: SIDE }, { i: COIL, rest: LYING }, { i: CRYSTAL, rest: SIDE }, { i: DIGITS[0], digits: DIGITS, rest: ANY }, { i: CHIP, rest: ANY }];
const MID = new Map([[RING, [9.5, 9.5]], [LIT, [10.5, 11]]]);       // where the middle of a picture is, when that isn't halfway
const part = n => { const p = KIT[n % KIT.length]; return p.i ? p : { ...p, i: RESISTORS[floor(n / KIT.length) % RESISTORS.length] }; };
// one picture, turned by deg. Kept ready at the size it's drawn in, so its pixels stay square. k: device pixels per art pixel
const ready = new Map(), at = (i, k) => { k = clamp(R(k), 1, 16); const m = ready.get(i) || ready.set(i, new Map()).get(i); return m.get(k) || m.set(k, big(i, k)).get(k); };
const stamp = (c, i, x, y, deg, k) => { const [a, b] = MID.get(i) || [i.width / 2, i.height / 2]; c.save(); c.translate(x, y); c.rotate(deg * D); c.imageSmoothingEnabled = true; c.drawImage(at(i, k), -a, -b, i.width, i.height); c.restore(); };
const dot = (c, f, x, y, w) => { c.fillStyle = f; c.fillRect(x, y, w, w); }, SPIN = -760;
// On its way: o is the shot, d how far it has come. Drawn in his space: art pixels from his feet, y down
export function fly(c, o, d, k) {
  const spot = (q, side) => [o.a[0] + o.dx * q - o.dy * side, -(o.a[1] + o.dy * q + o.dx * side)]; for (let i = 0; i < 5; i++) { const q = d - 16 - i * 6; if (q < 0) break; const [x, y] = spot(q, (i * 7 % 5) - 2); dot(c, i % 2 ? PAL.y : PAL.r, R(x), R(y), i < 2 ? 2 : 1); }
  stamp(c, part(o.n).i, ...spot(d, 0), o.t * SPIN, k);
}
// What is on the page after that, in CSS pixels from the page's top left corner, so it scrolls along with the text. w is the page: w.z CSS pixels per art pixel, w.floor the bottom edge of the window
export class Litter {
  constructor() { this.all = []; }
  add(o) { this.all.push({ r: 0, vr: 0, t: 0, ...o }); if (this.all.length > 110) this.all.splice(0, this.all.length - 110); }
  step(dt, w) { for (const o of this.all) { o.t += dt; o.move(o, dt, w); } this.all = this.all.filter(o => o.t < o.life && o.y < w.floor + 90 && o.x > -90 && o.x < w.wide + 90); }
  // c is set up in device pixels, d of them per CSS pixel. It blinks before it's gone
  draw(c, d, top, z) { const k = z * d; for (const o of this.all) { if (o.life - o.t < .35 && floor(o.t * 22) % 2) continue; c.setTransform(k, 0, 0, k, R(o.x * d), R((o.y - top) * d)); if (o.i) stamp(c, o.i, 0, 0, o.r, k); else { dot(c, PAL.k, -o.s / 2 - 1, -o.s / 2 - 1, o.s + 2); dot(c, o.f, -o.s / 2, -o.s / 2, o.s); } } c.setTransform(1, 0, 0, 1, 0, 0); }
  // another page opens under it
  carry(by) { for (const o of this.all) { o.y += by; o.on = null; o.seen = {}; } }
}
const crumb = (o, dt, w) => { o.vy += 1700 * dt; o.x += o.vx * dt; o.y += o.vy * dt; const low = w.floor - 2 * w.z; if (o.y > low && o.vy > 0) { o.y = low; o.vy *= o.vy > 90 ? -.36 : 0; o.vx *= .6; } };
export const drop = (o, x, y, vx, vy, w) => { const p = part(o.n); w.litter.add({ p, i: p.i, x, y, vx, vy, r: o.t * SPIN % 360, vr: any(-420, 420), life: 8, bumps: 0, spark: -9, seen: {}, move: tumble }); };
// it hits the wall, some crumbs fly, and it bounces off
export function land(o, x, y, w) {
  for (let i = 0; i < 5; i++) { const a = atan2(-.5, -o.dx || .01) + any(-1.15, 1.15), v = any(110, 380); w.litter.add({ x, y, vx: cos(a) * v, vy: sin(a) * v - 60, life: any(.35, .65), s: i % 3 ? 2 : 3, f: [PAL.y, '#ffffff', '#f3aaa6'][i % 3], move: crumb }); }
  drop(o, x, y - 4, o.dx * any(20, 120), any(-470, -360), w);
}
// Down the page like down a staircase: a bounce on every line of text, two and a short roll on a title, then it slips off to the next one. Round parts roll back and forth like a marble
const tall = o => o.p.round || (abs(sin(o.r * D)) * o.p.i.width + abs(cos(o.r * D)) * o.p.i.height) / 2 - 1;       // from its middle down to the corner it stands on
function tumble(o, dt, w) {
  const { p } = o, z = w.z, was = o.y + tall(o) * z, bump = () => { o.spark = o.t; o.bumps++; }; if (p.lit) o.i = o.t - o.spark < .3 ? p.lit : p.i; else if (p.digits) o.i = p.digits[o.bumps % 10];
  if (o.on) { o.roll -= dt; o.vx += (o.way * 230 - o.vx) * min(1, dt * 8); o.x += o.vx * dt; o.r += o.vx * dt / ((p.round || (p.i.width + p.i.height) / 4.4) * z) / D; o.y = o.on.y - tall(o) * z; if (o.roll < 0 || o.x < o.on.l - 3 || o.x > o.on.r + 3) { o.on = null; o.vy = -60; o.vr = o.way * 300; } return; }
  o.vy += 2100 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt; const h = tall(o) * z, now = o.y + h; if (o.vy <= 0) return;
  const s = w.shelves().find(s => (o.seen[s.key] || 0) < (s.title ? 2 : 1) && s.y >= was - 3 && s.y <= now && o.x > s.l - 4 && o.x < s.r + 4);
  if (s) {
    const n = o.seen[s.key] = (o.seen[s.key] || 0) + 1, side = o.x - s.l < 90 ? 1 : o.x > s.l + 420 || o.x > s.r - 30 ? -1 : p.round && o.way ? -o.way : random() < .5 ? -1 : 1; o.y = s.y - h; bump(); w.tap(s, o.x);
    if (n === 2 || (p.round && !s.title)) { o.on = s; o.way = side; o.roll = n === 2 ? any(.16, .36) * (p.round ? 2.2 : 1) : any(.14, .3); } else { o.vy = -clamp(o.vy * .46, s.title ? 230 : 160, 360); o.vx = side * any(30, 130); o.vr = side * any(180, 540); } return;
  }
  // at the bottom of the window it bounces once more, and lies down
  const low = w.floor - h; if (o.y < low) return; o.y = low; if (!o.end) { o.end = true; o.life = min(o.life, o.t + 1.5); }
  if (o.vy > 150) { bump(); o.vy *= -.38; o.vx *= .7; o.vr *= .6; return; } o.vy = 0;
  if (p.round) { o.vx *= 1 - min(1, dt * .8); o.vr = o.vx / (p.round * z) / D; return; } o.vr = 0; o.vx *= 1 - min(1, dt * 9); const turn = a => ((a - o.r) % 360 + 540) % 360 - 180; o.r += p.rest.map(turn).sort((a, b) => abs(a) - abs(b))[0] * min(1, dt * 14);
}
