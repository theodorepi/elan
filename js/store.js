// État de l'appli, gardé dans le navigateur.
import { EXOS, TEMPLATES, TESTS } from './exos.js';
import { CIRC, METRICS, addDays, dkey, kdate, monday } from './logic.js';

const KEY = 'elan.v1';
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const fresh = () => ({
  v: 1, tpls: structuredClone(TEMPLATES), logs: [], plan: [], custom: [], skills: {}, live: null,
  events: [], season: null, meas: [], ex: {}, // volley, mesures et tests, réglages par exercice (note, barre, favori)
  goals: [], tv: 2, // version des séances modèles
  set: { sound: true, vib: true, step: 2.5, equip: null, bar: 20, plates: [25, 20, 15, 10, 5, 2.5, 1.25], reach: 0, team: '', rir: true }, saved: 0,
});
// Complète un état plus ancien ; les séances modèles ajoutées depuis n'arrivent qu'une fois
function load(o) {
  const s = { ...fresh(), ...o, set: { ...fresh().set, ...o.set } };
  if (!o.tv) s.tpls = [...s.tpls, ...structuredClone(TEMPLATES).filter(t => t.circ && !s.tpls.some(x => x.id === t.id))];
  return s;
}
export let S = fresh();
export let durable = true;
let raw = null;
try { raw = localStorage.getItem(KEY); } catch { durable = false; }
export let broken = false;
if (raw) try { S = load(JSON.parse(raw)); } catch {
  broken = true; // on garde une copie avant de repartir de zéro
  try { localStorage.setItem(KEY + '.abime', raw); } catch {}
}

let onFail = () => {};
export const onSaveFail = f => { onFail = f; };
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); durable = true; } catch { if (durable) onFail(); durable = false; }
}
export function replaceState(o) { S = load(o); save(); }
export const snapshot = () => JSON.stringify(S);

const base = new Map(EXOS.map(e => [e.id, e]));
export const exo = id => base.get(id) || S.custom.find(e => e.id === id) || { id, name: 'Exercice supprimé', cat: 'muscu', group: 'Autre', equip: [], type: 'kg', cue: '', gone: true };
export const allExos = () => [...EXOS, ...S.custom.filter(e => !e.off)];
export const tpl = id => S.tpls.find(t => t.id === id);

export const isBackup = o => {
  const arr = x => Array.isArray(x), str = x => typeof x === 'string', num = x => typeof x === 'number', set = s => s && num(s.a) && num(s.b) && (s.r === undefined || num(s.r));
  const day = d => /^\d{4}-\d\d-\d\d$/.test(d);
  const id = x => str(x) && /^[a-z0-9-]+$/.test(x);
  const circ = c => c === undefined || (!!c && Object.hasOwn(CIRC, c.m) && [c.rounds, c.on, c.off, c.pause].every(n => Number.isInteger(n) && n >= 0 && n <= 600) && c.rounds > 0 && c.on > 0);
  const its = l => arr(l) && l.every(i => id(i.ex) && [i.sets, i.lo, i.hi, i.rest].every(num));
  const fin = f => f === undefined || (!!f && !!f.circ && circ(f.circ) && its(f.items));
  return !!o && o.v === 1 && arr(o.tpls) && arr(o.logs) && arr(o.plan) && arr(o.custom) &&
    o.tpls.every(t => id(t.id) && circ(t.circ) && str(t.name) && its(t.items) && fin(t.fin)) &&
    o.logs.every(l => id(l.id) && circ(l.circ) && circ(l.fin) && str(l.name) && typeof l.t === 'number' && arr(l.items) && l.items.every(i => id(i.ex) && arr(i.sets) && i.sets.every(set))) &&
    o.plan.every(p => id(p.id) && /^\d{4}-\d\d-\d\d$/.test(p.date)) &&
    o.custom.every(e => id(e.id) && str(e.name) && str(e.group) && arr(e.equip) && e.equip.every(id) && ['kg', 'pc', 'rep', 'sec', 'secl', 'cm', 'cht'].includes(e.type)) &&
    (o.events ?? []).every(e => id(e.id) && day(e.date) && ['entr', 'match'].includes(e.kind) && typeof e.min === 'number' && typeof e.feel === 'number') &&
    (!o.season || (day(o.season.from) && day(o.season.to) && arr(o.season.off) && o.season.off.every(x => day(x.from) && day(x.to)) && Object.entries(o.season.days).every(([k, v]) => /^[0-6]$/.test(k) && typeof v.min === 'number' && str(v.h)))) &&
    Object.values(o.ex ?? {}).every(x => !!x && (x.def === undefined || (!!x.def && ['sets', 'lo', 'hi', 'rest'].every(k => num(x.def[k]))))) &&
    (o.goals ?? []).every(g => id(g.id) && id(g.key) && ['ex', 'meas'].includes(g.kind) && (g.kind === 'meas' ? TESTS.some(q => q.k === g.key) : Object.hasOwn(METRICS, g.m)) && num(g.v) && (g.v0 === null || num(g.v0)) && day(g.by) && day(g.d0)) &&
    (o.meas ?? []).every(m => id(m.id) && id(m.k) && day(m.d) && typeof m.v === 'number');
};

