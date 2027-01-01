// RobotHamza, live. The body and head are pixel pictures. The guitar arm, the strumming arm, the wave on the chest, the LIGHTNING-V chip, the motor in his elbow and the shots are drawn every frame.
// Robot space: x to the right, y up, 0,0 between the feet, one unit = one art pixel. The guitar arm is on +x. To face left the whole robot is mirrored.
const SW = 55, SH = 25, MID = 12.5;       // the chest screen, in art pixels
const D = Math.PI / 180, INK = '#2a0b0e', mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = t => t * t * (3 - 2 * t), R = Math.round;
const GU = 5, GV = 25, NECK = 117, SHOULDER = [40, 122], FREE = [-41, 121];       // GU, GV: where the elbow joint sits in the guitar picture. NECK: joint to the tip of the headstock
const KEY = [[-90, 42, 113], [-50, 35, 105], [-10, 21, 94], [25, 18, 92], [55, 22, 95], [88, 36, 99], [118, 48, 102]];      // where the elbow sits for each aim, in degrees
const elbow = deg => { let i = 0; while (i < KEY.length - 2 && deg > KEY[i + 1][0]) i++; const a = KEY[i], b = KEY[i + 1], s = ease(clamp((deg - a[0]) / (b[0] - a[0]), 0, 1)); return [mix(a[1], b[1], s), mix(a[2], b[2], s)]; };
// every strum plays the next one: spacing of the wave, its height, where the string is plucked (that sets its shape), and how the shot looks
const RIFF = [{ k: .52, a: 10, p: .5 }, { k: .82, a: 8.5, p: .22 }, { k: .4, a: 10, p: .14 }, { k: 1.05, a: 9, p: .5 }, { k: .66, a: 10, p: .3 }, { k: .3, a: 10, p: .1 }];

export async function load(base) {
  const pic = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = base + n + '.png'; }), names = ['body', 'legs', 'head', 'fore', 'fist', 'open', 'capl', 'capr'], got = await Promise.all([...names, 'guitar'].map(pic)); return Object.fromEntries([...names, 'guitar'].map((n, i) => [n, got[i]]));
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const big = (src, k) => { const c = canvas(src.width * k, src.height * k), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, c.width, c.height); return c; };
const PAL = { k: INK, w: '#f6efec', W: '#ffffff', g: '#dccdca', G: '#bdaaa7', m: '#96807f', n: '#3f171d', N: '#5e2f36', r: '#cf1820', d: '#a81019', R: '#f25a55', p: '#f3aaa6' };
const pix = (rows, pal = PAL) => { const c = canvas(rows[0].length, rows.length), x = c.getContext('2d'); rows.forEach((r, j) => [...r].forEach((k, i) => { if (pal[k]) { x.fillStyle = pal[k]; x.fillRect(i, j, 1, 1); } })); return c; };
const HUB = pix(['.....kkkkk.....', '...kkWWWWwkk...', '..kWWwwwwwggk..', '.kWwwkkkkkwggk.', '.kWwkRrrrrkggk.', 'kWwkRWWrrrrkggk', 'kWwkrWrrrrrkgGk', 'kWwkrrrrrrdkgGk', 'kwwkrrrrrrdkgGk', 'kwwkrrrrrddkGGk', '.kwgkrrdddkGGk.', '.kwggkkkkkgGGk.', '..kggggggGGGk..', '...kkGGGGGkk...', '.....kkkkk.....']);
const rod = (w, n, a, b, c) => pix(Array(n).fill('k' + a + a + b.repeat(w - 5) + c + 'k')), RODD = rod(11, 80, 'N', 'n', 'k'), RODG = rod(8, 80, 'w', 'G', 'm');
const BOLT = ['..x', '.x.', 'xxx', '.x.', 'x..'], GL = { L: ['x..', 'x..', 'x..', 'x..', 'xxx'], I: ['x', 'x', 'x', 'x', 'x'], G: ['xxx', 'x..', 'x.x', 'x.x', 'xxx'], H: ['x.x', 'x.x', 'xxx', 'x.x', 'x.x'], T: ['xxx', '.x.', '.x.', '.x.', '.x.'], N: ['x..x', 'xx.x', 'x.xx', 'x..x', 'x..x'], '-': ['..', '..', 'xx', '..', '..'], V: ['x...x', 'x...x', '.x.x.', '.x.x.', '..x..'] }, NAME = [...'LIGHTNING-V'].map(k => GL[k]);
const PICK = pix(['kkk......', 'kppkk....', 'kWpppkk..', 'kWpppppkk', 'kppppppsk', 'kpppppskk', 'kpppskk..', 'kpskk....', 'kkk......'], { ...PAL, s: '#d98a86' });
const NOTES = [['....x...', '....xx..', '....xxx.', '....x.xx', '....x..x', '....x...', '.xxxx...', 'xxxxx...', 'xxxxx...', '.xxx....'], ['..xxxxxx', '..xxxxxx', '..x....x', '..x....x', '..x....x', '..x....x', '.xx...xx', 'xxx..xxx', 'xxx..xxx', '.x....x.']].map(r => { const w = r[0].length + 2, h = r.length + 2, at = (x, y) => (r[y - 1] || '')[x - 1] === 'x', rows = []; for (let y = 0; y < h; y++) { let s = ''; for (let x = 0; x < w; x++) s += at(x, y) ? 'x' : at(x + 1, y) || at(x - 1, y) || at(x, y + 1) || at(x, y - 1) ? 'k' : '.'; rows.push(s); } return rows; });
export const LIGHT = { a: '#ffffff', b: '#f3aaa6', c: '#f25a55' }, RED = { a: '#d81b24', b: '#f0777a', c: '#f3aaa6' };
const notes = P => P.sheet ||= NOTES.map(r => pix(r, { x: P.a, k: INK })), calm = (x, t) => 5.5 * Math.sin(x * .33 - t * 4.2);

