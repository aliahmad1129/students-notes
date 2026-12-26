// Pure functions behind the interactive tools. Tested in scripts/logic.test.mjs
export function schedule(procs, alg, q = 4) {
  const P = procs.map((p, i) => ({ ...p, i, r: p.b })), seg = [], done = {};
  let t = 0;
  const run = (p, d) => { const l = seg.at(-1); if (l && l.n === p.n && l.e === t) l.e += d; else seg.push({ n: p.n, i: p.i, s: t, e: t + d }); t += d; p.r -= d; if (!p.r) done[p.n] = t; };
  const idle = () => { const nx = Math.min(...P.filter((p) => p.r).map((p) => p.a)); seg.push({ n: 'idle', s: t, e: nx }); t = nx; };
  if (alg === 'RR') {
    const Q = [], seen = new Set(), arrive = () => P.filter((p) => p.a <= t && !seen.has(p.i)).sort((x, y) => x.a - y.a || x.i - y.i).forEach((p) => { seen.add(p.i); Q.push(p); });
    arrive();
    while (P.some((p) => p.r)) { if (!Q.length) { idle(); arrive(); continue; } const p = Q.shift(); run(p, Math.min(q, p.r)); arrive(); if (p.r) Q.push(p); }
  } else {
    while (P.some((p) => p.r)) {
      const R = P.filter((p) => p.r && p.a <= t); if (!R.length) { idle(); continue; }
      const by = alg === 'FCFS' ? (x, y) => x.a - y.a || x.i - y.i : (x, y) => x.r - y.r || x.a - y.a || x.i - y.i, p = R.sort(by)[0];
      if (alg === 'SRTF') { const nx = Math.min(...P.filter((x) => x.r && x.a > t).map((x) => x.a)); run(p, Math.min(p.r, nx - t)); } else run(p, p.r);
    }
  }
  const stats = P.map((p) => ({ n: p.n, c: done[p.n], t: done[p.n] - p.a, w: done[p.n] - p.a - p.b }));
  return { seg, stats, avg: stats.reduce((a, s) => a + s.w, 0) / stats.length };
}
export function paging(ref, n, alg) {
  const f = Array(n).fill(null), load = Array(n).fill(-1), use = Array(n).fill(-1);
  return ref.map((p, i) => {
    let j = f.indexOf(p), fault = j < 0, out = null;
    if (fault) {
      j = f.indexOf(null);
      if (j < 0) { const v = alg === 'FIFO' ? load : alg === 'LRU' ? use : f.map((x) => { const k = ref.indexOf(x, i + 1); return k < 0 ? -1e6 + load[f.indexOf(x)] : -k; }); j = v.indexOf(Math.min(...v)); out = f[j]; }
      f[j] = p; load[j] = i;
    }
    use[j] = i;
    return { p, f: [...f], fault, slot: j, out };
  });
}
export function disk(q, head, alg, up = true, max = 199) {
  const hi = q.filter((x) => x >= head).sort((a, b) => a - b), lo = q.filter((x) => x < head).sort((a, b) => b - a), a = up ? hi : lo, b = up ? lo : hi, end = up ? max : 0, far = up ? 0 : max;
  let s;
  if (alg === 'FCFS') s = [...q];
  else if (alg === 'SSTF') { s = []; let c = head; const Q = [...q]; while (Q.length) { const n = Q.reduce((m, x) => (Math.abs(x - c) < Math.abs(m - c) ? x : m)); s.push(n); Q.splice(Q.indexOf(n), 1); c = n; } }
  else if (alg === 'SCAN') s = b.length ? [...a, end, ...b] : a;
  else if (alg === 'C-SCAN') s = b.length ? [...a, end, far, ...[...b].reverse()] : a;
  else if (alg === 'LOOK') s = [...a, ...b];
  else s = [...a, ...[...b].reverse()];
  const path = [head, ...s];
  return { path, total: path.slice(1).reduce((t, x, i) => t + Math.abs(x - path[i]), 0) };
}
export function cacheSplit(addr, ways) {
  const block = addr >> 4, sets = 256 / ways, sb = Math.log2(sets), bits = addr.toString(2).padStart(16, '0');
  return { word: addr & 15, set: block % sets, tag: Math.floor(block / sets), sb, tb: 12 - sb, bits: [bits.slice(0, 12 - sb), bits.slice(12 - sb, 12), bits.slice(12)] };
}
export const pipeline = (n, k) => ({ off: n * k, on: k + n - 1, up: (n * k) / (k + n - 1) });
export function chunked(text) {
  const enc = new TextEncoder(), parts = text.split('\n').filter((x) => x !== '');
  return [...parts.map((p) => ({ size: enc.encode(p).length, hex: enc.encode(p).length.toString(16).toUpperCase(), data: p })), { size: 0, hex: '0', data: '' }];
}
export function specificity(sel) {
  const add = (a, b) => a.map((x, i) => x + b[i]), cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
  let s = sel.trim(), r = [0, 0, 0];
  if (!s || /[^\w\s.#:*>+~,()\[\]="'^$|\-]/.test(s)) return null;
  for (let m; (m = s.match(/:(not|is|has|where)\(([^()]*)\)/)); s = s.replace(m[0], ' ')) if (m[1] !== 'where') r = add(r, m[2].split(',').map((x) => specificity(x) || [0, 0, 0]).sort(cmp).at(-1));
  const take = (re, i) => { s = s.replace(re, () => { r[i]++; return ' '; }); };
  take(/\[[^\]]*\]/g, 1); take(/::[\w-]+|:(before|after|first-line|first-letter)\b/g, 2); take(/:[\w-]+(\([^)]*\))?/g, 1); take(/#[\w-]+/g, 0); take(/\.[\w-]+/g, 1); take(/[a-z][\w-]*/gi, 2);
  return r;
}
export function contrast(a, b) {
  const L = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const [x, y] = [L(a), L(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
export function bezier(P, t) { const out = [P]; while (out.at(-1).length > 1) { const l = out.at(-1); out.push(l.slice(1).map((p, i) => [l[i][0] + (p[0] - l[i][0]) * t, l[i][1] + (p[1] - l[i][1]) * t])); } return out; }
export function transform([x, y], deg, tx, ty, first) {
  const a = (deg * Math.PI) / 180, R = ([p, q]) => [p * Math.cos(a) - q * Math.sin(a), p * Math.sin(a) + q * Math.cos(a)], T = ([p, q]) => [p + tx, q + ty];
  return first === 'rotate' ? T(R([x, y])) : R(T([x, y]));
}
export const LIFE = {
  none: { open: [['onCreate', 'onStart', 'onResume'], 'resumed'] },
  resumed: { cover: [['onPause'], 'paused'], home: [['onPause', 'onStop'], 'stopped'], rotate: [['onPause', 'onStop', 'onDestroy', 'onCreate', 'onStart', 'onResume'], 'resumed'], finish: [['onPause', 'onStop', 'onDestroy'], 'none'] },
  paused: { uncover: [['onResume'], 'resumed'], home: [['onStop'], 'stopped'], finish: [['onStop', 'onDestroy'], 'none'] },
  stopped: { back: [['onRestart', 'onStart', 'onResume'], 'resumed'], finish: [['onDestroy'], 'none'] },
};
export const toPx = (dp, dpi) => Math.round((dp * dpi) / 160);
export const conflict = (a, c) => (Math.abs(a - 50) <= 17 && Math.abs(c - 50) <= 17 ? 'Compromising' : a >= 50 ? (c >= 50 ? 'Collaborating' : 'Competing') : c >= 50 ? 'Accommodating' : 'Avoiding');
