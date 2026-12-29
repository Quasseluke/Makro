/* Startseite anpassen (S.home) und Essen vorplanen (S.vor = {Datum: Einträge}, zählt erst, wenn es abgehakt ist).
   Wird nach avocado.js geladen. Einträge für künftige Tage leitet save('days', …) in index.html nach S.vor um. */
const heute = (() => {
  const css = document.createElement('style');
  css.textContent = `#v-today .aus,#v-today.fut #gym,#v-today.fut .water,#v-today.fut #supp,#v-today.fut #notes,#v-today.fut #mood{display:none!important}
.week button.fut{opacity:.75;outline:1.5px dashed var(--line);outline-offset:-2px}.week button.fut[aria-pressed=true]{opacity:1}
.plh{border:1px dashed color-mix(in srgb,var(--ac) 60%,var(--line));border-radius:18px;padding:12px 14px;margin-bottom:12px}.plh{background:var(--card)}#planHint{position:sticky;top:8px;z-index:2;box-shadow:0 10px 24px -12px #000}.plh .seg{margin:10px 0 0;background:var(--bg)}.plh .seg button{font-size:.8rem;padding:9px 1px}
#vorBox .vr{display:flex;align-items:center;gap:4px;border-top:1px solid var(--line)}#vorBox .vr:first-of-type{margin-top:8px}#vorBox .vt{flex:1;min-width:0;display:flex;align-items:center;gap:12px;text-align:left;background:none;border:0;border-radius:0;padding:11px 0;font-weight:600}#vorBox .vt i{width:28px;height:28px;flex:none;border-radius:50%;border:2px solid var(--mut)}#vorBox .vt small{display:block;color:var(--mut);font-weight:400;font-size:.82rem}#vorBox .vx{width:auto;background:none;border:0;color:var(--mut);padding:10px 8px}
#homeRows .hr{display:flex;align-items:center;gap:6px;padding:7px 0;border-top:1px solid var(--line)}#homeRows .hr span{flex:1;min-width:0;font-weight:600}#homeRows .hr.weg span{opacity:.45;text-decoration:line-through}#homeRows .hr button{width:44px;height:44px;padding:0;flex:none}#homeRows .hr button:disabled{opacity:.2}#homeRows .hr .sw{width:88px;font-size:.8rem}
#homeLink{display:block;margin:18px auto 0;width:auto}`;
  document.head.append(css);
  const btn = (t, f, c) => { const b = el('button', t, c); b.type = 'button'; b.onclick = f; return b }, V = $('v-today'), de = v => Math.round(v).toLocaleString('de-DE'), isoOf = n => new Date(n * 864e5).toISOString().slice(0, 10);

  /* ================= Startseite ================= */
  $('week').insertAdjacentHTML('afterend', '<div class="plh" id="planHead" hidden></div>'); $('list').insertAdjacentHTML('beforebegin', '<div class="card" id="vorBox" hidden></div>'); $('copyBox').insertAdjacentHTML('afterend', '<button type="button" id="planGo">📅 Essen für morgen planen</button>');
  const Q = s => V.querySelector(s), BL = { hero: ['Kalorien', () => [Q('.hero'), $('notes')], 1], macros: ['Nährwerte', () => [$('macros')]], plan: ['Geplantes Essen', () => [$('vorBox')], 1], gym: ['Training', () => [$('gym')]], water: ['Wasser', () => [Q('.water')]], supp: ['Supplemente', () => [$('supp')]], diary: ['Tagebuch', () => [$('list'), $('copyBox'), $('planGo')], 1] };
  const end = btn('⚙️ Startseite anpassen', () => homeOpen(), 'link'); end.id = 'homeLink'; V.append(end);
  const order = () => { const o = String(S.home.order || '').split(',').filter(k => BL[k]); const D = Object.keys(BL), r = [...new Set(o)]; if (!r.length) return D; for (const k of D) if (!r.includes(k)) r.splice(r.indexOf(D[D.indexOf(k) - 1]) + 1, 0, k); return r }, hide = () => new Set(String(S.home.hide || '').split(',').filter(Boolean)), hidden = k => hide().has(k);
  let applied = '';
  function apply() {
    const key = JSON.stringify(S.home); if (key === applied) return; applied = key; const h = hide();
    for (const k of order()) for (const n of BL[k][1]()) if (n) { end.before(n); if (n.id !== 'notes') n.classList.toggle('aus', !BL[k][2] && h.has(k)) }
    $('mood').classList.toggle('aus', h.has('mood'));
  }
  const box = el('div', null, 'ovl'); box.id = 'homeBox'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.innerHTML = '<div class="card"><h2>Startseite anpassen</h2><p class="mut">Sortier mit den Pfeilen und blende aus, was du nicht brauchst. Deine Daten bleiben erhalten.</p><div id="homeRows"></div><div class="g" style="margin-top:14px"><button type="button" id="homeStd">Standard</button><button type="button" class="p" id="homeOk">Fertig</button></div></div>'; document.body.append(box);
  const put = (o, h) => { S.home = { order: o.join(','), hide: [...h].join(',') }; save('home', 'order'); save('home', 'hide'); applied = ''; apply(); rows(); redrawAll() };
  function rows() {
    const o = order(), h = hide(), row = (k, n, i) => {
      const r = el('div', null, 'hr' + (h.has(k) ? ' weg' : '')); r.append(el('span', n)); const mv = d => { const x = [...o];[x[i], x[i + d]] = [x[i + d], x[i]]; put(x, h) };
      if (i != null) { const u = btn('↑', () => mv(-1)), d = btn('↓', () => mv(1)); u.disabled = !i; d.disabled = i === o.length - 1; u.setAttribute('aria-label', n + ' nach oben'); d.setAttribute('aria-label', n + ' nach unten'); r.append(u, d) }
      const fix = BL[k]?.[2], s = btn(fix ? 'immer da' : h.has(k) ? 'Zeigen' : 'Ausblenden', () => { h.has(k) ? h.delete(k) : h.add(k); put(o, h) }, 'sw'); s.disabled = !!fix; r.append(s); return r;
    };
    $('homeRows').replaceChildren(row('mood', 'Avocado-Sprechblase'), ...o.map((k, i) => row(k, BL[k][0], i)));
  }
  function homeOpen() { rows(); box.hidden = false; box.firstChild.scrollTop = 0 }
  $('homeOk').onclick = () => { box.hidden = true; window.scrollTo(0, 0) }; box.onclick = e => { if (e.target === box) box.hidden = true }; $('homeStd').onclick = () => { S.home = {}; save('home', 'order'); applied = ''; end.before(...Object.values(BL).flatMap(b => b[1]()).filter(Boolean)); apply(); rows(); redrawAll() };
  $('fxBtn').insertAdjacentHTML('beforebegin', '<button type="button" id="homeBtn" style="margin-bottom:8px">🏠 Startseite anpassen</button>'); $('homeBtn').onclick = homeOpen;

  /* ================= Vorplanen ================= */
  const nameOf = d => { const g = dayNo(d) - dayNo(today()); return g === 1 ? 'morgen' : g === 2 ? 'übermorgen' : new Date(d).toLocaleDateString('de-DE', { weekday: 'long', timeZone: 'UTC' }) };
  $('v-add').insertAdjacentHTML('afterbegin', '<div class="plh" id="planHint" hidden></div>');
  function head(d) {
    const g = gymDay(d), p = g.planned ? (planOf(dayNo(d)) === 'rest' ? ' Da ist Ruhetag.' : (t => t ? ` Da ist ${t.name} dran.` : '')(g.tpl.find(t => t.id === planOf(dayNo(d))))) : '';
    for (const [id, t] of [['planHead', `📅 Du planst für ${nameOf(d)}.${p}`], ['planHint', `📅 Du planst für ${nameOf(d)}. Alles, was du hier hinzufügst, kommt in den Plan.`]]) {
      const s = el('div', null, 'seg'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Mahlzeit'); for (const m of MEALS) { const b = btn(m === 'Mittagessen' ? 'Mittag' : m === 'Abendessen' ? 'Abend' : m, () => { planMeal = m; head(d); if ($('meal_')) $('meal_').value = m }, m === planMeal ? 'on' : ''); b.setAttribute('aria-pressed', m === planMeal); s.append(b) }
      $(id).replaceChildren(el('div', t), s); $(id).hidden = false;
    }
  }
  let undo = null;
  function vor(d) {
    const l = S.vor[d] || [], B = $('vorBox'), fut = d > today(); if (undo && undo.d !== d) undo = null; B.hidden = fut || !l.length && !undo; if (B.hidden) return;
    const eaten = (S.days[d] || []).reduce((a, x) => a + x.k, 0), all = eaten + l.reduce((a, x) => a + x.k, 0), h = el('div', null, 'shead'); h.append(el('b', '📋 Geplant'), el('span', l.length ? `${l.length} offen` : 'alles erledigt 🎉', 'mut'));
    if (undo) h.append(btn('↶ Rückgängig', () => { const L = S.days[d] || []; S.days[d] = L.filter(x => !undo.x.includes(x)); S.vor[d] = undo.old; undo = null; save('days', d); save('vor', d); render() }, 'link'));
    const take = x => { undo = { d, x, old: [...l] }; (S.days[d] = S.days[d] || []).push(...x); const r = l.filter(y => !x.includes(y)); if (r.length) S.vor[d] = r; else delete S.vor[d]; save('days', d); save('vor', d); navigator.vibrate?.(20); render() };
    const sorted = [...l].sort((a, b) => (MEALS.indexOf(a.m) + 9) % 9 - (MEALS.indexOf(b.m) + 9) % 9);
    const rs = sorted.map(x => { const r = el('div', null, 'vr'), t = btn('', () => take([x]), 'vt'), s = el('span', x.n), del = btn('✕', () => { const y = l.filter(z => z !== x); if (y.length) S.vor[d] = y; else delete S.vor[d]; save('vor', d); render() }, 'vx'); s.append(el('small', `${x.m || 'Essen'} · ${x.a} ${x.u || 'g'} · ${de(x.k)} kcal · E ${de(x.e)}`)); t.setAttribute('aria-label', x.n + ' als gegessen abhaken'); del.setAttribute('aria-label', x.n + ' aus dem Plan nehmen'); t.append(el('i'), s); r.append(t, del); return r });
    B.replaceChildren(h, ...rs, ...l.length ? [el('div', `Mit allem Geplanten: ${de(all)}${S.goal ? ` von ${de(S.goal)}` : ''} kcal`, 'mut')] : [], ...l.length > 1 ? [(b => { b.style.marginTop = '10px'; return b })(btn('Alles gegessen', () => take([...l])))] : []); B.children[1]?.classList.add('first');
  }
  $('planGo').onclick = () => { $('date').value = isoOf(dayNo(today()) + 1); render(); window.scrollTo(0, 0) };
  /* Nach Mitternacht auf den neuen Tag springen, wenn die App offen geblieben ist */
  let known = today(); document.addEventListener('visibilitychange', () => { if (document.hidden || known === today()) return; if ($('date').value === known) $('date').value = today(); known = today(); render() });
  { let ch = 0; for (const d of Object.keys(S.vor)) if (dayNo(d) < dayNo(today()) - 7) { delete S.vor[d]; ch = d } if (ch) save('vor', ch) }
  function draw() {
    apply(); const d = $('date').value, fut = d > today(); V.classList.toggle('fut', fut); $('planGo').hidden = d !== today(); $('planGo').textContent = `📅 Essen für morgen planen${(n => n ? ` (${n} geplant)` : '')((S.vor[isoOf(dayNo(today()) + 1)] || []).length)}`;
    if (fut) head(d); else $('planHead').hidden = $('planHint').hidden = true; vor(d);
  }
  return { draw, hidden, homeOpen };
})();
redrawAll();
