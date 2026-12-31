/* P:E nach Ted Naiman: Eiweiß in g ÷ (Kohlenhydrate + Fett in g). Aus, bis man es im Profil einschaltet: S.gi.pe = 1.
   Kohlenhydrate stehen auf Packungen in der EU schon ohne Ballaststoffe, so wie Naiman rechnet. */
const pe = (() => {
  const on = () => !!S.gi.pe, all = l => l.reduce((a, x) => ({ e: a.e + (+x.e || 0), c: a.c + (+x.c || 0), f: a.f + (+x.f || 0) }), { e: 0, c: 0, f: 0 });
  /* Verhältnis, null = nichts zu rechnen */
  const of = x => { const e = +x.e || 0, n = (+x.c || 0) + (+x.f || 0); return e + n < .1 ? null : n < .05 ? Infinity : e / n };
  const txt = r => r == null ? '–' : r >= 10 ? 'über 10' : r.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), v2 = r => Math.round(r * 100) / 100, stufe = r => v2(r) >= 1 ? ['hoch', 'g1'] : v2(r) >= .5 ? ['mittel', 'g2'] : ['niedrig', 'g3'];
  const val = r => { const s = el('span'); s.append(el('i', null, 'gp ' + stufe(r)[1]), `P:E ${txt(r)} (${stufe(r)[0]})`); return s };
  const row = x => { const r = on() ? of(x) : null; return r == null ? '' : ' · P:E ' + txt(r) };
  function meal(l) { const r = on() ? of(all(l)) : null; if (r == null) return null; const d = el('div', null, 'gz'); d.append(val(r)); return d }
  function detail(x) {
    const r = on() ? of(x) : null; if (r == null) return []; const l = el('div', null, 'dl'), g = v => (+v || 0).toLocaleString('de-DE', { maximumFractionDigits: 1 }), s = el('div', null, 'pes'), i = el('i'), t = el('div', null, 'pet');
    /* Skala mit 1,0 in der Mitte */
    i.style.left = (r === Infinity ? 100 : r / (r + 1) * 100) + '%'; s.append(i); t.append(el('span', 'wenig Eiweiß'), el('span', '1,0'), el('span', 'viel Eiweiß')); l.append(el('span', 'P:E-Verhältnis'), val(r)); return [l, s, t, el('p', `${g(x.e)} ÷ (${g(x.c)} + ${g(x.f)}) = ${r === Infinity ? 'nur Eiweiß' : txt(r)}`, 'mut')];
  }
  function day(l) { let b = $('peDay'); if (!b) { b = el('div', null, 'xday'); b.id = 'peDay'; $('macros').append(b) } const r = on() ? of(all(l)) : null; if (r == null) return b.remove(); b.replaceChildren(el('span', $('date').value > today() ? 'P:E geplant' : 'P:E'), el('b', txt(r)), el('span', stufe(r)[0])) }
  const css = el('style'); css.textContent = '.pes{position:relative;height:10px;border-radius:9px;margin:10px 0 5px;background:linear-gradient(90deg,#ff7a6b,#ffc83d 42%,#4fd6a0 60%)}.pes i{position:absolute;top:-4px;width:6px;height:18px;border-radius:4px;background:#fff;box-shadow:0 0 0 2px var(--card);transform:translateX(-50%)}.pet{display:grid;grid-template-columns:1fr auto 1fr;font-size:.76rem;color:var(--mut)}.pet span:last-child{text-align:right}'; document.head.append(css);
  $('fxBtn').insertAdjacentHTML('afterend', '<button type="button" id="peBtn" style="margin-bottom:8px"></button><div class="card" id="peInfo" hidden><p style="margin-top:0"><b>P:E:</b> Eiweiß ÷ (Kohlenhydrate + Fett), alles in Gramm. Ab 1,0 hoch, ab 0,5 mittel, darunter niedrig.</p><p class="mut" style="margin-bottom:0">Idee von Dr. Ted Naiman, sein Richtwert ist 1,0 oder mehr. Die Stufe bei 0,5 ist selbst gewählt. Nur eine Orientierung: Obst, Haferflocken oder Nüsse haben immer einen niedrigen Wert und sind trotzdem gut.</p></div>');
  const btn = () => { $('peBtn').textContent = '⚖️ P:E-Verhältnis anzeigen: ' + (on() ? 'an' : 'aus'); $('peBtn').setAttribute('aria-pressed', on()); $('peInfo').hidden = !on() };
  $('peBtn').onclick = () => { if (on()) delete S.gi.pe; else S.gi.pe = 1; save('gi', 'pe'); btn(); render() }; btn();
  return { on, of, row, meal, detail, day, btn };
})();
