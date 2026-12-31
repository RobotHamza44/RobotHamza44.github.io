// Block lettering, shared with the game version.
export const INK = '#2a0b0e', RED = '#c8141b', PINK = '#f3aaa6', WHITE = '#fff';
export const SHAPES = { T: [[0, 0], [1, 0], [2, 0], [1, 1]], J: [[0, 0], [1, 0], [2, 0], [2, 1]], L: [[0, 0], [1, 0], [2, 0], [0, 1]], O: [[0, 0], [1, 0], [0, 1], [1, 1]], S: [[1, 0], [2, 0], [0, 1], [1, 1]], Z: [[0, 0], [1, 0], [1, 1], [2, 1]], I: [[0, 0], [1, 0], [2, 0], [3, 0]], V: [[0, 0], [0, 1], [0, 2], [0, 3]] };
const KINDS = 'TJLOSZI';
export const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const norm = c => { const x = Math.min(...c.map(a => a[0])), y = Math.min(...c.map(a => a[1])); return c.map(([a, b]) => [a - x, b - y]); };
const rot = c => norm(c.map(([x, y]) => [-y, x]));
const ORIENT = [...KINDS].flatMap((k, i) => { const out = [], seen = new Set(); let c = SHAPES[k]; for (let r = 0; r < 4; r++, c = rot(c)) { const s = [...c].sort((a, b) => a[1] - b[1] || a[0] - b[0]), id = s.join(); if (!seen.has(id)) { seen.add(id); out.push({ i, cells: s }); } } return out; });

// Pixel lettering sampled from the page font, so letters inside cells stay sharp.
const glyphs = {};
function glyph(ch) {
  if (glyphs[ch]) return glyphs[ch];
  const c = document.createElement('canvas'); c.width = c.height = 80; const g = c.getContext('2d', { willReadFrequently: true });
  g.font = '80px "Press Start 2P"'; g.textBaseline = 'alphabetic'; g.fillText(ch, 0, 80);
  const d = g.getImageData(0, 0, 80, 80).data, out = [];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (d[((y * 10 + 5) * 80 + x * 10 + 5) * 4 + 3] > 127) out.push([x, y]);
  return glyphs[ch] = out;
}
// One cell of a piece, u device pixels wide: one flat colour, dark outline round the piece, faint lines between its cells. Every edge lands on a whole pixel.
export function titleCell(g, x, y, u, t, ch, same) {
  const k = u / 20, R = Math.round, box = (c, a, b, w, h) => { const l = R(x * u + a * k), o = R(y * u + b * k); g.fillStyle = c; g.fillRect(l, o, R(x * u + (a + w) * k) - l, R(y * u + (b + h) * k) - o); }, c = [WHITE, PINK, RED][t % 3], line = [PINK, '#e88a86', '#e4555a'][t % 3];
  box(c, 0, 0, 20, 20); if (same(1, 0)) box(line, 19, 0, 1, 20); if (same(0, 1)) box(line, 0, 19, 20, 1);
  if (ch) for (const [a, b] of glyph(ch)) box(t % 3 === 2 ? WHITE : INK, 3 + a * 2, 3 + b * 2, 2, 2);
  if (!same(-1, 0)) box(INK, 0, 0, 1, 20); if (!same(1, 0)) box(INK, 19, 0, 1, 20); if (!same(0, -1)) box(INK, 0, 0, 20, 1); if (!same(0, 1)) box(INK, 0, 19, 20, 1);
}

// Cover a set of cells with tetrominoes. Tries to be exact, then falls back to smaller groups.
export function tile(cells, rand) {
  const key = (x, y) => y * 1000 + x, open = new Map(cells.map(c => [key(...c), c])), order = [...open.keys()].sort((a, b) => a - b), type = new Map(), id = new Map(); let budget = 6000;
  const near = (cs, t) => cs.some(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => type.get(key(x + a, y + b)) === t));
  const solve = () => {
    const first = order.find(k => !type.has(k)); if (first === undefined) return true; if (budget-- < 0) return false;
    const fx = first % 1000, fy = (first - fx) / 1000, tries = ORIENT.map(o => [rand(), o]).sort((a, b) => a[0] - b[0]);
    for (const [, o] of tries) {
      const [ax, ay] = o.cells[0], cs = o.cells.map(([x, y]) => [fx + x - ax, fy + y - ay]);
      if (!cs.every(([x, y]) => open.has(key(x, y)) && !type.has(key(x, y)))) continue;
      if (near(cs, o.i) && budget > 3000) continue;
      cs.forEach(c => { type.set(key(...c), o.i); id.set(key(...c), first); }); if (solve()) return true; cs.forEach(c => type.delete(key(...c)));
    }
    return false;
  };
  if (cells.length % 4 || !solve()) for (const k of order) if (!type.has(k)) {
    const t = rand() * 7 | 0; let cur = k; for (let n = 0; n < 4 && open.has(cur) && !type.has(cur); n++) { type.set(cur, t); id.set(cur, k); cur += rand() < .5 && open.has(cur + 1) && !type.has(cur + 1) ? 1 : 1000; }
  }
  return cells.map(([x, y]) => [x, y, type.get(key(x, y)), id.get(key(x, y))]);
}

