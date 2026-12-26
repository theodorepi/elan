// Calculs purs : dates, unités, records, enchaînement des séries. Aucun accès au DOM.
export const DAY = 864e5;
const p2 = n => String(n).padStart(2, '0');
export const dkey = d => { d = new Date(d); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
export const kdate = k => { const [y, m, d] = k.split('-'); return new Date(+y, m - 1, +d); };
export const addDays = (k, n) => { const d = kdate(k); d.setDate(d.getDate() + n); return dkey(d); };
export const monday = k => addDays(k, -((kdate(k).getDay() + 6) % 7));

export const nf = (n, d = 1) => (Math.round(n * 10 ** d) / 10 ** d).toLocaleString('fr-FR', { maximumFractionDigits: d });
export const num = s => { const n = parseFloat(String(s).replace(',', '.').replace(/\s/g, '')); return isFinite(n) ? n : 0; };
export const clock = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h}:${p2(m)}:${p2(s % 60)}` : `${m}:${p2(s % 60)}`; };
export const dur = min => min < 60 ? `${Math.max(1, Math.round(min))} min` : `${Math.floor(Math.round(min) / 60)} h ${p2(Math.round(min) % 60)}`;

// a = charge, lest ou distance ; b = répétitions ou secondes
export const hasA = t => ['kg', 'pc', 'secl', 'cm', 'cht'].includes(t);
export const isSec = t => t === 'sec' || t === 'secl';
export const unitA = t => ({ cm: 'cm', cht: 's' }[t] || 'kg');
export const labelA = t => ({ kg: 'Charge (kg)', pc: 'Lest (kg)', secl: 'Charge (kg)', cm: 'Mesure (cm)', cht: 'Temps (s)' }[t]);

export function fmtSet(t, s) {
  const b = isSec(t) ? (s.b >= 60 ? clock(s.b) : `${nf(s.b)} s`) : nf(s.b, 0);
  if (t === 'kg') return s.a ? `${nf(s.a, 2)} kg × ${b}` : `${b} reps`;
  if (t === 'cht') return s.a ? `${nf(s.a, 2)} s${s.b > 1 ? ` × ${b}` : ''}` : `${b} passage${s.b > 1 ? 's' : ''}`;
  if (t === 'cm') return s.a ? `${nf(s.a)} cm × ${b}` : `${b} sauts`;
  const lest = hasA(t) && s.a ? ` +${nf(s.a, 2)} kg` : '';
  return isSec(t) ? b + lest : `${b} reps${lest}`;
}
export const fmtTarget = (t, i) => {
  const r = i.lo === i.hi || !i.hi ? `${i.lo}` : `${i.lo} à ${i.hi}`;
  return `${i.sets.filter?.(s => !s.k).length ?? i.sets} × ${r}${isSec(t) ? ' s' : ''}`;
};

// Formule d'Epley, peu fiable au-delà de 12 répétitions
export const e1rm = s => s.b < 1 || s.b > 12 || !s.a ? 0 : s.b === 1 ? s.a : s.a * (1 + s.b / 30);
const work = sets => sets.filter(s => !s.k);

// Poids du corps à une date : la dernière pesée connue, sinon la première
let body = [];
export const setBody = list => { body = list.map(m => ({ t: +kdate(m.d), v: m.v })).sort((a, b) => a.t - b.t); };
export const bodyAt = t => (body.findLast(m => m.t <= t) || body[0])?.v || 0;

export const METRICS = {
  bw1: { name: '1RM avec le corps', unit: 'kg', f: (ss, bw) => bw ? Math.max(0, ...ss.map(s => e1rm({ a: bw + s.a, b: s.b }))) : 0 },
  tm: { name: 'Meilleur chrono', unit: 's', d: 2, low: true, f: ss => { const v = ss.map(s => s.a).filter(a => a > 0); return v.length ? Math.min(...v) : 0; } },
  e1: { name: '1RM estimé', unit: 'kg', f: ss => Math.max(0, ...ss.map(e1rm)) },
  max: { name: 'Charge max', unit: 'kg', f: ss => Math.max(0, ...ss.map(s => s.a)) },
  lest: { name: 'Lest max', unit: 'kg', f: ss => Math.max(0, ...ss.map(s => s.a)) },
  vol: { name: 'Volume', unit: 'kg', f: ss => ss.reduce((n, s) => n + s.a * s.b, 0) },
  cm: { name: 'Meilleure mesure', unit: 'cm', f: ss => Math.max(0, ...ss.map(s => s.a)) },
  reps: { name: 'Reps max', unit: 'reps', f: ss => Math.max(0, ...ss.map(s => s.b)) },
  tot: { name: 'Reps totales', unit: 'reps', f: ss => ss.reduce((n, s) => n + s.b, 0) },
  sec: { name: 'Meilleur temps', unit: 's', f: ss => Math.max(0, ...ss.map(s => s.b)) },
  tsec: { name: 'Temps total', unit: 's', f: ss => ss.reduce((n, s) => n + s.b, 0) },
};
export const bestOf = (m, vs) => METRICS[m].low ? Math.min(...vs) : Math.max(...vs);
export const metricsOf = (t, bw) => bw ? ['bw1', 'reps', 'lest', 'tot'] : ({ kg: ['e1', 'max', 'vol'], pc: ['reps', 'lest', 'tot'], rep: ['reps', 'tot'], sec: ['sec', 'tsec'], secl: ['sec', 'max', 'tsec'], cm: ['cm', 'tot'], cht: ['tm', 'tot'] }[t]);

// Toutes les fois où un exercice a été fait, de la plus ancienne à la plus récente
export function historyOf(logs, ex, before = Infinity) {
  const out = [];
  for (const l of logs) if (l.t < before) {
    const its = l.items.filter(i => i.ex === ex);
    // un circuit et des séries classiques d'une même séance restent séparés
    for (const circ of [false, true]) { const sets = its.filter(i => !!(l.circ || i.c) === circ).flatMap(i => i.sets); if (work(sets).length) out.push({ t: l.t, log: l.id, circ, sets, work: work(sets) }); }
  }
  return out.sort((x, y) => x.t - y.t);
}
// Mesure affichée par défaut : la première qui couvre le plus de séances
export const mainMetric = (t, hist, bw) => metricsOf(t, bw).map(m => [m, METRICS[m].low ? 1e3 * Math.min(1, series(hist, m).length) : series(hist, m).length]).reduce((a, b) => b[1] > a[1] ? b : a, [undefined, 0])[0];
export const series = (hist, m) => hist.map(h => ({ t: h.t, v: METRICS[m].f(h.work, bodyAt(h.t)) })).filter(p => p.v > 0);

// Records battus dans une séance, par rapport à tout ce qui la précède
export function recordsIn(logs, log, exo) {
  const out = [];
  for (const ex of new Set(log.items.map(i => i.ex))) {
    const e = exo(ex);
    if (!e || e.cat === 'mob' || e.cat === 'prev') continue;
    const prev = historyOf(logs.filter(l => l.id !== log.id), ex, log.t).flatMap(h => h.work);
    if (!prev.length) continue;
    const now = work(log.items.filter(i => i.ex === ex).flatMap(i => i.sets));
    for (const m of metricsOf(e.type)) {
      if (['vol', 'tot', 'tsec'].includes(m)) continue;
      const a = METRICS[m].f(prev), b = METRICS[m].f(now);
      if (a > 0 && b > 0 && (METRICS[m].low ? b < a - 1e-6 : b > a + 1e-6)) out.push({ ex, m, from: a, to: b });
    }
  }
  return out;
}

export const volume = (log, exo) => log.items.reduce((n, i) => {
  const e = exo(i.ex), t = e?.type, w = e?.bw ? bodyAt(log.t) : 0;
  return t === 'kg' || t === 'pc' ? n + work(i.sets).reduce((m, s) => m + (s.a + w) * s.b, 0) : n;
}, 0);
export const countSets = log => log.items.reduce((n, i) => n + work(i.sets).length, 0);
export const estimate = items => items.reduce((n, i) => n + (i.sets.length ?? i.sets) * (40 + (i.ss ? 0 : i.rest)), 0) / 60;

// Conseil de progression : toutes les séries de travail ont atteint le haut de la fourchette
export function advice(type, target, last, step = 2.5) {
  if (!last || !['kg', 'pc'].includes(type) || !target.hi) return null;
  const w = last.work, top = Math.max(...w.map(s => s.a));
  if (w.length < Math.min(target.n, 2) || !w.every(s => s.a === top && s.b >= target.hi)) return null;
  return type === 'kg' && !top ? null : top + step;
}

// Après validation d'une série : où aller et faut-il se reposer ?
export function nextStep(items, i) {
  let a = i, b = i;
  while (a > 0 && items[a - 1].ss) a--;
  while (items[b].ss && b < items.length - 1) b++;
  // l'échauffement se termine avant d'entrer dans l'enchaînement
  if (items[i].sets.find(s => !s.ok)?.k) return { i, rest: true };
  const done = k => items[k].sets.filter(s => s.ok && !s.k).length;
  const open = k => items[k].sets.some(s => !s.ok);
  const grp = []; for (let k = a; k <= b; k++) if (open(k)) grp.push(k);
  if (grp.length) {
    const min = Math.min(...grp.map(done));
    const j = grp.find(k => done(k) === min);
    return { i: j, rest: !(j > i && done(j) < done(i)) };
  }
  for (let n = 1; n < items.length; n++) { const k = (i + n) % items.length; if (open(k)) return { i: k, rest: true }; }
  return { i, rest: false, end: true };
}

export function skillStep(skill, logs, manual) {
  const ok = skill.steps.map(([ex, n, g], k) => manual[skill.id + k] ??
    logs.some(l => work(l.items.filter(i => i.ex === ex).flatMap(i => i.sets)).filter(s => s.b >= g).length >= n));
  const cur = ok.findIndex(x => !x);
  return { ok, cur: cur < 0 ? skill.steps.length : cur };
}

// Semaines consécutives avec au moins une séance ; la semaine en cours ne casse pas la suite
export function streak(logs, today) {
  const w = new Set(logs.map(l => monday(dkey(l.t))));
  let k = monday(today), n = 0;
  if (!w.has(k)) k = addDays(k, -7);
  while (w.has(k)) { n++; k = addDays(k, -7); }
  return n;
}

// Charge d'entraînement : minutes × effort sur 10 (ressenti 1 à 5, doublé). Sans ressenti, une séance compte comme « Soutenu ».
export const loadOf = x => x.min * (x.feel || 3) * 2;
export function weekLoad(logs, events, wk) {
  const end = addDays(wk, 7), inW = d => d >= wk && d < end;
  return {
    gym: logs.filter(l => inW(dkey(l.t))).reduce((n, l) => n + loadOf(l), 0),
    vol: events.filter(e => e.feel && inW(e.date)).reduce((n, e) => n + loadOf(e), 0),
  };
}
// Moyenne des quatre semaines précédentes, si au moins trois sont comparables (volley noté elles aussi quand il l'est cette semaine)
export function usualLoad(logs, events, wk) {
  const { vol } = weekLoad(logs, events, wk);
  const v = [1, 2, 3, 4].map(n => weekLoad(logs, events, addDays(wk, -7 * n))).filter(x => !vol || x.vol).map(x => x.gym + x.vol).filter(Boolean);
  return v.length < 3 ? 0 : v.reduce((a, b) => a + b) / v.length;
}
const LEGS = ['Quadriceps', 'Ischios', 'Fessiers', 'Mollets', 'Détente', 'Pliométrie'];
export const heavyLegs = (items, exo) => items.reduce((n, i) => n + (LEGS.includes(exo(i.ex).group) ? i.sets : 0), 0) >= 8;

// Disques à mettre de chaque côté, du plus lourd au plus léger
export function plates(total, bar, list) {
  let r = Math.round((total - bar) / 2 * 1000) / 1000; const out = [];
  if (r < 0) return { out, left: 0, under: true };
  for (const p of [...list].sort((a, b) => b - a)) while (r >= p - 1e-9) { out.push(p); r = Math.round((r - p) * 1000) / 1000; }
  return { out, left: r * 2 };
}
// Montée en charge avant la première série de travail
export function warmup(w, bar = 0, step = 2.5) {
  if (w < 30) return [];
  const out = [];
  for (const [p, b] of [[.5, 8], [.7, 4], [.85, 2]]) {
    const a = Math.max(bar, Math.round(w * p / step) * step);
    if (a < w && a > (out.at(-1)?.a || 0)) out.push({ a, b });
  }
  return out;
}

// Recherche en français ou en anglais : « pull up », « pullups » et « tractions » trouvent les mêmes exercices.
// Renvoie 0 (nom exact), 1 (début du nom), 2 (mots trouvés) ou -1.
export function searchRank(names, extra, q) {
  const all = names.join('-') + '-' + extra, flat = all.replace(/-/g, ''), one = q.replace(/s$/, '');
  if (names.includes(q) || names.includes(one)) return 0;
  if (names.some(n => n.startsWith(one))) return 1;
  return q.split('-').every(w => all.includes(w) || (w.length > 3 && all.includes(w.replace(/s$/, '')))) || (one.length > 3 && flat.includes(one.replace(/-/g, ''))) ? 2 : -1;
}

// Circuits chronométrés. Un tour = tous les exercices de la liste une fois.
export const CIRC = {
  emom: { name: 'EMOM', rounds: 10, on: 60, off: 0, pause: 0 },
  tab: { name: 'Tabata', rounds: 8, on: 20, off: 10, pause: 0 },
  tours: { name: 'Circuit', rounds: 3, on: 40, off: 20, pause: 60 },
};
export const PREP = 10;
// i et r désignent l'exercice et le tour en cours, ou ceux qui arrivent pendant un repos
export function circSteps(c, n) {
  const out = [{ k: 'prep', i: 0, r: 1, dur: PREP }];
  for (let r = 1; r <= c.rounds; r++) for (let i = 0; i < n; i++) {
    out.push({ k: 'work', i, r, dur: c.on });
    const last = i === n - 1; if (last && r === c.rounds) break;
    const dur = last && c.pause ? c.pause : c.off;
    if (dur) out.push({ k: last && c.pause ? 'pause' : 'rest', i: last ? 0 : i + 1, r: last ? r + 1 : r, dur });
  }
  let t = 0; for (const s of out) { s.from = t; t += s.dur; }
  return out;
}
export const circLen = (c, n) => n ? circSteps(c, n).reduce((t, s) => t + s.dur, 0) - PREP : 0;
export function circAt(steps, el) {
  const n = steps.findIndex(s => el < s.from + s.dur);
  return n < 0 ? { n: steps.length, end: true, left: 0 } : { n, left: steps[n].from + steps[n].dur - el };
}
// Tours faits pour chaque exercice ; un effort interrompu compte à partir de la moitié
export function circDone(steps, el, count, skipped = []) {
  const out = Array(count).fill(0);
  steps.forEach((s, n) => { if (s.k === 'work' && !skipped.includes(n) && el >= s.from + s.dur / 2) out[s.i]++; });
  return out;
}

export function weekReview(logs, events, plan, wk) {
  const end = addDays(wk, 7), inW = d => d >= wk && d < end, ps = plan.filter(p => inW(p.date));
  const ls = logs.filter(l => inW(dkey(l.t))).sort((a, b) => a.t - b.t), vs = events.filter(e => e.feel && inW(e.date));
  return { logs: ls, volley: vs, planned: ps.length, done: ps.filter(p => p.log).length, min: [...ls, ...vs].reduce((n, x) => n + x.min, 0) };
}
// Un entraînement ou un match terminé (ou sans horaire, le jour même) et pas encore noté
export function toRate(e, now) {
  if (e.feel || e.date > dkey(now) || e.date < addDays(dkey(now), -2)) return false;
  if (e.date < dkey(now) || !e.h) return true;
  const [h, m] = e.h.split(':'), d = kdate(e.date); d.setHours(+h, +m + e.min); return now >= +d;
}
// Séries d'une séance, regroupées quand la charge ne change pas : 75 kg × 9, 8, 8
export const fmtSets = (t, sets) => (t === 'kg' || t === 'cm') && sets.length > 1 && sets[0].a && sets.every(s => s.a === sets[0].a) ? `${nf(sets[0].a, 2)} ${unitA(t)} × ${sets.map(s => nf(s.b, 0)).join(', ')}` : sets.map(s => fmtSet(t, s)).join(', ');

// Charge conseillée d'une séance à l'autre. r = marge notée (reps encore possibles, 3 veut dire 3 ou plus)
export function suggest(type, target, last, step = 2.5) {
  if (!last || !['kg', 'pc'].includes(type) || !target.hi) return null;
  const w = last.work, top = Math.max(...w.map(s => s.a)), rs = w.map(s => s.r).filter(x => x !== undefined), avg = rs.reduce((a, b) => a + b, 0) / rs.length;
  const up = advice(type, target, last, step);
  if (up) return rs.length === w.length && avg >= 3 && top >= 40 ? { a: top + 2 * step, why: 'easy' } : { a: up, why: 'top' };
  if (w.length < 2 || rs.length * 2 < w.length || !w.every(s => s.a === top) || (type === 'kg' && !top)) return null;
  if (avg >= 2 && w.every(s => s.b >= target.lo && s.b + (s.r ?? 0) > target.hi)) return { a: top + step, why: 'room' };
  if (avg <= .5 && w.filter(s => s.b < target.lo).length * 2 >= w.length && top > step) return { a: top - step, why: 'heavy' };
  return null;
}
// Même idée pendant la séance, à partir de la série qui vient d'être faite
export function suggestNow(type, target, s, step = 2.5) {
  if (!s || s.r === undefined || !['kg', 'pc'].includes(type) || (type === 'kg' && !s.a)) return null;
  if (s.r >= 3 && s.b >= target.hi) return { a: s.a + step, why: 'more' };
  if (s.r === 0 && s.b < target.lo && s.a > step) return { a: s.a - step, why: 'less' };
  return null;
}

// Déplace un exercice. À l'intérieur d'un enchaînement, l'enchaînement reste ; en sortir ou y entrer le met à jour.
export function moveItem(items, from, to) {
  let a = from, b = from; while (a > 0 && items[a - 1].ss) a--; while (b < items.length - 1 && items[b].ss) b++;
  if (to >= a && to <= b) { const f = items.map(i => i.ss); items.splice(to, 0, ...items.splice(from, 1)); items.forEach((i, k) => { i.ss = f[k]; }); return items; }
  const it = items[from]; if (from && items[from - 1].ss) items[from - 1].ss = !!it.ss;
  items.splice(from, 1); it.ss = to > 0 && !!items[to - 1].ss; items.splice(to, 0, it); items.at(-1).ss = false;
  return items;
}

// Séances modèles par usage : { n: fois sur 60 jours, t: dernière fois }
export function usage(logs, id, now) {
  const ls = logs.filter(l => l.tpl === id);
  return { n: ls.filter(l => l.t > now - 60 * DAY).length, t: Math.max(0, ...ls.map(l => l.t)) };
}

// Niveau actuel : meilleure valeur des 90 derniers jours, ou dernière valeur (poids)
export function levelNow(pts, today, { low, last } = {}) {
  const rec = pts.filter(p => p.t >= +kdate(today) - 90 * DAY), vs = (rec.length ? rec : pts.slice(-1)).map(p => p.v);
  return !vs.length ? null : last ? vs.at(-1) : low ? Math.min(...vs) : Math.max(...vs);
}
// Où en est un objectif. pts : mesures triées ; g : { v, v0, d0, by, low, last }
export function goalState(pts, g, today) {
  const base = g.v0 ?? pts.find(p => dkey(p.t) >= g.d0)?.v ?? null, dir = base === null ? (g.low ? -1 : 1) : g.v < base ? -1 : 1;
  const hit = pts.find(p => dkey(p.t) >= g.d0 && dir * (p.v - g.v) >= -1e-9);
  const now = +kdate(today), rec = pts.filter(p => p.t >= now - 90 * DAY), cur = levelNow(pts, today, { low: dir < 0, last: g.last });
  const out = { cur, pct: hit ? 1 : cur === null || base === null || base === g.v ? 0 : Math.max(0, Math.min(1, (cur - base) / (g.v - base))) };
  if (hit) return { ...out, st: 'done', on: dkey(hit.t) };
  if (g.by < today) return { ...out, st: 'late' };
  // tendance : droite des moindres carrés sur 90 jours, avec au moins 3 mesures étalées sur 2 semaines
  if (rec.length < 3 || rec.at(-1).t - rec[0].t < 14 * DAY) return { ...out, st: 'wait' };
  const mt = rec.reduce((n, p) => n + p.t, 0) / rec.length, mv = rec.reduce((n, p) => n + p.v, 0) / rec.length;
  const k = rec.reduce((n, p) => n + (p.t - mt) * (p.v - mv), 0) / rec.reduce((n, p) => n + (p.t - mt) ** 2, 0);
  const left = (g.v - (mv + k * (now - mt))) / k;
  if (k * dir <= 0 || left > 1095 * DAY) return { ...out, st: 'flat' };
  const eta = addDays(today, Math.max(1, Math.ceil(left / DAY)));
  return { ...out, st: eta <= g.by ? 'ok' : 'slow', eta };
}
