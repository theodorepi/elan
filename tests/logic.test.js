import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/logic.js';
import { SKILLS, EXOS, slug } from '../js/exos.js';
const st = (a, b, k) => ({ a, b, ...(k && { k }) });
const exo = id => ({ id, type: id === 'pc' ? 'pc' : 'kg', cat: 'muscu' });
const log = (id, t, sets, ex = 'x') => ({ id, t, items: [{ ex, sets }] });

test('dates : changement d’heure et lundi', () => {
  assert.equal(L.addDays('2026-03-28', 2), '2026-03-30');
  assert.equal(L.addDays('2026-10-24', 2), '2026-10-26');
  assert.equal(L.monday('2026-12-27'), '2026-12-21');
  assert.equal(L.monday('2026-12-21'), '2026-12-21');
});
test('saisie avec virgule', () => { assert.equal(L.num('62,5'), 62.5); assert.equal(L.num(''), 0); });
test('records : échauffement exclu, première fois exclue', () => {
  const a = log('a', 1, [st(60, 8)]), b = log('b', 2, [st(100, 1, 'w'), st(60, 9)]);
  assert.deepEqual(L.recordsIn([a, b], a, exo), []);
  assert.deepEqual(L.recordsIn([a, b], b, exo).map(r => r.m), ['e1']);
});
test('superset : A1 B1 repos A2 B2 repos puis C', () => {
  const it = (n, ss) => ({ ss, sets: Array.from({ length: n }, () => ({})) });
  const items = [it(2, true), it(2), it(1)], path = [];
  let i = 0, r;
  do { items[i].sets.find(s => !s.ok).ok = true; r = L.nextStep(items, i); path.push([i, r.rest]); i = r.i; } while (!r.end);
  assert.deepEqual(path, [[0, false], [1, true], [0, false], [1, true], [2, false]]);
});
test('conseil de charge seulement si tout le haut de fourchette est atteint', () => {
  const h = s => ({ work: s });
  assert.equal(L.advice('kg', { n: 3, hi: 8 }, h([st(60, 8), st(60, 8), st(60, 9)])), 62.5);
  assert.equal(L.advice('kg', { n: 3, hi: 8 }, h([st(60, 8), st(60, 7)])), null);
});
test('figures : étape validée par une séance ou à la main', () => {
  const s = SKILLS[0];
  const l = log('a', 1, [st(0, 8), st(0, 9), st(0, 8)], s.steps[0][0]);
  assert.equal(L.skillStep(s, [l], {}).cur, 1);
  assert.equal(L.skillStep(s, [], { [s.id + 0]: true }).cur, 1);
});
test('série de semaines', () => {
  const at = k => ({ t: +L.kdate(k) });
  assert.equal(L.streak([at('2026-12-15'), at('2026-12-08')], '2026-12-25'), 2);
  assert.equal(L.streak([], '2026-12-25'), 0);
});

