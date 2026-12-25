// Lecture d'un calendrier de matchs : CSV de la fédération, ICS ou texte copié depuis une page.
// Résultat : [{ ext, date, h, a, b, place, sets, min }], a = équipe qui reçoit, b = équipe en déplacement.
const p2 = n => String(n).padStart(2, '0');
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

export function readDate(s) {
  let y, m, d, x;
  if ((x = s.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/))) [, y, m, d] = x;
  else if ((x = s.match(/\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})\b/))) [, d, m, y] = x;
  else return '';
  y = +y < 100 ? 2000 + +y : +y; const o = new Date(y, m - 1, +d);
  return o.getFullYear() === y && o.getMonth() === m - 1 && o.getDate() === +d ? `${y}-${p2(m)}-${p2(d)}` : '';
}
export const readTime = s => { const x = s.match(/\b([01]?\d|2[0-3])\s?[:hH]\s?([0-5]\d)\b/); return x && !(+x[1] === 0 && +x[2] === 0) ? `${p2(x[1])}:${x[2]}` : ''; };
const readSets = s => { const x = s.match(/^\s*([0-3])\s*[/-]\s*([0-3])\s*$/); return x && +x[1] !== +x[2] && Math.max(x[1], x[2]) >= 2 ? `${x[1]}-${x[2]}` : ''; };

export function decode(buf) {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { return new TextDecoder('windows-1252').decode(buf); }
}

function rows(txt, sep) {
  const out = [[]]; let cur = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (c === '"') { if (txt[i + 1] === '"') { cur += c; i++; } else q = false; } else cur += c; }
    else if (c === '"' && !cur) q = true;
    else if (c === sep) { out.at(-1).push(cur.trim()); cur = ''; }
    else if (c === '\n') { out.at(-1).push(cur.trim()); cur = ''; out.push([]); }
    else if (c !== '\r') cur += c;
  }
  out.at(-1).push(cur.trim()); return out.filter(r => r.some(Boolean));
}

const COLS = {
  ext: ['match', 'code', 'code match', 'n° match', 'no match', 'numero'], date: ['date', 'jour'], h: ['heure', 'horaire', 'time'],
  a: ['eqa_nom', 'equipe a', 'domicile', 'recevant', 'equipe domicile', 'locaux', 'home'], b: ['eqb_nom', 'equipe b', 'exterieur', 'visiteur', 'visiteurs', 'equipe exterieur', 'away'],
  place: ['salle', 'lieu', 'gymnase', 'location'], sets: ['set', 'sets', 'resultat'], opp: ['adversaire', 'opponent'],
};
function csv(txt) {
  const first = txt.slice(0, txt.indexOf('\n') + 1 || undefined), sep = [';', '\t', ','].reduce((a, b) => first.split(b).length > first.split(a).length ? b : a);
  const [h, ...ls] = rows(txt, sep), hs = h.map(plain), at = {};
  for (const k in COLS) at[k] = COLS[k].map(n => hs.indexOf(n)).find(i => i >= 0) ?? -1;
  if (at.date < 0 || (at.a < 0 && at.opp < 0)) return null;
  const g = (r, k) => at[k] < 0 ? '' : r[at[k]] || '';
  return ls.map(r => ({ ext: g(r, 'ext'), date: readDate(g(r, 'date')), h: readTime(g(r, 'h') || g(r, 'date')), a: g(r, 'a') || g(r, 'opp'), b: g(r, 'b'), place: g(r, 'place'), sets: readSets(g(r, 'sets')) }));
}

const split = s => { const x = s.split(/\s+(?:-|–|—|vs\.?|contre|\/)\s+/i); return x.length === 2 ? x : [s, '']; };
function ics(txt) {
  const un = s => s.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
  return txt.replace(/\r?\n[ \t]/g, '').split('BEGIN:VEVENT').slice(1).map(b => {
    const g = k => { const x = b.match(new RegExp(`^${k}(;[^:\\r\\n]*)?:(.*)$`, 'm')); return x ? x[2].trim() : ''; };
    const when = s => { const x = s.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?/); return !x ? null : { all: !x[4], d: x[7] ? new Date(Date.UTC(x[1], x[2] - 1, x[3], x[4], x[5])) : new Date(x[1], x[2] - 1, x[3], x[4] || 0, x[5] || 0) }; };
    const s = when(g('DTSTART')), e = when(g('DTEND')); if (!s || g('STATUS') === 'CANCELLED') return {};
    const [a, y] = split(un(g('SUMMARY'))), len = e && !s.all ? Math.round((e.d - s.d) / 6e4) : 0;
    return { ext: g('UID'), date: `${s.d.getFullYear()}-${p2(s.d.getMonth() + 1)}-${p2(s.d.getDate())}`, h: s.all ? '' : `${p2(s.d.getHours())}:${p2(s.d.getMinutes())}`, a, b: y, place: un(g('LOCATION')), sets: '', min: len >= 30 && len <= 240 ? len : 0 };
  });
}