// Douze semaines fictives, marquées « demo » pour pouvoir les retirer sans toucher au reste
export function addDemo() {
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const start = { 'developpe-couche-barre': 60, 'developpe-incline-halteres': 20, 'developpe-epaules-halteres': 16, 'elevations-laterales-halteres': 8, 'extension-triceps-a-la-poulie': 20, 'rowing-barre': 50, 'tirage-vertical-prise-neutre': 50, 'face-pull': 17.5, 'curl-halteres': 10, 'back-squat': 75, 'souleve-de-terre-roumain': 65, 'squat-bulgare-halteres': 14, 'leg-curl-allonge': 35, 'mollets-debout': 60, 'countermovement-jump': 52, 'box-jump': 70 };
  const today = dkey(new Date()), week = ['push', 'detente', 'pull', 'legs'], off = [0, 2, 3, 5];
  for (let w = 11; w >= 0; w--) week.forEach((id, d) => {
    const day = addDays(monday(today), off[d] - w * 7), t0 = TEMPLATES.find(t => t.id === id);
    if (day >= today) return;
    if (rnd() < .14) return;
    const g = 11 - w, dt = kdate(day); dt.setHours(18, 10 + Math.floor(rnd() * 40));
    S.logs.push({ id: uid(), demo: true, tpl: id, name: t0.name, t: +dt, min: Math.round(48 + rnd() * 24), feel: 2 + Math.floor(rnd() * 3), note: '',
      items: t0.items.map(i => {
        const e = exo(i.ex), s = start[i.ex] || 0, inc = e.type === 'cm' ? .6 : s > 40 ? 2.5 / 2 : .5;
        const a = !s ? 0 : e.type === 'cm' ? Math.round(s + g * inc + rnd() * 2) : Math.round((s + g * inc) / 2.5) * 2.5 || s;
        return { ex: i.ex, sets: Array.from({ length: i.sets }, (_, k) => ({ a, b: Math.max(1, i.lo + Math.round((i.hi - i.lo) * (.35 + g / 20) + rnd() * 1.2 - k * .5)) })) };
      }) });
  });
  for (let w = 0; w < 4; w++) week.forEach((id, d) => { const date = addDays(monday(today), off[d] + w * 7); if (date >= today) S.plan.push({ id: uid(), demo: true, date, tpl: id }); });
  for (let w = -11; w < 4; w++) for (const [o, kind, min] of [[1, 'entr', 120], [3, 'entr', 120], ...(w % 2 ? [] : [[6, 'match', 90]])]) {
    const date = addDays(monday(today), o + w * 7); S.events.push({ id: uid(), demo: true, date, kind, min, feel: date < today ? 3 + (rnd() > .6) : 0 });
  }
  [['poids', 74, .15, 7], ['detente', 52, 2.2, 28], ['attaque', 301, 2.5, 28], ['sprint10', 1.94, -.03, 28]].forEach(([k, v, inc, gap]) => { for (let n = 0, d = 80; d > 0; d -= gap, n++) S.meas.push({ id: uid(), demo: true, k, d: addDays(today, -d), v: Math.round((v + inc * n) * 100) / 100 }); });
  if (!S.plan.some(p => p.date === today)) S.plan.push({ id: uid(), demo: true, date: today, tpl: 'push' });
}
const DEMO = ['logs', 'plan', 'events', 'meas'];
export const hasDemo = () => DEMO.some(k => S[k].some(x => x.demo));
export function clearDemo() { DEMO.forEach(k => { S[k] = S[k].filter(x => !x.demo); }); }