test('disques par côté', () => {
  const P = [25, 20, 15, 10, 5, 2.5, 1.25];
  assert.deepEqual(L.plates(82.5, 20, P).out, [25, 5, 1.25]);
  assert.equal(L.plates(61, 20, P).left, 1);
  assert.equal(L.plates(15, 20, P).under, true);
});
test('échauffement : croissant, sous la charge de travail, jamais sous la barre', () => {
  assert.deepEqual(L.warmup(80, 20), [{ a: 40, b: 8 }, { a: 55, b: 4 }, { a: 67.5, b: 2 }]);
  assert.deepEqual(L.warmup(30, 20).map(s => s.a), [20, 25]);
  assert.deepEqual(L.warmup(20, 20), []);
});
test('échauffement dans un superset : fini avant d’enchaîner', () => {
  const items = [{ ss: true, sets: [st(1, 1, 'w'), st(1, 1, 'w'), {}] }, { sets: [{}] }], path = []; let i = 0, r;
  do { items[i].sets.find(s => !s.ok).ok = true; r = L.nextStep(items, i); path.push([r.i, r.rest]); i = r.i; } while (!r.end);
  assert.deepEqual(path, [[0, true], [0, true], [1, false], [1, false]]);
});
test('chrono : le plus court est le record, les anciens sprints sans temps sont ignorés', () => {
  const e = () => ({ type: 'cht', cat: 'explo' }), a = log('a', 1, [st(0, 1)]), b = log('b', 2, [st(1.9, 1)]), c = log('c', 3, [st(1.85, 1), st(2, 1)]);
  assert.deepEqual(L.recordsIn([a, b, c], b, e), []);
  assert.deepEqual(L.recordsIn([a, b, c], c, e).map(r => [r.m, r.to]), [['tm', 1.85]]);
});
test('poids du corps à la date de la séance', () => {
  L.setBody([{ d: '2026-02-01', v: 80 }, { d: '2026-01-01', v: 75 }]);
  assert.equal(L.bodyAt(+L.kdate('2026-01-15')), 75); assert.equal(L.bodyAt(0), 75);
  assert.equal(L.volume(log('a', +L.kdate('2026-02-02'), [st(10, 5)], 'pc'), () => ({ type: 'pc', bw: true })), 450);
  L.setBody([]);
});
test('charge de la semaine', () => {
  const logs = [{ t: +L.kdate('2026-12-22'), min: 60, feel: 4 }], ev = [{ date: '2026-12-23', min: 120, feel: 3 }, { date: '2026-12-24', min: 90, feel: 0 }];
  assert.deepEqual(L.weekLoad(logs, ev, '2026-12-21'), { gym: 480, vol: 720 });
  assert.equal(L.usualLoad(logs, ev, '2026-12-28'), 0);
});
test('recherche en français et en anglais', () => {
  const find = q => EXOS.filter(e => L.searchRank([slug(e.name), ...e.alt.split(' / ').map(slug)], slug(e.group), slug(q)) >= 0).map(e => e.id);
  for (const q of ['pull up', 'pull-ups', 'pullups', 'Tractions']) assert.ok(find(q).includes('tractions-pronation'), q);
  for (const [q, id] of [['deadlift', 'souleve-de-terre'], ['bench press', 'developpe-couche-barre'], ['push ups', 'pompes'], ['RDL', 'souleve-de-terre-roumain'], ['skull crushers', 'barre-au-front'], ['cmj', 'countermovement-jump'], ['wall sit', 'chaise-au-mur']]) assert.ok(find(q).includes(id), q);
  assert.deepEqual(find('zzz'), []);
  assert.equal(L.searchRank(['souleve-de-terre', 'deadlift'], '', 'deadlifts'), 0);
});
test('circuit : étapes, durée et tours faits', () => {
  const c = { m: 'tours', rounds: 2, on: 40, off: 20, pause: 60 }, s = L.circSteps(c, 2);
  assert.deepEqual(s.map(x => x.k + x.i + x.r), ['prep01', 'work01', 'rest11', 'work11', 'pause02', 'work02', 'rest12', 'work12']);
  assert.equal(L.circLen(c, 2), 260);
  assert.equal(L.circLen({ rounds: 8, on: 20, off: 10, pause: 0 }, 1), 230);
  assert.equal(L.circLen({ rounds: 10, on: 60, off: 0, pause: 0 }, 1), 600);
  assert.equal(L.circAt(s, 9.5).n, 0); assert.equal(L.circAt(s, 10).n, 1); assert.equal(L.circAt(s, 45).left, 5); assert.ok(L.circAt(s, 270).end);
  assert.deepEqual(L.circDone(s, 270, 2), [2, 2]); assert.deepEqual(L.circDone(s, 85, 2), [1, 0]); assert.deepEqual(L.circDone(s, 270, 2, [1]), [1, 2]);
});
test('volley à noter seulement une fois terminé', () => {
  const now = +new Date(2026, 11, 25, 21, 0), e = o => ({ date: '2026-12-25', h: '20:00', min: 120, feel: 0, ...o });
  assert.equal(L.toRate(e(), now), false); assert.equal(L.toRate(e({ min: 60 }), now), true); assert.equal(L.toRate(e({ h: '' }), now), true);
  assert.equal(L.toRate(e({ date: '2026-12-24' }), now), true); assert.equal(L.toRate(e({ date: '2026-12-20' }), now), false); assert.equal(L.toRate(e({ date: '2026-12-24', feel: 3 }), now), false);
});
test('bilan de semaine et séries regroupées', () => {
  const t = +new Date(2026, 11, 23, 18), r = L.weekReview([{ id: 'a', t, min: 50 }, { id: 'b', t: t - 7 * L.DAY, min: 9 }], [{ date: '2026-12-22', feel: 3, min: 120 }, { date: '2026-12-24', feel: 0, min: 120 }], [{ date: '2026-12-23', log: 'a' }, { date: '2026-12-25' }], '2026-12-21');
  assert.deepEqual([r.logs.length, r.volley.length, r.planned, r.done, r.min], [1, 1, 2, 1, 170]);
  assert.equal(L.fmtSets('kg', [st(75, 9), st(75, 8)]), '75 kg × 9, 8'); assert.equal(L.fmtSets('kg', [st(75, 9), st(70, 8)]), '75 kg × 9, 70 kg × 8');
});
