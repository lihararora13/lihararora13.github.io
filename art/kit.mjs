// The drawing kit behind every picture on the site: flat inks, no outlines, and a paper grain laid on at the end.
// Ported from art/print.py, which drew the bowl and the region cards.
import sharp from 'sharp';
export const C = { ink: '#103e30', pine: '#086443', leaf: '#389047', mint: '#70ac4a', lime: '#c5d943', ivory: '#fff8e7', cream: '#fcf8ed', gold: '#ffbc36', sun: '#ffcd51', red: '#ed4826', rust: '#b72e1a', coral: '#fa7954', sky: '#8dcfc2', lake: '#348c86', teal: '#136566', blue: '#295985', sea: '#6099c2', pink: '#ffad99', rose: '#f47f77', sand: '#fff0be', brick: '#ce613c', brown: '#8a4320' };
let out = [], seed = 1;
export const sow = (s) => { seed = typeof s === 'number' ? s : [...s].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619), 2166136261) >>> 0; };
export const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const rand = (a, b) => a + (b - a) * rnd(), pick = (l) => l[Math.floor(rnd() * l.length)];
const f = (x) => +(+x).toFixed(2);
export const emit = (s) => { out.push(s); };
export const path = (d, c, st = 'none', w = 1, more = '') => emit(`<path fill="${c}" stroke="${st}" stroke-width="${w}" d="${d}" ${more}/>`);
export const line = (d, c = C.ink, w = 1, more = '') => path(d, 'none', c, w, more);
export const oval = (x, y, a, b, c, rot = 0) => emit(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${c}"${rot ? ` transform="rotate(${f(rot)} ${f(x)} ${f(y)})"` : ''}/>`);
export const rect = (x, y, w, h, c, r = 0) => emit(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}"${r ? ` rx="${r}"` : ''}/>`);
export const group = (x, y, s = 1, r = 0, flip = 1, draw) => { emit(`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${f(s * flip)} ${f(s)})">`); draw?.(); if (draw) end(); };
export const end = () => emit('</g>');
let clips = 0;
export const clip = (d, draw) => { const id = `c${++clips}`; emit(`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`); draw(); end(); };
/** Everything drawn by `draw`, as markup. */
export const sheet = (draw) => { const keep = out; out = []; draw(); const s = out.join(''); out = keep; return s; };

const normal = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.28318 * rnd());
/** Paper tooth, scattered ink and uneven coverage, the same as the first prints. One sheet of paper per size, used again and again. */
const sheets = new Map(), paper = (W, H) => { const key = `${W}x${H}`; if (!sheets.has(key)) sheets.set(key, (async () => {
  sow(41); const cw = Math.ceil(W / 5), ch = Math.ceil(H / 5), soft = Buffer.alloc(cw * ch); for (let i = 0; i < soft.length; i++) soft[i] = Math.max(0, Math.min(255, 128 + normal() * 25)); const table = Float32Array.from({ length: 65536 }, normal), g = new Float32Array(W * H);
  for (let i = 0; i < g.length; i++) { let v = table[(rnd() * 65536) | 0] * 12; const r = rnd(); if (r < 0.04) v -= 32 * Math.log(1 - rnd()); else if (r < 0.066) v += 28 * Math.log(1 - rnd()); g[i] = v; }
  const wide = await sharp(soft, { raw: { width: cw, height: ch, channels: 1 } }).resize(W, H, { fit: 'fill', kernel: 'cubic' }).toColourspace('b-w').raw().toBuffer(); for (let i = 0; i < g.length; i++) g[i] += (wide[i] - 128) / 5; return g; })()); return sheets.get(key); };
