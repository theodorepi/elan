// Graphiques SVG dessinés à la largeur réelle, avec lecture au doigt.
import { nf } from './logic.js';
const day = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
const ticks = (lo, hi, n = 3) => {
  const raw = (hi - lo) / n || 1, m = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 2.5, 5, 10].find(x => x * m >= raw) * m;
  const out = []; for (let v = Math.floor(lo / s) * s; v < hi + s * .999; v += s) out.push(+v.toFixed(6)); return out;
};
const ro = new ResizeObserver(es => es.forEach(e => e.target._w !== e.contentRect.width && e.target._draw?.()));
let live = [];
export function reset() { live.forEach(e => ro.unobserve(e)); live = []; }
const mount = (el, draw) => { el._draw = () => { el._w = el.clientWidth; if (el._w) draw(el._w); }; el._draw(); ro.observe(el); live.push(el); };

// goal : { v, v0, t0, t1 }, dessiné comme un trajet en pointillés jusqu'à l'échéance
export function line(el, pts, unit, dg = 1, goal = null) {
  mount(el, W => {
    const H = 190, L = 40, R = 14, T = 26, B = 24;
    const vs = pts.map(p => p.v), all = goal ? [...vs, goal.v] : vs, lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * .15 || hi * .1 || 1;
    const ty = ticks(Math.max(0, lo - pad), hi + pad), y0 = ty[0], y1 = ty.at(-1);
    const t0 = pts[0].t, te = pts.at(-1).t, t1 = goal ? Math.max(te, goal.t1) : te, one = t0 === t1;
    const X = t => one ? (L + W - R) / 2 : L + (t - t0) / (t1 - t0 || 1) * (W - L - R), Y = v => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.t).toFixed(1)} ${Y(p.v).toFixed(1)}`).join('');
    const xl = one ? [[t0, 'middle']] : [[t0, 'start'], [t1, 'end']];
    el.innerHTML = `<svg width="${W}" height="${H}" role="img" tabindex="0" aria-label="De ${nf(vs[0], dg)} à ${nf(vs.at(-1), dg)} ${unit}">
      ${ty.map(v => `<line class="grid" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${nf(v, dg)}</text>`).join('')}
      ${pts.length > 1 ? `<path class="area" d="${d}L${X(te)} ${H - B}L${X(t0)} ${H - B}Z"/>` : ''}<path class="ln" d="${d}"/>${goal ? `<path class="gl" d="M${X(Math.max(t0, goal.t0))} ${Y(goal.v0)}L${X(goal.t1)} ${Y(goal.v)}"/><circle class="gd" cx="${X(goal.t1)}" cy="${Y(goal.v)}" r="5"/>` : ''}
      ${xl.map(([t, a]) => `<text x="${X(t)}" y="${H - 5}" text-anchor="${a}">${day(t)}</text>`).join('')}
      <line class="cross" y1="${T}" y2="${H - B}"/><circle class="dot" r="5"/></svg><div class="tip"></div>`;
    const svg = el.firstChild, dot = svg.querySelector('.dot'), cr = svg.querySelector('.cross'), tip = el.lastChild;
    let k = pts.length - 1;
    const show = i => {
      k = Math.max(0, Math.min(pts.length - 1, i)); const p = pts[k], x = X(p.t);
      dot.setAttribute('cx', x); dot.setAttribute('cy', Y(p.v)); cr.setAttribute('x1', x); cr.setAttribute('x2', x);
      tip.innerHTML = `<b>${nf(p.v, dg)} ${unit}</b> ${day(p.t)}`;
      tip.style.left = Math.max(L, Math.min(W - tip.offsetWidth, x - tip.offsetWidth / 2)) + 'px';
    };
    show(k);
    const near = e => { const x = e.clientX - svg.getBoundingClientRect().left; show(pts.reduce((b, p, i) => Math.abs(X(p.t) - x) < Math.abs(X(pts[b].t) - x) ? i : b, 0)); };
    svg.onpointermove = svg.onpointerdown = near;
    svg.onkeydown = e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); show(k + s); } };
  });
}

export function bars(el, data, fmt) {
  mount(el, W => {
    const H = 150, L = 0, T = 26, B = 22, n = data.length, slot = (W - L) / n, bw = Math.min(24, slot - 4);
    const hi = Math.max(1, ...data.map(d => d.v)), Y = v => T + (1 - v / hi) * (H - T - B);
    const every = Math.ceil(n / Math.max(2, Math.floor(W / 64)));
    el.innerHTML = `<svg width="${W}" height="${H}" role="img" tabindex="0" aria-label="Valeurs par semaine">
      <line class="grid" x1="0" x2="${W}" y1="${H - B + .5}" y2="${H - B + .5}"/>
      ${data.map((d, i) => { const x = L + slot * i + (slot - bw) / 2, y = Y(d.v), r = Math.min(4, H - B - y); return `<g>${d.v ? `<path class="bar" d="M${x} ${H - B}V${y + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${H - B}Z"/>` : ''}
        ${(n - 1 - i) % every === 0 ? `<text x="${Math.max(24, Math.min(W - 24, x + bw / 2))}" y="${H - 5}" text-anchor="middle">${day(d.t)}</text>` : ''}</g>`; }).join('')}</svg><div class="tip"></div>`;
    const svg = el.firstChild, tip = el.lastChild, gs = [...svg.querySelectorAll('g')]; let k = n - 1;
    const show = i => {
      k = Math.max(0, Math.min(n - 1, i)); gs.forEach((g, j) => g.classList.toggle('on', j === k));
      tip.innerHTML = `<b>${fmt(data[k].v)}</b> sem. du ${day(data[k].t)}`;
      tip.style.left = Math.max(0, Math.min(W - tip.offsetWidth, slot * (k + .5) - tip.offsetWidth / 2)) + 'px';
    };
    show(k);
    svg.onpointermove = svg.onpointerdown = e => show(Math.floor((e.clientX - svg.getBoundingClientRect().left) / slot));
    svg.onkeydown = e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); show(k + s); } };
  });
}

export function spark(pts) {
  if (pts.length < 2) return '<svg class="spark" width="64" height="28"></svg>';
  const v = pts.slice(-12).map(p => p.v), lo = Math.min(...v), hi = Math.max(...v);
  const xy = v.map((n, i) => [3 + i / (v.length - 1) * 56, hi === lo ? 14 : 24 - (n - lo) / (hi - lo) * 20]);
  return `<svg class="spark" width="64" height="28" aria-hidden="true"><polyline points="${xy.map(p => p.map(n => n.toFixed(1)).join()).join(' ')}"/><circle cx="${xy.at(-1)[0]}" cy="${xy.at(-1)[1]}" r="3"/></svg>`;
}