// Texte collé : chaque date ouvre un match, suivie des équipes, dans l'ordre de la page
function text(txt) {
  const tk = txt.split(/\t|\r?\n|\s{2,}|;/).map(s => s.trim()).filter(Boolean), out = [];
  const code = s => /^[A-Z0-9]{2,5}\d{2,3}$/.test(s); let last = '';
  for (let t of tk) {
    let c = t.match(/^([A-Z0-9]{2,5}\d{2,3})\s+(?=\d)/); if (c) { last = c[1]; t = t.slice(c[0].length); }
    if (code(t)) { last = t; continue; }
    const date = readDate(t);
    if (date) { out.push({ ext: last, date, h: '', a: '', b: '', place: '', sets: '' }); last = ''; t = t.replace(/\b\d{4}-\d{1,2}-\d{1,2}\b|\b\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}\b/, ' ').trim(); }
    const m = out.at(-1); if (!m || !t) continue;
    if (!m.h && readTime(t)) { m.h = readTime(t); t = t.replace(/\b\d{1,2}\s?[:hH]\s?\d{2}\b/, ' ').trim(); }
    if (!m.sets && readSets(t)) { m.sets = readSets(t); continue; }
    t = t.replace(/^(lun|mar|mer|jeu|ven|sam|dim)[a-z]*\.?(\s+(à|a))?\s*/i, '').replace(/^[\s,|àa-]+(?=[A-ZÉ])/, '').trim();
    if (t.length < 3 || !/[a-zA-ZÀ-ÿ]{2}/.test(t) || /^(journ|jo?\s?\d|date|heure|match|arbitre|score|total|set)/i.test(t)) continue;
    if (!m.a) { const [a, b] = split(t); m.a = a; m.b = b; } else if (!m.b) m.b = t; else if (!m.place) m.place = t;
  }
  return out;
}

export function parseMatches(txt) {
  txt = txt.replace(/^\uFEFF/, '').trim();
  const list = (txt.includes('BEGIN:VCALENDAR') ? ics(txt) : csv(txt) || text(txt)).filter(m => m.date && m.a && ![m.a, m.b].some(n => plain(n) === 'xxxxx' || /^exempt/.test(plain(n))));
  const seen = new Set();
  return list.map(m => ({ ...m, ext: m.ext || `${m.date} ${plain(m.a)} ${plain(m.b)}` })).filter(m => !seen.has(m.ext + m.date) && seen.add(m.ext + m.date));
}
// Équipes présentes, de la plus fréquente à la moins fréquente
export function teams(list) {
  const n = {}; list.forEach(m => { if (m.b) [m.a, m.b].forEach(t => { n[t] = (n[t] || 0) + 1; }); });
  return Object.entries(n).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0], 'fr')).map(x => x[0]);
}
export function forTeam(list, team) {
  return (team ? list.filter(m => m.a === team || m.b === team) : list).map(m => {
    const home = team ? m.a === team : null, s = m.sets && team ? (home ? m.sets : [...m.sets].reverse().join('')) : m.sets;
    return { ext: m.ext, date: m.date, h: m.h, opp: team ? (home ? m.b : m.a) : [m.a, m.b].filter(Boolean).join(' - '), home, place: m.place, res: s || '', min: m.min || 0 };
  }).sort((x, y) => (x.date + x.h < y.date + y.h ? -1 : 1));
}
// Ajoute les nouveaux matchs et met à jour les anciens (match reporté, score), sans toucher au ressenti
export function merge(events, list, uid) {
  let add = 0, upd = 0;
  for (const m of list) {
    const e = events.find(x => x.kind === 'match' && (x.ext === m.ext || (!x.ext && x.date === m.date)));
    const { min, ...o } = m;
    if (!e) { events.push({ id: uid(), kind: 'match', feel: 0, min: min || 90, ...o }); add++; continue; }
    const ch = Object.keys(o).filter(k => o[k] !== '' && o[k] !== null && o[k] !== e[k]); if (ch.length) upd++;
    ch.forEach(k => { e[k] = o[k]; });
  }
  return { add, upd };
}

// Dates d'entraînement de la saison, hors coupures et hors séances supprimées à la main
export function seasonDates(s, from, addDays, kdate) {
  const out = []; let k = s.from > from ? s.from : from;
  for (let n = 0; k <= s.to && n < 800; n++, k = addDays(k, 1)) {
    const d = s.days[kdate(k).getDay()];
    if (d && !(s.skip || []).includes(k) && !s.off.some(o => k >= o.from && k <= o.to)) out.push({ date: k, h: d.h, min: d.min });
  }
  return out;
}
