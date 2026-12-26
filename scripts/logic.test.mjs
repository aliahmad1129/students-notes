// The tools must give the same answers as the notes.
import test from 'node:test';
import eq from 'node:assert/strict';
import * as L from '../src/scripts/logic.js';
const three = [{ n: 'P1', a: 0, b: 24 }, { n: 'P2', a: 0, b: 3 }, { n: 'P3', a: 0, b: 3 }], four = [{ n: 'P1', a: 0, b: 8 }, { n: 'P2', a: 1, b: 4 }, { n: 'P3', a: 2, b: 9 }, { n: 'P4', a: 3, b: 5 }];
test('CPU scheduling matches OS week 4', () => {
  eq.equal(L.schedule(three, 'FCFS').avg, 17); eq.equal(L.schedule(three, 'SJF').avg, 3); eq.equal(L.schedule(three, 'RR', 4).avg.toFixed(2), '5.67');
  const s = L.schedule(four, 'SRTF'); eq.equal(s.avg, 6.5); eq.deepEqual(s.seg.map((x) => [x.n, x.s, x.e]), [['P1', 0, 1], ['P2', 1, 5], ['P4', 5, 10], ['P1', 10, 17], ['P3', 17, 26]]);
  eq.deepEqual(L.schedule([{ n: 'P1', a: 2, b: 3 }], 'FCFS').seg, [{ n: 'idle', s: 0, e: 2 }, { n: 'P1', i: 0, s: 2, e: 5 }]);
});
test('page replacement matches OS week 11', () => {
  const r = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2], f = (a, n = 3, x = r) => L.paging(x, n, a).filter((s) => s.fault).length;
  eq.deepEqual([f('FIFO'), f('LRU'), f('OPT')], [10, 9, 7]); const b = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]; eq.deepEqual([f('FIFO', 3, b), f('FIFO', 4, b)], [9, 10]);
});
test('disk scheduling matches OS week 15', () => {
  const q = [98, 183, 37, 122, 14, 124, 65, 67]; eq.deepEqual(['FCFS', 'SSTF', 'SCAN', 'C-SCAN', 'LOOK', 'C-LOOK'].map((a) => L.disk(q, 53, a).total), [640, 236, 331, 382, 299, 322]); eq.equal(L.disk(q, 53, 'SCAN', false).total, 236);
});
test('cache fields match CA week 8', () => {
  const g = (w) => { const c = L.cacheSplit(0xb7a7, w); return [c.tb, c.tag, c.sb, c.set, c.word]; };
  eq.deepEqual(g(1), [4, 11, 8, 122, 7]); eq.deepEqual(g(4), [6, 45, 6, 58, 7]); eq.deepEqual(g(256), [12, 0xb7a, 0, 0, 7]);
});
test('pipeline speedup matches CA week 13', () => eq.equal(L.pipeline(20, 5).up.toFixed(2), '4.17'));
test('chunk sizes match Web week 4', () => { eq.deepEqual(L.chunked('<h1>Results</h1>\n<p>Your GPA is 3.4.</p>').map((c) => c.hex), ['10', '17', '0']); eq.equal(L.chunked('é')[0].hex, '2'); });
test('specificity', () => { const c = { '#fees': '1,0,0', '.note': '0,1,0', 'div.box p': '0,1,2', 'nav ul li a': '0,0,4', 'ul li a.active': '0,1,3', 'a:hover': '0,1,1', 'p::first-line': '0,0,2', 'input[type="text"]': '0,1,1', ':not(#a) b': '1,0,1', ':where(.x) i': '0,0,1', '*': '0,0,0' }; for (const k in c) eq.equal(String(L.specificity(k)), c[k], k); });
test('contrast', () => { eq.equal(L.contrast('#000000', '#ffffff').toFixed(0), '21'); eq.equal(L.contrast('#767676', '#ffffff') >= 4.5, true); eq.equal(L.contrast('#777777', '#ffffff') >= 4.5, false); });
test('bezier and transforms match HCI weeks 15 and 16', () => {
  eq.deepEqual(L.bezier([[0, 0], [2, 4], [6, 4], [8, 0]], 0.5).at(-1)[0], [4, 3]);
  const r = (f) => L.transform([2, 1], 90, 5, 0, f).map((x) => Math.round(x)); eq.deepEqual(r('rotate'), [4, 2]); eq.deepEqual(r('move'), [-1, 7]);
});
test('dp and conflict', () => { eq.equal(L.toPx(60, 320), 120); eq.equal(L.conflict(90, 10), 'Competing'); eq.equal(L.conflict(10, 90), 'Accommodating'); eq.equal(L.conflict(90, 90), 'Collaborating'); eq.equal(L.conflict(10, 10), 'Avoiding'); eq.equal(L.conflict(50, 50), 'Compromising'); });
