import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/matchs.js';
import { addDays, kdate } from '../js/logic.js';
const CSV = `Entité;Jo;Match;Date;Heure;EQA_no;EQA_nom;EQB_no;EQB_nom;Set;Score;Total;Salle;Arb1;Arb2
LIIDF;1;2MA001;2026-09-27;15:00;0941;VC EXEMPLE;0752;AS DÉMO;1/3;"25-20,20-25,20-25,20-25";85-95;"GYMNASE ""A""; NORD";X;
LIIDF;1;2MA002;2026-09-27;00:00;0943;US TEST;0944;VB ESSAI;;;;;;
LIIDF;2;2MA005;2027-01-10;16:30;0752;AS DÉMO;0943;US TEST;;;;SALLE B;;
LIIDF;2;2MA006;2027-01-10;16:30;0752;AS DÉMO;0;xxxxx;;;;;;`;
test('CSV de la fédération', () => {
  const l = M.parseMatches(CSV); assert.equal(l.length, 3); assert.equal(M.teams(l)[0], 'AS DÉMO');
  const m = M.forTeam(l, 'AS DÉMO');
  assert.deepEqual(m[0], { ext: '2MA001', date: '2026-09-27', h: '15:00', opp: 'VC EXEMPLE', home: false, place: 'GYMNASE "A"; NORD', res: '3-1', min: 0 });
  assert.equal(m[1].home, true); assert.equal(M.forTeam(l, 'US TEST')[0].h, '');
});
test('encodage Latin-1', () => assert.equal(M.decode(Uint8Array.from([68, 201, 77, 79])), 'DÉMO'));
test('ICS : UTC, lignes repliées, journée entière', () => {
  const l = M.parseMatches('BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:1\r\nDTSTART;TZID=Europe/Paris:20261003T200000\r\nDTEND;TZID=Europe/Paris:20261003T220000\r\nSUMMARY:AS Démo - US Te\r\n st\r\nLOCATION:Gym A\\, Paris\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nUID:2\r\nDTSTART;VALUE=DATE:20261010\r\nSUMMARY:Tournoi\r\nEND:VEVENT\r\nEND:VCALENDAR');
  assert.deepEqual([l[0].date, l[0].h, l[0].a, l[0].b, l[0].place, l[0].min], ['2026-10-03', '20:00', 'AS Démo', 'US Test', 'Gym A, Paris', 120]);
  assert.deepEqual([l[1].h, l[1].a], ['', 'Tournoi']);
});
test('texte copié depuis un tableau', () => {
  const l = M.parseMatches('Journée 01\n2MA001\t27/09/26\t15:00\tVC EXEMPLE\t1\t3\tAS DEMO\t25-20, 20-25\t85-95\n2MA005\t10/01/27\t16:30\tAS DEMO\t\t\tUS TEST');
  assert.deepEqual(l.map(m => [m.ext, m.date, m.h, m.a, m.b]), [['2MA001', '2026-09-27', '15:00', 'VC EXEMPLE', 'AS DEMO'], ['2MA005', '2027-01-10', '16:30', 'AS DEMO', 'US TEST']]);
  assert.deepEqual(M.parseMatches('Samedi 03/10/2026 à 20h30 AS Demo - US Test').map(m => [m.date, m.h, m.a, m.b]), [['2026-10-03', '20:30', 'AS Demo', 'US Test']]);
  assert.deepEqual(M.parseMatches('rien ici'), []);
});
test('réimport : pas de doublon, report pris en compte, ressenti gardé', () => {
  const ev = []; let n = 0; const uid = () => 'x' + n++;
  M.merge(ev, M.forTeam(M.parseMatches(CSV), 'AS DÉMO'), uid); ev[0].feel = 4;
  const r = M.merge(ev, M.forTeam(M.parseMatches(CSV.replace('2027-01-10;16:30;0752;AS DÉMO;0943', '2027-02-14;18:00;0752;AS DÉMO;0943')), 'AS DÉMO'), uid);
  assert.deepEqual([r, ev.length, ev[0].feel, ev[1].date], [{ add: 0, upd: 1 }, 2, 4, '2027-02-14']);
});
test('saison : jours choisis, coupures et suppressions', () => {
  const s = { from: '2026-09-01', to: '2026-10-31', days: { 1: { h: '20:00', min: 120 } }, off: [{ from: '2026-10-17', to: '2026-11-02' }], skip: ['2026-09-14'] };
  assert.deepEqual(M.seasonDates(s, '2026-09-08', addDays, kdate).map(x => x.date), ['2026-09-21', '2026-09-28', '2026-10-05', '2026-10-12']);
});