export async function print(svg, w, h, scale, k = 1) {
  const { data, info } = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke-linecap="round" stroke-linejoin="round">${svg}</svg>`), { density: 72 * scale, limitInputPixels: false }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (k) { const g = await paper(info.width, info.height); for (let i = 0, p = 0; i < g.length; i++, p += 4) { if (!data[p + 3]) continue; const v = g[i] * k; data[p] = Math.max(0, Math.min(255, data[p] + v)); data[p + 1] = Math.max(0, Math.min(255, data[p + 1] + v)); data[p + 2] = Math.max(0, Math.min(255, data[p + 2] + v)); } }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
}

/* ---- the parts the first pictures were made of ---- */
export const clouds = (x, y, s, c = C.ivory) => group(x, y, s, 0, 1, () => { path('M0 0Q3 -5 28 -6Q34 -16 48 -12Q68 -48 90 -15Q108 -20 113 -6L151 -3L144 0Z', c); oval(92, 5, 35, 1.2, c); });
export const birds = (x, y, s = 1, c = C.ink) => { for (const [dx, dy, z] of [[0, 0, 1], [26, -12, 0.8], [38, 6, 0.57]]) group(x + dx * s, y + dy * s, s * z, -8, 1, () => path('M0 0Q9 -3 13 4Q18 -4 30 -3Q20 -1 13 9Q8 2 0 0Z', c)); };
export function skyline(x, y, w, h, c, windows = 0, wide = [8, 23]) { let a = x; while (a < x + w) { const b = (rand(...wide) * h) / 82, t = rand(0.3, 1) * h; rect(a, y - t, b, t + 1, c); if (rnd() < 0.45) rect(a + b * 0.28, y - t - 5, b * 0.6, 6, c); if (windows) for (let j = 0; j < Math.floor(b / 5); j++) for (let z = 0; z < Math.floor(t / 7); z++) if (rnd() < 0.42) rect(a + 2 + 5 * j, y - t + 3 + z * 7, 1.8, 3, windows); a += b - 0.3; } }
export const empire = (x, y, s, c, lit = C.sky) => group(x, y, s, 0, 1, () => { path('M-24 0V-86H-18V-107H-14V-148H-10V-158H-6V-167H-3L0 -204L3 -167H6V-158H10V-148H14V-107H18V-86H24V0Z', c); for (const a of [-9, -5, 2, 6]) rect(a, -144, 1.3, 132, lit); });
export const eiffel = (x, y, s, c, band = c) => group(x, y, s, 0, 1, () => { for (const k of [-1, 1]) group(0, 0, 1, 0, k, () => { path('M0 -211L3 -194L6 -192V-184H4Q8 -69 63 0H45Q22 -43 12 -81L0 -148Z', c); line('M0 -130Q6 -52 40 -2M0 -146V-224', c, 2); for (let i = 0; i < 7; i++) { const dy = -124 + i * 15, dx = 4 + i * i * 0.55; line(`M${dx} ${dy}l12 12m-2 -12l-6 12`, c, 1.7); } }); path('M-45 -3Q-33 -34 0 -34Q32 -34 45 -3L35 -43H-35Z', c); for (const [yy, w] of [[-78, 22], [-44, 37], [-189, 6]]) rect(-w, yy, w * 2, 5, band); });
export const pagoda = (x, y, s, c, roof) => group(x, y, s, 0, 1, () => { line('M0 -130V-198', roof, 2); for (let i = 0; i < 6; i++) oval(0, -168 - 3 * i, 4 - i * 0.45, 1.1, roof); for (let i = 0; i < 5; i++) group(0, -132 + i * 27, 0.72 + i * 0.095, 0, 1, () => { rect(-30, 0, 60, 35, c); rect(-27, 7, 54, 11, C.ivory); for (let j = -26; j < 28; j += 6) rect(j, 6, 3, 19, c); path('M-55 -6Q-31 -3 0 -35Q27 -6 55 -6Q41 6 0 4Q-48 7 -55 -6Z', roof); line('M-51 -6Q-37 -5 0 -29Q30 -6 51 -6', C.ivory, 1.4); rect(-40, 3, 80, 3, c); }); });
export const palm = (x, y, s, r = 0, c = C.ink) => group(x, y, s, r, 1, () => { path('M-6 1Q7 -60 0 -122Q9 -91 6 1Z', c); for (const a of [-135, -97, -61, -18, 35, 78, 121]) group(1, -118, rand(0.66, 1), a, 1, () => path('M0 1Q-26 -56 24 -74Q12 -64 10 -53L5 -52L9 -50L4 -39L-2 -37L4 -36L2 -25L-4 -24L2 -21Z', c)); });
export const frond = (x, y, s, r, c = C.leaf, vein = C.lime) => group(x, y, s, r, 1, () => { path('M0 0Q-10 -19 -16 -22Q-34 -39 -20 -59L-25 -75Q-19 -98 -3 -114Q13 -101 21 -77L17 -71L25 -62Q31 -19 0 0Z', c); line('M0 -1Q-5 -60 -2 -101', vein, 1.7); for (let i = 0; i < 4; i++) { const y = -22 - i * 16; line(`M-3 ${y}l18 -18 M-3 ${y - 4}l-14 -13`, vein, 1.5); } });
export const lemon = (x, y, s, r = 0, c = C.gold, flesh = C.sun) => group(x, y, s, r, 1, () => { oval(0, 0, 52, 52, c); oval(0, 0, 47, 47, C.ivory); for (let a = 0; a < 360; a += 40) group(0, 0, 1, a, 1, () => { path('M0 -6L-12 -40Q-3 -46 13 -40Z', flesh); line('M1 -33L-1 -15', c, 2); }); });
export const tomato = (x, y, s, r = 0) => group(x, y, s, r, 1, () => { oval(0, 0, 43, 39, C.rust); oval(-2, -3, 41, 37, C.red); for (let a = 0; a < 360; a += 120) group(-2, -3, 1, a, 1, () => { path('M-24 -15Q0 -42 24 -15Q18 -6 -22 -7Z', C.rust); for (let j = 0; j < 5; j++) oval(-15 + j * 7, -12 - rand(1, 7), 1.8, 3, C.sun, j * 15); }); path('M-4 -3L-16 -23L-1 -9L18 -21L8 -4L15 20L-3 5L-25 12Z', C.coral); });
export const star = (x, y, s, c = C.red) => group(x, y, s, 0, 1, () => path('M0 -14Q0 0 10 0Q0 1 0 14Q0 1 -10 0Q0 0 0 -14Z', c));
export const bushes = (x, y, k, s, c) => { for (let i = 0; i < k; i++) oval(x + rand(-s * 2, s * 2), y + rand(-s, s), rand(0.5, 1.2) * s, rand(0.4, 1.4) * s, c); };
export const river = (y, c, light, w = 400, h = 246, n = 66) => { rect(0, y, w, h - y, c); for (let i = 0; i < n; i++) oval(rand(0, w + 10), rand(y, h), rand(2, 31), rand(0.7, 1.8), light); };
export const house = (x, y, w, h, c, roof, win = C.ink) => { rect(x, y - h, w, h, c); path(`M${x - 4} ${y - h}l${w / 2 + 4} -17L${x + w + 4} ${y - h}Z`, roof); for (let j = 0; j < Math.floor(h / 16); j++) for (let k = 0; k < Math.floor(w / 10); k++) rect(x + 4 + k * 10, y - h + 5 + j * 16, 4, 8, win); };
export const boat = (x, y, s, c) => group(x, y, s, 0, 1, () => path('M0 0H32L25 6H5ZM6 -3L17 -35V-3ZM20 -28L29 -3H20Z', c));
export const pines = (x, y, s, c) => group(x, y, s, 0, 1, () => { path('M0 -46L12 -28H6L16 -14H8L20 0H-20L-8 -14H-16L-6 -28H-12Z', c); rect(-2.5, 0, 5, 7, c); });
export const peak = (x, y, w, h, c, dark, cap = C.ivory) => group(x, y, 1, 0, 1, () => { path(`M${-w} 0L${-w * 0.12} ${-h}L${w * 0.06} ${-h * 0.98}L${w} 0Z`, c); path(`M${w * 0.06} ${-h * 0.98}L${w} 0H${w * 0.1}L${w * 0.22} ${-h * 0.45}Z`, dark); if (cap) path(`M${-w * 0.42} ${-h * 0.66}L${-w * 0.12} ${-h}L${w * 0.06} ${-h * 0.98}L${w * 0.38} ${-h * 0.65}L${w * 0.2} ${-h * 0.73}L${w * 0.1} ${-h * 0.58}L${-w * 0.06} ${-h * 0.74}L${-w * 0.2} ${-h * 0.56}L${-w * 0.27} ${-h * 0.7}Z`, cap); });
export const plane = (x, y, s, r, c = C.ink) => group(x, y, s, r, 1, () => path('M-36 1L-47 -15L-40 -15L-26 -5H-6L-21 -34L-10 -34L13 -6L36 -6Q52 -4 51 1Q46 7 32 7L11 6L-14 32H-23L-7 5L-29 5L-41 9L-46 8Z', c));
export const cactus = (x, y, s, c = C.pine, v = C.mint) => group(x, y, s, 0, 1, () => { path('M-9 0V-78Q-9 -90 0 -90Q9 -90 9 -78V-34H20Q23 -34 23 -38V-56Q23 -63 29 -63Q36 -63 36 -56V-34Q36 -21 24 -21H9V0Z', c); path('M-9 -26H-22Q-35 -26 -35 -40V-52Q-35 -59 -29 -59Q-22 -59 -22 -52V-42Q-22 -39 -19 -39H-9Z', c); line('M-3 -6V-80M3 -6V-80M29 -30V-56M-29 -36V-52', v, 1.4); });
/** Soft lines rising off something hot. */
export const steam = (x, y, s, c = C.ivory) => { for (const [dx, k] of [[-34, 0.85], [0, 1.1], [32, 0.8]]) group(x + dx * s, y, s * k, 0, 1, () => path('M0 0Q-20 -22 -2 -44T0 -92Q20 -66 6 -44T4 0Z', c, 'none', 1, 'opacity=".8"')); };
