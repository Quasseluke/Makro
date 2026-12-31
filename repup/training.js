/* Muskelkarte und Kraftziele im Bereich Fortschritt. Wird nach dem Hauptskript in repup/index.html geladen. */
const trainExtra = (() => {
  const css = document.createElement('style');
  css.textContent = `.mmap{display:grid;grid-template-columns:1fr 1fr;gap:4px;max-width:330px;margin:4px auto 0}.mmap svg{width:100%;height:auto;display:block}.mmap [data-m]{cursor:pointer;transition:fill .4s;stroke:var(--card);stroke-width:1.1}.mmap [data-m].sel{stroke:var(--fg);stroke-width:1.6}.mmap .bd{fill:color-mix(in srgb,var(--fg) 9%,var(--card))}
.mleg{display:flex;justify-content:center;gap:14px;flex-wrap:wrap;margin:8px 0;font-size:12px;color:var(--mut)}.mleg i{display:inline-block;width:11px;height:11px;border-radius:4px;margin-right:5px;vertical-align:-1px}#mTxt{text-align:center;min-height:1.5em;font-weight:600}
.gl{padding:12px 0;border-top:1px solid var(--line)}.gl:first-child{border-top:0;padding-top:0}.gl .row b{font-size:17px}.gl .meter{margin:8px 0 6px}.gl .x{padding:6px 10px;border:0;font-size:15px}`;
  document.head.append(css);
  /* Rechte Körperhälfte, die linke wird gespiegelt. Mitte x = 0 */
  const BODY_ = 'M0 47H9L10 57Q24 64 43 68 60 73 64 96L68 130Q76 158 79 192L82 212Q87 228 80 239 72 241 69 216L60 178Q53 152 49 130L47 112Q47 144 40 168 40 184 46 202 54 240 48 284L46 308Q53 332 45 364L41 382Q50 392 46 398H25L25 382Q18 344 23 308 17 262 5 222L0 216z';
  const F = { traps: 'M10 58 33 67Q20 70 6 69z', frontdelt: 'M39 70Q53 72 55 88 50 98 44 92 38 82 39 70z', sidedelt: 'M54 75Q63 82 63 101L57 106Q58 88 54 75z', upperchest: 'M2 73Q20 69 37 72 38 80 41 85 20 81 2 85z', chest: 'M2 87Q20 83 42 88 47 96 45 104 36 117 20 117 6 116 2 109z', biceps: 'M50 104Q59 105 62 114 67 130 63 144 54 140 51 124z', forearm: 'M57 149Q68 146 72 160 78 180 78 203L71 206Q62 178 57 149z',
    abs: 'M2 121H17Q18 129 17 137H2zM2 140H17V155H2zM2 158H16V173H2zM2 176H15Q12 199 2 209z', obliques: 'M21 122Q34 123 44 113 45 140 38 166 38 180 42 192 30 186 19 192 22 150 21 122z', quads: 'M11 212Q30 198 44 206 52 242 45 286 41 302 31 301 25 296 25 280 24 246 11 212z', adductors: 'M4 220Q15 236 21 258 23 272 21 284 11 252 4 220z', calves: 'M27 314Q20 340 28 372 33 374 33 366 34 338 27 314zM43 314Q50 336 41 368 37 340 43 314z' };
  const B = { traps: 'M0 50 9 52 11 60Q20 66 35 70 21 86 8 120L0 130z', reardelt: 'M39 70Q55 73 56 92 46 92 35 82z', sidedelt: 'M58 77Q65 86 63 103L58 106Q60 90 58 77z', midback: 'M34 84Q44 92 47 99 30 107 13 117 22 97 34 84z', lats: 'M47 102Q48 134 40 162 24 150 11 124 30 112 47 102z', lowerback: 'M2 132 9 127Q22 152 39 166L41 184Q22 180 2 193z', triceps: 'M50 101Q60 102 63 114 67 130 64 145 54 141 50 122z', forearm: F.forearm, glutes: 'M2 197Q20 184 41 190 49 206 48 224 32 235 15 229 4 223 2 215z', abductors: 'M43 186Q51 200 53 220L50 226Q51 204 43 186z', hams: 'M11 233Q30 241 49 230 52 262 45 292 37 301 27 297 25 262 11 233z', calves: 'M27 308Q36 304 45 311 53 332 43 356 36 364 29 356 19 332 27 308z' };
  const KEY = Object.fromEntries(Object.entries(M3).map(([k, n]) => [n, k]));
  const GROUP = { Brust: ['chest'], 'Rücken': ['lats', 'midback'], Beine: ['quads', 'hams', 'glutes'], Schultern: ['frontdelt', 'sidedelt'], Arme: ['biceps', 'triceps'], Bauch: ['abs'] };
  const MAIN = ['chest', 'lats', 'midback', 'frontdelt', 'sidedelt', 'reardelt', 'biceps', 'triceps', 'abs', 'glutes', 'quads', 'hams', 'calves'];
  let back = 0, sel = '';
  /* Arbeitssätze je Muskel: Hauptmuskel zählt ganz, Hilfsmuskel halb */
  function load(weeks) {
    const a = new Date(monday(Date.now())); a.setDate(a.getDate() - 7 * weeks); const e = new Date(a); e.setDate(e.getDate() + 7); const n = {};
    for (const w of hist()) if (w.date >= a.getTime() && w.date < e.getTime()) for (const x of w.ex) {
      const s = x.sets.filter(q => !q.w).length, f = figOf(x.id), keys = l => (l || '').split(', ').map(q => KEY[q]).filter(Boolean), m = f ? keys(f[0]) : GROUP[ex(x.id).m] || [], h = f ? keys(f[1]) : [];
      for (const k of m) n[k] = (n[k] || 0) + s; for (const k of h) if (!m.includes(k)) n[k] = (n[k] || 0) + s / 2;
    }
    return n;
  }
  const col = v => !v ? 'color-mix(in srgb,var(--fg) 20%,var(--card))' : v < 4 ? '#3f5f9e' : v < 10 ? '#4f86ff' : '#35d0a5';
  const say = (k, n) => k ? `${M3[k]}: ${n[k] ? fmt(n[k]) + (n[k] === 1 ? ' Satz' : ' Sätze') : 'noch nichts'}` : 'Tipp auf einen Muskel';
  function map() {
    const n = load(back), half = P => Object.entries(P).map(([k, d]) => `<path data-m="${k}" class="${k === sel ? 'sel' : ''}" fill="${col(n[k])}" d="${d}"/>`).join('');
    const fig = (P, t) => `<svg viewBox="-92 0 184 418" role="img" aria-label="${t}"><g class="bd"><ellipse cx="0" cy="26" rx="17" ry="22"/><path d="${BODY_}"/><path transform="scale(-1 1)" d="${BODY_}"/></g><g>${half(P)}</g><g transform="scale(-1 1)">${half(P)}</g><text x="0" y="414" text-anchor="middle">${t}</text></svg>`;
    const miss = MAIN.filter(k => !n[k]);
    return `<div class="card" id="mmap"><div class="seg"><button data-mw="0" class="${back ? '' : 'on'}">Diese Woche</button><button data-mw="1" class="${back ? 'on' : ''}">Letzte Woche</button></div><div class="mmap">${fig(F, 'Vorne')}${fig(B, 'Hinten')}</div><div id="mTxt" role="status">${say(sel, n)}</div>
<div class="mleg">${[[0, 'nichts'], [1, 'bis 3'], [5, '4 bis 9'], [12, 'ab 10 Sätze']].map(([v, t]) => `<span><i style="background:${col(v)}"></i>${t}</span>`).join('')}</div>
<div class="mut">${miss.length === MAIN.length ? (back ? 'Letzte Woche gab es kein Training.' : 'Diese Woche ist noch alles offen.') : miss.length ? `${back ? 'Gefehlt haben' : 'Noch offen'}: ${miss.map(k => M3[k]).join(', ')}` : 'Alle wichtigen Muskeln waren dabei 💪'}</div></div>`;
  }
  const redraw = () => { const o = document.getElementById('mmap'); if (o) o.outerHTML = map() };

  /* ---------- Kraftziele: {id:'goal_…', type:'goal', ex, kg, r, from (geschätztes Maximum beim Anlegen), date} ---------- */
  const sessions = id => hist().filter(w => w.ex.some(e => e.id === id)).map(w => ({ t: w.date, sets: w.ex.filter(e => e.id === id).flatMap(e => e.sets.filter(s => !s.w && s.kg > 0 && s.r > 0)) })).filter(x => x.sets.length).map(x => ({ ...x, one: Math.max(...x.sets.map(orm)) })).sort((a, b) => a.t - b.t);
  const hit = (g, S = sessions(g.ex)) => S.find(x => x.sets.some(s => s.kg >= g.kg && s.r >= g.r));
  /* Steigerung aus den letzten 12 Wochen als Gerade. Nur eine grobe Schätzung. */
  function eta(S, target) {
    const l = S.filter(x => x.t > Date.now() - 84 * 864e5); if (l.length < 3 || l.at(-1).t - l[0].t < 13 * 864e5) return 'Eine Prognose gibt es nach 3 Einheiten über 2 Wochen.';
    const n = l.length, X = l.map(x => x.t / 864e5), Y = l.map(x => x.one), mx = X.reduce((a, b) => a + b) / n, my = Y.reduce((a, b) => a + b) / n, k = X.reduce((a, x, i) => a + (x - mx) * (Y[i] - my), 0) / X.reduce((a, x) => a + (x - mx) ** 2, 0), now = Math.max(...Y.slice(-3));
    if (now >= target) return 'Laut Schätzung ist es schon drin. Probier es mal!';
    if (k * 7 < .05) return 'Zuletzt ging es nicht nach oben. Bleib dran!';
    const d = (target - now) / k; if (d > 365) return 'In deinem Tempo dauert es länger als ein Jahr.';
    return 'Wenn es so weitergeht: etwa ' + new Date(Date.now() + d * 864e5).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
  }
  const list = () => all('goal').sort((a, b) => a.date - b.date), what = g => `${fmt(g.kg)} kg${g.r > 1 ? ' × ' + g.r : ''}`;
  function goals() {
    return `<h2>Kraftziele</h2><div class="card">${list().map(g => {
      const S = sessions(g.ex), T = orm(g), cur = Math.max(0, ...S.filter(x => x.t > Date.now() - 90 * 864e5).map(x => x.one)) || Math.max(0, ...S.map(x => x.one)), ok = hit(g, S), p = ok ? 100 : T > g.from ? Math.max(4, Math.min(95, (cur - g.from) / (T - g.from) * 100)) : 95;
      return `<div class="gl"><div class="row"><div class="g"><b>${esc(ex(g.ex).n)}</b><div class="mut">Ziel: ${what(g)}</div></div><button class="x" data-g="del" data-v="${esc(g.id)}" aria-label="Ziel löschen">✕</button></div><div class="meter"><i style="width:${p}%${ok ? ';background:var(--ok)' : ''}"></i></div><div class="mut">${ok ? `🎉 Geschafft am ${new Date(ok.t).toLocaleDateString('de-DE')}` : `${cur ? `Geschätztes Maximum: ${fmt(Math.round(cur * 2) / 2)} kg${g.r > 1 ? ` (nötig: ${fmt(Math.round(T * 2) / 2)})` : ''}<br>` : ''}${eta(S, T)}`}</div></div>`;
    }).join('') || '<p class="mut" style="margin-top:0">Setz dir ein Ziel, zum Beispiel 100 kg Bankdrücken. Du siehst dann, wie weit du bist und wann du es ungefähr schaffst.</p>'}<button class="w" data-g="new">🎯 Neues Ziel</button></div>`;
  }
  function edit() {
    const used = {}; for (const w of hist()) for (const e of w.ex) if (!timed(e.id)) used[e.id] = (used[e.id] || 0) + 1;
    const mine = Object.keys(used).sort((a, b) => used[b] - used[a]), rest = exList().filter(e => !e.gone && !used[e.id] && !timed(e.id) && e.m !== 'Cardio'), o = id => `<option value="${esc(id)}">${esc(ex(id).n)}</option>`;
    open(`<h2 style="margin-top:0">Neues Kraftziel</h2><label class="mut">Übung<select id="gEx">${mine.length ? `<optgroup label="Deine Übungen">${mine.map(o).join('')}</optgroup>` : ''}<optgroup label="Alle Übungen">${rest.map(e => o(e.id)).join('')}</optgroup></select></label><div class="row"><label class="mut g">Gewicht in kg<input id="gKg" inputmode="decimal"></label><label class="mut g">Wiederholungen<input id="gR" inputmode="numeric" value="1"></label></div><p class="mut" id="gMsg" role="status"></p><button class="p w" data-g="save">Speichern</button>${close()}`);
    const show = () => { const r = records($('#gEx').value); $('#gMsg').textContent = r.kg ? `Dein Rekord: ${fmt(r.kg)} kg, geschätztes Maximum ${fmt(Math.round(r.one * 2) / 2)} kg` : 'Diese Übung hast du noch nicht eingetragen.' };
    $('#gEx').onchange = show; show();
  }
  document.addEventListener('click', ev => {
    const m = ev.target.closest?.('[data-m][d]'), w = ev.target.closest?.('[data-mw]'), g = ev.target.closest?.('[data-g]');
    if (m) { sel = sel === m.dataset.m ? '' : m.dataset.m; redraw() } else if (w) { back = +w.dataset.mw; redraw() }
    else if (g?.dataset.g === 'new') edit();
    else if (g?.dataset.g === 'del') ask('Dieses Ziel löschen?', 'Löschen', () => { del(g.dataset.v); render() });
    else if (g?.dataset.g === 'save') {
      const kg = num($('#gKg').value), r = Math.round(num($('#gR').value)) || 1, id = $('#gEx').value, say = t => { $('#gMsg').textContent = t };
      if (!(kg > 0 && kg <= 1000) || r > 50) return say('Bitte Gewicht und Wiederholungen prüfen.');
      const o = { id: 'goal_' + uid(), type: 'goal', ex: id, kg, r, from: records(id).one, date: Date.now() }, h = hit(o); if (h) return say(`Das hast du schon geschafft, am ${new Date(h.t).toLocaleDateString('de-DE')}. Nimm dir mehr vor!`);
      put(o); dlg.close(); render();
    }
  });
  return { map, goals };
})();
