// What RobotHamza's chest screen shows for each project. Every signal is (x, t) => height: x is the column (0 to 54), t is seconds, heights run from -9 to 9.
// A list means two or three traces: the first is white, the others are pink. They are drawings of the idea, not recordings, except that the motor uses the voltages we measured.
const T = Math.PI * 2, { sin, floor, abs, exp, max } = Math, frac = v => v - floor(v), dice = n => frac(sin(n * 127.1 + 3.7) * 43758.5453);
const square = v => frac(v) < .5 ? 1 : -1, tri = v => 1 - 4 * abs(frac(v) - .5), bump = (u, at, w) => exp(-(((u - at) / w) ** 2));
const beat = (p, a) => -1.5 + a * (1.2 * bump(p, .2, .05) - 2 * bump(p, .36, .022) + 9.5 * bump(p, .42, .024) - 5 * bump(p, .485, .024) + 2.6 * bump(p, .74, .075));
const voice = (x, s, f) => { const u = x + s, e = max(0, abs(sin(u * .085)) - .22) * (.75 + .45 * sin(u * .43)); return e * sin(u * f) * (.65 + .35 * dice(floor(u))); };
// The pattern detector's own rule: 1010 turns the light on, 0011 turns it off.
const BITS = [...'1010011010100011010001010011'].map(Number), LAMP = (() => { const out = []; let on = 0; for (let r = 0; r < 2; r++) BITS.forEach((_, i) => { const last = [3, 2, 1, 0].map(k => BITS[(i - k + BITS.length) % BITS.length]).join(''); if (last === '1010') on = 1; if (last === '0011') on = 0; out[i] = on; }); return out; })();
export const SIGNALS = {
  console: (x, t) => frac((x + floor(t * 15)) / [13, 10, 8, 6.5][floor(t * 5) % 4]) < .25 ? 7.5 : -5,                         // a Game Boy style pulse, running up a chord
  processor: (x, t) => { const s = x + floor(t * 18); return [-4.5 + (dice(floor(s / 6)) > .5 ? 3.5 : -3.5), 5.5 + 2.5 * square(s / 6)]; },       // data under a clock
  records: (x, t) => -8 + 2 * floor(frac((x + floor(t * 11)) / 36) * 9),                                                       // a counter climbing
  generator: (x, t) => { const p = (x - t * 9) / 14; return [6.5 * square(p), 7.5 * tri(p), 7.5 * sin(p * T)][floor(t / 1.5) % 3]; },               // square, triangle, sine
  motor: (x, t) => { const a = x * .32 - t * 3.4, v = p => 8 * p / .209; return [v(.022) * sin(a - T / 3), v(.189) * sin(a), v(.209) * sin(a + T / 3)]; }, // three phases, the middle one far too low, as measured
  flash: (x, t) => { const u = frac((x + t * 15) / 40), n = floor(u * 4); return n > 2 ? -6 : 6.5 * square(u * 4 * [2, 3, 4][n]); },               // right answer jingle: three rising tones
  bits: (x, t) => { const i = floor((x + floor(t * 11)) / 6) % BITS.length; return [LAMP[i] ? -2 : -8, BITS[i] ? 8 : 3]; },
  heart: (x, t) => beat(frac((x + t * 24) / 24), 1),
  sea: (x, t) => 4.2 * sin(x * .19 - t * 2) + 2.2 * sin(x * .46 + t * 1.4),
  saw: (x, t) => 7.5 - 15 * frac((x + t * 46) / 7.8),
  voice: (x, t) => 9 * voice(x, floor(t * 22), 2.1),
  voices: (x, t) => { const s = floor(t * 20); return [-4.5 + 4 * voice(x, s, 1.9), 5 + 3.5 * voice(x, s + 31, 2.3)]; },
  winder: (x, t) => 8 * tri((x - t * 7) / 32),
  dimmer: (x, t) => frac((x + floor(t * 9)) / 10) < .5 + .4 * sin(t * 1.3) ? 6.5 : -6.5,
  engine: (x, t) => { const u = frac((x + t * 30) / 15); return 8.5 * exp(-4.5 * u) * sin(u * 26) + (dice(floor(x + t * 30)) - .5) * 1.6; },
  drum: (x, t) => { const u = frac((x + t * 21) / 21), h = frac(u * 2 + .5); return 9 * exp(-5 * u) * sin(9 * (1 - exp(-3.2 * u)) * 4) + (h < .25 ? (dice(floor(x + t * 21)) - .5) * 5 : 0); },
  // the function generator's four stages, all drawn at the same volts per pixel: 21.56, 11.16, 5.45 and 11.35 V peak to peak, as measured on the board
  square: (x, t) => 9 * square((x - t * 9) / 18),
  triangle: (x, t) => 4.66 * tri((x - t * 9) / 18),
  sine: (x, t) => 2.28 * sin((x - t * 9) / 18 * T),
  amplified: (x, t) => 4.74 * sin((x - t * 9) / 18 * T),
  slow: (x, t) => 9 * square((x - t * 9) / 24),
  fast: x => x % 2 ? 7 : -7,                                 // 9,400 Hz on the same time scale: too many waves to tell apart
  // the console's sound, before (blocks thrown away, so there are gaps) and after
  crackle: (x, t) => { const s = x + floor(t * 15); return dice(floor(s / 5)) > .62 ? 0 : (frac(s / 9) < .4 ? 7.5 : -5) + (dice(s) > .85 ? 4 : 0); },
  clean: (x, t) => frac((x + floor(t * 15)) / 9) < .4 ? 7.5 : -5,
  // the motor's three phases on their own, to the same scale, as measured
  phaseA: (x, t) => 8 * .189 / .209 * sin(x * .32 - t * 3.4), phaseB: (x, t) => 8 * .022 / .209 * sin(x * .32 - t * 3.4), phaseC: (x, t) => 8 * sin(x * .32 - t * 3.4),
  // LIGHTNING-V. px draws a picture on the screen instead of a trace. The speeds keep the real ratio, 119 to 1
  snake: Object.assign(() => 0, { px: snake() }), alone: Object.assign(() => 0, { px: digitsRead(.5) }), faster: Object.assign(() => 0, { px: digitsRead(.5 * 119) }),
};
function digitsRead(rate) { let t0 = -9, last = -9; return (f, t) => { if (t - last > .3) t0 = t; last = t; const n = floor((t - t0) * rate) % (17 * 7 + 60); for (let i = 0; i < Math.min(n, 119); i++) f(i % 9 ? '#ffffff' : '#f0777a', 2 + (i % 17) * 3, 2 + floor(i / 17) * 3, 2, 2); }; }
// Snake that plays itself: it follows one loop through all 16 x 7 squares, so it can never bite its tail
function snake() {
  const loop = [], ALL = 112; for (let y = 0; y < 7; y++) loop.push([0, 6 - y]); for (let x = 1; x < 16; x++) for (let k = 0; k < 6; k++) loop.push([x, x % 2 ? k : 5 - k]); for (let x = 15; x > 0; x--) loop.push([x, 6]);
  let head = 0, len = 5, apple = 30, last = 0, n = 1;
  return (f, t) => {
    if (Math.abs(t - last) > .5) last = t; while (t - last > .06) { last += .06; head = (head + 1) % ALL; if (head === apple) { len = len > 60 ? 5 : len + 4; apple = (head + 8 + floor(dice(n++) * (ALL - 10 - len))) % ALL; } }
    const at = i => loop[(i + ALL) % ALL]; f('#c7292f', 2, 1, 51, 23); f('#2b0f15', 3, 2, 49, 21); const [ax, ay] = at(apple); f('#f0777a', 4 + ax * 3, 2 + ay * 3, 2, 2);
    for (let i = 0; i < len; i++) { const [x, y] = at(head - i), [u, v] = at(head - i - 1); f('#ffffff', 4 + x * 3, 2 + y * 3, 2, 2); if (i < len - 1) f('#ffffff', 4 + Math.min(x, u) * 3 + (u !== x ? 2 : 0), 2 + Math.min(y, v) * 3 + (v !== y ? 2 : 0), u !== x ? 1 : 2, v !== y ? 1 : 2); }
  };
}
// is the pattern detector's light on, t seconds in? Read at the middle of his chest
export const lampOn = t => LAMP[floor((27 + floor(t * 11)) / 6) % BITS.length];
