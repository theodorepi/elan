import { CATS, EQUIP, SKILLS, TEMPLATES, TESTS, slug } from './exos.js';
import * as L from './logic.js';
import * as M from './matchs.js';
import * as C from './charts.js';
import * as store from './store.js';
import { S, save, uid, exo, tpl } from './store.js';

const { nf, clock, dkey, kdate, addDays, monday, fmtSet, fmtTarget, isSec, hasA } = L;
const $ = s => document.querySelector(s), main = $('main'), nav = $('nav'), sheet = $('#sheet'), toastEl = $('#toast');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const today = () => dkey(Date.now());
const fdate = (k, o = { weekday: 'long', day: 'numeric', month: 'long' }) => kdate(k).toLocaleDateString('fr-FR', o);
const cap = s => s[0].toUpperCase() + s.slice(1);
const pl = (n, w, ws = w + 's') => `${nf(n, 0)} ${n < 2 ? w : ws}`;
const go = h => { if (location.hash === '#' + h) render(); else location.hash = h; };

const PATHS = {
  home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  chart: 'M4 20V10M10 20V4M16 20v-7M21 20H3', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', left: 'm15 5-7 7 7 7', right: 'm9 5 7 7-7 7',
  down: 'm5 9 7 7 7-7', up: 'm5 15 7-7 7 7', check: 'm5 12.5 4.5 4.5L19 7', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', swap: 'M4 8h14l-4-4M20 16H6l4 4',
  star: 'm12 4 2.4 5.1 5.6.7-4.1 3.9 1 5.6L12 16.6l-4.9 2.7 1-5.6L4 9.8l5.6-.7z', play: 'M8 5v14l11-7z', pause: 'M8 5v14M16 5v14', prev: 'M18 6 9 12l9 6zM6 6v12', nextp: 'M6 6l9 6-9 6zM18 6v12', grip: 'M5 9h14M5 15h14',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', info: 'M12 11v6M12 7.5v.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', x: 'M6 6l12 12M18 6 6 18', dots: 'M5 12h.01M12 12h.01M19 12h.01', edit: 'M4 20h4L19 9l-4-4L4 16z', link: 'M9 15l6-6M10 7l2-2a4 4 0 0 1 6 6l-2 2M14 17l-2 2a4 4 0 0 1-6-6l2-2',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[n]}" ${n === 'dots' ? 'stroke-width="3.5"' : ''}/></svg>`;
const vm = (m, v) => `${nf(v, L.METRICS[m].d ?? 1)} ${L.METRICS[m].unit}`;
const xs = id => S.ex[id] || {}, setX = (id, o) => { S.ex[id] = { ...xs(id), ...o }; };
const ball = `<svg class="ball" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" class="b1"/><path class="b2" d="M100 100C92 60 104 24 134 10 170 24 194 58 196 96 162 78 128 80 100 100Z"/><path class="b2" d="M100 100C138 114 164 142 166 169 136 194 96 202 62 188 94 168 106 136 100 100Z"/><path class="b2" d="M100 100C70 126 34 134 9 126 -2 90 12 50 41 24 42 62 64 88 100 100Z"/><path class="b3" d="M100 100C92 60 104 24 134 10M100 100C128 80 162 78 196 96M100 100C138 114 164 142 166 169M100 100C106 136 94 168 62 188M100 100C70 126 34 134 9 126M100 100C64 88 42 62 41 24M117 90C113 56 128 32 154 21M101 122C133 139 144 162 139 186M83 91C53 108 28 106 7 94"/><circle cx="100" cy="100" r="96" class="b3"/></svg>`;
const btn = (a, label, cls = '', data = '') => `<button class="btn ${cls}" data-a="${a}" ${data}>${label}</button>`;
const ico = (a, name, label, data = '', cls = '') => `<button class="icb ${cls}" data-a="${a}" aria-label="${label}" ${data}>${ic(name)}</button>`;
const seg = (a, cur, opts, data = '') => `<div class="seg" role="group">${opts.map(([v, n]) => `<button ${data} data-a="${a}" data-v="${v}" aria-pressed="${v === cur}">${n}</button>`).join('')}</div>`;
const chips = (a, cur, opts) => `<div class="chips scroll">${opts.map(([v, n]) => `<button data-a="${a}" data-v="${esc(v)}" aria-pressed="${v === cur}">${esc(n)}</button>`).join('')}</div>`;
const top = (t, right = '', back = '') => `<header class="top">${back ? ico('back', 'left', 'Retour', `data-to="${back}"`) : ''}<h1>${t}</h1>${right}</header>`;
const empty = (t, d, b = '') => `<div class="empty"><h2>${t}</h2><p>${d}</p>${b}</div>`;

// ---------- Fenêtres et annulation
let sheetFn = null, undoSnap = null, toastT;
const drawSheet = () => { const y = sheet.scrollTop; sheet.innerHTML = sheetFn(); sheet.scrollTop = y; };
const open = f => { sheetFn = f; drawSheet(); sheet.scrollTop = 0; if (!sheet.open) sheet.showModal(); };
const close = () => sheet.open && sheet.close();
sheet.addEventListener('close', () => render());
sheet.addEventListener('click', e => { if (e.target === sheet) close(); });
const head = t => `<header class="sh"><h2>${t}</h2>${ico('close', 'x', 'Fermer')}</header>`;
function toast(msg, act = '') {
  clearTimeout(toastT); toastEl.innerHTML = `<span>${msg}</span>${act}`; toastEl.hidden = false;
  toastT = setTimeout(() => { toastEl.hidden = true; }, act ? 7000 : 3000);
}
// Message à l'intérieur d'une fenêtre ouverte
const toastIn = m => { const p = sheet.querySelector('#zn'); if (p) { p.textContent = m; p.setAttribute('role', 'alert'); } };
const undoable = (msg, f) => { undoSnap = store.snapshot(); f(); save(); render(); toast(msg, '<button data-a="undo">Annuler</button>'); };

// ---------- Accueil
const EV = { entr: 'Entraînement volley', match: 'Match' };
const evName = e => e.kind === 'match' && e.opp ? `Match : ${e.opp}` : EV[e.kind];
const evInfo = e => [e.h, e.home === true ? 'à domicile' : e.home === false ? 'à l’extérieur' : ''].filter(Boolean).join(', ');
const dayItems = k => {
  const linked = new Set(S.plan.map(p => p.log).filter(Boolean));
  return [
    ...S.plan.filter(p => p.date === k && tpl(p.tpl)).map(p => ({ p, name: tpl(p.tpl).name, done: p.log, late: !p.log && k < today() })),
    ...S.events.filter(e => e.date === k).map(e => ({ e, name: evName(e), done: e.feel, late: !e.feel && k < today() })),
    ...S.logs.filter(l => dkey(l.t) === k && !linked.has(l.id)).map(l => ({ name: l.name, done: l.id })),
  ];
};
// Un circuit dure un temps exact, une séance classique est estimée
const finOf = t => !t.circ && t.fin?.items.length ? t.fin : null;
const mins = t => t.circ ? Math.ceil(L.circLen(t.circ, t.items.length) / 60) : L.estimate(t.items) + (finOf(t) ? Math.ceil(L.circLen(t.fin.circ, t.fin.items.length) / 60) : 0);
const summary = t => `${pl(t.items.length, 'exercice')}${finOf(t) ? ` + ${L.CIRC[t.fin.circ.m].name}` : ''} · ${t.circ ? `${L.CIRC[t.circ.m].name}, ` : 'environ '}${L.dur(mins(t))}`;
const ago = t => { const d = Math.round((kdate(today()) - kdate(dkey(t))) / L.DAY); return d < 1 ? 'faite aujourd’hui' : d === 1 ? 'faite hier' : d < 14 ? `faite il y a ${d} jours` : d < 60 ? `faite il y a ${Math.floor(d / 7)} semaines` : `faite il y a ${Math.floor(d / 30)} mois`; };
// Séances faites ces 60 derniers jours d'abord, la plus fréquente en tête
const byUse = () => { const u = new Map(S.tpls.map(t => [t, L.usage(S.logs, t.id, Date.now())])), used = S.tpls.filter(t => u.get(t).n).sort((a, b) => u.get(b).n - u.get(a).n || u.get(b).t - u.get(a).t); return { u, used, rest: S.tpls.filter(t => !used.includes(t)) }; };
const circTxt = c => `${L.CIRC[c.m].name}, ${pl(c.rounds, 'tour')} · ${c.on} s ${c.m === 'emom' ? 'par exercice' : 'd’effort'}${c.off ? `, ${c.off} s de repos` : ''}`;
// Volley terminé et pas encore noté : le ressenti se donne en une touche
const rateCards = es => es.map(e => `<div class="rate"><p><b>${esc(evName(e))}</b><span>${e.date === today() ? 'Aujourd’hui' : e.date === addDays(today(), -1) ? 'Hier' : cap(fdate(e.date, { weekday: 'long' }))}${e.h ? `, ${esc(e.h)}` : ''}</span></p>${feelBar('evFeel', e.feel, `data-id="${e.id}"`)}</div>`).join('');
const demoBar = () => store.hasDemo() ? `<p class="note">Tu vois des données d'exemple. <button class="lk" data-a="demoOff">Les effacer</button></p>` : '';

function vHome() {
  const k = today(), items = dayItems(k), next = items.filter(i => i.p && !i.done), games = items.filter(i => i.e), wk = monday(k);
  const week = Array.from({ length: 7 }, (_, i) => addDays(wk, i));
  const n = S.logs.filter(l => dkey(l.t) >= wk).length, rate = S.events.filter(e => L.toRate(e, Date.now())).sort((a, b) => a.date < b.date ? 1 : -1), st = L.streak(S.logs, k), last = [...S.logs].sort((a, b) => b.t - a.t)[0];
  const up = S.plan.filter(p => p.date > k && !p.log && tpl(p.tpl)).sort((a, b) => a.date < b.date ? -1 : 1)[0];
  const upBtn = up ? btn('plan', 'Voir la prochaine séance', 'ghost', `data-id="${up.id}"`) : '';
  let hero;
  if (S.live) hero = `<p>Séance en cours</p><h2>${esc(S.live.name)}</h2><p>${S.live.circ ? circTxt(S.live.circ) : pl(S.live.items.flatMap(i => i.sets).filter(s => s.ok).length, 'série validée', 'séries validées')}</p>${btn('go', 'Reprendre', 'go', 'data-to="live"')}`;
  else if (next[0]) { const t = tpl(next[0].p.tpl); hero = `<p>Au programme</p><h2>${esc(t.name)}</h2><p>${summary(t)}</p>${btn('start', 'Commencer', 'go', `data-id="${t.id}" data-plan="${next[0].p.id}"`)}${btn('plan', 'Voir le contenu', 'ghost', `data-id="${next[0].p.id}"`)}`; }
  else if (games.some(g => !g.done)) { const { e } = games.find(g => !g.done); hero = `<p>Aujourd'hui</p><h2>${EV[e.kind]}</h2><p>${esc([e.opp && `Contre ${e.opp}`, evInfo(e) || L.dur(e.min)].filter(Boolean).join(' · '))}</p>${rate.includes(e) ? '' : btn('ev', 'Voir le détail', 'go', `data-id="${e.id}"`)}`; }
  else if (items.some(i => i.done && !i.e)) hero = `<p>Aujourd'hui</p><h2>Séance faite</h2><p>${up ? `Prochaine : ${esc(tpl(up.tpl).name)}, ${fdate(up.date, { weekday: 'long' })}` : 'Rien d’autre de prévu'}</p>${btn('go', 'Voir le bilan', 'go', `data-to="bilan-${items.find(i => i.done && !i.e).done}"`)}${upBtn}`;
  else hero = `<p>Rien de prévu</p><h2>On s'entraîne ?</h2><p>${up ? `Prochaine : ${esc(tpl(up.tpl).name)}, ${fdate(up.date, { weekday: 'long' })}` : 'Choisis une séance et lance-toi'}</p>${btn('choose', 'Choisir une séance', 'go')}${upBtn}`;
  const more = S.live ? next.filter(i => i.p.id !== S.live.plan && i.p.tpl !== S.live.tpl) : next.slice(1), mt = S.events.filter(e => e.kind === 'match' && e.date > k).sort((a, b) => a.date < b.date ? -1 : 1)[0], jm = mt && Math.round((kdate(mt.date) - kdate(k)) / L.DAY);
  return top(cap(fdate(k)), ico('go', 'gear', 'Réglages', 'data-to="reglages"')) + demoBar() +
    `<section class="hero">${ball}<div>${hero}</div></section>
    ${rate.length ? `<section><h2>Comment c'était ?</h2>${rateCards(rate)}</section>` : ''}
    ${games.some(g => !rate.includes(g.e)) && (S.live || next[0] || games.every(g => g.done)) ? `<div class="ev">${games.filter(g => !rate.includes(g.e)).map(evBtn).join('')}</div>` : ''}
    ${weekCard(k)}
    ${more.length ? `<ul class="rows">${more.map(i => `<li><button data-a="plan" data-id="${i.p.id}"><b>${esc(i.name)}</b><span>Aussi prévue aujourd'hui</span></button></li>`).join('')}</ul>` : ''}
    <section><div class="week">${week.map(d => { const it = dayItems(d); return `<button data-a="day" data-k="${d}" class="${d === k ? 'now' : ''}" aria-label="${fdate(d)}, ${it.length ? it.map(i => esc(i.name)).join(', ') : 'rien'}"><span>${fdate(d, { weekday: 'narrow' })}</span><b>${kdate(d).getDate()}</b><span class="dots">${dots(it)}</span></button>`; }).join('')}</div></section>
    <section class="figs"><div><b>${n}</b><span>${n < 2 ? 'séance' : 'séances'} cette semaine</span></div><div><b>${st}</b><span>${st < 2 ? 'semaine' : 'semaines'} d'affilée</span></div></section>
    ${mt ? `<section><h2>Prochain match</h2><ul class="rows"><li><button data-a="ev" data-id="${mt.id}"><b>${esc(mt.opp || 'Match')}</b><span>${esc([cap(fdate(mt.date)), evInfo(mt)].filter(Boolean).join(', '))}</span><em>${jm === 1 ? 'Demain' : `Dans ${jm} jours`}</em></button></li></ul></section>` : ''}
    ${last ? `<section><h2>Dernier bilan</h2><ul class="rows">${logRow(last)}</ul></section>` : ''}
    <div class="two">${btn('choose', 'Autre séance', 'soft')}${btn('free', 'Séance libre', 'soft')}${games.length ? '' : btn('volNow', 'Noter un volley', 'soft')}</div>`;
}
const dots = it => it.slice(0, 3).map(i => `<i class="${i.e ? i.e.kind === 'match' ? 'gm' : 'vol' : i.done ? 'done' : i.late ? 'late' : 'todo'}"></i>`).join('');
const logRow = l => { const r = L.recordsIn(S.logs, l, exo).length; return `<li><button data-a="go" data-to="bilan-${l.id}"><b>${esc(l.name)}</b><span>${cap(fdate(dkey(l.t), { weekday: 'short', day: 'numeric', month: 'short' }))} · ${L.dur(l.min)} · ${pl(L.countSets(l), 'série')}</span>${r ? `<em>${pl(r, 'record')}</em>` : ''}${ic('right')}</button></li>`; };

// ---------- Séances, exercices, figures
const libTabs = cur => seg('go2', cur, [['seances', 'Séances'], ['exos', 'Exercices'], ['figures', 'Figures']]);
const F = { cat: '', group: '', q: '' };
const allByUse = () => { const { used, rest } = byUse(); return [...used, ...rest]; };
function vTpls() {
  const { u, used, rest } = byUse(), row = t => `<li><button data-a="go" data-to="seance-${t.id}"><b>${esc(t.name)}</b><span>${u.get(t).t ? `${cap(ago(u.get(t).t))} · ${L.dur(mins(t))}` : summary(t)}</span>${ic('right')}</button></li>`;
  const sec = (n, ts) => ts.length ? `<section><h2>${n}</h2><ul class="rows">${ts.map(row).join('')}</ul></section>` : '';
  return top('Séances', ico('newTpl', 'plus', 'Créer une séance')) + libTabs('seances') +
    (S.tpls.length ? sec('Tes habituelles', used) + Object.entries({ ...CATS, circ: 'Circuits chronométrés' }).map(([c, n]) => sec(n, rest.filter(t => t.circ ? c === 'circ' : (CATS[t.cat] ? t.cat : 'muscu') === c))).join('')
      : empty('Aucune séance', 'Crée la tienne en choisissant tes exercices.')) +
    `<div class="two">${btn('newTpl', 'Créer une séance', 'main')}${TEMPLATES.some(t => !tpl(t.id)) ? btn('restore', 'Remettre les modèles', 'soft') : ''}</div>`;
}
function vTpl(id) {
  const t = tpl(id); if (!t) return gone('seances');
  return top(esc(t.name), ico('go', 'edit', 'Modifier', `data-to="edit-${id}"`) + ico('tplMenu', 'dots', 'Plus d’actions', `data-id="${id}"`), 'seances') +
    `<p class="sub">${CATS[t.cat] || ''} · ${summary(t)}</p>${t.circ ? `<p>${circTxt(t.circ)}${t.circ.pause ? `, ${clock(t.circ.pause)} entre les tours` : ''}</p>` : ''}
    <ol class="rows">${t.items.map(i => { const e = exo(i.ex); return `<li class="${i.ss && !t.circ ? 'ss' : ''}"><button data-a="go" data-to="exo-${i.ex}"><b>${esc(e.name)}</b><span>${itemTxt(t, i, e)}</span>${ic('right')}</button></li>`; }).join('')}</ol>
    ${finOf(t) ? `<section><h2>Circuit de fin</h2><p>${circTxt(t.fin.circ)}</p><ol class="rows">${t.fin.items.map(i => `<li><button data-a="go" data-to="exo-${i.ex}"><b>${esc(exo(i.ex).name)}</b><span>${itemTxt(t.fin, i, exo(i.ex))}</span>${ic('right')}</button></li>`).join('')}</ol></section>` : ''}
    ${t.items.length ? '' : empty('Séance vide', 'Ajoute des exercices pour la lancer.')}
    <div class="bar">${btn('planTpl', 'Planifier', 'soft', `data-id="${id}"`)}${t.items.length ? btn('start', 'Commencer', 'main', `data-id="${id}"`) : btn('go', 'Ajouter des exercices', 'main', `data-to="edit-${id}"`)}</div>`;
}
const itemTxt = (t, i, e) => t.circ ? t.circ.m === 'emom' ? `${i.lo} ${isSec(e.type) ? 's' : 'reps'}${e.uni ? ' par côté' : ''} chaque tour` : `${t.circ.on} s` : `${fmtTarget(e.type, i)}${e.uni ? ' par côté' : ''} · ${i.ss ? 'enchaîné avec le suivant' : `repos ${clock(i.rest)}`}`;
const gone = to => empty('Introuvable', 'Cet élément a été supprimé.', btn('go', 'Revenir', 'main', `data-to="${to}"`));

let openItem = 0, eb = ''; // eb : « data-b » quand on dessine le circuit de fin
const blk = d => d.b ? eT().fin : eT(), itKey = d => d.b ? 'f' + d.n : +d.n;
const step = (f, i, label, val, unit = '') => `<div class="st"><span>${label}</span><div>${ico('itm', 'minus', `${label} : moins`, `${eb} data-f="${f}" data-n="${i}" data-d="-1"`)}<output>${val}${unit}</output>${ico('itm', 'plus', `${label} : plus`, `${eb} data-f="${f}" data-n="${i}" data-d="1"`)}</div></div>`;
const cstep = (f, label, val) => `<div class="st"><span>${label}</span><div>${ico('cst', 'minus', `${label} : moins`, `${eb} data-f="${f}" data-d="-1"`)}<output>${val}</output>${ico('cst', 'plus', `${label} : plus`, `${eb} data-f="${f}" data-d="1"`)}</div></div>`;
const circBox = t => { const c = t.circ, sc = n => n < 60 ? `${n} s` : clock(n); return `<div class="box">${cstep('rounds', 'Tours', c.rounds)}${cstep('on', c.m === 'emom' ? 'Temps par exercice' : 'Effort', sc(c.on))}${c.m === 'emom' ? '' : cstep('off', 'Repos', sc(c.off)) + cstep('pause', 'Pause entre les tours', c.pause ? sc(c.pause) : 'Aucune')}</div>
  <p class="sub">${c.m === 'emom' ? 'Tu fais tes reps au début de chaque intervalle, et le temps restant sert de repos.' : 'Tu fais le plus de reps propres possible pendant l’effort.'} Un tour passe tous les exercices une fois.${t.items.length ? ` Durée totale : ${clock(L.circLen(c, t.items.length))}.` : ''}</p>`; };
function edList(o, b = '') {
  const c = o.circ, it = `${b ? 'data-b="1"' : ''} data-n=`; eb = b ? 'data-b="1"' : '';
  const out = (c ? circBox(o) : '') + `<ol class="rows ed" ${eb}>${o.items.map((i, n) => { const e = exo(i.ex), s = isSec(e.type), u = s ? ' s' : '', on = openItem === (b ? 'f' + n : n); return `<li class="${i.ss && !c ? 'ss' : ''}"><div class="edh"><span class="grip" data-grip="${n}">${ic('grip')}</span><button data-a="openItem" ${it}"${n}" aria-expanded="${on}"><b>${esc(e.name)}</b><span>${itemTxt(o, i, e)}</span>${ic(on ? 'up' : 'down')}</button></div>
      ${on ? `<div class="box">${c ? c.m === 'emom' ? step('lo', n, s ? 'Durée' : 'Reps par tour', i.lo, u) : '' : `${step('sets', n, 'Séries', i.sets)}${step('lo', n, s ? 'Durée min.' : 'Reps min.', i.lo, u)}${step('hi', n, s ? 'Durée max.' : 'Reps max.', i.hi, u)}${i.ss ? '' : step('rest', n, 'Repos', clock(i.rest))}`}
        ${n < o.items.length - 1 && !c ? `<label class="sw"><span>Enchaîner avec le suivant</span><input type="checkbox" data-c="ss" data-n="${n}" ${i.ss ? 'checked' : ''}></label>` : ''}
        <div class="acts">${ico('move', 'up', 'Monter', `${it}"${n}" data-d="-1" ${n ? '' : 'disabled'}`)}${ico('move', 'down', 'Descendre', `${it}"${n}" data-d="1" ${n < o.items.length - 1 ? '' : 'disabled'}`)}${ico('swapItem', 'swap', 'Remplacer', `${it}"${n}"`)}${ico('delItem', 'trash', 'Retirer', `${it}"${n}"`)}</div></div>` : ''}</li>`; }).join('')}</ol>`;
  eb = ''; return out;
}
const CM = Object.entries(L.CIRC).map(([k, c]) => [k, c.name]);
function vEdit(id) {
  const t = tpl(id); if (!t) return gone('seances');
  return top('Modifier la séance', '', 'seance-' + id) +
    `<label class="fld">Nom<input id="tname" data-i="tname" data-id="${id}" value="${esc(t.name)}" placeholder="Ma séance" autocomplete="off"></label>
    <div class="fld">Type${chips('tcat', t.cat, Object.entries(CATS))}</div>
    <div class="fld">Déroulé${seg('tcirc', t.circ?.m || '', [['', 'Séries'], ...CM])}</div>${edList(t)}
    ${t.items.length ? '' : `<p class="sub">Aucun exercice pour l'instant.</p>`}
    ${t.circ || !t.items.length ? '' : t.fin ? `<section class="finb"><h2>Circuit de fin</h2>${seg('tcirc', t.fin.circ.m, CM, 'data-b="1"')}${edList(t.fin, 1)}<div class="two">${btn('addItems', 'Ajouter au circuit', 'soft', 'data-b="1"')}${btn('finDel', 'Retirer le circuit', 'soft')}</div></section>` : btn('finAdd', 'Finir par un circuit chronométré', 'soft')}
    <div class="bar">${btn('addItems', 'Ajouter des exercices', t.items.length ? 'soft' : 'main')}${t.items.length ? btn('go', 'Terminé', 'main', `data-to="seance-${id}"`) : ''}</div>`;
}

// Liste filtrable, partagée par la bibliothèque et le sélecteur
const hasGear = e => !S.set.equip || e.equip.every(q => S.set.equip.includes(q));
const keys = new Map(), mkKeys = e => ({ n: [slug(e.name), ...(e.alt || e.en || '').split(' / ').filter(Boolean).map(slug)], x: slug(e.group) });
const keysOf = e => { if (!e.alt) return mkKeys(e); if (!keys.has(e)) keys.set(e, mkKeys(e)); return keys.get(e); }; // seuls les exercices perso peuvent changer
const filtered = f => { const q = slug(f.q || ''), rk = new Map(); return store.allExos().filter(e => { if (!hasGear(e)) return false; if (!q) return (!f.cat || e.cat === f.cat) && (!f.group || e.group === f.group); const k = keysOf(e), r = L.searchRank(k.n, k.x, q); rk.set(e, r); return r >= 0; }).sort((a, b) => (rk.get(a) || 0) - (rk.get(b) || 0) || a.name.localeCompare(b.name, 'fr')); };
// Les derniers exercices faits, du plus récent au plus ancien
const recent = () => [...new Set([...S.logs].sort((a, b) => b.t - a.t).slice(0, 12).flatMap(l => l.items.map(i => i.ex)))];
const filters = (f, a) => {
  const gs = [...new Set(store.allExos().filter(e => !f.cat || e.cat === f.cat).map(e => e.group))];
  return `<label class="find">${ic('search')}<input id="q-${a}" type="search" data-i="q" data-l="${a}" value="${esc(f.q)}" placeholder="Nom français ou anglais" aria-label="Rechercher un exercice" autocomplete="off"></label>
  ${chips(a + 'Cat', f.cat, [['', 'Tout'], ...Object.entries(CATS)])}${f.cat ? chips(a + 'Grp', f.group, [['', 'Tous les groupes'], ...gs.map(g => [g, g])]) : ''}
  <button class="lk" data-a="gear">Matériel : ${S.set.equip ? pl(S.set.equip.length, 'type choisi', 'types choisis') : 'tout'}</button>`;
};
const enName = e => e.en && slug(e.en) !== slug(e.name) ? esc(e.en) : '';
const exoRow = (e, sel) => `<li class="xr"><button data-a="${sel ? 'pick' : 'go'}" data-id="${e.id}" data-to="exo-${e.id}" ${sel ? `aria-pressed="${sel.includes(e.id)}"` : ''}><b>${esc(e.name)}</b><span>${[enName(e), esc(e.group)].filter(Boolean).join(' · ')}</span>${sel ? `<i class="ck">${ic('check')}</i>` : ''}</button>${sel ? '' : favBtn(e.id)}</li>`;
const favBtn = id => `<button class="icb fav" data-a="fav" data-id="${id}" aria-pressed="${!!xs(id).fav}" aria-label="Favori">${ic('star')}</button>`;
const exoRows = (f, sel) => {
  const es = filtered(f), rows = l => `<ul class="rows">${l.map(e => exoRow(e, sel)).join('')}</ul>`;
  const fav = f.q ? [] : es.filter(e => xs(e.id).fav), rc = f.q ? [] : recent().map(id => es.find(e => e.id === id)).filter(e => e && !fav.includes(e)).slice(0, 8);
  return `${fav.length ? `<h2 class="lh">Favoris</h2>${rows(fav)}` : ''}${rc.length ? `<h2 class="lh">Récents</h2>${rows(rc)}` : ''}${fav.length || rc.length ? '<h2 class="lh">Tous</h2>' : ''}<p class="sub">${pl(es.length, 'exercice')}</p>${rows(es)}
  ${es.length ? '' : `<p class="sub">Aucun résultat${S.set.equip ? ' avec ton matériel' : ''}. Tu peux créer ton propre exercice.</p>`}`;
};
const vExos = () => top('Exercices', ico('newExo', 'plus', 'Créer un exercice')) + libTabs('exos') + filters(F, 'lib') + `<div id="list-lib">${exoRows(F)}</div>`;

let P = null;
const pickSheet = () => head(P.title) + filters(P, 'pk') + `<div id="list-pk">${exoRows(P, P.sel)}</div><div class="bar">${btn('newExo', 'Créer un exercice', 'soft')}${P.multi ? btn('pickOk', P.sel.length ? `Ajouter (${P.sel.length})` : 'Ajouter', 'main', P.sel.length ? '' : 'disabled') : ''}</div>`;
const picker = o => { P = { q: '', cat: '', group: '', sel: [], ...o }; open(pickSheet); };

let metric = null;
function vExo(id) {
  const e = exo(id); if (e.gone && !L.historyOf(S.logs, id).length) return gone('exos');
  const h = L.historyOf(S.logs, id), ms = L.metricsOf(e.type, e.bw).filter(m => L.series(h, m).length), g = goalOf('ex', id), m = ms.includes(metric) ? metric : g && ms.includes(g.m) ? g.m : L.mainMetric(e.type, h, e.bw);
  if (m) charts.push(() => C.line($('#cx'), L.series(h, m), L.METRICS[m].unit, L.METRICS[m].d, g?.m === m ? goalLine(g) : null));
  return top(esc(e.name), (e.gone ? '' : favBtn(id)) + (S.custom.includes(e) ? ico('newExo', 'edit', 'Modifier', `data-id="${id}"`) : ''), 'hist') +
    `${enName(e) ? `<p class="en" lang="en">${esc(e.alt ? e.alt.replace(/ \/ /g, ', ') : e.en)}</p>` : ''}<p class="sub">${CATS[e.cat] || ''} · ${esc(e.group)}${e.uni ? ' · par côté' : ''}</p><p class="cue">${esc(e.cue)}</p>
    <p class="sub">${e.equip.length ? e.equip.map(q => EQUIP[q]).join(', ') : 'Sans matériel'} · <a href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.name + ' exercice technique')}" target="_blank" rel="noopener">Voir en vidéo</a></p>
    <label class="fld">Ma note<input id="xnote" data-i="xnote" data-id="${id}" value="${esc(xs(id).note)}" placeholder="Siège cran 4, prise large" autocomplete="off"></label>
    ${e.bw && !L.bodyAt(Date.now()) ? '<button class="adv" data-a="go" data-to="mesure-poids">Note ton poids pour qu’il compte dans cet exercice</button>' : ''}
    ${m ? `<section><h2>Progression</h2>${ms.length > 1 ? seg('metric', m, ms.map(x => [x, L.METRICS[x].name])) : ''}<div class="chart" id="cx"></div>${goalSlot('ex', id)}</section>
    <section class="figs">${ms.slice(0, 2).map(x => `<div><b>${nf(L.bestOf(x, L.series(h, x).map(p => p.v)), L.METRICS[x].d ?? 1)}<small> ${L.METRICS[x].unit}</small></b><span>${L.METRICS[x].name}, record</span></div>`).join('')}</section>
    <section><h2>Historique</h2><ul class="rows">${h.slice(-30).reverse().map(x => `<li><button data-a="go" data-to="bilan-${x.log}"><b>${cap(fdate(dkey(x.t), { day: 'numeric', month: 'long', year: 'numeric' }))}</b><span>${x.work.map(s => fmtSet(e.type, s)).join(', ')}</span>${ic('right')}</button></li>`).join('')}</ul></section>` : `<p class="sub">Tes performances apparaîtront ici après ta première séance avec cet exercice.</p>${goalMs(id).length ? goalSlot('ex', id) : ''}`}
    <div class="bar">${btn('toTpl', 'Ajouter à une séance', 'main', `data-id="${id}"`)}</div>`;
}
const goalTxt = ([ex, n, g]) => `${n} × ${g}${isSec(exo(ex).type) ? ' s' : ''}`;
const vSkills = () => top('Figures') + libTabs('figures') + `<ul class="skills">${SKILLS.map(s => { const { cur } = L.skillStep(s, S.logs, S.skills); return `<li><button data-a="go" data-to="figure-${s.id}"><b>${s.name}</b><span>${cur < s.steps.length ? `Étape en cours : ${esc(exo(s.steps[cur][0]).name)}, ${goalTxt(s.steps[cur])}` : 'Figure acquise'}</span><i class="prog" role="img" aria-label="${cur} étapes sur ${s.steps.length}">${s.steps.map((_, i) => `<u class="${i < cur ? 'on' : ''}"></u>`).join('')}</i></button></li>`; }).join('')}</ul>`;
function vSkill(id) {
  const s = SKILLS.find(x => x.id === id); if (!s) return gone('figures');
  const { ok, cur } = L.skillStep(s, S.logs, S.skills);
  return top(s.name, '', 'figures') + `<p class="cue">${s.goal}.</p><p class="sub">Une étape se valide seule quand tu atteins l'objectif en séance. Tu peux aussi la cocher.</p>
    <ol class="steps">${s.steps.map((st, i) => `<li class="${ok[i] ? 'ok' : ''} ${i === cur ? 'cur' : ''}"><button class="tick" data-a="tick" data-s="${s.id}" data-n="${i}" aria-pressed="${ok[i]}" aria-label="Étape acquise">${ic('check')}</button><button class="stx" data-a="go" data-to="exo-${st[0]}"><b>${esc(exo(st[0]).name)}</b><span>Objectif : ${goalTxt(st)}</span></button></li>`).join('')}</ol>
    ${cur < s.steps.length ? `<div class="bar">${btn('toTpl', 'Ajouter à une séance', 'soft', `data-id="${s.steps[cur][0]}"`)}${btn('trainSkill', 'Travailler l’étape', 'main', `data-id="${id}"`)}</div>` : ''}`;
}

// ---------- Planning
let mode = 'sem', ref = today();
function vPlan() {
  const k = today(), wk = monday(ref), first = ref.slice(0, 8) + '01', m0 = monday(first);
  const title = mode === 'sem' ? `${fdate(wk, { day: 'numeric', month: 'short' })} au ${fdate(addDays(wk, 6), { day: 'numeric', month: 'short' })}` : cap(fdate(first, { month: 'long', year: 'numeric' }));
  const nW = Math.ceil(((kdate(first).getDay() + 6) % 7 + new Date(+ref.slice(0, 4), +ref.slice(5, 7), 0).getDate()) / 7);
  return top('Planning', ico('planOn', 'plus', 'Planifier une séance', `data-k="${k}"`)) + seg('mode', mode, [['sem', 'Semaine'], ['mois', 'Mois'], ['saison', 'Saison']]) + (mode === 'saison' ? vSeason() :
    `<div class="pager">${ico('page', 'left', 'Précédent', 'data-d="-1"')}<button class="lk" data-a="now">${title}</button>${ico('page', 'right', 'Suivant', 'data-d="1"')}</div>` +
    (mode === 'sem' ? `<ul class="days">${Array.from({ length: 7 }, (_, i) => addDays(wk, i)).map(d => `<li class="${d === k ? 'now' : ''}"><div class="dt"><span>${fdate(d, { weekday: 'short' })}</span><b>${kdate(d).getDate()}</b></div><div class="ev">${dayItems(d).map(evBtn).join('')}${clash(d) ? `<p class="sub">Grosse séance jambes ${clash(d)}</p>` : ''}</div>${ico('planOn', 'plus', `Planifier le ${fdate(d)}`, `data-k="${d}"`)}</li>`).join('')}</ul>${loadBox(wk)}${wk <= k ? btn('go', 'Bilan de la semaine', 'soft', `data-to="semaine-${wk}"`) : ''}`
      : `<div class="month">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}${Array.from({ length: nW * 7 }, (_, i) => addDays(m0, i)).map(d => { const it = dayItems(d); return `<button data-a="day" data-k="${d}" class="${d.slice(0, 7) === ref.slice(0, 7) ? '' : 'out'} ${d === k ? 'now' : ''}" aria-label="${fdate(d)}, ${pl(it.length, 'séance')}"><b>${kdate(d).getDate()}</b><span>${dots(it)}</span></button>`; }).join('')}</div>
      <p class="key"><i class="done"></i>Faite<i class="todo"></i>Prévue<i class="late"></i>Manquée<i class="vol"></i>Volley<i class="gm"></i>Match</p>`));
}
// Séance jambes prévue le jour ou la veille d'un match
const inCirc = o => o.items.map(i => ({ ...i, sets: o.circ.rounds })), allSets = t => t.circ ? inCirc(t) : [...t.items, ...(finOf(t) ? inCirc(t.fin) : [])];
const clash = d => {
  if (d < today() || !S.plan.some(p => p.date === d && !p.log && tpl(p.tpl) && L.heavyLegs(allSets(tpl(p.tpl)), exo))) return '';
  const m = x => S.events.some(e => e.date === x && e.kind === 'match'); return m(d) ? 'le jour d’un match' : m(addDays(d, 1)) ? 'la veille d’un match' : '';
};
const loadBox = wk => {
  const { gym, vol } = L.weekLoad(S.logs, S.events, wk), n = gym + vol, us = L.usualLoad(S.logs, S.events, wk); if (!n) return '';
  const r = us && n / us;
  return `<section class="load"><h2>Charge de la semaine</h2><div class="figs"><div><b>${nf(n, 0)}</b><span>${us ? `Habituelle : ${nf(us, 0)}` : 'Minutes × effort sur 10'}</span></div></div>
    <div class="split" aria-hidden="true">${vol ? `<i class="v" style="flex:${vol}"></i>` : ''}${gym ? `<i class="g" style="flex:${gym}"></i>` : ''}</div><p class="key"><i class="vol"></i>Volley ${nf(vol, 0)}<i class="done"></i>Séances ${nf(gym, 0)}</p>
    ${r > 1.3 ? `<p>C'est nettement plus que d'habitude (+${nf((r - 1) * 100, 0)} %).</p>` : ''}<p class="sub">Durée en minutes multipliée par l'effort ressenti sur 10. Une séance sans ressenti compte comme « Soutenu ».</p></section>`;
};
const evBtn = i => i.e ? `<button class="volley" data-a="ev" data-id="${i.e.id}">${i.done ? ic('check') : ''}<b>${esc(i.name)}</b><span>${i.e.res && i.done ? esc(i.e.res) : i.late ? 'À noter' : esc(i.e.h || L.dur(i.e.min))}</span></button>` : `<button class="${i.done ? 'done' : i.late ? 'late' : ''}" ${i.done ? `data-a="go" data-to="bilan-${i.done}"` : `data-a="plan" data-id="${i.p.id}"`}>${i.done ? ic('check') : ''}<b>${esc(i.name)}</b>${i.late ? '<span>Manquée</span>' : ''}</button>`;
const daySheet = k => () => head(cap(fdate(k))) + `<div class="ev">${dayItems(k).map(evBtn).join('') || '<p class="sub">Rien de prévu.</p>'}</div><div class="bar">${btn('planOn', 'Planifier une séance', 'main', `data-k="${k}"`)}</div>`;
let Q = null;
const planSheet = () => head('Planifier') + `${seg('pkind', Q.kind, [['', 'Séance'], ['entr', 'Volley'], ['match', 'Match']])}${Q.kind ? `${Q.kind === 'match' ? `<label class="fld">Adversaire<input id="popp" data-i="popp" value="${esc(Q.opp)}" autocomplete="off"></label>` : ''}<div class="two"><label class="fld">Heure<input type="time" id="ph" data-i="ph" value="${esc(Q.h)}"></label><label class="fld">Durée (min)<input id="pmin" inputmode="numeric" data-i="pmin" value="${Q.min}"></label></div>` : `<label class="fld">Séance<select id="ptpl" data-c="ptpl">${allByUse().map(t => `<option value="${t.id}" ${t.id === Q.tpl ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>`}
  <label class="fld">Date<input type="date" id="pdate" data-c="pdate" value="${Q.date}"></label>
  <div class="fld">Répéter chaque semaine${chips('prep', Q.rep, [['1', 'Une seule fois'], ['4', '4 semaines'], ['8', '8 semaines'], ['12', '12 semaines'], ...(S.season && S.season.to > Q.date ? [['s', 'Toute la saison']] : [])])}</div>
  <div class="bar">${btn('planOk', 'Planifier', 'main')}</div>`;
const evSheet = id => () => { const e = S.events.find(x => x.id === id); return head(EV[e.kind]) + `<p class="sub">${esc([cap(fdate(e.date)), evInfo(e), e.place].filter(Boolean).join(' · '))}</p>
  ${e.kind === 'match' ? `<label class="fld">Adversaire<input id="evopp" data-i="evf" data-f="opp" data-id="${id}" value="${esc(e.opp)}" autocomplete="off"></label><div class="two"><label class="fld">Score (nous-eux)<input id="evres" data-i="evf" data-f="res" data-id="${id}" value="${esc(e.res)}" placeholder="3-1" autocomplete="off"></label><label class="fld">Lieu<input id="evpl" data-i="evf" data-f="place" data-id="${id}" value="${esc(e.place)}" autocomplete="off"></label></div>` : ''}
  <div class="fld">Ressenti${feelBar('evFeel', e.feel, `data-id="${id}"`)}</div>
  <div class="two"><label class="fld">Heure<input type="time" id="evh" data-i="evf" data-f="h" data-id="${id}" value="${esc(e.h)}"></label><label class="fld">Durée (min)<input id="evmin" inputmode="numeric" data-i="evmin" data-id="${id}" value="${e.min}"></label></div>
  <label class="fld">Date<input type="date" id="evd" data-c="evd" data-id="${id}" value="${e.date}"></label>
  <div class="stack">${btn('gearDone', 'Terminé', 'main')}${btn('evDel', 'Supprimer', 'soft', `data-id="${id}"`)}${e.serie && S.events.some(x => x.serie === e.serie && x.date > e.date) ? btn('evDel', 'Supprimer celui-ci et les suivants', 'soft', `data-id="${id}" data-all="1"`) : ''}</div>`; };
// ---------- Saison de volley
const JOURS = [[1, 'Lundi'], [2, 'Mardi'], [3, 'Mercredi'], [4, 'Jeudi'], [5, 'Vendredi'], [6, 'Samedi'], [0, 'Dimanche']];
const dm = d => fdate(d, { day: 'numeric', month: 'short', year: 'numeric' });
function vSeason() {
  const k = today(), s = S.season, ms = S.events.filter(e => e.kind === 'match').sort((a, b) => a.date + (a.h || '') < b.date + (b.h || '') ? -1 : 1), left = ms.filter(m => m.date >= k).length;
  const won = ms.filter(m => m.res && +m.res[0] > +m.res[2]).length, pl0 = ms.filter(m => m.res).length; let mo = '';
  return `<section><h2>Entraînements</h2>${s ? `<p>${JOURS.filter(([d]) => s.days[d]).map(([d, n]) => `${n}${s.days[d].h ? ` ${esc(s.days[d].h)}` : ''}`).join(', ') || 'Aucun jour choisi'}</p><p class="sub">Du ${dm(s.from)} au ${dm(s.to)}${s.off.length ? `, ${pl(s.off.length, 'coupure')}` : ''}</p>` : '<p class="sub">Choisis tes jours une fois, l’appli remplit le planning jusqu’à la fin de la saison.</p>'}${btn('season', s ? 'Modifier la saison' : 'Préparer ma saison', s ? 'soft' : 'main')}</section>
    <section><h2>Matchs</h2>${ms.length ? `<div class="figs f3"><div><b>${left}</b><span>à venir</span></div><div><b>${ms.length - left}</b><span>${ms.length - left < 2 ? 'passé' : 'passés'}</span></div>${pl0 ? `<div><b>${won}</b><span>${won < 2 ? 'victoire' : 'victoires'} sur ${pl0}</span></div>` : ''}</div>` : '<p class="sub">Importe le calendrier de la fédération, ou ajoute tes matchs un par un avec le bouton +.</p>'}${btn('imp', ms.length ? 'Mettre à jour le calendrier' : 'Importer le calendrier', ms.length ? 'soft' : 'main')}</section>
    ${ms.map((m, i) => { const x = m.date.slice(0, 7), h = x === mo ? '' : `${i ? '</ul></section>' : ''}<section><h2>${cap(fdate(x + '-01', { month: 'long', year: 'numeric' }))}</h2><ul class="ms">`; mo = x; return `${h}<li class="${m.date < k ? 'past' : ''}"><button data-a="ev" data-id="${m.id}"><span class="dt"><span>${fdate(m.date, { weekday: 'short' })}</span><b>${kdate(m.date).getDate()}</b></span><span><b>${esc(m.opp || 'Match')}</b><span>${esc([evInfo(m), m.place].filter(Boolean).join(' · ')) || 'Horaire à préciser'}</span></span>${m.res ? `<em>${esc(m.res)}</em>` : ic('right')}</button></li>`; }).join('')}${ms.length ? '</ul></section>' : ''}`;
}
let Z = null;
const seasonSheet = () => head('Ma saison') + `<div class="two"><label class="fld">Début<input type="date" id="zf" data-c="z" data-f="from" value="${Z.from}"></label><label class="fld">Fin<input type="date" id="zt" data-c="z" data-f="to" value="${Z.to}"></label></div>
  <div class="fld">Jours d'entraînement<div class="wrap jj">${JOURS.map(([d, n]) => `<button data-a="zday" data-d="${d}" aria-pressed="${!!Z.days[d]}" aria-label="${n}">${n.slice(0, 3)}</button>`).join('')}</div></div>
  ${JOURS.filter(([d]) => Z.days[d]).map(([d, n]) => `<div class="jr"><b>${n}</b><label>Heure<input type="time" id="zh${d}" data-i="zd" data-d="${d}" data-f="h" value="${esc(Z.days[d].h)}"></label><label>Minutes<input id="zm${d}" inputmode="numeric" data-i="zd" data-d="${d}" data-f="min" value="${Z.days[d].min}"></label></div>`).join('')}
  <div class="fld">Coupures (vacances, trêve)${Z.off.map((o, i) => `<div class="jr"><label>Du<input type="date" id="zof${i}" data-c="zo" data-n="${i}" data-f="from" value="${o.from}"></label><label>Au<input type="date" id="zot${i}" data-c="zo" data-n="${i}" data-f="to" value="${o.to}"></label>${ico('zdel', 'trash', 'Supprimer la coupure', `data-n="${i}"`)}</div>`).join('')}${btn('zadd', 'Ajouter une coupure', 'soft')}</div>
  <p class="sub" id="zn">${zCount()}</p>
  <div class="bar">${S.season ? btn('zoff', 'Tout retirer', 'soft') : ''}${btn('zok', 'Remplir le planning', 'main')}</div>`;
const zDates = () => M.seasonDates(Z, today(), addDays, kdate);
const zCount = () => Z.from > Z.to ? 'La fin doit venir après le début.' : `${pl(zDates().length, 'entraînement')} à venir.`;
// Entraînements générés que l'on peut remplacer : à venir, sans ressenti, jamais modifiés à la main
const auto = e => e.auto && !e.own && !e.feel && e.date >= today();
let G = null;
const impSheet = () => head('Calendrier des matchs') + (G.list ? impList() : `<p>Sur le site de la fédération, ouvre le calendrier de ton championnat.</p>
  <label class="btn main" for="mf">Choisir un fichier CSV ou ICS</label><input type="file" id="mf" class="vh" accept=".csv,.ics,.txt,text/csv,text/calendar,text/plain" data-c="mfile">
  <label class="fld">Ou colle ici les lignes du calendrier copiées sur la page<textarea id="mtxt" rows="5" data-i="mtxt">${esc(G.txt)}</textarea></label>
  ${G.err ? `<p role="alert"><b>${G.err}</b></p>` : ''}<div class="bar">${btn('mread', 'Lire le texte', 'soft')}</div>`);
const impList = () => { const l = M.forTeam(G.list, G.team), on = l.filter(m => !G.no.includes(m.ext)); return `${G.teams.length ? `<label class="fld">Ton équipe<select id="mteam" data-c="mteam">${G.teams.map(t => `<option ${t === G.team ? 'selected' : ''}>${esc(t)}</option>`).join('')}<option value="" ${G.team ? '' : 'selected'}>Tous les matchs</option></select></label>` : ''}
  <p class="sub">Vérifie les dates et décoche ce que tu ne veux pas.</p><ul class="rows">${l.map(m => `<li><button data-a="mno" data-x="${esc(m.ext)}" aria-pressed="${!G.no.includes(m.ext)}"><b>${esc(m.opp || 'Match')}</b><span>${esc([dm(m.date), evInfo(m), m.res].filter(Boolean).join(' · '))}</span><i class="ck">${ic('check')}</i></button></li>`).join('')}</ul>
  <div class="bar">${btn('mback', 'Retour', 'soft')}${btn('mok', `Importer (${on.length})`, 'main', on.length ? '' : 'disabled')}</div>`; };
function readCal(txt) {
  const list = M.parseMatches(txt); if (!list.length) { G.err = 'Aucun match trouvé. Il faut au moins une date et une équipe par match.'; return drawSheet(); }
  const ts = M.teams(list); Object.assign(G, { list, teams: ts, team: ts.includes(S.set.team) ? S.set.team : ts[0] || '', no: [], err: '' }); open(impSheet);
}
// Aperçu : ce que contient une séance, sans la lancer
const recipe = t => { const es = t.items.map(i => exo(i.ex)), al = [...es, ...(finOf(t)?.items || []).map(i => exo(i.ex))], zones = [...new Set(al.map(e => e.group))], gear = [...new Set(al.flatMap(e => e.equip))];
  return `<ol class="rcp">${t.items.map((i, n) => `<li class="${i.ss && !t.circ ? 'ss' : ''}"><b>${esc(es[n].name)}</b><span>${t.circ ? itemTxt(t, i, es[n]).replace(' chaque tour', '') : fmtTarget(es[n].type, i) + (es[n].uni ? ' par côté' : '')}</span></li>`).join('')}</ol>
  ${finOf(t) ? `<p><b>Puis ${circTxt(t.fin.circ)}</b><br>${t.fin.items.map(i => esc(exo(i.ex).name)).join(', ')}</p>` : ''}${t.circ ? `<p>${circTxt(t.circ)}${t.circ.pause ? `, ${clock(t.circ.pause)} entre les tours` : ''}</p>` : ''}${t.items.length ? `<dl class="rcd"><dt>Zones</dt><dd>${esc(zones.join(', '))}</dd><dt>Matériel</dt><dd>${gear.length ? gear.map(q => EQUIP[q]).join(', ') : 'Aucun'}</dd></dl>` : '<p class="sub">Séance vide.</p>'}`; };
const peekSheet = id => () => { const t = tpl(id); return head(esc(t.name)) + `<p class="sub">${summary(t)}</p>${recipe(t)}<div class="bar">${btn('go', 'Ouvrir la séance', 'soft', `data-to="seance-${id}"`)}${btn('start', 'Commencer', 'main', `data-id="${id}"`)}</div>`; };
const planMenu = id => () => { const p = S.plan.find(x => x.id === id), t = tpl(p.tpl); return head(esc(t.name)) + `<p class="sub">${cap(fdate(p.date))} · ${summary(t)}</p>${recipe(t)}
  <label class="fld">Déplacer au<input type="date" id="mv" data-c="mv" data-id="${id}" value="${p.date}"></label>
  <div class="stack">${btn('start', 'Commencer maintenant', 'main', `data-id="${t.id}" data-plan="${id}"`)}${btn('go', 'Ouvrir la séance', 'soft', `data-to="seance-${t.id}"`)}${btn('unplan', 'Retirer du planning', 'soft', `data-id="${id}"`)}${p.serie && S.plan.some(x => x.serie === p.serie && x.date > p.date && !x.log) ? btn('unplan', 'Retirer celle-ci et les suivantes', 'soft', `data-id="${id}" data-all="1"`) : ''}</div>`; };

// ---------- Séance en cours
const mkSets = (e, n, lo, ex) => { const last = L.historyOf(S.logs, ex).filter(h => !h.circ).at(-1)?.work; return Array.from({ length: n }, (_, k) => { const s = last?.[Math.min(k, last.length - 1)]; const a = hasA(e.type) && e.type !== 'cht' && s ? s.a : 0; return { a, a0: a, b: s?.b || lo, ok: false }; }); };
const mkItem = i => ({ ex: i.ex, lo: i.lo, hi: i.hi, rest: i.rest, ss: !!i.ss, sets: mkSets(exo(i.ex), i.sets, i.lo, i.ex) });
// Réglages habituels d'un exercice : les derniers utilisés, sinon ceux d'une séance qui le contient déjà
const pick4 = ({ sets, lo, hi, rest }) => ({ sets, lo, hi, rest }), keepDef = i => setX(i.ex, { def: pick4(i) });
const defItem = ex => {
  const t = exo(ex).type, d = xs(ex).def || S.tpls.filter(x => !x.circ).flatMap(x => x.items).find(i => i.ex === ex);
  return { ex, sets: 3, lo: isSec(t) ? 20 : t === 'cm' ? 3 : 8, hi: isSec(t) ? 40 : t === 'cm' ? 5 : 12, rest: exo(ex).cat === 'mob' ? 20 : 90, ...(d && pick4(d)), ss: false };
};
function begin(o) {
  if (S.live) { close(); toast('Termine d’abord ta séance en cours.'); return go('live'); }
  S.live = { id: uid(), start: Date.now(), last: 0, cur: 0, restEnd: 0, restDur: 0, hold: 0, ...o, items: o.items.map(o.circ ? mkCirc(o.circ) : mkItem) };
  if (o.circ) { S.live.circ = { ...o.circ }; S.live.c0 = S.live.pausedAt = Date.now(); S.live.sk = []; circK = -1; }
  save(); close(); go('live');
}
const curSet = it => it.sets.findIndex(s => !s.ok);
const WHY = { top: 'Objectif atteint la dernière fois : passe à', easy: 'C’était facile la dernière fois : passe à', room: 'Tu avais de la marge la dernière fois : passe à', heavy: 'Trop lourd la dernière fois : descends à', more: 'Il t’en restait 3 ou plus : passe à', less: 'Sous l’objectif et sans marge : descends à' };
const rirBar = s => `<div class="rir" role="group" aria-label="Répétitions encore possibles sur la série faite"><span>Il t'en restait ?</span>${[0, 1, 2, 3].map(n => `<button data-a="rir" data-v="${n}" aria-pressed="${s.r === n}">${n === 3 ? '3+' : n}</button>`).join('')}</div>`;
let cueOn = false, circK = -1, circB = 0;
// ---------- Circuit chronométré
const mkCirc = c => i => { const e = exo(i.ex), last = L.historyOf(S.logs, i.ex).filter(h => h.circ).at(-1)?.work[0]; return { ex: i.ex, lo: i.lo, hi: i.hi, rest: 0, ss: false, sets: [], a: hasA(e.type) && last ? last.a : 0, b: c.m === 'emom' ? i.lo : isSec(e.type) ? c.on : last?.b || i.lo }; };
const circEl = (v, now = Date.now()) => ((v.pausedAt || now) - v.c0) / 1000;
const circTotal = v => L.circLen(v.circ, v.items.length) + L.PREP;
const circCount = v => L.circDone(L.circSteps(v.circ, v.items.length), circEl(v), v.items.length, v.sk);
function vCirc(v) {
  const c = v.circ, steps = L.circSteps(c, v.items.length), el = circEl(v), p = L.circAt(steps, el), hd = act => `<header class="top live">${ico('go', 'down', 'Réduire', 'data-to="aujourdhui"')}<h1>${esc(v.name)}<small>${L.CIRC[c.m].name}</small></h1>${act}</header>`;
  if (v.done || p.end) {
    const n = circCount(v), any = n.some(Boolean);
    return hd('') + `<h2 class="big1">${p.end ? 'Circuit terminé' : 'Circuit arrêté'}</h2><p class="sub">${any ? 'Vérifie ce que tu as fait à chaque tour, puis enregistre.' : 'Aucun effort terminé pour l’instant.'}</p>
      <ul class="cres">${v.items.map((i, k) => { const e = exo(i.ex), f = (x, l) => `<label class="fld">${l}<input id="c${k}${x}" inputmode="decimal" data-i="cr" data-n="${k}" data-f="${x}" value="${String(i[x]).replace('.', ',')}" autocomplete="off"></label>`; return n[k] ? `<li><p><b>${esc(e.name)}</b><span>${pl(n[k], 'tour')}</span></p><div>${hasA(e.type) ? f('a', L.labelA(e.type)) : ''}${f('b', isSec(e.type) ? 'Secondes par tour' : `Reps par tour${e.uni ? ' et par côté' : ''}`)}</div></li>` : ''; }).join('')}</ul>
      <div class="stack">${any ? btn('circSave', 'Enregistrer et voir le bilan', 'main') : ''}${p.end ? '' : btn('circBack', 'Reprendre le circuit', any ? 'soft' : 'main')}${v.main ? btn('finSkip', 'Terminer sans le circuit', 'soft') : btn('abandon', 'Abandonner sans enregistrer', 'soft')}</div>`;
  }
  const s = steps[p.n], idle = !v.go, e = exo(v.items[s.i].ex), nw = steps.slice(p.n + 1).find(x => x.k === 'work'), tgt = i => c.m === 'emom' ? `${i.lo} ${isSec(exo(i.ex).type) ? 's' : 'reps'}${exo(i.ex).uni ? ' par côté' : ''}` : '';
  if (idle) return hd('') + `<h2 class="big1">Prêt ?</h2><p>${circTxt(c)}${c.pause ? `, ${clock(c.pause)} entre les tours` : ''}</p><p class="sub">Durée totale : ${clock(L.circLen(c, v.items.length))}. Tu as ${L.PREP} secondes pour te placer, puis l’appli sonne à chaque changement.</p>
    <ol class="rows">${v.items.map(i => `<li><button data-a="go" data-to="exo-${i.ex}"><b>${esc(exo(i.ex).name)}</b><span>${tgt(i) || `${c.on} s`}</span>${ic('right')}</button></li>`).join('')}</ol><div class="two">${v.main ? btn('finBack', 'Revenir à la séance', 'soft') + btn('finSkip', 'Terminer sans le circuit', 'soft') : btn('abandon', 'Annuler', 'soft')}</div><div class="dock">${btn('circGo', 'Lancer', 'go')}</div>`;
  return hd('<button class="lk" data-a="circStop">Arrêter</button>') + `<section class="circ ${s.k}"><p class="ph">${{ prep: 'Place-toi', work: 'Effort', rest: 'Repos', pause: 'Pause' }[s.k]}<span>Tour ${s.r} sur ${c.rounds}</span></p>
    <b class="ct" id="ct">${clock(Math.ceil(p.left))}</b><i class="cb"><u id="cb"></u></i>
    <div><p>${s.k === 'work' ? 'Maintenant' : 'À suivre'}</p><h2>${esc(e.name)}</h2><p class="tg">${tgt(v.items[s.i]) || '&nbsp;'}</p></div></section>
    <p class="cnx">${s.k !== 'work' ? esc(e.cue) : nw ? `Ensuite : <b>${esc(exo(v.items[nw.i].ex).name)}</b>` : 'Dernier effort'}</p>
    <div class="cc">${ico('circSkip', 'prev', 'Étape précédente', 'data-d="-1"')}${`<button class="cp" data-a="circPause" aria-label="${v.pausedAt ? 'Reprendre' : 'Mettre en pause'}">${ic(v.pausedAt ? 'play' : 'pause')}</button>`}${ico('circSkip', 'nextp', 'Étape suivante', 'data-d="1"')}</div>
    <p class="sub cr">${v.pausedAt ? 'En pause' : `Encore <span id="cl">${clock(circTotal(v) - el)}</span>`}</p>`;
}
function circTick(v, now) {
  if (v.done || v.pausedAt) return;
  const steps = L.circSteps(v.circ, v.items.length), el = circEl(v, now), p = L.circAt(steps, el), here = route()[0] === 'live';
  if (p.end) { v.done = v.last = Math.min(now, v.c0 + circTotal(v) * 1000); if (el - circTotal(v) < 5) ring(); save(); if (here) render(); return; }
  const s = steps[p.n], left = Math.ceil(p.left);
  if (p.n !== circK) { const late = el - s.from; if (circK >= 0 && late < 2) { s.k === 'work' ? beep([1175], .4) : beep([660, 660]); buzz(s.k === 'work' ? 400 : [150, 100, 150]); } circK = p.n; circB = 0; if (here) render(); return; }
  if (left <= 3 && left !== circB) { circB = left; beep([880]); }
  const t = $('#ct'); if (!t) return; t.textContent = clock(left); $('#cb').style.width = p.left / s.dur * 100 + '%'; const cl = $('#cl'); if (cl) cl.textContent = clock(circTotal(v) - el);
}
function vLive() {
  const v = S.live; if (v?.circ) return vCirc(v); if (!v) return empty('Aucune séance en cours', 'Choisis une séance pour commencer.', btn('choose', 'Choisir une séance', 'main'));
  const it = v.items[v.cur], headr = `<header class="top live">${ico('go', 'down', 'Réduire', 'data-to="aujourdhui"')}<h1>${esc(v.name)}<small id="el"></small></h1><button class="lk" data-a="finish">Terminer</button></header>`;
  if (!it) return headr + empty('Séance libre', 'Ajoute ton premier exercice pour démarrer.') + `<div class="dock">${btn('liveAdd', 'Ajouter un exercice', 'go')}</div>`;
  const e = exo(it.ex), t = e.type, last = L.historyOf(S.logs, it.ex).filter(h => !h.circ).at(-1), c = curSet(it);
  const w = n => it.sets.slice(0, n + 1).filter(s => !s.k).length, prev = it.sets.filter(s => s.ok && !s.k).at(-1), tg = { n: it.sets.filter(s => !s.k).length, lo: it.lo, hi: it.hi };
  // charge conseillée : d'après la série précédente, ou d'après la dernière séance avant la première série
  const sg = c < 0 || it.sets[c].k ? null : prev ? it.sets[c].a === prev.a ? L.suggestNow(t, tg, prev, S.set.step) : null : L.suggest(t, tg, last, S.set.step), adv = sg && (['heavy', 'less'].includes(sg.why) ? it.sets[c].a > sg.a : it.sets[c].a < sg.a);
  const asked = v.items.flatMap(i => i.sets).find(s => s.ask);
  const inp = (f, label, val) => `<div class="big"><span>${label}</span><div>${ico('ls', 'minus', `${label} : moins`, `data-f="${f}" data-d="-1"`)}<input id="l${f}" data-i="ls" data-f="${f}" inputmode="decimal" value="${String(val).replace('.', ',')}" aria-label="${label}" autocomplete="off">${ico('ls', 'plus', `${label} : plus`, `data-f="${f}" data-d="1"`)}</div></div>`;
  const nx = v.items[v.cur + 1], all = v.items.every(i => curSet(i) < 0);
  return headr + `<div class="segs">${v.items.map((i, n) => `<button data-a="jump" data-n="${n}" aria-label="${esc(exo(i.ex).name)}" ${n === v.cur ? 'aria-current="true"' : ''}><i><u style="width:${i.sets.filter(s => s.ok).length / i.sets.length * 100}%"></u></i></button>`).join('')}</div>
    <div class="ttl"><h2>${esc(e.name)}</h2>${ico('liveMenu', 'dots', 'Actions sur l’exercice')}</div>
    <div class="goal"><p>Objectif ${fmtTarget(t, it)}${e.uni ? ' par côté' : ''}${it.ss && nx ? `, enchaîne avec ${esc(exo(nx.ex).name)}` : ''}</p><button class="lk" data-a="cue" aria-expanded="${cueOn}">Consigne ${ic(cueOn ? 'up' : 'down')}</button></div>
    ${cueOn ? `<p class="cue">${enName(e) ? `<span lang="en">${enName(e)}</span>` : ''}${esc(e.cue) || 'Pas de consigne pour cet exercice.'}</p>` : ''}
    ${xs(it.ex).note ? `<button class="mynote" data-a="exNote">${ic('edit')}<span>${esc(xs(it.ex).note)}</span></button>` : ''}
    ${last ? `<p class="lastp"><span>La dernière fois</span> ${L.fmtSets(t, last.work)}</p>` : ''}
    ${adv ? `<button class="adv" data-a="adv" data-v="${sg.a}" data-w="${sg.why}"><span>${WHY[sg.why]} ${nf(sg.a, 2)} kg</span>${ic('right')}</button>` : ''}
    ${warmFor(it).length ? `<button class="adv" data-a="addWarm"><span>Ajouter l'échauffement : ${warmFor(it).map(s => `${nf(s.a, 2)} × ${s.b}`).join(', ')}</span>${ic('plus')}</button>` : ''}
    <ol class="sets">${it.sets.map((s, n) => `<li class="${s.ok ? 'ok' : ''} ${n === c ? 'cur' : ''}"><div class="ln1"><button class="no" data-a="warm" data-n="${n}" aria-label="${s.k ? 'Échauffement' : `Série ${w(n)}`}, changer le type">${s.k ? 'É' : w(n)}</button>
      ${s.ok ? `<button class="val" data-a="redo" data-n="${n}"><b>${fmtSet(t, s)}</b><span>${s.r === undefined ? '' : `marge ${s.r === 3 ? '3+' : s.r} · `}Corriger</span></button>` : n === c ? `<b class="val"><span id="curv">${fmtSet(t, s)}</span><span>${s.k ? 'Échauffement' : 'En cours'}</span></b>` : `<span class="val">${fmtSet(t, s)}</span>`}</div></li>`).join('')}</ol>
    <div class="two">${btn('setAdd', 'Ajouter une série', 'soft')}${it.sets.length > 1 ? btn('setDel', 'Enlever une série', 'soft') : ''}</div>
    <div class="dock ${v.restEnd ? 'rest' : ''}">${v.restEnd ? `<div class="rt"><b id="rest">${clock((v.restEnd - Date.now()) / 1000)}</b>${btn('rest', '−15', '', 'data-d="-15" aria-label="15 secondes de moins"')}${btn('rest', '+15', '', 'data-d="15" aria-label="15 secondes de plus"')}${btn('skip', 'Passer', 'go')}<i><u id="restbar"></u></i></div>` : ''}
      ${asked && (v.restEnd || all || asked.r === undefined) ? rirBar(asked) : ''}
      ${c >= 0 ? `<div class="bigs">${hasA(t) ? inp('a', L.labelA(t), it.sets[c].a) : ''}${inp('b', isSec(t) ? 'Secondes' : 'Répétitions', it.sets[c].b)}</div>${e.bar ? `<p class="plates" id="plates">${platesTxt(it.ex, it.sets[c].a)}</p>` : ''}` : ''}
      ${v.restEnd ? ''
      : c >= 0 ? `<div class="duo">${isSec(t) ? btn('hold', v.hold ? 'Arrêter <span id="hold">0 s</span>' : 'Chrono', 'soft') : ''}${btn('valid', 'Valider la série', 'go')}</div>` : all ? v.fin ? `<div class="duo">${btn('finish', 'Terminer', 'soft')}${btn('finGo', `Lancer : ${L.CIRC[v.fin.circ.m].name}`, 'go')}</div>` : btn('finish', 'Voir le bilan', 'go') : btn('next', 'Exercice suivant', 'go')}</div>`;
}
const barOf = id => xs(id).bar ?? S.set.bar;
const platesTxt = (id, w) => { const b = barOf(id); if (!w) return `Barre de ${nf(b, 2)} kg comprise`; const p = L.plates(w, b, S.set.plates);
  return p.under ? `Moins que la barre (${nf(b, 2)} kg)` : `${p.out.length ? `Par côté : <b>${p.out.map(x => nf(x, 2)).join(' + ')}</b>` : 'Barre seule'}${p.left ? `, il manque ${nf(p.left, 2)} kg` : ''}`; };
const warmFor = it => { const e = exo(it.ex), s = it.sets[0]; return e.type !== 'kg' || it.nowarm || it.sets.some(x => x.ok || x.k) || !['muscu', 'explo'].includes(e.cat) ? [] : L.warmup(s.a, e.bar ? barOf(it.ex) : 0, S.set.step); };
const noteSheet = id => () => head('Note et réglages') + `<label class="fld">Ma note sur ${esc(exo(id).name)}<textarea id="xnote" data-i="xnote" data-id="${id}" rows="3" placeholder="Siège cran 4, prise large">${esc(xs(id).note)}</textarea></label>
  ${exo(id).bar ? `<div class="fld">Poids de la barre${chips('exBar', String(barOf(id)), BARS)}</div>` : ''}<div class="bar">${btn('gearDone', 'Terminé', 'main')}</div>`;
const BARS = [['20', '20 kg'], ['15', '15 kg'], ['10', '10 kg'], ['8', '8 kg'], ['25', '25 kg'], ['0', 'Sans barre']];
const liveMenu = () => { const v = S.live, n = v.cur; return head(esc(exo(v.items[n].ex).name)) + `<div class="stack">${btn('go', 'Fiche et progression', 'soft', `data-to="exo-${v.items[n].ex}"`)}${btn('exNote', exo(v.items[n].ex).bar ? 'Note et poids de la barre' : 'Ma note', 'soft')}${btn('liveSwap', 'Remplacer', 'soft')}${btn('liveAdd', 'Ajouter un exercice à la séance', 'soft')}${n < v.items.length - 1 ? btn('liveLater', 'Faire plus tard', 'soft') : ''}${btn('liveDel', 'Retirer de la séance', 'soft')}</div>`; };
const finSheet = () => { const ss = S.live.items.flatMap(i => i.sets), left = ss.filter(s => !s.ok).length, ok = ss.length - left; return head('Terminer la séance ?') + `<p class="sub">${ok ? `${pl(ok, 'série validée', 'séries validées')}${left ? `, ${pl(left, 'non faite', 'non faites')}` : ''}.` : 'Aucune série validée pour l’instant.'}</p><div class="stack">${S.live.fin && ok ? btn('finGo', 'Passer au circuit de fin', 'main') : ''}${ok ? btn('finishOk', 'Terminer et voir le bilan', S.live.fin ? 'soft' : 'main') : ''}${btn('close', 'Continuer', 'soft')}${btn('abandon', 'Abandonner sans enregistrer', 'soft')}</div>`; };
function finish() {
  const v = S.live, now = Date.now(), end = v.last && now - v.last > 12e5 ? v.last : now;
  const items = v.items.map(i => ({ ex: i.ex, sets: i.sets.filter(s => s.ok).map(s => ({ a: hasA(exo(i.ex).type) ? s.a : 0, b: s.b, ...(s.k && { k: 'w' }), ...(s.r !== undefined && { r: s.r }) })), ...(i.c && { c: 1 }) })).filter(i => i.sets.length);
  if (!items.length) return open(finSheet);
  const l = { id: v.id, tpl: v.tpl || '', name: v.name, ...(v.circ && (v.main ? { fin: v.circ } : { circ: v.circ })), t: v.start, min: Math.max(1, Math.round((end - v.start) / 6e4)), feel: 0, note: '', items };
  S.logs.push(l);
  if (!l.circ) v.items.filter(i => !i.c && i.sets.some(s => s.ok && !s.k)).forEach(i => keepDef({ ...i, sets: i.sets.filter(s => !s.k).length }));
  const p = S.plan.find(x => x.id === v.plan) || S.plan.find(x => x.tpl === v.tpl && x.date === dkey(v.start) && !x.log);
  if (p) p.log = l.id;
  S.live = null; save(); close(); edit = false; location.replace('#bilan-' + l.id);
}

// ---------- Bilan
let edit = false;
const feelBar = (a, v, d = '') => `<div class="feel" role="group" aria-label="Ressenti">${FEEL.map((f, i) => `<button data-a="${a}" data-v="${i + 1}" ${d} aria-pressed="${v === i + 1}">${f}</button>`).join('')}</div>`;
const FEEL = ['Facile', 'Correct', 'Soutenu', 'Dur', 'Épuisant'];
function vLog(id) {
  const l = S.logs.find(x => x.id === id); if (!l) return gone('progres');
  const rec = L.recordsIn(S.logs, l, exo), vol = L.volume(l, exo);
  const fig = [[L.dur(l.min), 'Durée'], [nf(L.countSets(l), 0), 'Séries'], vol ? [`${nf(vol, 0)}<small> kg</small>`, 'Volume soulevé'] : [nf(l.items.length, 0), 'Exercices']];
  return top(esc(l.name), ico('edlog', edit ? 'check' : 'edit', edit ? 'Terminer la correction' : 'Corriger') + ico('logMenu', 'dots', 'Plus d’actions', `data-id="${id}"`), 'hist') +
    `<p class="sub">${cap(fdate(dkey(l.t), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}${l.circ ? ` · ${circTxt(l.circ)}` : l.fin ? ` · puis ${circTxt(l.fin)}` : ''}</p>
    ${edit ? `<div class="two"><label class="fld">Date<input type="date" id="ldate" data-c="ldate" value="${dkey(l.t)}"></label><label class="fld">Durée (min)<input id="lmin" inputmode="numeric" data-i="lmin" value="${Math.round(l.min)}"></label></div>` : `<section class="figs f3">${fig.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</section>`}
    ${S.goals.filter(g => { const st = goalNow(g); return st.st === 'done' && st.on === dkey(l.t) && (g.kind === 'meas' ? l.items.some(i => i.ex === TESTS.find(q => q.k === g.key)?.ex) : l.items.some(i => i.ex === g.key)); }).map(g => `<section class="recs"><h2>Objectif atteint</h2><p><b>${esc(goalName(g))}</b> : ${goalVal(g, g.v)}</p></section>`).join('')}${recBox(rec)}
    <section><h2>Exercices</h2><ul class="res">${l.items.map((i, n) => { const e = exo(i.ex), prev = L.historyOf(S.logs, i.ex, l.t).filter(h => h.circ === !!(l.circ || i.c)).at(-1), work = i.sets.filter(s => !s.k);
      const bw = L.bodyAt(l.t), m = L.metricsOf(e.type, e.bw).find(m => L.METRICS[m].f(work, bw) > 0), pv = prev && m ? L.METRICS[m].f(prev.work, L.bodyAt(prev.t)) : 0, d = pv ? L.METRICS[m].f(work, bw) - pv : 0;
      const rs = work.map(s => s.r).filter(x => x !== undefined);
      return `<li><button data-a="go" data-to="exo-${i.ex}"><b>${esc(e.name)}${i.c ? ' <em>Circuit</em>' : ''}</b>${ic('right')}</button>${edit ? i.sets.map((s, k) => `<div class="edr"><span>${s.k ? 'É' : k + 1}</span>${hasA(e.type) ? `<label><input id="e${n}-${k}a" inputmode="decimal" data-i="eds" data-n="${n}" data-k="${k}" data-f="a" value="${String(s.a).replace('.', ',')}" aria-label="${L.labelA(e.type)}">${L.unitA(e.type)}</label>` : ''}<label><input id="e${n}-${k}b" inputmode="decimal" data-i="eds" data-n="${n}" data-k="${k}" data-f="b" value="${String(s.b).replace('.', ',')}" aria-label="${isSec(e.type) ? 'Secondes' : 'Répétitions'}">${isSec(e.type) ? 's' : 'reps'}</label>${ico('eddel', 'trash', 'Supprimer la série', `data-n="${n}" data-k="${k}"`)}</div>`).join('') : `<p>${i.sets.map(s => `<span class="${s.k ? 'w' : ''}">${fmtSet(e.type, s)}</span>`).join('')}</p>${m ? `<small>${!prev || !pv ? 'Première fois' : Math.abs(d) < (L.METRICS[m].d === 2 ? .005 : .05) ? `${L.METRICS[m].name} identique à la fois précédente` : `${L.METRICS[m].name} : ${d > 0 ? '+' : '−'}${vm(m, Math.abs(d))} depuis la fois précédente`}</small>` : ''}${rs.length ? `<small>Marge moyenne : ${nf(rs.reduce((a, b) => a + b, 0) / rs.length)} reps</small>` : ''}`}</li>`; }).join('')}</ul></section>
    <section><h2>Ressenti</h2>${feelBar('feel', l.feel)}
    <label class="fld">Note<textarea id="note" data-i="note" rows="3" placeholder="Sommeil, douleur, sensations">${esc(l.note)}</textarea></label></section>`;
}

// ---------- Progrès
let range = '90', wm = 'n', ptab = 'res';
const PT = [['res', 'Résumé'], ['exo', 'Exercices'], ['corps', 'Corps et tests']];
function vProg() {
  const tabs = seg('ptab', ptab, PT);
  if (ptab === 'corps') return top('Progrès') + demoBar() + tabs + measRows();
  if (!S.logs.length) return top('Progrès') + tabs + empty('Pas encore de séance', 'Tes courbes, tes records et ton volume apparaîtront ici dès ta première séance.', btn('choose', 'Choisir une séance', 'main') + btn('demo', 'Voir avec des données d’exemple', 'soft'));
  const from = range === '0' ? 0 : +kdate(addDays(today(), -range)), logs = S.logs.filter(l => l.t >= from), k = monday(today());
  const oldest = monday(dkey(Math.min(...S.logs.map(l => l.t))));
  const nW = Math.max(4, Math.min(52, range === '0' ? Math.round((kdate(k) - kdate(oldest)) / 6048e5) + 1 : Math.ceil(range / 7)));
  const vals = { n: ls => ls.length, min: ls => ls.reduce((n, l) => n + l.min, 0), vol: ls => ls.reduce((n, l) => n + L.volume(l, exo), 0), load: () => 0 };
  const fm = { n: v => pl(v, 'séance'), min: v => v ? L.dur(v) : '0 min', vol: v => `${nf(v, 0)} kg`, load: v => nf(v, 0) };
  const wks = Array.from({ length: nW }, (_, i) => { const a = addDays(k, (i - nW + 1) * 7), b = addDays(a, 7); if (wm === 'load') { const w = L.weekLoad(S.logs, S.events, a); return { t: +kdate(a), v: w.gym + w.vol }; } return { t: +kdate(a), v: vals[wm](S.logs.filter(l => { const d = dkey(l.t); return d >= a && d < b; })) }; });
  if (ptab === 'res') charts.push(() => C.bars($('#cw'), wks, fm[wm]));
  const recs = logs.reduce((n, l) => n + L.recordsIn(S.logs, l, exo).length, 0);
  const grp = {}; logs.forEach(l => l.items.forEach(i => { const g = exo(i.ex).group; grp[g] = (grp[g] || 0) + i.sets.filter(s => !s.k).length; }));
  const gs = Object.entries(grp).sort((a, b) => b[1] - a[1]), gm = gs[0]?.[1];
  const exs = [...new Set(logs.flatMap(l => l.items.map(i => i.ex)))].map(id => { const e = exo(id), h = L.historyOf(logs, id), m = L.mainMetric(e.type, h, e.bw); return { e, h, m, s: m ? L.series(h, m) : [] }; }).filter(x => x.m && x.e.cat !== 'mob').sort((a, b) => b.h.length - a.h.length);
  return top('Progrès', `<button class="lk" data-a="go" data-to="historique">Historique</button>`) + demoBar() + tabs + seg('range', range, [['30', '30 jours'], ['90', '3 mois'], ['365', '1 an'], ['0', 'Tout']]) + (ptab === 'exo' ? `${exs.length ? `<ul class="rows">${exs.map(exProg).join('')}</ul>` : '<p class="sub">Aucun exercice sur cette période.</p>'}` :
    `<section class="figs f3"><div><b>${logs.length}</b><span>${logs.length < 2 ? 'Séance' : 'Séances'}</span></div><div><b>${L.dur(vals.min(logs) || 0)}</b><span>Temps total</span></div><div><b>${recs}</b><span>${recs < 2 ? 'Record battu' : 'Records battus'}</span></div></section>
    ${goalRows()}
    <section><h2>Par semaine</h2>${seg('wm', wm, [['n', 'Séances'], ['min', 'Durée'], ['vol', 'Volume'], ['load', 'Charge']])}${wm === 'load' ? '<p class="sub">Séances et volley, en minutes × effort sur 10.</p>' : ''}<div class="chart" id="cw"></div></section>
    ${btn('go', 'Bilan de la semaine', 'soft', `data-to="semaine-${k}"`)}
    ${gs.length ? `<section><h2>Séries par zone</h2><ul class="hb">${gs.map(([g, n]) => `<li><span>${esc(g)}</span><i><u style="width:${n / gm * 100}%"></u></i><b>${n}</b></li>`).join('')}</ul></section>` : ''}`);
}
// ---------- Objectifs
const TQ = k => TESTS.find(q => q.k === k), goalOf = (kind, key) => S.goals.find(g => g.kind === kind && g.key === key);
const goalPts = g => g.kind === 'meas' ? measPts(TQ(g.key)) : L.series(L.historyOf(S.logs, g.key), g.m);
const goalU = g => g.kind === 'meas' ? TQ(g.key) : { ...L.METRICS[g.m], d: L.METRICS[g.m].d ?? 1 };
const goalCur = g => L.levelNow(goalPts(g), today(), { low: goalU(g).low, last: g.key === 'poids' });
const goalNow = g => L.goalState(goalPts(g), { ...g, low: goalU(g).low, last: g.key === 'poids' && g.kind === 'meas' }, today());
const goalName = g => g.kind === 'meas' ? TQ(g.key).name : `${exo(g.key).name} (${goalU(g).name})`, goalVal = (g, v) => `${nf(v, goalU(g).d)} ${goalU(g).unit}`;
const dl = d => fdate(d, { day: 'numeric', month: 'long', ...(d.slice(0, 4) !== today().slice(0, 4) && { year: 'numeric' }) }).replace(/^1 /, '1er ');
const goalTxt2 = (g, s) => ({ done: () => `Atteint le ${dl(s.on)}`, late: () => 'Échéance passée. Choisis une nouvelle date pour continuer.', ok: () => `Dans les temps : à ce rythme, vers le ${dl(s.eta)}`, slow: () => `En retard : à ce rythme, vers le ${dl(s.eta)}`, flat: () => 'Pas de progression sur les 90 derniers jours', wait: () => 'Encore quelques mesures pour estimer ton rythme' }[s.st]());
const goalCard = g => { const s = goalNow(g); return `<button class="goalc ${s.st}" data-a="goal" data-kind="${g.kind}" data-key="${g.key}"><span><b>Objectif : ${goalVal(g, g.v)}</b><span>avant le ${dl(g.by)}</span></span><i class="cb"><u style="width:${s.pct * 100}%"></u></i><span>${s.cur !== null && s.st !== 'done' ? `Tu es à ${goalVal(g, s.cur)}. ` : ''}${goalTxt2(g, s)}</span></button>`; };
const goalSlot = (kind, key) => { const g = goalOf(kind, key); return g ? goalCard(g) : btn('goal', 'Fixer un objectif', 'soft', `data-kind="${kind}" data-key="${key}"`); };
const goalLine = g => g && g.v0 !== null && { v: g.v, v0: g.v0, t0: +kdate(g.d0), t1: +kdate(g.by) };
const goalRows = () => `<section><h2>Objectifs</h2>${S.goals.length ? `<ul class="rows">${S.goals.map(g => { const s = goalNow(g); return `<li><button data-a="go" data-to="${g.kind === 'meas' ? 'mesure' : 'exo'}-${g.key}"><b>${esc(g.kind === 'meas' ? TQ(g.key).name : exo(g.key).name)}</b><span>${s.cur !== null ? `${goalVal(g, s.cur)} sur ${goalVal(g, g.v)}` : goalVal(g, g.v)}. ${goalTxt2(g, s)}</span><em class="${s.st === 'done' ? '' : 'pc'}">${nf(s.pct * 100, 0)} %</em></button></li>`; }).join('')}</ul>` : '<p class="sub">Une valeur et une date, par exemple 100 kg avant mars. L’appli te dit si tu es dans les temps.</p>'}${btn('goalPick', S.goals.length ? 'Ajouter un objectif' : 'Fixer un objectif', 'soft')}</section>`;
let O = null;
const goalMs = id => { const e = exo(id); return L.metricsOf(e.type, e.bw).filter(m => !['vol', 'tot', 'tsec'].includes(m) && (m !== 'bw1' || L.bodyAt(Date.now()))); };
const goalSheet = () => { const u = goalU(O), cur = goalCur(O); return head(O.id ? 'Modifier l’objectif' : 'Nouvel objectif') + `<p class="sub">${esc(O.kind === 'meas' ? TQ(O.key).name : exo(O.key).name)}</p>
  ${O.kind === 'ex' && goalMs(O.key).length > 1 ? seg('goalM', O.m, goalMs(O.key).map(m => [m, L.METRICS[m].name])) : ''}
  <div class="two"><label class="fld">À atteindre (${u.unit})<input id="gv" inputmode="decimal" data-i="go" data-f="v" value="${esc(String(O.v).replace('.', ','))}" autocomplete="off"></label><label class="fld">Avant le<input type="date" id="gb" data-i="go" data-f="by" value="${O.by}" min="${addDays(today(), 1)}"></label></div>
  <p class="sub" id="zn">${cur !== null ? `Tu es à ${goalVal(O, cur)}.` : 'Pas encore de mesure pour l’instant.'}</p>
  <div class="bar">${O.id ? btn('goalDel', 'Supprimer', 'soft') : ''}${btn('goalOk', 'Enregistrer', 'main')}</div>`; };
const goalPick = () => head('Un objectif sur quoi ?') + `${btn('goalEx', 'Un exercice', 'main')}<ul class="rows">${TESTS.map(q => `<li><button data-a="goal" data-kind="meas" data-key="${q.k}"><b>${q.name}</b>${ic('right')}</button></li>`).join('')}</ul>`;
const exProg = ({ e, m, s }) => { const d = s.at(-1).v - s[0].v; return `<li><button data-a="go" data-to="exo-${e.id}"><b>${esc(e.name)}</b><span>${L.METRICS[m].name} : ${vm(m, s.at(-1).v)}${s.length > 1 && Math.abs(d) >= (L.METRICS[m].d === 2 ? .005 : .05) ? ` (${d > 0 ? '+' : '−'}${nf(Math.abs(d), L.METRICS[m].d ?? 1)})` : ''}</span>${C.spark(s)}</button></li>`; };

// ---------- Bilan de la semaine
const review = wk => L.weekReview(S.logs, S.events, S.plan.filter(p => p.log || tpl(p.tpl)), wk);
// Sur l'accueil : le dimanche pour la semaine qui finit, le lundi pour celle d'avant
function weekCard(k) {
  const d = kdate(k).getDay(), wk = monday(d === 1 ? addDays(k, -7) : k), w = review(wk);
  return d > 1 || !(w.logs.length + w.volley.length) ? '' : `<ul class="rows"><li><button data-a="go" data-to="semaine-${wk}"><b>${d ? 'Bilan de la semaine passée' : 'Bilan de ta semaine'}</b><span>${pl(w.logs.length, 'séance')}${w.volley.length ? `, ${pl(w.volley.length, 'volley', 'volleys')}` : ''}, ${L.dur(w.min)}</span>${ic('right')}</button></li></ul>`;
}
const recBox = (rec, title = 'records battus', max = 99) => rec.length ? `<section class="recs"><h2>${rec.length > 1 ? `${rec.length} ${title}` : 'Record battu'}</h2><ul>${rec.slice(0, max).map(r => `<li><b>${esc(exo(r.ex).name)}</b><span>${L.METRICS[r.m].name} : ${nf(r.from, L.METRICS[r.m].d ?? 1)} → <strong>${vm(r.m, r.to)}</strong></span></li>`).join('')}</ul>${rec.length > max ? `<p>Et ${rec.length - max} de plus dans le détail des séances.</p>` : ''}</section>` : '';
function vWeek(id) {
  const k = today(), wk = monday(/^\d{4}-\d\d-\d\d$/.test(id) ? id : k), w = review(wk), nx = addDays(wk, 7), best = {};
  // un exercice n'apparaît qu'une fois, avec sa mesure principale, du départ à l'arrivée
  w.logs.flatMap(l => L.recordsIn(S.logs, l, exo)).forEach(r => { const b = best[r.ex]; if (!b) best[r.ex] = { ...r }; else if (b.m === r.m) b.to = r.to; });
  const late = S.events.filter(e => !e.feel && e.date >= wk && e.date < nx && (e.date < k || L.toRate(e, Date.now())));
  const days = wk <= k && nx >= monday(k) ? Array.from({ length: 7 }, (_, i) => addDays(nx, i)).filter(d => dayItems(d).length) : [];
  return top('Bilan de la semaine', '', 'hist') + `<div class="pager">${ico('week', 'left', 'Semaine précédente', `data-k="${addDays(wk, -7)}"`)}<b>${fdate(wk, { day: 'numeric', month: 'short' })} au ${fdate(addDays(wk, 6), { day: 'numeric', month: 'short' })}</b>${ico('week', 'right', 'Semaine suivante', `data-k="${nx}" ${nx > k ? 'disabled' : ''}`)}</div>` +
    (w.logs.length || w.volley.length || late.length ? `<section class="figs f3"><div><b>${w.logs.length}</b><span>${w.logs.length < 2 ? 'Séance' : 'Séances'}</span></div><div><b>${w.volley.length}</b><span>Volley</span></div><div><b>${w.min ? L.dur(w.min) : '0 min'}</b><span>Temps total</span></div></section>
      ${w.planned ? `<p>Séances prévues : ${pl(w.done, 'faite')} sur ${w.planned}.</p>` : ''}
      ${late.length ? `<section><h2>Volley à noter</h2>${rateCards(late)}</section>` : ''}${recBox(Object.values(best), 'exercices en progrès', 5)}${loadBox(wk)}
      ${w.logs.length ? `<section><h2>Séances</h2><ul class="rows">${w.logs.map(logRow).join('')}</ul></section>` : ''}` : '<p class="sub">Rien de noté cette semaine-là.</p>') +
    (days.length ? `<section><h2>${nx > k ? 'La semaine prochaine' : 'Cette semaine'}</h2><ul class="days">${days.map(d => `<li><div class="dt"><span>${fdate(d, { weekday: 'short' })}</span><b>${kdate(d).getDate()}</b></div><div class="ev">${dayItems(d).map(evBtn).join('')}${clash(d) ? `<p class="sub">Grosse séance jambes ${clash(d)}</p>` : ''}</div></li>`).join('')}</ul></section>` : nx > k && wk <= k ? `<section><h2>La semaine prochaine</h2><p class="sub">Rien de prévu pour l'instant.</p>${btn('go', 'Ouvrir le planning', 'soft', 'data-to="planning"')}</section>` : '');
}
// Mesures notées à la main, complétées par les meilleures valeurs des séances
const measPts = q => {
  const by = {}, add = (d, v, id) => { const o = by[d]; if (!o || (q.k === 'poids' ? id : q.low ? v < o.v : v > o.v)) by[d] = { d, t: +kdate(d), v, id }; };
  S.meas.filter(m => m.k === q.k).forEach(m => add(m.d, m.v, m.id));
  if (q.ex) L.series(L.historyOf(S.logs, q.ex), q.m).forEach(p => add(dkey(p.t), p.v));
  return Object.values(by).sort((a, b) => a.t - b.t);
};
const measRows = () => `<section><h2>Corps et tests</h2><ul class="rows">${TESTS.map(q => { const p = measPts(q), l = p.at(-1), old = l && q.k !== 'poids' && l.d < addDays(today(), -42); return `<li><button data-a="go" data-to="mesure-${q.k}"><b>${q.name}</b><span>${l ? `${nf(l.v, q.d)} ${q.unit}, ${fdate(l.d, { day: 'numeric', month: 'short' })}${old ? ' · à refaire' : ''}` : 'Pas encore noté'}</span>${p.length > 1 ? C.spark(p) : ic(l ? 'right' : 'plus')}</button></li>`; }).join('')}</ul></section>`;
function vMeas(k) {
  const q = TESTS.find(x => x.k === k); if (!q) return gone('progres');
  const p = measPts(q), best = p.length && (q.low ? Math.min : Math.max)(...p.map(x => x.v)), l = p.at(-1);
  if (p.length > 1) charts.push(() => C.line($('#cm'), p, q.unit, q.d, goalLine(goalOf('meas', k))));
  return top(q.name, '', 'progres') + (q.how ? `<p class="cue">${q.how}</p>` : '<p class="cue">Ton poids compte dans les tractions, les dips et le muscle-up.</p>') +
    `<div class="add"><label class="fld">Valeur (${q.unit})<input id="mval" inputmode="decimal" autocomplete="off"></label><label class="fld">Date<input type="date" id="mday" value="${today()}" max="${today()}"></label>${btn('measAdd', 'Noter', 'main', `data-k="${k}"`)}</div>
    ${p.length > 1 ? '<div class="chart" id="cm"></div>' : ''}${goalSlot('meas', k)}${p.length ? `<section class="figs"><div><b>${nf(l.v, q.d)}<small> ${q.unit}</small></b><span>Dernière valeur</span></div>${k === 'poids' ? '' : `<div><b>${nf(best, q.d)}<small> ${q.unit}</small></b><span>Record</span></div>`}${(k === 'attaque' || k === 'contre') && S.set.reach && best > S.set.reach ? `<div><b>${nf(best - S.set.reach, 0)}<small> cm</small></b><span>Au-dessus de ton allonge</span></div>` : ''}</section>` : ''}
    ${k === 'attaque' || k === 'contre' ? `<label class="fld">Ta hauteur bras levé, pieds au sol (cm)<input id="reach" inputmode="numeric" data-i="reach" value="${S.set.reach || ''}" autocomplete="off"></label>` : ''}
    ${p.length ? `<section><h2>Historique</h2><ul class="mh">${[...p].reverse().slice(0, 60).map(x => `<li><b>${nf(x.v, q.d)} ${q.unit}</b><span>${fdate(x.d, { day: 'numeric', month: 'long', year: 'numeric' })}${x.id ? '' : ', en séance'}</span>${x.id ? ico('measDel', 'trash', 'Supprimer', `data-id="${x.id}"`) : ''}</li>`).join('')}</ul></section>` : ''}`;
}
const vHist = () => { const ls = [...S.logs].sort((a, b) => b.t - a.t); let m = ''; return top('Historique', '', 'progres') + (ls.length ? ls.map((l, i) => { const x = dkey(l.t).slice(0, 7), h = x === m ? '' : `${i ? '</ul></section>' : ''}<section><h2>${cap(fdate(x + '-01', { month: 'long', year: 'numeric' }))}</h2><ul class="rows">`; m = x; return h + logRow(l); }).join('') + '</ul></section>' : empty('Aucune séance', 'Tes séances terminées apparaîtront ici.')); };

// ---------- Réglages
const vSet = () => top('Réglages', '', 'aujourdhui') +
  `<section><h2>Pendant la séance</h2><label class="sw"><span>Sons du repos et des circuits</span><input type="checkbox" data-c="set" data-f="sound" ${S.set.sound ? 'checked' : ''}></label><label class="sw"><span>Vibrations du repos et des circuits</span><input type="checkbox" data-c="set" data-f="vib" ${S.set.vib ? 'checked' : ''}></label>
  <label class="sw"><span>Demander la marge après chaque série</span><input type="checkbox" data-c="set" data-f="rir" ${S.set.rir ? 'checked' : ''}></label>
  <div class="fld">Pas de réglage des charges${seg('stepkg', String(S.set.step), [['1', '1 kg'], ['1.25', '1,25 kg'], ['2.5', '2,5 kg'], ['5', '5 kg']])}</div>
  <div class="fld">Poids de ta barre${chips('setBar', String(S.set.bar), BARS)}</div>
  <div class="fld">Disques disponibles (kg)<div class="wrap">${[25, 20, 15, 10, 5, 2.5, 2, 1.25, 1, .5].map(p => `<button data-a="plate" data-v="${p}" aria-pressed="${S.set.plates.includes(p)}">${nf(p, 2)}</button>`).join('')}</div></div></section>
  <section><h2>Matériel</h2><p class="sub">${S.set.equip ? 'Seuls les exercices faisables avec ton matériel sont proposés.' : 'Tous les exercices sont proposés.'}</p>${btn('gear', 'Choisir mon matériel', 'soft')}</section>
  <section><h2>Tes données</h2><p class="sub">Tout est gardé sur ce téléphone. ${S.saved ? `Dernière sauvegarde le ${fdate(dkey(S.saved), { day: 'numeric', month: 'long' })}.` : 'Pense à faire une sauvegarde de temps en temps.'}</p>
  <div class="two">${btn('export', 'Sauvegarder', 'main')}<label class="btn soft" for="imp">Restaurer</label></div><input type="file" id="imp" class="vh" accept=".json,application/json" data-c="import">
  ${store.hasDemo() ? btn('demoOff', 'Effacer les données d’exemple', 'soft') : ''}</section>
  ${installEv ? `<section><h2>Application</h2>${btn('install', 'Installer sur l’écran d’accueil', 'main')}</section>` : ''}`;
const gearSheet = () => head('Mon matériel') + `<label class="sw"><span>Tout proposer</span><input type="checkbox" data-c="eqAll" ${S.set.equip ? '' : 'checked'}></label>${S.set.equip ? Object.entries(EQUIP).map(([k, n]) => `<label class="sw"><span>${n}</span><input type="checkbox" data-c="eq" data-k="${k}" ${S.set.equip.includes(k) ? 'checked' : ''}></label>`).join('') : ''}<div class="bar">${btn('gearOk', 'Terminé', 'main')}</div>`;
let X = null;
const TYPES = [['kg', 'Charge et reps'], ['pc', 'Reps, lest possible'], ['rep', 'Reps seules'], ['sec', 'Durée'], ['secl', 'Durée et charge'], ['cm', 'Hauteur ou distance'], ['cht', 'Chrono, le plus court possible']];
const exoSheet = () => head(X.edit ? 'Modifier l’exercice' : 'Nouvel exercice') + `<label class="fld">Nom<input id="xn" data-i="x" data-f="name" value="${esc(X.name)}" autocomplete="off"></label><label class="fld">Nom anglais (facultatif)<input id="xe" data-i="x" data-f="en" value="${esc(X.en)}" autocomplete="off"></label><div class="fld">Type${chips('xcat', X.cat, Object.entries(CATS))}</div>
  <label class="fld">Zone<select id="xg" data-c="xg">${[...new Set(store.allExos().filter(e => e.cat === X.cat).map(e => e.group))].map(g => `<option ${g === X.group ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select></label>
  <label class="fld">Ce que tu mesures<select id="xt" data-c="xt" ${X.edit ? 'disabled' : ''}>${TYPES.map(([v, n]) => `<option value="${v}" ${v === X.type ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <label class="sw"><span>Un côté à la fois</span><input type="checkbox" data-c="xu" ${X.uni ? 'checked' : ''}></label><label class="fld">Consigne (facultatif)<textarea id="xc" data-i="x" data-f="cue" rows="2">${esc(X.cue)}</textarea></label>
  <div class="bar">${X.edit ? btn('xdel', 'Supprimer', 'soft') : ''}${btn('xok', 'Enregistrer', 'main')}</div>`;
const chooseSheet = () => head('Choisir une séance') + `<p class="sub">Touche un nom pour voir le contenu, ou la flèche pour commencer.</p><ul class="rows">${allByUse().filter(t => t.items.length).map(t => `<li class="xr"><button data-a="peek" data-id="${t.id}"><b>${esc(t.name)}</b><span>${summary(t)}</span></button><button class="icb playb" data-a="start" data-id="${t.id}" aria-label="Commencer ${esc(t.name)}">${ic('play')}</button></li>`).join('')}</ul><div class="bar">${btn('free', 'Séance libre', 'soft')}</div>`;

// ---------- Actions
const route = () => { const h = decodeURIComponent(location.hash.slice(1)) || 'aujourdhui', i = h.indexOf('-'); return i < 0 ? [h] : [h.slice(0, i), h.slice(i + 1)]; };
const rid = () => route()[1], eT = () => tpl(rid()), eL = () => S.logs.find(l => l.id === rid());
const newTpl = o => { const t = { id: uid(), name: 'Nouvelle séance', cat: 'muscu', items: [], ...o }; S.tpls.push(t); save(); return t; };
const RESTS = [0, 10, 15, 20, 30, 45, 60, 75, 90, 105, 120, 150, 180, 210, 240, 300];
let onExo = null;
const A = {
  go: d => { close(); go(d.to); }, go2: d => go(d.v),
  back: d => { if (d.to === 'hist' && depth > 0) history.back(); else go(d.to === 'hist' ? (S.live ? 'live' : 'aujourdhui') : d.to); },
  close, undo: () => { if (undoSnap) { store.replaceState(JSON.parse(undoSnap)); undoSnap = null; toastEl.hidden = true; render(); } },
  choose: () => open(chooseSheet), free: () => begin({ name: 'Séance libre', items: [] }),
  start: d => { const t = tpl(d.id); if (!t.items.length) return go('edit-' + t.id); begin({ tpl: t.id, name: t.name, plan: d.plan, items: t.items, ...(t.circ && { circ: t.circ }), ...(finOf(t) && { fin: structuredClone(t.fin) }) }); },
  trainSkill: d => { const s = SKILLS.find(x => x.id === d.id), { cur } = L.skillStep(s, S.logs, S.skills); begin({ name: s.name, items: s.steps.slice(Math.max(0, cur - 1), cur + 1).reverse().map(([ex, sets, g]) => ({ ex, sets, lo: Math.max(1, Math.ceil(g * .6)), hi: g, rest: 120 })) }); },
  tick: d => { const s = SKILLS.find(x => x.id === d.s), k = d.s + d.n; S.skills[k] = !L.skillStep(s, S.logs, S.skills).ok[d.n]; save(); render(); },
  newTpl: () => { const t = newTpl(); openItem = -1; go('edit-' + t.id); },
  restore: () => { TEMPLATES.forEach(t => tpl(t.id) || S.tpls.push(structuredClone(t))); save(); render(); },
  tplMenu: d => open(() => head(esc(tpl(d.id).name)) + `<div class="stack">${btn('dupTpl', 'Dupliquer', 'soft', `data-id="${d.id}"`)}${btn('delTpl', 'Supprimer', 'soft', `data-id="${d.id}"`)}</div>`),
  dupTpl: d => { const t = newTpl({ ...structuredClone(tpl(d.id)), id: uid(), name: tpl(d.id).name + ' (copie)' }); close(); go('edit-' + t.id); },
  delTpl: d => { close(); location.replace('#seances'); undoable('Séance supprimée.', () => { store.replaceState({ ...S, tpls: S.tpls.filter(t => t.id !== d.id), plan: S.plan.filter(p => p.tpl !== d.id || p.log) }); }); },
  tcirc: d => { const t = blk(d); if (d.v) { const { name, ...c } = L.CIRC[d.v]; if (t.circ?.m !== d.v) t.circ = { m: d.v, ...c }; } else delete t.circ; save(); render(); },
  cst: d => {
    const c = blk(d).circ, f = d.f, dir = +d.d;
    if (f === 'rounds') c.rounds = Math.max(1, Math.min(40, c.rounds + dir));
    else { const [min, max] = { on: [5, 300], off: [0, 180], pause: [0, 300] }[f], v = c[f], st = v + (dir < 0 ? -1 : 0) < 60 ? 5 : 15; c[f] = Math.max(min, Math.min(max, v + dir * st)); }
    save(); render();
  },
  fav: d => { const on = !xs(d.id).fav; setX(d.id, { fav: on }); save(); main.querySelectorAll('.fav').forEach(b => { if (b.dataset.id === d.id) b.setAttribute('aria-pressed', on); }); toast(on ? 'Ajouté aux favoris.' : 'Retiré des favoris.'); },
  week: d => location.replace('#semaine-' + d.k), ptab: d => { ptab = d.v; render(); }, cue: () => { cueOn = !cueOn; render(); },
  goal: d => { const g = goalOf(d.kind, d.key), ms = d.kind === 'ex' && goalMs(d.key); O = g ? { ...g } : { kind: d.kind, key: d.key, ...(ms && { m: ms.includes(metric) ? metric : ms.includes(L.mainMetric(exo(d.key).type, L.historyOf(S.logs, d.key), exo(d.key).bw)) ? L.mainMetric(exo(d.key).type, L.historyOf(S.logs, d.key), exo(d.key).bw) : ms[0] }), v: '', by: addDays(today(), 90) }; open(goalSheet); },
  goalM: d => { O.m = d.v; drawSheet(); }, goalPick: () => open(goalPick),
  goalEx: () => picker({ title: 'Choisir un exercice', cb: ([id]) => setTimeout(() => { go('exo-' + id); setTimeout(() => A.goal({ kind: 'ex', key: id }), 60); }) }),
  goalOk: () => {
    const v = L.num(O.v), old = S.goals.find(g => g.id === O.id); if (!(v > 0)) { toastIn('Indique la valeur à atteindre.'); return $('#gv').focus(); } if (!O.by || O.by <= today()) return toastIn('Choisis une date à venir.');
    const u = goalU(O), poids = O.kind === 'meas' && O.key === 'poids', cur = goalCur(O);
    if (cur !== null && (poids ? v === cur : u.low ? v >= cur : v <= cur)) return toastIn(`Tu es déjà à ${goalVal(O, cur)}. Vise ${poids ? 'une autre valeur' : u.low ? 'plus bas' : 'plus haut'}.`);
    // changer seulement la date garde le point de départ
    const same = old && old.v === v && old.m === O.m, g = { id: O.id || uid(), kind: O.kind, key: O.key, ...(O.m && { m: O.m }), v, by: O.by, d0: same ? old.d0 : today(), v0: same ? old.v0 : cur };
    S.goals = old ? S.goals.map(x => x === old ? g : x) : [...S.goals, g]; if (O.kind === 'ex') metric = O.m; save(); close(); toast('Objectif enregistré.');
  },
  goalDel: () => { const id = O.id; close(); undoable('Objectif supprimé.', () => { S.goals = S.goals.filter(g => g.id !== id); }); },
  peek: d => open(peekSheet(d.id)),
  volNow: () => { const id = uid(); S.events.push({ id, date: today(), kind: 'entr', min: 120, feel: 0, h: '' }); save(); render(); open(evSheet(id)); },
  finGo: () => { const v = S.live; Object.assign(v, { main: v.items, items: v.fin.items.map(mkCirc(v.fin.circ)), circ: { ...v.fin.circ }, cur: 0, restEnd: 0, hold: 0, go: false, done: 0, sk: [] }); v.c0 = v.pausedAt = Date.now(); circK = -1; save(); close(); render(); scrollTo(0, 0); },
  finBack: () => { const v = S.live; v.items = v.main; delete v.main; delete v.circ; v.done = 0; v.cur = Math.max(0, v.items.findIndex(i => curSet(i) >= 0)); save(); render(); },
  finSkip: () => { A.finBack(); finish(); },
  circGo: () => { const v = S.live; audio(); v.go = true; v.c0 = Date.now(); if (!v.main) v.start = v.c0; v.pausedAt = 0; circK = 0; save(); render(); scrollTo(0, 0); },
  circPause: () => { const v = S.live; audio(); if (v.pausedAt) { v.c0 += Date.now() - v.pausedAt; v.pausedAt = 0; } else v.pausedAt = Date.now(); save(); render(); },
  circSkip: d => {
    const v = S.live, steps = L.circSteps(v.circ, v.items.length), el = circEl(v), p = L.circAt(steps, el); if (p.end) return;
    audio(); const s = steps[p.n], n = +d.d > 0 ? p.n + 1 : el - s.from > 3 || !p.n ? p.n : p.n - 1;
    // un effort passé avant sa moitié ne compte pas ; y revenir l'efface de la liste
    if (n > p.n && s.k === 'work' && el < s.from + s.dur / 2) v.sk.push(p.n); v.sk = v.sk.filter(x => x < n);
    v.c0 -= ((n < steps.length ? steps[n].from : circTotal(v)) - el) * 1000; circK = n; circB = 0; save(); render(); tick();
  },
  circStop: () => { const v = S.live; v.pausedAt ||= Date.now(); v.done = v.last = Date.now(); save(); render(); scrollTo(0, 0); },
  circBack: () => { S.live.done = 0; save(); render(); },
  circSave: () => { const v = S.live, n = circCount(v); if (v.items.some((i, k) => n[k] && !i.b)) return toast('Indique au moins 1 par tour.'); v.items.forEach((i, k) => { i.sets = Array.from({ length: n[k] }, () => ({ a: i.a, b: i.b, ok: true })); }); if (v.main) v.items = [...v.main, ...v.items.map(i => ({ ...i, c: 1 }))]; finish(); },
  tcat: d => { eT().cat = d.v; save(); render(); },
  openItem: d => { const k = itKey(d); openItem = openItem === k ? -1 : k; render(); },
  itm: d => {
    const o = blk(d), i = o.items[d.n], s = isSec(exo(i.ex).type), dir = +d.d;
    if (d.f === 'sets') i.sets = Math.max(1, Math.min(12, i.sets + dir));
    else if (d.f === 'rest') { const k = RESTS.findIndex(r => r >= i.rest); i.rest = RESTS[Math.max(0, Math.min(RESTS.length - 1, k + dir))]; }
    else { i[d.f] = Math.max(1, i[d.f] + dir * (s ? 5 : 1)); if (s && i[d.f] % 5) i[d.f] = Math.max(5, Math.round(i[d.f] / 5) * 5); if (d.f === 'lo') i.hi = Math.max(i.hi, i.lo); else i.lo = Math.min(i.lo, i.hi); }
    if (!o.circ) keepDef(i);
    save(); render();
  },
  move: d => { const m = +d.n + +d.d; L.moveItem(blk(d).items, +d.n, m); openItem = itKey({ ...d, n: m }); save(); render(); },
  finAdd: () => { const { name, ...c } = L.CIRC.tab; eT().fin = { circ: { m: 'tab', ...c }, items: [] }; save(); A.addItems({ b: 1 }); },
  finDel: () => { openItem = -1; undoable('Circuit retiré.', () => { delete eT().fin; }); },
  delItem: d => { openItem = -1; undoable('Exercice retiré.', () => { const a = blk(d).items; a.splice(d.n, 1); if (a.length) a.at(-1).ss = false; }); },
  swapItem: d => { const i = blk(d).items[d.n], e = exo(i.ex); picker({ title: 'Remplacer', cat: e.cat, group: e.group, cb: ([id]) => { if (isSec(exo(id).type) !== isSec(e.type)) Object.assign(i, { lo: defItem(id).lo, hi: defItem(id).hi }); i.ex = id; } }); },
  addItems: d => { const t = eT(), o = blk(d); picker({ title: d.b ? 'Exercices du circuit' : 'Ajouter des exercices', multi: true, cat: d.b ? '' : t.cat, cb: ids => { o.items.push(...ids.map(defItem)); openItem = -1; } }); },
  pick: d => { if (!P.multi) { P.cb([d.id]); save(); close(); return render(); } P.sel = P.sel.includes(d.id) ? P.sel.filter(x => x !== d.id) : [...P.sel, d.id]; drawSheet(); },
  pickOk: () => { P.cb(P.sel); save(); close(); render(); },
  libCat: d => { F.cat = d.v; F.group = ''; render(); }, libGrp: d => { F.group = d.v; render(); },
  pkCat: d => { P.cat = d.v; P.group = ''; drawSheet(); }, pkGrp: d => { P.group = d.v; drawSheet(); },
  gear: () => { const back = sheet.open && sheetFn === pickSheet; gearBack = back; open(gearSheet); },
  gearOk: () => { if (gearBack) open(pickSheet); else close(); render(); },
  newExo: d => { const e = d.id && exo(d.id); onExo = sheet.open && sheetFn === pickSheet; X = e ? { ...e, edit: true } : { name: '', cat: (onExo ? P.cat : F.cat) || 'muscu', group: '', type: 'kg', cue: '', uni: false, equip: [] }; open(exoSheet); },
  xcat: d => { X.cat = d.v; X.group = ''; drawSheet(); },
  xok: () => {
    X.name = X.name.trim(); if (!X.name) return $('#xn').focus();
    X.group = $('#xg').value; const { edit: ed, ...e } = X;
    if (ed) Object.assign(S.custom.find(c => c.id === e.id), e); else { e.id = 'x' + uid(); S.custom.push(e); }
    save();
    if (onExo) { if (P.multi) { P.sel.push(e.id); P.cat = e.cat; P.group = ''; P.q = ''; open(pickSheet); } else { P.cb([e.id]); save(); close(); } } else { close(); if (!ed) go('exo-' + e.id); }
    render();
  },
  xdel: () => { const id = X.id; close(); location.replace('#exos'); undoable('Exercice supprimé.', () => { S.custom.find(e => e.id === id).off = true; S.goals = S.goals.filter(g => g.key !== id); S.tpls.forEach(t => { t.items = t.items.filter(i => i.ex !== id); if (t.fin) t.fin.items = t.fin.items.filter(i => i.ex !== id); }); }); },
  toTpl: d => open(() => head('Ajouter à une séance') + `<ul class="rows">${S.live && !S.live.circ ? `<li><button data-a="toTplOk" data-id="${d.id}" data-t="live"><b>Séance en cours</b><span>${esc(S.live.name)}</span></button></li>` : ''}${S.tpls.map(t => `<li><button data-a="toTplOk" data-id="${d.id}" data-t="${t.id}"><b>${esc(t.name)}</b><span>${pl(t.items.length, 'exercice')}</span></button></li>`).join('')}</ul><div class="bar">${btn('toTplOk', 'Nouvelle séance', 'soft', `data-id="${d.id}" data-t="new"`)}</div>`),
  toTplOk: d => { close(); if (d.t === 'live') { S.live.items.push(mkItem(defItem(d.id))); save(); return toast('Ajouté à la séance en cours.'); } const t = d.t === 'new' ? newTpl({ cat: exo(d.id).cat }) : tpl(d.t); t.items.push(defItem(d.id)); save(); if (d.t === 'new') { openItem = 0; go('edit-' + t.id); } else toast(`Ajouté à ${esc(t.name)}.`, `<button data-a="go" data-to="edit-${t.id}">Régler</button>`); },
  metric: d => { metric = d.v; render(); }, range: d => { range = d.v; render(); }, wm: d => { wm = d.v; render(); },
  // planning
  mode: d => { mode = d.v; render(); }, now: () => { ref = today(); render(); },
  page: d => { if (mode === 'sem') ref = addDays(ref, 7 * d.d); else { const x = kdate(ref.slice(0, 8) + '01'); x.setMonth(x.getMonth() + +d.d); ref = dkey(x); } render(); },
  day: d => open(daySheet(d.k)), plan: d => open(planMenu(d.id)),
  planOn: d => { if (!S.tpls.length) return go('seances'); Q = { date: d.k, tpl: allByUse()[0].id, rep: '1', kind: '', min: 120, h: '', opp: '' }; open(planSheet); },
  planTpl: d => { Q = { date: today(), tpl: d.id, rep: '1', kind: '', min: 120, h: '', opp: '' }; open(planSheet); }, prep: d => { Q.rep = d.v; drawSheet(); },
  planOk: () => { if (!Q.date) return; const n = Q.rep === 's' ? Math.floor((kdate(S.season.to) - kdate(Q.date)) / 6048e5 + 1.01) : +Q.rep, serie = n > 1 ? uid() : undefined; for (let i = 0; i < n; i++) { const date = addDays(Q.date, 7 * i); if (Q.kind) S.events.push({ id: uid(), date, kind: Q.kind, min: Math.max(1, Q.min || 90), feel: 0, serie, h: Q.h, ...(Q.kind === 'match' && { opp: Q.opp.trim(), home: null, place: '', res: '' }) }); else S.plan.push({ id: uid(), date, tpl: Q.tpl, serie }); } save(); close(); render(); toast(n > 1 ? `Planifié sur ${n} semaines.` : `Planifié ${fdate(Q.date)}.`); },
  unplan: d => { close(); undoable('Retiré du planning.', () => { const p = S.plan.find(x => x.id === d.id); S.plan = S.plan.filter(x => d.all ? !(x.serie === p.serie && x.date >= p.date && !x.log) : x !== p); }); },
  pkind: d => { Q.kind = d.v; Q.min = d.v === 'match' ? 90 : 120; drawSheet(); },
  ev: d => open(evSheet(d.id)), gearDone: () => { close(); render(); },
  evFeel: d => { const e = S.events.find(x => x.id === d.id); const set = () => { e.feel = e.feel === +d.v ? 0 : +d.v; }; if (!sheet.open) return undoable(`Noté : ${FEEL[d.v - 1]}.`, set); set(); save(); drawSheet(); render(); },
  evDel: d => { close(); undoable('Retiré du planning.', () => { const e = S.events.find(x => x.id === d.id); if (e.auto && S.season) (S.season.skip ||= []).push(e.auto); S.events = S.events.filter(x => d.all ? !(x.serie === e.serie && x.date >= e.date) : x !== e); }); },
  measAdd: d => { const v = L.num($('#mval').value), day = $('#mday').value; if (!(v > 0) || !day) { toast('Indique une valeur.'); return $('#mval').focus(); } S.meas = S.meas.filter(m => !(m.k === d.k && m.d === day && d.k === 'poids')); S.meas.push({ id: uid(), k: d.k, d: day, v }); save(); render(); toast('Noté.'); },
  measDel: d => undoable('Mesure supprimée.', () => { S.meas = S.meas.filter(m => m.id !== d.id); }),
  setBar: d => { S.set.bar = +d.v; save(); render(); }, exBar: d => { setX(S.live.items[S.live.cur].ex, { bar: +d.v }); save(); drawSheet(); },
  plate: d => { const v = +d.v, p = S.set.plates; S.set.plates = p.includes(v) ? p.filter(x => x !== v) : [...p, v]; save(); render(); },
  exNote: () => open(noteSheet(S.live.items[S.live.cur].ex)),
  addWarm: () => { const it = S.live.items[S.live.cur]; it.sets.unshift(...warmFor(it).map(s => ({ ...s, a0: s.a, ok: false, k: 'w' }))); save(); render(); },
  season: () => { const k = today(), y = +k.slice(0, 4) + (k.slice(5) > '06-30'); Z = S.season ? structuredClone(S.season) : { from: k, to: `${y}-06-30`, days: {}, off: [], skip: [] }; open(seasonSheet); },
  zday: d => { const o = Object.values(Z.days).at(-1); if (Z.days[d.d]) delete Z.days[d.d]; else Z.days[d.d] = { h: o?.h || '20:00', min: o?.min || 120 }; drawSheet(); },
  zadd: () => { Z.off.push({ from: today(), to: addDays(today(), 7) }); drawSheet(); }, zdel: d => { Z.off.splice(d.n, 1); drawSheet(); },
  zok: () => {
    if (Z.from > Z.to || Z.off.some(o => o.from > o.to)) return toastIn('Une date de fin est avant son début.'); if (!Object.keys(Z.days).length) return toastIn('Choisis au moins un jour.');
    close(); const ds = zDates();
    undoable(`${pl(ds.length, 'entraînement')} au planning.`, () => { S.season = Z; S.events = S.events.filter(e => !auto(e)); const kept = new Set(S.events.map(e => e.auto)); ds.filter(x => !kept.has(x.date)).forEach(x => S.events.push({ id: uid(), kind: 'entr', feel: 0, auto: x.date, ...x })); });
  },
  zoff: () => { close(); undoable('Entraînements à venir retirés.', () => { S.events = S.events.filter(e => !auto(e)); S.season = null; }); },
  imp: () => { G = { txt: '', err: '', no: [] }; open(impSheet); }, mread: () => readCal(G.txt), mback: () => { G.list = null; drawSheet(); },
  mno: d => { G.no = G.no.includes(d.x) ? G.no.filter(x => x !== d.x) : [...G.no, d.x]; drawSheet(); },
  mok: () => { const l = M.forTeam(G.list, G.team).filter(m => !G.no.includes(m.ext)); close(); let r; undoable('', () => { S.set.team = G.team; r = M.merge(S.events, l, uid); }); toast(`${pl(r.add, 'match ajouté', 'matchs ajoutés')}, ${pl(r.upd, 'mis à jour', 'mis à jour')}.`, '<button data-a="undo">Annuler</button>'); },
  // séance en cours
  jump: d => { S.live.cur = +d.n; S.live.hold = 0; save(); render(); scrollTo(0, 0); },
  next: () => { const v = S.live, k = L.nextStep(v.items, v.cur).i; A.jump({ n: k }); },
  ls: d => { const it = S.live.items[S.live.cur], s = it.sets[curSet(it)], t = exo(it.ex).type; const st = d.f === 'a' ? (t === 'cm' ? 1 : t === 'cht' ? .05 : S.set.step) : isSec(t) ? 5 : 1; s[d.f] = Math.max(0, Math.round((s[d.f] + d.d * st) * 100) / 100); save(); render(); },
  adv: d => { const it = S.live.items[S.live.cur]; it.sets.forEach(s => { if (!s.ok && !s.k) { s.a = s.a0 = +d.v; if (d.w !== 'more') s.b = it.lo; } }); save(); render(); },
  warm: d => { const it = S.live.items[S.live.cur], s = it.sets[d.n]; s.k = s.k ? undefined : 'w'; it.nowarm = true; save(); render(); toast(s.k ? 'Série d’échauffement, hors statistiques.' : 'Série de travail.'); },
  rir: d => { const s = S.live.items.flatMap(i => i.sets).find(s => s.ask); if (!s) return; if (s.r === +d.v) delete s.r; else s.r = +d.v; save(); render(); },
  redo: d => { const v = S.live, s = v.items[v.cur].sets[d.n]; s.ok = false; delete s.ask; delete s.r; v.restEnd = 0; save(); render(); },
  setAdd: () => { const it = S.live.items[S.live.cur], s = it.sets.at(-1); it.sets.push({ a: s.a, a0: s.a, b: s.b, ok: false }); save(); render(); },
  setDel: () => { const a = S.live.items[S.live.cur].sets; a.splice(curSet({ sets: a }) >= 0 ? a.findLastIndex(s => !s.ok) : a.length - 1, 1); save(); render(); },
  hold: () => { const v = S.live, it = v.items[v.cur]; audio(); if (v.hold) { it.sets[curSet(it)].b = Math.max(1, Math.round((Date.now() - v.hold) / 1000)); v.hold = 0; } else { v.hold = Date.now() + 3000; holdRang = false; } save(); render(); },
  valid: () => {
    const v = S.live, it = v.items[v.cur], n = curSet(it), s = it.sets[n]; audio();
    if (v.hold) { s.b = Math.max(1, Math.round((Date.now() - v.hold) / 1000)); v.hold = 0; }
    if (!s.b) { toast('Indique au moins 1.'); return $('#lb').focus(); }
    it.sets.slice(n + 1).forEach(x => { if (!x.ok && !x.k && !s.k && x.a0 === s.a0 && exo(it.ex).type !== 'cht') x.a = x.a0 = s.a; });
    v.items.forEach(i => i.sets.forEach(x => { delete x.ask; }));
    if (S.set.rir && !s.k && ['kg', 'pc', 'rep'].includes(exo(it.ex).type) && exo(it.ex).cat !== 'mob') { s.ask = 1; delete s.r; }
    s.a0 = s.a; s.ok = true; v.last = Date.now(); const r = L.nextStep(v.items, v.cur), moved = r.i !== v.cur; v.cur = r.i;
    const rest = s.k ? Math.min(60, it.rest) : it.rest; // pause courte à l'échauffement
    if (r.rest && rest) { v.restDur = rest; v.restEnd = Date.now() + rest * 1000; }
    save(); render(); if (moved) scrollTo(0, 0);
  },
  rest: d => { const v = S.live; v.restEnd += d.d * 1000; v.restDur = Math.max(1, v.restDur + +d.d); save(); tick(); }, skip: () => { S.live.restEnd = 0; save(); render(); },
  liveMenu: () => open(liveMenu),
  liveAdd: () => picker({ title: 'Ajouter un exercice', multi: true, cb: ids => { const v = S.live, was = v.items.length; v.items.push(...ids.map(x => mkItem(defItem(x)))); if (!was || curSet(v.items[v.cur]) < 0) v.cur = was; } }),
  liveSwap: () => { const v = S.live, o = v.items[v.cur], e = exo(o.ex); picker({ title: 'Remplacer', cat: e.cat, group: e.group, cb: ([id]) => { const same = isSec(exo(id).type) === isSec(e.type), d = defItem(id), n = mkItem({ ...o, ex: id, sets: Math.max(1, o.sets.filter(s => !s.ok).length || o.sets.length), lo: same ? o.lo : d.lo, hi: same ? o.hi : d.hi }); const done = o.sets.filter(s => s.ok); v.hold = 0; if (done.length) { o.sets = done; const ss = o.ss; o.ss = false; n.ss = ss; v.items.splice(++v.cur, 0, n); } else v.items[v.cur] = n; } }); },
  liveLater: () => { const v = S.live, [i] = v.items.splice(v.cur, 1); if (v.cur) v.items[v.cur - 1].ss = false; i.ss = false; v.items.push(i); v.hold = 0; save(); close(); render(); },
  liveDel: () => { close(); undoable('Exercice retiré.', () => { const v = S.live; v.items.splice(v.cur, 1); v.hold = 0; v.restEnd = 0; if (v.items.length) v.items.at(-1).ss = false; v.cur = Math.max(0, Math.min(v.cur, v.items.length - 1)); }); },
  finish: () => S.live.items.length && !S.live.fin && S.live.items.every(i => curSet(i) < 0) ? finish() : open(finSheet), finishOk: finish,
  abandon: () => { close(); location.replace('#aujourdhui'); undoable('Séance abandonnée.', () => { S.live = null; }); },
  // bilan
  feel: d => { const l = eL(); l.feel = l.feel === +d.v ? 0 : +d.v; save(); render(); },
  edlog: () => { edit = !edit; render(); },
  eddel: d => undoable('Série supprimée.', () => { const l = eL(), i = l.items[d.n]; i.sets.splice(d.k, 1); if (!i.sets.length) l.items.splice(d.n, 1); }),
  logMenu: d => open(() => head('Bilan') + `<div class="stack">${btn('logTpl', 'Créer une séance à partir de ce bilan', 'soft', `data-id="${d.id}"`)}${btn('logDel', 'Supprimer ce bilan', 'soft', `data-id="${d.id}"`)}</div>`),
  logTpl: d => { const l = S.logs.find(x => x.id === d.id), t = newTpl({ name: l.name + ' (copie)', cat: exo(l.items[0]?.ex).cat, ...(l.circ && { circ: { ...l.circ } }), ...(l.fin && { fin: { circ: { ...l.fin }, items: l.items.filter(i => i.c).map(i => ({ ...defItem(i.ex), lo: i.sets[0].b, hi: i.sets[0].b })) } }), items: l.items.filter(i => !i.c).map(i => { const w = i.sets.filter(s => !s.k), b = w.map(s => s.b); return { ...defItem(i.ex), sets: w.length || 1, ...(b.length && { lo: Math.min(...b), hi: Math.max(...b) }) }; }) }); close(); go('edit-' + t.id); },
  logDel: d => { close(); location.replace('#historique'); undoable('Bilan supprimé.', () => { S.logs = S.logs.filter(l => l.id !== d.id); S.plan.forEach(p => { if (p.log === d.id) delete p.log; }); }); },
  // réglages
  stepkg: d => { S.set.step = +d.v; save(); render(); },
  demo: () => { store.addDemo(); save(); render(); }, demoOff: () => undoable('Exemple effacé.', store.clearDemo),
  export: exportData, install: async () => { installEv.prompt(); await installEv.userChoice; installEv = null; render(); },
  reload: () => location.reload(),
};
let gearBack = false, installEv = null, holdRang = false;
// Champs : pendant la frappe (data-i) puis au changement (data-c)
const I = {
  tname: (el, d) => { tpl(d.id).name = el.value; }, note: el => { eL().note = el.value; },
  q: (el, d) => { const f = d.l === 'pk' ? P : F; f.q = el.value; $('#list-' + d.l).innerHTML = exoRows(f, d.l === 'pk' ? P.sel : null); },
  ls: (el, d) => { const it = S.live.items[S.live.cur]; it.sets[curSet(it)][d.f] = Math.max(0, L.num(el.value)); const p = $('#plates'); if (p && d.f === 'a') p.innerHTML = platesTxt(it.ex, L.num(el.value)); $('#curv').textContent = fmtSet(exo(it.ex).type, it.sets[curSet(it)]); },
  go: (el, d) => { O[d.f] = el.value; },
  cr: (el, d) => { S.live.items[d.n][d.f] = Math.max(0, L.num(el.value)); },
  popp: el => { Q.opp = el.value; }, ph: el => { Q.h = el.value; }, mtxt: el => { G.txt = el.value; },
  evf: (el, d) => { const e = S.events.find(x => x.id === d.id); e[d.f] = el.value; e.own = true; }, zd: (el, d) => { Z.days[d.d][d.f] = d.f === 'min' ? Math.max(1, L.num(el.value)) : el.value; },
  pmin: el => { Q.min = L.num(el.value); }, evmin: (el, d) => { const e = S.events.find(e => e.id === d.id); e.min = Math.max(1, L.num(el.value)); e.own = true; },
  xnote: (el, d) => setX(d.id, { note: el.value }), reach: el => { S.set.reach = L.num(el.value); },
  lmin: el => { eL().min = Math.max(1, L.num(el.value)); }, eds: (el, d) => { eL().items[d.n].sets[d.k][d.f] = Math.max(0, L.num(el.value)); },
  x: (el, d) => { X[d.f] = el.value; },
};
const K = {
  ss: (el, d) => { eT().items[d.n].ss = el.checked; render(); }, ptpl: el => { Q.tpl = el.value; }, pdate: el => { Q.date = el.value; },
  evd: (el, d) => { if (el.value) { const e = S.events.find(e => e.id === d.id); e.date = el.value; e.own = true; } render(); },
  z: (el, d) => { if (el.value) Z[d.f] = el.value; $('#zn').textContent = zCount(); }, zo: (el, d) => { if (el.value) Z.off[d.n][d.f] = el.value; $('#zn').textContent = zCount(); },
  mfile: async el => { const f = el.files[0]; el.value = ''; if (f) readCal(M.decode(await f.arrayBuffer())); }, mteam: el => { G.team = el.value; G.no = []; drawSheet(); },
  mv: (el, d) => { if (!el.value) return; S.plan.find(p => p.id === d.id).date = el.value; close(); render(); toast(`Déplacée au ${fdate(el.value)}.`); },
  ldate: el => { if (!el.value) return; const l = eL(), o = new Date(l.t), n = kdate(el.value); n.setHours(o.getHours(), o.getMinutes(), o.getSeconds()); l.t = +n; render(); },
  set: (el, d) => { S.set[d.f] = el.checked; }, xg: el => { X.group = el.value; }, xt: el => { X.type = el.value; }, xu: el => { X.uni = el.checked; },
  eqAll: el => { S.set.equip = el.checked ? null : Object.keys(EQUIP); drawSheet(); }, eq: (el, d) => { S.set.equip = el.checked ? [...S.set.equip, d.k] : S.set.equip.filter(k => k !== d.k); },
  import: async el => {
    let o; try { o = JSON.parse(await el.files[0].text()); } catch {}
    el.value = ''; if (!store.isBackup(o)) return toast('Ce fichier n’est pas une sauvegarde valide.');
    undoable(`Sauvegarde restaurée : ${pl(o.logs.length, 'séance')}.`, () => store.replaceState({ ...o, live: null }));
  },
};
async function exportData() {
  const txt = JSON.stringify({ ...S, live: null }), name = `sportpagnan-${today()}.json`; let ok = false;
  try {
    const dl = window.claude?.use && await window.claude.use('downloads');
    if (dl) { await dl.save({ filename: name, data: new Blob([txt], { type: 'application/json' }) }); ok = true; }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); ok = true; }
  } catch {}
  if (ok) { S.saved = Date.now(); save(); render(); toast('Sauvegarde créée.'); } else toast('La sauvegarde n’a pas pu être créée ici.');
}

// ---------- Rendu
const V = { aujourdhui: vHome, seances: vTpls, seance: vTpl, edit: vEdit, exos: vExos, exo: vExo, figures: vSkills, figure: vSkill, planning: vPlan, live: vLive, bilan: vLog, progres: vProg, historique: vHist, mesure: vMeas, semaine: vWeek, reglages: vSet };
const TAB = { aujourdhui: 0, reglages: 0, seances: 1, seance: 1, edit: 1, exos: 1, exo: 1, figures: 1, figure: 1, planning: 2, progres: 3, historique: 3, mesure: 3, semaine: 3, bilan: 3 };
let charts = [], lastR = '', depth = 0;
const NAV = [['aujourdhui', 'home', 'Accueil'], ['seances', 'list', 'Séances'], ['planning', 'cal', 'Planning'], ['progres', 'chart', 'Progrès']];
function render() {
  const [r, id] = route(), f = V[r] || vHome, a = document.activeElement, key = a?.dataset?.a && main.contains(a) ? JSON.stringify({ ...a.dataset }) : a?.id && main.contains(a) ? '#' + a.id : '';
  C.reset(); charts = []; L.setBody(S.meas.filter(m => m.k === 'poids'));
  const chipX = [...main.querySelectorAll('.chips')].map(c => c.scrollLeft);
  main.innerHTML = f(id); main.className = 'v-' + r; document.body.classList.toggle('inlive', r === 'live');
  nav.innerHTML = NAV.map(([h, i, n], k) => `<a href="#${h}" ${TAB[r] === k || (!V[r] && !k) ? 'aria-current="page"' : ''}>${ic(i)}<span>${n}</span>${!k && S.live ? '<i></i>' : ''}</a>`).join('');
  charts.forEach(c => c());
  if (lastR !== location.hash) { scrollTo(0, 0); lastR = location.hash; }
  else { main.querySelectorAll('.chips').forEach((c, i) => { c.scrollLeft = chipX[i] || 0; }); if (key) (key[0] === '#' ? document.getElementById(key.slice(1)) : [...main.querySelectorAll('[data-a]')].find(b => JSON.stringify({ ...b.dataset }) === key))?.focus({ preventScroll: true }); }
  tick(); wake();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a]?.(b.dataset, b); });
// Réorganiser en glissant la poignée, avec défilement quand on approche d'un bord
document.addEventListener('pointerdown', e => {
  const g = e.target.closest('[data-grip]'); if (!g || e.button) return; e.preventDefault();
  const ol = g.closest('ol'), li = g.closest('li'), top0 = g.getBoundingClientRect().top; ol.classList.add('drag'); scrollBy(0, g.getBoundingClientRect().top - top0);
  const lis = [...ol.children], from = lis.indexOf(li), box = lis.map(l => { const b = l.getBoundingClientRect(); return { y: b.top + scrollY, h: b.height }; }), y0 = g.getBoundingClientRect().top + scrollY + (e.clientY - top0);
  let to = from, y = e.clientY, raf; li.classList.add('held'); try { g.setPointerCapture(e.pointerId); } catch {} buzz(12);
  const place = () => {
    const dy = y + scrollY - y0, mid = box[from].y + box[from].h / 2 + dy; to = box.filter((b, k) => k !== from && b.y + b.h / 2 < mid).length;
    lis.forEach((l, k) => { l.style.transform = `translateY(${k === from ? dy : k > from && k <= to ? -box[from].h : k < from && k >= to ? box[from].h : 0}px)`; });
  };
  const roll = () => { const v = y < 90 ? -9 : y > innerHeight - 160 ? 9 : 0; if (v) { scrollBy(0, v); place(); } raf = requestAnimationFrame(roll); }; roll();
  const move = ev => { y = ev.clientY; place(); }, stop = ok => {
    cancelAnimationFrame(raf); g.removeEventListener('pointermove', move); g.onpointerup = g.onpointercancel = null; openItem = -1;
    if (ok && to !== from) { L.moveItem(blk(ol.dataset).items, from, to); save(); } render();
  };
  g.addEventListener('pointermove', move); g.onpointerup = () => stop(true); g.onpointercancel = () => stop(false);
});
document.addEventListener('input', e => { const d = e.target.dataset; if (d.i) { I[d.i](e.target, d); if (!['q', 'x', 'pmin', 'popp', 'ph', 'mtxt', 'zd', 'go'].includes(d.i)) save(); } });
document.addEventListener('change', e => { const d = e.target.dataset; if (d.c) { K[d.c](e.target, d); save(); } });
document.addEventListener('focusin', e => { if (e.target.matches('.big input,.edr input,.cres input')) e.target.select(); });
addEventListener('hashchange', () => { depth++; if (route()[0] !== 'bilan') edit = false; if (!toastEl.querySelector('button')) toastEl.hidden = true; close(); render(); });

// ---------- Chronos, son, écran allumé
let ac, lock;
function audio() { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} }
const buzz = p => { if (S.set.vib) try { navigator.vibrate?.(p); } catch {} };
function beep(notes, len = .15) {
  if (S.set.sound && ac) notes.forEach((f, i) => { const t = ac.currentTime + i * .18, o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .01); });
}
const ring = () => { buzz([200, 100, 200]); beep([880, 880, 1175]); };
function tick() {
  const v = S.live; if (!v) return; const now = Date.now(), el = $('#el');
  if (v.circ) return circTick(v, now);
  if (el) el.textContent = clock((now - v.start) / 1000);
  if (v.restEnd) {
    const s = (v.restEnd - now) / 1000;
    if (s <= 0) { v.restEnd = 0; save(); if (s > -5) ring(); if (route()[0] === 'live') { const a = document.activeElement; if (a?.matches?.('.big input')) { a.addEventListener('blur', render, { once: true }); $('#rest').textContent = 'Prêt'; } else render(); } return; }
    const r = $('#rest'); if (r) { r.textContent = clock(Math.ceil(s)); $('#restbar').style.width = Math.min(100, s / v.restDur * 100) + '%'; }
  }
  if (v.hold) {
    const s = (now - v.hold) / 1000, h = $('#hold'), it = v.items[v.cur]; if (h) h.textContent = s < 0 ? `Départ dans ${Math.ceil(-s)}` : `${Math.floor(s)} s`;
    if (it && s >= it.lo && !holdRang) { holdRang = true; ring(); }
  }
}
setInterval(tick, 250);
async function wake() {
  const want = route()[0] === 'live' && S.live && !document.hidden;
  try { if (want && !lock) { lock = 1; lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } else if (!want && lock?.release) { lock.release(); lock = null; } } catch { lock = null; }
}
let shown = today();
document.addEventListener('visibilitychange', () => { wake(); if (!document.hidden && shown !== today()) { shown = ref = today(); render(); } });

store.onSaveFail(() => toast('Attention : ce navigateur ne garde pas les données. Fais une sauvegarde dans les réglages.'));
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; if (route()[0] === 'reglages') render(); });
render(); save();
if (store.broken) toast('Tes données étaient illisibles. Une copie a été gardée ; restaure une sauvegarde dans les réglages.');
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && window.top === window) navigator.serviceWorker.register('sw.js').then(r => r.addEventListener('updatefound', () => {
  const w = r.installing, had = navigator.serviceWorker.controller; w.addEventListener('statechange', () => { if (w.state === 'activated' && had) toast('Nouvelle version prête.', '<button data-a="reload">Recharger</button>'); });
})).catch(() => {});