// Legs come in eleven pictures. For each: which one, and how far the hips drop from standing
const LEG = { stand: [0, 0], l1: [1, 0], l2: [2, 0], r1: [3, 0], r2: [4, 0], crouch: [5, -22], wide: [6, -8], lounge: [7, -62], sit: [8, -8], sitl: [9, -8], sitr: [10, -8] }, HIP = 84;
// where the eye is in each of the 15 head pictures (5 heights, 3 turns)
const EYE = [[27, 31, 16, 14], [30, 31, 16, 14], [32, 31, 16, 14], [27, 29, 16, 14], [30, 29, 16, 14], [32, 30, 16, 14], [27, 28, 16, 14], [30, 28, 16, 14], [32, 29, 16, 14], [27, 26, 16, 14], [30, 26, 16, 14], [33, 27, 14, 14], [27, 24, 16, 14], [30, 25, 16, 14], [33, 25, 16, 14]];
const REST = { x: 0, y: 0, rot: 0, dx: 0, dy: 0, lean: 0, hx: 0, hy: 0, tilt: 0 }, turnBy = (x, y, d) => { const c = Math.cos(d * D), s = Math.sin(d * D); return [c * x - s * y, s * x + c * y]; };
export class RobotHamza {
  constructor(assets, still = false, paint = RED) {
    this.paint = paint; this.A = assets; this.sig = this.was = calm; this.sweep = 99; this.still = still; this.t = 0; this.num = '#f6efec'; this.face = 1; this.turn = 0; this.deg = 20; this.vdeg = 0; this.aim = null; this.want = 20; this.kick = 0; this.vkick = 0; this.notes = []; this.shots = []; this.bits = []; this.n = 0; this.strum = null; this.queue = 0; this.late = 0; this.wave = 0; this.reach = 0;
    this.po = null; this.pt = 0; this.chest = true; this.hot = 0; this.U = { ...REST }; this.legs = 'stand'; this.focus = ''; this.spinning = 0; this.hold = null; this.calm = false; this.room = 145; this.tug = { u: 0, down: true }; this.lid = 0; this.back = false; this.palm = false; this.pick = true; this.pivot = [0, 0]; this.seat = 0; this.sat = null; this.rest = false; this.idle = 0; this.air = 0; this.top = 118; this.found = 9; this.lost = '';
    this.e = [-47, 84]; this.h = [-4, 82]; this.hd = 5; this.head = 7; this.blink = 2; this.buzz = 0; this.led = 0; this.squash = 0; this.S = 0; this.onhit = null; this.scr = canvas(SW, SH); this.spinA = 0; this.spinV = .6;
  }
  // point at a spot in stage space: art pixels from the feet, y up
  lookAt(x, y) { this.aim = [x, y]; }
  // what the chest shows between strums: (x, t) => height from -9 to 9, or a list of heights for two or three traces. The new one sweeps in from the left
  show(fn) { fn ||= calm; if (fn === this.sig) return; this.was = this.sig; this.sig = fn; this.sweep = this.still ? 99 : 0; }
  // a posture from poses.js, or null to stand normally. chest: may the posture draw on his chest too?
  pose(p, chest = true, again = false) { this.chest = chest; p ||= null; if (p !== this.po) { this.po = p; this.pt = 0; } else if (again && this.done) this.pt = 0; }
  get done() { return this.calm && this.po?.len > 0 && this.pt > this.po.len && !this.still; }
  // plays without firing
  riff() { this.notes.push({ ...RIFF[this.n++ % RIFF.length], t: 0 }); if (this.notes.length > 4) this.notes.shift(); this.buzz = 1; this.led = 1; this.spinV = 26; }
  // from his upper body to the stage, and back. Both before he is mirrored
  out(x, y) { const u = this.U, p = this.pivot; let q = turnBy(x, y - HIP, u.lean); q = turnBy(q[0] + u.dx - p[0], q[1] + HIP + u.dy - p[1], u.rot); return [q[0] + p[0] + u.x, q[1] + p[1] + u.y]; }
  loc(x, y) { const u = this.U, p = this.pivot; let q = turnBy(x - p[0] - u.x, y - p[1] - u.y, -u.rot); q = turnBy(q[0] + p[0] - u.dx, q[1] + p[1] - HIP - u.dy, -u.lean); return [q[0], q[1] + HIP]; }
  // which part of him is at this spot on the stage? pad: how much bigger to make the small parts, for fingers
  part(x, y, pad = 0) {
    x *= this.face; const [a, b] = this.loc(x, y), E = this.E(), [u, v] = turnBy(a - E[0], b - E[1], -this.deg), [ex, ey] = this.eyeAt(), z = pad, lx = x - this.U.x, ly = y - this.U.y, down = this.legs === 'lounge', sit = this.sits;
    if (Math.hypot(u, v) < 9 + z / 2) return 'motor'; if (u > 5 && u < 20 + z && v > -14 && v < 13) return 'board'; if (u > 0 && u < 118 && Math.abs(v) < (u < 50 ? 20 : 8 + z)) return 'guitar';
    if (Math.hypot(a - ex, b - ey) < 9 + z) return 'eye'; if (a > -36 && a < 15 && b > 94 - z && b < 108) return 'chip'; if (Math.abs(a) < 31 && b >= 108 && b < 140) return 'screen';
    if ((Math.abs(a) < 40 && b > 74 && b < 140) || (Math.abs(a) < 26 && b >= 140 && b < 182) || (a < -28 && a > -62 && b > 106 && b < 142)) return 'body';
    if (down) return lx > -8 && lx < 88 && ly > -2 && ly < 58 ? 'body' : ''; if (sit) return Math.abs(lx) < 40 && ly > 20 - z && ly < 50 ? 'boots' : Math.abs(lx) < 38 && ly >= 50 && ly < 84 ? 'knee' : Math.abs(lx) < 54 && ly > -2 && ly < 62 ? 'body' : ''; return Math.abs(lx) < 42 && ly > -4 && ly < 82 ? (ly < 23 + z ? 'boots' : ly < 58 ? 'knee' : 'body') : '';
  }
  get sits() { return this.legs.startsWith('sit'); }
  eyeAt() { const e = EYE[this.head % 15]; return [e[0] - 28 + this.U.hx, 176 + this.bob() - e[1] + this.U.hy]; }
  fire() { this.queue = Math.min(2, this.queue + 1); this.late = 0; this.wave = 0; }
  hello() { this.wave = 2.2; }
  get busy() { return !!this.strum || this.wave > 0; }
  tip(deg = this.deg) { const e = this.E(deg), q = this.out(e[0] + Math.cos(deg * D) * NECK, e[1] + Math.sin(deg * D) * NECK); return [q[0] * this.face, q[1]]; }
  E(deg = this.deg) { const e = elbow(deg); return [e[0], e[1] + this.bob()]; }
  bob() { return this.still ? 0 : (this.squash > 0 ? 0 : Math.sin(this.t * 3.4) > 0 ? 1 : 0); }
  solve(x, y) { [x, y] = this.loc(x, y); let g = this.deg; for (let i = 0; i < 6; i++) { const e = elbow(g); g = clamp(Math.atan2(y - e[1], x - e[0]) / D, -90, 118); if (x < e[0] - 30 && y < e[1]) g = -90; } return g; }
  pluck() {
    const s = this.strum, r = RIFF[this.n % RIFF.length]; s.done = true; this.notes.push({ ...r, t: 0 }); if (this.notes.length > 4) this.notes.shift(); this.buzz = 1; this.led = 1; this.spinV = 26; this.vkick += 230; this.vdeg += 95; this.squash = .09;
    const a = this.tip(), g = (this.deg + this.U.lean + this.U.rot) * D, x = s.to ? s.to[0] - a[0] : 0, y = s.to ? s.to[1] - a[1] : 0, L = Math.hypot(x, y); let dx = Math.cos(g) * this.face, dy = Math.sin(g), far = s.to ? Math.max(24, x * dx + y * dy) : 90;
    if (L > 24 && x * dx + y * dy > L * .9) { dx = x / L; dy = y / L; far = L; }       // pointing nearly there: the shot goes exactly there
    this.shots.push({ t: -.05, a, dx, dy, len: far, v: Math.max(560 * (this.quick || 1), far * 2.4), k: r.k, amp: r.a * .55, p: r.p, n: this.n }); this.n++;
  }
  step(dt) {
    this.t += dt; this.spinV += ((this.still ? 0 : .6) - this.spinV) * Math.min(1, dt * 1.6); this.spinA += this.spinV * dt; const k = v => 1 - Math.exp(-v * dt);
    // which way he faces and where he aims
    if (this.aim) { const [x, y] = this.aim; if (!this.turn && x * this.face < -9) { this.turn = .0001; } this.want = this.solve(x * this.face, y); } if (!this.hot) this.want = Math.min(this.want, this.top); const held = this.hold != null; if (held) this.want = this.hold;       // held: a posture has the guitar
    if (this.turn) { const was = this.turn; this.turn += dt / .2; if (was < .5 && this.turn >= .5) { this.face = -this.face; if (this.aim) this.want = this.solve(this.aim[0] * this.face, this.aim[1]); this.deg = mix(this.deg, this.want, .5); } if (this.turn >= 1) this.turn = 0; }
    { const snap = this.queue && this.hot ? 3 : 1; this.vdeg += ((this.want - this.deg) * 260 * snap - this.vdeg * 25 * Math.sqrt(snap)) * dt; } this.deg += this.vdeg * dt; this.vkick += (-this.kick * 1500 - this.vkick * 50) * dt; this.kick += this.vkick * dt;
    this.found = this.focus === this.lost ? this.found + dt : 0; this.lost = this.focus; this.buzz = Math.max(this.focus === 'guitar' && !this.still ? .4 : 0, this.buzz - dt / .55);       // the strings shimmer while the mouse is on them
    this.led = Math.max(0, this.led - dt / .35); this.squash = Math.max(0, this.squash - dt); this.wave = Math.max(0, this.wave - dt);
    this.sweep += dt * 130; for (const n of this.notes) n.t += dt; this.notes = this.notes.filter(n => n.t < 2.6);
    // his posture. Firing at something interrupts it
    const p = { legs: 'stand', ...REST, pivot: [0, 0], lid: 0, k: 13, spin: 0, look: null, arm: null, sp: 13, open: false, pick: true, back: false, g: null }, U = this.U; this.hot = this.queue || this.strum ? .45 : Math.max(0, this.hot - dt);
    if (this.po) { this.pt += dt; if (this.hot && !this.po.keep) this.pt = 0; this.po.fn(p, this.still ? this.po.at ?? 1 : this.pt, this); if (this.hot) { p.arm = p.g = p.look = null; p.spin = 0; p.back = false; p.lid = 0; if (!this.po.keep) { p.rot *= .3; p.y = Math.max(0, p.y); } } }
    if (this.po?.seat) this.sat = this.po.seat; this.seat = clamp(this.seat + (this.po?.seat ? dt : -dt) / (this.still ? .001 : .17), 0, 1); this.idle = this.rest ? this.idle + dt : 0;       // what he sits on comes up through the floor, and goes back down when he gets up
    { const K = this.still ? 1 : k(p.k); for (const n in REST) U[n] += ((n === 'dy' ? p.dy + LEG[p.legs][1] : p[n]) - U[n]) * K; } this.legs = p.legs; this.pivot = p.pivot; this.spinning = p.spin; this.lid = p.lid; this.back = p.back; this.pick = p.pick; this.palm = p.open && !!p.arm; this.hold = p.g;
    // the strumming arm: rests at the belt, reaches over, sweeps the strings, comes back. near: when he sits he's by the edge of the window, so he waves with his arm in
    if (this.queue) { this.late += dt; if (!this.turn && (!held && Math.abs(this.want - this.deg) < 5 || this.late > .5) && (!this.strum || this.strum.t > .2)) { this.queue--; this.strum = { t: this.reach > .6 ? .06 : 0, dir: this.strum ? -this.strum.dir : 1, done: false, to: this.aim && [...this.aim] }; } }
    const E = this.E(), g = this.deg * D, c = Math.cos(g), s = Math.sin(g), on = (u, v) => [E[0] + c * u + s * v, E[1] + s * u - c * v]; let e = [-47, 84], h = [-5, 82], hd = 8, sp = 13;
    if (this.strum) {
      const q = this.strum; q.t += dt; const w = q.t < .08 ? -13 * q.dir : q.t < .18 ? mix(-13, 13, (q.t - .08) / .1) * q.dir : 13 * q.dir; h = on(29, w); e = [mix(-20, -8, clamp(this.deg / 90, 0, 1)), 82 + clamp(this.deg, -60, 0) * .12]; sp = q.t < .08 ? 40 : 80; hd = this.armDeg(e, h) + (q.t < .08 ? 26 : mix(26, -28, clamp((q.t - .08) / .1, 0, 1))) * q.dir * (this.deg > 45 ? -1 : 1);
      if (!q.done && q.t >= .13) this.pluck(); if (q.t > .36 && !this.queue) this.strum = null; this.reach = 1;
    } else { this.reach = Math.max(0, this.reach - dt * 5); if (this.wave > 0) { const w = Math.sin(this.t * 9), near = this.sits; e = near ? [-54, 104] : [-58, 96]; h = near ? [-44 - 5 * w, 156] : [-62 - 3 * w, 139]; hd = 94 + 15 * w; sp = 11; } else if (p.arm) { const a = p.arm; e = [a[0], a[1]]; h = [a[2], a[3]]; hd = a[4] ?? this.armDeg(e, h); sp = p.sp; } }
    const m = k(sp); for (const i of [0, 1]) { this.e[i] += (e[i] - this.e[i]) * k(sp * .8); this.h[i] += (h[i] - this.h[i]) * m; } this.hd += (hd - this.hd) * k(sp * .7);
    // the head follows what he aims at
    const see = this.aim ? this.loc(this.aim[0] * this.face, this.aim[1]) : [90, 150], hx = see[0], hy = see[1] - 150, l = Math.max(60, Math.hypot(hx, hy)), row = clamp(R(2 - hy / l * 2.4), 0, 4), yaw = this.wave > 0 ? 0 : clamp(R(hx / l * 2), 0, 2); this.blink -= dt; if (this.blink < -.12) this.blink = 1.6 + (Math.sin(this.t * 7.7) + 1) * 1.6; this.head = (p.look && this.wave <= 0 ? (4 - p.look[1]) * 3 + p.look[0] : (4 - row) * 3 + yaw) + (this.blink < 0 || this.lid >= 1 ? 15 : 0);
    // shots and sparks
    for (const o of this.shots) { o.t += dt; const d = o.t * o.v; if (!o.hit && d >= o.len) { o.hit = true; const x = o.a[0] + o.dx * o.len, y = o.a[1] + o.dy * o.len; this.burst(x, y, o.n); this.onhit && this.onhit(x, y); } } this.shots = this.shots.filter(o => o.t * o.v < o.len + 50);
    for (const b of this.bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy -= 260 * dt; b.vx *= .985; } this.bits = this.bits.filter(b => b.t < b.life);
  }
  armDeg(e, h) { return Math.atan2(h[1] - e[1], h[0] - e[0]) / D; }
  burst(x, y, n) { this.bits.push({ ring: 1, x, y, vx: 0, vy: 0, t: 0, life: .3 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + n, v = 70 + 60 * ((i * 7 + n * 3) % 5) / 4; this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 40, t: 0, life: .35 + .25 * ((i * 5 + n) % 4) / 3, z: i % 3 ? 2 : 3, c: i % 3 }); } }
  // height of the trace at column x: the signal being shown, plus every note still ringing. A plucked string starts jagged and settles into a clean sine
  ring() { let r = 0; for (const n of this.notes) r += Math.exp(-n.t / .75) * (n.t < .04 ? n.t / .04 : 1); return Math.min(1, r); }
  base(x, i) { const v = (x < this.sweep ? this.sig : this.was)(x, this.still ? 0 : this.t); return Array.isArray(v) ? v[i] : i ? undefined : v; }
  trace(x) {
    let y = 0; for (const n of this.notes) { const f = Math.exp(-n.t / .75) * (n.t < .04 ? n.t / .04 : 1); let v = 0, z = 0; for (let i = 1; i < 8; i++) { const w = Math.sin(i * Math.PI * n.p) / (i * i); v += w * Math.exp(-(i - 1) * n.t * 1.7) * Math.cos(i * (n.k * (x - 27) - (5 + n.k * 7) * n.t)); z += Math.abs(w) * Math.exp(-(i - 1) * n.t * 1.7); } y += n.a * f * v / z * 1.1; }
    return y + this.base(x, 0) * (1 - .85 * this.ring());
  }
  sprites(S) { this.S = S; const kept = this.kept ||= new Map(), sets = kept.get(this.A) || kept.set(this.A, new Map()).get(this.A); if (sets.has(S)) { this.B = sets.get(S); return; } const l = { body: this.A.body, legs: this.A.legs, head: this.A.head, capl: this.A.capl, capr: this.A.capr, fore: this.A.fore, fist: this.A.fist, open: this.A.open, guitar: this.A.guitar, hub: HUB, rodd: RODD, rodg: RODG, pick: PICK }; this.B = Object.fromEntries(Object.entries(l).map(([k, v]) => [k, big(v, Math.min(S, Math.floor(16000 / v.width)))])); sets.set(S, this.B); }
  // turning parts: x, y is where the picture's own point ax, ay goes; deg is where its up side points
  spin(c, n, x, y, deg, ax, ay, fx = 1, h) { const i = this.B[n], S = this.S, w = i.width / S, H = h || i.height / S; c.save(); c.translate(x, -y); c.rotate((90 - deg) * D); c.scale(fx, 1); c.imageSmoothingEnabled = true; c.drawImage(i, 0, 0, w * S, H * S, -ax, -ay, w, H); c.restore(); }
  bar(c, n, a, b) { this.spin(c, n, a[0], a[1], this.armDeg(a, b), this.B[n].width / this.S / 2, Math.hypot(b[0] - a[0], b[1] - a[1]), 1, Math.hypot(b[0] - a[0], b[1] - a[1])); }
  scope() {
    const c = this.scr.getContext('2d'), at = x => this.face < 0 ? SW - 1 - x : x, f = (s, x, y, w, h) => { c.fillStyle = s; c.fillRect(x, y, w, h); }, up = v => clamp(MID - v * 1.18, 1.5, SH - 1.5); f('#2b0f15', 0, 0, SW, SH); for (let x = 3; x < SW; x += 8) f('#4d212a', x, 0, 1, SH); for (let y = 4; y < SH; y += 8) f('#4d212a', 0, y, SW, 1); f('#783d47', 27, 0, 1, SH); f('#783d47', 0, 12, SW, 1);
    const px = this.po?.chest && this.chest ? this.po.chest : this.sig.px; if (px && this.ring() < .3 && (this.sweep > SW || px !== this.sig.px)) { f('#2b0f15', 0, 0, SW, SH); px((s, x, y, w = 1, h = 1) => f(s, this.face < 0 ? SW - x - w : x, y, w, h), this.still ? this.po?.at ?? 3 : px === this.sig.px ? this.t : this.pt, this); return this.scr; }       // a picture instead of a trace
    if (this.ring() < .3) for (const i of [2, 1]) for (let x = 0; x < SW; x++) { const v = this.base(x, i); if (v === undefined) continue; const a = R(up(v)), b = R(up(this.base(x - 1, i) ?? v)); f(i > 1 ? '#f0777a' : '#f3aaa6', at(x), Math.min(a, b), 1, Math.abs(a - b) + 1); }
    const y = []; for (let x = -1; x <= SW; x++) y.push(up(this.trace(x)));
    for (const [s, e] of [['#c7292f', 2], ['#ffffff', 1]]) for (let x = 0; x < SW; x++) { const m = y[x + 1], a = (m + y[x]) / 2, b = (m + y[x + 2]) / 2, t = R(Math.min(m, a, b) - e), u = R(Math.max(m, a, b) + e); f(s, at(x), t, 1, Math.max(1, u - t)); }
    return this.scr;
  }
  // c: a 2d context. ox, oy: where the feet stand, in device pixels. S: device pixels per art pixel (whole number)
  draw(c, ox, oy, S) {
    if (S !== this.S) this.sprites(S); const p = this.turn, cs = Math.cos(this.spinning), sq = (p ? Math.max(.16, Math.abs(Math.cos(p * Math.PI))) : 1) * (Math.abs(cs) < .12 ? .12 * (Math.sign(cs) || 1) : cs), up = p ? R(Math.sin(p * Math.PI) * 7) : 0, bob = this.bob(), E = this.E(), U = this.U, po = this.po, t = this.still ? po?.at ?? 1 : this.pt, n = v => Math.abs(v) < .3 ? 0 : v;
    if (this.seat) { c.setTransform(S, 0, 0, S, ox, oy + this.air * S); c.save(); c.beginPath(); c.rect(-92, -200, 184, 200); c.clip(); this.sat(c, ease(this.seat), this); c.restore(); }
    c.setTransform(S * this.face, 0, 0, S, ox, oy - up * S); c.imageSmoothingEnabled = false; po?.under?.(c, t, this);
    c.save(); c.scale(sq, 1); const [px, py] = this.pivot; c.translate(px + R(U.x), -py - R(U.y)); c.rotate(-n(U.rot) * D); c.translate(-px, py); po?.behind?.(c, t, this);
    // legs: the feet stay where they are and the hips follow the body
    { const [i, drop] = LEG[this.legs], dy = U.dy - drop; c.save(); if (this.legs === 'lounge') c.translate(R(U.dx), -R(dy)); else { const h = 78 + drop; c.transform(1, 0, -n(U.dx) / h, 1 + (Math.abs(dy) < .5 ? 0 : dy / h), 0, 0); } this.cut(c, 'legs', i * 184, 0, 184, 92, -92, -92); c.restore(); }
    c.save(); c.translate(R(U.dx), -HIP - R(U.dy)); c.rotate(-n(U.lean) * D); c.translate(0, HIP);
    c.imageSmoothingEnabled = false; c.drawImage(this.scope(), -28, -136 - bob, SW, SH); this.cut(c, 'body', bob * 184, 0, 184, 176, -92, -176); this.chip(c, bob);
    if (this.back) this.free(c, bob);
    c.save(); c.translate(R(U.hx), -R(U.hy) - 138); c.rotate(-n(U.tilt) * D); c.translate(0, 138); this.cut(c, 'head', this.head * 58, 0, 58, 46, -28, -176 - bob);
    if (this.lid > 0 && this.lid < 1 && this.head < 15) { const y = EYE[this.head]; const h = R(y[1] - y[3] / 2 + y[3] * this.lid); this.cut(c, 'head', (this.head + 15) * 58, 0, 58, h, -28, -176 - bob); c.fillStyle = INK; c.fillRect(y[0] - 28 - y[2] / 2 + 1, -176 - bob + h, y[2] - 2, 1); }
    po?.face?.(c, t, this, EYE[this.head % 15][0] - 28, EYE[this.head % 15][1] - 176 - bob); c.restore();
    this.bar(c, 'rodd', [SHOULDER[0], SHOULDER[1] + bob], E); this.cut(c, 'capr', 0, 0, 34, 32, 116 - 92, 32 - 176 - bob);
    // guitar: the strings run along the aim and the elbow joint holds its end
    c.save(); c.translate(E[0], -E[1]); c.rotate(-this.deg * D); c.translate(-this.kick, 0); c.imageSmoothingEnabled = true; po?.strings?.(c, t, this); c.drawImage(this.B.guitar, -GU, -GV, 124, 50); c.imageSmoothingEnabled = false; this.strings(c); const F = this.focus, at = this.still ? 0 : Math.max(this.t % .7 > .5 ? 1 : 0, R(8 - this.found * 60));       // the corners close in on a part, then pulse
     if (F === 'board') this.mark(c, 3 - at, -15 - at, 19 + 2 * at, 31 + 2 * at); c.restore();
    this.motor(c, E); po?.held?.(c, t, this); if (!this.back) this.free(c, bob);
    if (F === 'chip') this.mark(c, -37 - at, -109 - bob - at, 53 + 2 * at, 18 + 2 * at); if (F === 'screen') this.mark(c, -34 - at, -142 - bob - at, 67 + 2 * at, 37 + 2 * at); if (F === 'motor') this.mark(c, R(E[0]) - 11 - at, -R(E[1]) - 11 - at, 22 + 2 * at, 22 + 2 * at); if (F === 'eye') { const [x, y] = this.eyeAt(); this.mark(c, R(x) - 12 - at, -R(y) - 12 - at, 24 + 2 * at, 24 + 2 * at); }
    c.restore(); if (F === 'boots') this.mark(c, -39 - at, (this.sits ? -51 : -27) - at, 78 + 2 * at, (this.sits ? 32 : 26) + 2 * at); if (F === 'knee') this.mark(c, -36 - at, (this.sits ? -82 : -62) - at, 72 + 2 * at, (this.sits ? 30 : 32) + 2 * at);
    po?.front?.(c, t, this); c.restore(); po?.over?.(c, t, this);
  }
  // four small corners around the part someone is pointing at
  mark(c, x, y, w, h) { const L = 5; for (const [f, o] of [[INK, 1], ['#ffffff', 0]]) { c.fillStyle = f; for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { c.fillRect((sx > 0 ? cx : cx - L) - o, (sy > 0 ? cy : cy - 2) - o, L + 2 * o, 2 + 2 * o); c.fillRect((sx > 0 ? cx : cx - 2) - o, (sy > 0 ? cy : cy - L) - o, 2 + 2 * o, L + 2 * o); } } }
  cut(c, n, sx, sy, sw, sh, dx, dy) { const S = this.B[n].width / this.A[n].width; c.imageSmoothingEnabled = true; c.drawImage(this.B[n], sx * S, sy * S, sw * S, sh * S, dx, dy, sw, sh); }
  // the other arm
  free(c, bob) {
    const s = [FREE[0], FREE[1] + bob], e = this.e, h = this.h, w = [h[0] - Math.cos(this.hd * D) * 6, h[1] - Math.sin(this.hd * D) * 6], f = this.armDeg(e, w), q = ((f % 360) + 540) % 360 - 180, open = (this.wave > 0 && this.h[1] > 104) || this.palm;
    this.bar(c, 'rodd', s, e); this.cut(c, 'capl', 0, 0, 38, 34, 32 - 92, 34 - 176 - bob); c.imageSmoothingEnabled = false; this.digits(c, bob); this.bar(c, 'rodg', e, w); this.spin(c, 'fore', e[0] - Math.cos(f * D) * 6, e[1] - Math.sin(f * D) * 6, f, 14, 44, q > -53 && q < 127 ? 1 : -1);
    if (!open && this.pick) this.spin(c, 'pick', h[0] + Math.cos(this.hd * D) * 5, h[1] + Math.sin(this.hd * D) * 5, this.hd + 90, 0, 4.5); if (open) this.spin(c, 'open', h[0], h[1], this.hd, 20, 24); else this.spin(c, 'fist', h[0], h[1], this.hd, 14, 18);
  }
  digits(c, bob) { c.save(); if (this.face < 0) { c.translate(-46.5, 0); c.scale(-1, 1); c.translate(46.5, 0); } c.fillStyle = this.num; for (const x of [-50, -46]) { c.fillRect(x, -130 - bob, 1, 3); c.fillRect(x + 2, -130 - bob, 1, 5); c.fillRect(x + 1, -128 - bob, 1, 1); } c.restore(); }
  strings(c) {
    const on = this.led > 0 || (!this.still && this.t % 1.6 < .8); c.fillStyle = on ? '#ffffff' : '#7d2a30'; c.fillRect(9, 4, 2, 2); if (this.led > .3) { c.fillStyle = '#f7827c'; c.fillRect(8, 4, 1, 2); c.fillRect(11, 4, 1, 2); c.fillRect(9, 3, 2, 1); c.fillRect(9, 6, 2, 1); }
    if (this.buzz <= 0) return; const b = this.buzz, run = (u, v, w, h, f) => { c.fillStyle = f; c.fillRect(u, v, w, h); };
    for (const v of [-3, -1, 1]) { let from = 19, y0 = null; for (let u = 19; u <= 89; u++) { const y = u < 89 ? v + R(Math.sin((u - 19) / 70 * Math.PI) * 2.3 * b * Math.sin(this.t * 95 + v * 1.9)) : null; if (y !== y0) { if (y0 !== null) run(from, y0, u - from, 1, b > .55 ? '#ffffff' : '#f3aaa6'); from = u; y0 = y; } } }
    const z = (1 - b) * .55 / .05; if (z < 1.7) { const u = 19 + z * 98, cut = (a, n, h, f) => { const x = Math.max(19, a), y = Math.min(90, a + n); if (y > x) run(x, -h / 2 - .5, y - x, h, f); }; cut(u - 26, 10, 3, '#f3aaa6'); cut(u - 16, 8, 5, '#ffc9c4'); cut(u - 8, 9, 7, '#ffffff'); }
  }
  // under the screen: the LIGHTNING-V chip. Turned back around when he faces left, so its name always reads the right way
  chip(c, bob) {
    c.save(); if (this.face < 0) { c.translate(-21, 0); c.scale(-1, 1); } const x = -34, y = -106 - bob; for (let i = 2; i < 46; i += 4) { c.fillStyle = INK; c.fillRect(x + i - 1, y + 9, 4, 2); c.fillStyle = '#edb347'; c.fillRect(x + i, y + 9, 2, 2); }
    c.fillStyle = INK; c.fillRect(x, y, 47, 9); c.fillStyle = '#5e2f36'; c.fillRect(x + 1, y + 1, 45, 1); let u = x + 2; for (const g of NAME) { c.fillStyle = g === BOLT ? '#edb347' : '#ffffff'; g.forEach((row, j) => [...row].forEach((k, i) => { if (k === 'x') c.fillRect(u + i, y + 3 + j, 1, 1); })); u += g[0].length + 1; } c.restore();
  }
  // his elbow is the brushless motor: twelve coils on the outside, ten magnets turning inside
  motor(c, E) {
    this.spin(c, 'hub', E[0], E[1], 90, 7.5, 7.5); c.save(); c.translate(E[0], -E[1]); c.rotate(this.spinA); for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#f6efec' : '#cf1820'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 4.6, i * Math.PI / 5, (i + 1) * Math.PI / 5); c.fill(); } c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 1.7, 0, 7); c.fill(); c.restore();
  }
  // shots and sparks, drawn apart so they can fly in front of whatever is on the page
  flying(c, ox, oy, S, P = this.paint) {
    c.setTransform(S, 0, 0, S, ox, oy); c.imageSmoothingEnabled = false;
    for (const o of this.shots) {
      const d = o.t * o.v; if (d < 0) continue; const nx = -o.dy, ny = o.dx, head = Math.min(d, o.len), dots = [];
      for (let i = 0; i < 58; i += .5) { const u = d - 5 - i; if (u < 0 || u > o.len) continue; const w = Math.sin(Math.min(1, i / 14) * 1.57) * (1 - i / 58) * o.amp * 1.5 * Math.sin(u * o.k * .62); dots.push([R(o.a[0] + o.dx * u + nx * w), R(-(o.a[1] + o.dy * u + ny * w)), i < 40 ? 2 : 1, i < 24 ? P.a : i < 42 ? P.b : P.c]); }
      c.fillStyle = INK; for (const [x, y, z] of dots) c.fillRect(x - 1, y - 1, z + 2, z + 2); for (const [x, y, z, f] of dots) { c.fillStyle = f; c.fillRect(x, y, z, z); }
      if (!o.hit) { const i = notes(P)[o.n % 2]; c.drawImage(i, R(o.a[0] + o.dx * head - i.width / 2), R(-(o.a[1] + o.dy * head) - i.height / 2)); }
      if (o.t < .07) { const r = o.t < .035 ? 5 : 9; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = o.a[0] + Math.cos(a) * r, y = -o.a[1] - Math.sin(a) * r; c.fillStyle = INK; c.fillRect(R(x) - 2, R(y) - 2, 5, 5); c.fillStyle = i % 2 ? P.b : P.a; c.fillRect(R(x) - 1, R(y) - 1, 3, 3); } }
    }
    for (const b of this.bits) { if (b.ring) { const r = 4 + b.t / b.life * 20, z = b.t < b.life * .6 ? 2 : 1; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; c.fillStyle = i % 2 ? P.a : P.b; c.fillRect(R(b.x + Math.cos(a) * r), R(-b.y + Math.sin(a) * r), z, z); } } else { const z = b.t > b.life * .7 ? 1 : b.z; c.fillStyle = INK; c.fillRect(R(b.x) - 1, R(-b.y) - 1, z + 2, z + 2); c.fillStyle = [P.a, '#ffffff', P.b][b.c]; c.fillRect(R(b.x), R(-b.y), z, z); } }
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
}
