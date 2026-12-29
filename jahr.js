/* Jahresrückblick als Story: jede Seite wird auf ein Canvas gemalt, das Bild zum Teilen ist genau das, was man sieht.
   Wird nach extras.js und avocado.js geladen. Rechnet nur auf dem Gerät. */
const jahr = (() => {
  const css = document.createElement('style');
  css.textContent = `#jrBox{padding:0;background:#07080a;flex-direction:column;align-items:center;justify-content:flex-start;gap:0}#jrTop{display:flex;align-items:center;gap:8px;width:100%;max-width:440px;padding:10px 12px 6px}#jrBars{flex:1;display:flex;gap:4px}#jrBars i{flex:1;height:4px;border-radius:9px;background:#ffffff38}#jrBars i.on{background:#fff}#jrTop button{width:44px;height:44px;padding:0;flex:none}
#jrStage{position:relative;flex:1;min-height:0;width:100%;max-width:440px;display:flex;align-items:center;justify-content:center;padding:0 10px}#jrC{max-width:100%;max-height:100%;border-radius:22px;display:block}#jrStage button{position:absolute;top:0;bottom:0;width:50%;background:none!important;border:0!important;opacity:0}#jrP{left:0}#jrN{right:0;}#jrBot{display:flex;gap:8px;width:100%;max-width:440px;padding:10px 12px calc(12px + env(safe-area-inset-bottom))}#jrBot select{width:auto;margin:0}#jrBot button{flex:1}`;
  document.head.append(css);
  const de = (v, d = 0) => v.toLocaleString('de-DE', { maximumFractionDigits: d }), short = n => n.replace(/ *\([^)]*\)$/, ''), MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
  const MONL = i => new Date(2026, i, 15).toLocaleDateString('de-DE', { month: 'long' }), pl = (n, a, b) => `${de(n)} ${n === 1 ? a : b}`;

  /* ---------- Zahlen ---------- */
  function years() { const { W, iso } = gymDay(today()), s = new Set([...W.map(w => iso(w.date)), ...Object.keys(S.days).filter(d => (S.days[d] || []).length)].filter(d => d <= today()).map(d => d.slice(0, 4))); return [...s].sort().reverse() }
  function data(y) {
    const { W, iso } = gymDay(today()), N = wo('names', {}), L = W.filter(w => iso(w.date).startsWith(y)).reverse(), months = Array(12).fill(0), wds = Array(7).fill(0), ex = {}, mus = {}, wk = new Set(); let min = 0, sets = 0, reps = 0, vol = 0;
    for (const w of L) {
      const d = iso(w.date), n = dayNo(d); months[+d.slice(5, 7) - 1]++; wds[wdOf(d)]++; wk.add(n - wdOf(d)); min += Math.min(+w.min || 0, 300);
      const seen = {}; for (const e of w.ex) {
        const s = (e.sets || []).filter(q => !q.w), time = N[e.id]?.[2], x = ex[e.id] ||= { id: e.id, n: short(N[e.id]?.[0] || 'Übung'), sets: 0, days: 0, first: 0, best: 0 }; x.sets += s.length; sets += s.length; if (!seen[e.id]) { seen[e.id] = 1; x.days++ } const m = N[e.id]?.[1]; if (m) mus[m] = (mus[m] || 0) + s.length;
        if (time) continue; for (const q of s) { reps += +q.r || 0; vol += (+q.kg || 0) * (+q.r || 0) } const k = Math.max(0, ...s.filter(q => q.r > 0).map(q => +q.kg || 0)); if (k > 0) { if (!x.first) x.first = k; x.best = Math.max(x.best, k) }
      }
    }
    let run = 0, streak = 0, p = null; for (const m of [...wk].sort((a, b) => a - b)) { run = p === m - 7 ? run + 1 : 1; p = m; streak = Math.max(streak, run) }
    const E = Object.values(ex), days = Object.keys(S.days).filter(d => d.startsWith(y) && d <= today() && (S.days[d] || []).length).sort(); let fr = 0, food = 0, q = null, prot = 0; const cnt = {};
    for (const d of days) { const n = dayNo(d); fr = q === n - 1 ? fr + 1 : 1; q = n; food = Math.max(food, fr); for (const x of S.days[d]) { prot += x.e; cnt[x.n] = (cnt[x.n] || 0) + 1 } }
    const water = [...new Set([...Object.keys(S.water), ...days])].filter(d => d.startsWith(y) && d <= today()).reduce((a, d) => a + waterTotal(d), 0) / 1000, w = weighIns(y).filter(p => p[0] < +y + 1 + '');
    return { y, n: L.length, min, sets, reps, vol, months, wds, streak, top: [...E].sort((a, b) => b.sets - a.sets).slice(0, 5), up: E.filter(x => x.days > 1 && x.best > x.first).map(x => ({ ...x, d: x.best - x.first })).sort((a, b) => b.d / b.first - a.d / a.first).slice(0, 5), mus: Object.entries(mus).sort((a, b) => b[1] - a[1])[0]?.[0], days: days.length, food, prot: prot / 1000, water, foods: Object.entries(cnt).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 3), kg: w.length > 1 && dayNo(w.at(-1)[0]) - dayNo(w[0][0]) >= 14 ? [+w[0][1], +w.at(-1)[1]] : null, badges: Object.entries(S.badge).filter(b => !/^c\d/.test(b[0]) && b[1].startsWith(y)).length, live: y === today().slice(0, 4) };
  }
  const HEAVY = [[150000, 'Blauwal', 'Blauwale', '🐋'], [6000, 'Elefant', 'Elefanten', '🐘'], [1200, 'Kleinwagen', 'Kleinwagen', '🚗'], [500, 'Pferd', 'Pferde', '🐎'], [80, 'Mensch', 'Menschen', '🧍']];
  function like(v) { const u = HEAVY.find(h => v >= h[0]); if (!u) return null; const n = v / u[0], t = n >= 10 ? Math.round(n) : Math.round(n * 10) / 10; return { t: `ungefähr so schwer wie ${t === 1 ? '1 ' + u[1] : de(t, 1) + ' ' + u[2]}`, i: u[3], n: Math.min(10, Math.max(1, Math.round(n))) } }

  /* ---------- Malen (1080 × 1920) ---------- */
  const W = 1080, H = 1920, F = 'system-ui,-apple-system,"Segoe UI",sans-serif', cv = document.createElement('canvas'); cv.id = 'jrC'; cv.width = W; cv.height = H; cv.setAttribute('role', 'img'); const g = cv.getContext('2d');
  const ease = t => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
  const T = (t, x, y, s, o = {}) => { g.font = `${o.i ? 'italic ' : ''}${o.w || 700} ${s}px ${F}`; g.fillStyle = o.c || '#fff'; g.textAlign = o.a || 'left'; let q = s; while (g.measureText(t).width > (o.m || 920) && q > 26) { q -= 2; g.font = `${o.i ? 'italic ' : ''}${o.w || 700} ${q}px ${F}` } g.fillText(t, x, y) };
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h) };
  const wrap = (t, x, y, s, m, o = {}) => { g.font = `${o.w || 600} ${s}px ${F}`; g.fillStyle = o.c || '#ffffffd9'; g.textAlign = o.a || 'left'; let l = ''; for (const w of t.split(' ')) { if (g.measureText(l + w).width > m && l) { g.fillText(l.trim(), x, y); y += s * 1.35; l = '' } l += w + ' ' } g.fillText(l.trim(), x, y); return y + s * 1.35 };
  function back(a, b) { const G = g.createLinearGradient(0, 0, 500, H); G.addColorStop(0, a); G.addColorStop(1, b); g.fillStyle = G; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff10'; for (const [x, y, r] of [[980, 200, 330], [60, 1500, 420], [900, 1780, 240]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() } }
  const foot = d => T(`Makro 🥑 ${d.y}`, W / 2, 1865, 34, { a: 'center', c: '#ffffff99' }), kick = t => T(t.toUpperCase(), 80, 190, 38, { w: 800, c: '#ffffffb0' });
  const avos = {}; const avo = async p => avos[p] ||= await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(gymArt(p, true)[1].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="888" height="984" ')) });
  const put = (img, x, y, h, t) => { const e = ease(t * 1.3), w = h * 888 / 984; g.save(); g.translate(x + w / 2, y + h); g.scale(.7 + .3 * e, .7 + .3 * e); g.globalAlpha = e; g.drawImage(img, -w / 2, -h, w, h); g.restore() };
  const rowsOf = (l, y, t, val) => l.forEach((x, i) => { const e = ease(t * 1.6 - i * .16); g.globalAlpha = e; const X = 80 - (1 - e) * 60; g.fillStyle = '#ffffff1c'; rr(X, y + i * 176, 920, 152, 34); g.fill(); T(String(i + 1), X + 62, y + i * 176 + 96, 58, { w: 900, i: 1, a: 'center', c: '#ffffffb0' }); const [a, b, c] = val(x); T(a, X + 128, y + i * 176 + (b ? 70 : 92), 42, { m: 520 }); if (b) T(b, X + 128, y + i * 176 + 118, 32, { w: 500, c: '#ffffffb8', m: 520 }); T(c, X + 880, y + i * 176 + 94, 46, { w: 800, a: 'right', m: 240 }); g.globalAlpha = 1 });
  function pages(d) {
    const P = [], h = Math.round(d.min / 60), lk = like(d.vol);
    P.push({ a: 'push', t: `Dein ${d.y}`, f: (t, A) => { back('#4e7bff', '#1a1f4d'); put(A, 190, 760, 780, t); T('DEIN JAHR', W / 2, 330, 54, { w: 800, a: 'center', c: '#ffffffb8' }); T(d.y, W / 2, 600, 300, { w: 900, i: 1, a: 'center' }); T('Tipp dich durch 👉', W / 2, 1690, 44, { a: 'center', c: '#ffffffd0' }) } });
    if (d.n) P.push({ a: 'pull', t: `${pl(d.n, 'Workout', 'Workouts')} in ${pl(h, 'Stunde', 'Stunden')}`, f: (t, A) => {
      back('#ff8a5c', '#7a1f4a'); kick('Training'); T(de(Math.round(d.n * ease(t))), 72, 470, 270, { w: 900, i: 1 }); T(d.n === 1 ? 'Workout' : 'Workouts', 80, 560, 68, { w: 800 }); T(h ? `und ${pl(h, 'Stunde', 'Stunden')} im Gym` : `und ${de(d.min)} Minuten im Gym`, 80, 640, 46, { w: 600, c: '#ffffffd0' }); put(A, 610, 250, 440, t);
      const mx = Math.max(...d.months); d.months.forEach((v, i) => { const x = 80 + i * 78, bh = v / mx * 420 * ease(t * 1.5 - i * .04); g.fillStyle = v === mx ? '#fff' : '#ffffff70'; if (v) { rr(x, 1260 - bh, 56, Math.max(8, bh), 16); g.fill(); T(String(v), x + 28, 1240 - bh, 30, { a: 'center', w: 800 }) } else { rr(x, 1252, 56, 8, 4); g.fillStyle = '#ffffff38'; g.fill() } T(MON[i], x + 28, 1312, 27, { a: 'center', w: 600, c: '#ffffffc0' }) });
      const bm = d.months.indexOf(mx), bw = d.wds.indexOf(Math.max(...d.wds)); let y = 1440; if (d.n >= 5) { if (d.months.filter(Boolean).length > 1) y = wrap(`Dein stärkster Monat war der ${MONL(bm)}.`, 80, y, 46, 920) + 8; y = wrap(`Am liebsten trainierst du am ${WD[bw]}.`, 80, y, 46, 920) } else y = wrap('Der Anfang ist gemacht. Weiter so! 💪', 80, y, 46, 920); if (d.streak > 1) wrap(`Längste Serie: ${d.streak} Wochen hintereinander 🔥`, 80, y + 8, 46, 920); foot(d) } });
    if (d.vol >= 80) P.push({ a: 'legs', t: `${de(d.vol / 1000, 1)} Tonnen bewegt`, f: (t, A) => { back('#17b08c', '#0c3550'); kick('Bewegtes Gewicht'); const v = d.vol * ease(t); T(d.vol >= 1000 ? de(v / 1000, 1) : de(Math.round(v)), 72, 480, 260, { w: 900, i: 1 }); T(d.vol >= 1000 ? 'Tonnen' : 'Kilo', 80, 580, 78, { w: 800 }); wrap(lk.t, 80, 700, 52, 920, { w: 700, c: '#fff' }); for (let i = 0; i < lk.n; i++) { g.globalAlpha = ease(t * 2 - i * .12); T(lk.i, 80 + (i % 5) * 184, 960 + Math.floor(i / 5) * 170, 130, { w: 400 }) } g.globalAlpha = 1; put(A, 240, 1110, 600, t); T(`${pl(d.sets, 'Satz', 'Sätze')} · ${de(d.reps)} Wiederholungen`, W / 2, 1790, 42, { a: 'center', w: 600, c: '#ffffffd0' }); foot(d) } });
    if (d.top.length) P.push({ t: 'Deine Lieblingsübungen', f: t => { back('#8a5cff', '#2a1450'); kick('Lieblingsübungen'); T('Das hast du am', 80, 330, 84, { w: 900 }); T('meisten gemacht', 80, 430, 84, { w: 900 }); rowsOf(d.top, 560, t, x => [x.n, `in ${pl(x.days, 'Workout', 'Workouts')}`, pl(x.sets, 'Satz', 'Sätze')]); if (d.mus) wrap(`Am häufigsten dran: ${d.mus} 💪`, 80, 1560, 50, 920); foot(d) } });
    if (d.up.length) P.push({ t: 'Deine größten Steigerungen', f: t => { back('#ffb02e', '#8a2f14'); kick('Stärker geworden'); T('Deine größten', 80, 330, 84, { w: 900 }); T('Steigerungen 🏆', 80, 430, 84, { w: 900 }); rowsOf(d.up, 560, t, x => [x.n, `von ${de(x.first, 2)} auf ${de(x.best, 2)} kg`, `+${de(x.d, 2)} kg`]); foot(d) } });
    if (d.days > 2) P.push({ a: 'curl', t: `An ${d.days} Tagen Essen eingetragen`, f: (t, A) => {
      back('#4fbf5b', '#12402f'); kick('Essen'); T(de(Math.round(d.days * ease(t))), 72, 470, 260, { w: 900, i: 1 }); T('Tage eingetragen', 80, 565, 64, { w: 800 }); put(A, 660, 230, 400, t);
      const tile = (x, v, n) => { g.fillStyle = '#ffffff1c'; rr(x, 660, 448, 230, 38); g.fill(); T(v, x + 224, 780, 82, { w: 900, a: 'center', m: 400 }); T(n, x + 224, 842, 34, { w: 600, a: 'center', c: '#ffffffc8', m: 410 }) }; tile(80, d.prot >= 1 ? de(d.prot, 1) + ' kg' : de(d.prot * 1000) + ' g', 'Eiweiß gegessen'); tile(552, de(d.water, d.water < 100 ? 1 : 0) + ' l', 'getrunken');
      let y = 1010; if (d.foods.length) { T('Deine Klassiker', 80, y, 50, { w: 800 }); rowsOf(d.foods, y + 40, t, x => [`${emoji(x[0])} ${x[0]}`, '', x[1] + '×']); y += 60 + d.foods.length * 176 } if (d.food > 2) wrap(`Längste Serie: ${d.food} Tage hintereinander 🔥`, 80, y + 60, 46, 920); foot(d) } });
    if (d.kg) P.push({ a: 'curl', t: `Gewicht von ${de(d.kg[0], 1)} auf ${de(d.kg[1], 1)} Kilo`, f: (t, A) => { back('#2f7fa8', '#14233f'); kick('Gewicht'); const df = Math.round((d.kg[1] - d.kg[0]) * 10) / 10; T(`${signed(df, 1)} kg`, 72, 470, 200, { w: 900, i: 1 }); T(`von ${de(d.kg[0], 1)} auf ${de(d.kg[1], 1)} kg`, 80, 580, 60, { w: 700 }); wrap('Vom ersten bis zum letzten Wiegen in diesem Jahr.', 80, 700, 42, 900, { w: 500 }); put(A, 190, 960, 780, t); foot(d) } });
    P.push({ a: d.n ? 'push' : 'curl', t: 'Dein Jahr auf einen Blick', f: (t, A) => {
      back('#5b8cff', '#0f9f7e'); T(`MEIN ${d.y}`, W / 2, 220, 96, { w: 900, i: 1, a: 'center' }); put(A, 255, 260, 630, t); const l = [];
      if (d.n) l.push([de(d.n), d.n === 1 ? 'Workout' : 'Workouts']); if (h) l.push([de(h), h === 1 ? 'Stunde' : 'Stunden']); if (d.vol >= 80) l.push(d.vol >= 1000 ? [de(d.vol / 1000, 1), 'Tonnen'] : [de(d.vol), 'kg bewegt']); if (d.up.length) { const u = [...d.up].sort((a, b) => b.d - a.d)[0]; l.push([`+${de(u.d, 1)} kg`, u.n]) } if (d.days) l.push([de(d.days), d.days === 1 ? 'Tag eingetragen' : 'Tage eingetragen']); l.push([String(extras.level().l), 'Avocado-Level']); if (d.badges) l.push([de(d.badges), d.badges === 1 ? 'Abzeichen' : 'Abzeichen']);
      const n = l.slice(0, l.length > 5 ? 6 : 4); n.forEach(([v, k], i) => { const e = ease(t * 1.6 - i * .1), x = 80 + (i % 2) * 472, y = 960 + Math.floor(i / 2) * 246; g.globalAlpha = e; g.fillStyle = '#0b0d1059'; rr(x, y, 448, 222, 40); g.fill(); T(v, x + 224, y + 116, 88, { w: 900, a: 'center', m: 400 }); T(k, x + 224, y + 176, 34, { w: 600, a: 'center', c: '#ffffffd0', m: 410 }) }); g.globalAlpha = 1;
      T(d.live ? `Stand ${new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}` : 'Auf das nächste Jahr! 💪', W / 2, 1780, 40, { a: 'center', w: 600, c: '#ffffffd0' }); foot(d) } });
    return P;
  }

  /* ---------- Oberfläche ---------- */
  const box = el('div', null, 'ovl'); box.id = 'jrBox'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Jahresrückblick');
  box.innerHTML = '<div id="jrTop"><div id="jrBars" aria-hidden="true"></div><button type="button" id="jrX" aria-label="Schließen">✕</button></div><div id="jrStage"><button type="button" id="jrP" aria-label="Zurück"></button><button type="button" id="jrN" aria-label="Weiter"></button></div><div id="jrBot"><select id="jrY" aria-label="Jahr"></select><button type="button" class="p" id="jrS">Seite teilen</button></div>'; document.body.append(box); $('jrStage').prepend(cv);
  let P = [], D = null, at = 0, job = 0, blob = null;
  async function show_(i) {
    if (i < 0) return; if (i >= P.length) return close(); at = i; const my = ++job, p = P[i]; blob = null; $('jrS').disabled = true; $('jrS').textContent = 'Seite teilen'; $('jrBars').replaceChildren(...P.map((_, k) => el('i', null, k <= i ? 'on' : ''))); cv.setAttribute('aria-label', p.t);
    let A = null; if (p.a) try { A = await avo(p.a) } catch {} if (my !== job) return; const t0 = performance.now(), dur = calm.matches ? 0 : 1300, paint = t => { g.globalAlpha = 1; p.f(t, A || cv0) };
    await new Promise(ok => { const step = n => { if (my !== job) return ok(); const t = dur ? Math.min(1, (n - t0) / dur) : 1; paint(Math.max(0, t)); t < 1 ? requestAnimationFrame(step) : ok() }; step(performance.now()) }); if (my !== job) return; paint(3);
    cv.toBlob(b => { if (my !== job || !b) return; blob = new File([b], `mein-jahr-${D.y}-${i + 1}.png`, { type: 'image/png' }); $('jrS').disabled = false }, 'image/png');
  }
  const cv0 = document.createElement('canvas'); cv0.width = cv0.height = 1;
  function close() { job++; box.hidden = true }
  function load(y) { D = data(y); for (const k in avos) delete avos[k]; P = pages(D); show_(0) }
  function open(y) {
    const l = years(), c = today().slice(0, 4); if (!l.length) l.push(c); y = l.includes(y) ? y : l[0]; $('jrY').replaceChildren(...l.map(v => new Option(v, v))); $('jrY').value = y; $('jrY').hidden = l.length < 2; box.hidden = false; load(y);
  }
  $('jrX').onclick = close; $('jrP').onclick = () => show_(at - 1); $('jrN').onclick = () => show_(at + 1); $('jrY').onchange = () => load($('jrY').value);
  document.addEventListener('keydown', e => { if (box.hidden) return; if (e.key === 'ArrowRight') show_(at + 1); else if (e.key === 'ArrowLeft') show_(at - 1); else if (e.key === 'Escape') close() });
  $('jrS').onclick = () => { if (!blob) return; if (navigator.canShare?.({ files: [blob] })) navigator.share({ files: [blob] }).catch(() => {}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = blob.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3) } };
  { const b = el('button', '🎆 Jahresrückblick ansehen'); b.type = 'button'; b.id = 'jrOpen'; b.style.marginBottom = '12px'; b.onclick = () => open(); $('weekly').before(b) }
  /* Hinweis auf „Heute“ vom 26. Dezember bis 10. Januar, einmal pro Jahr */
  extras.noteFns.push(() => {
    const t = today(), md = t.slice(5), y = md >= '12-26' ? t.slice(0, 4) : md <= '01-10' ? String(+t.slice(0, 4) - 1) : ''; let seen = ''; try { seen = localStorage.getItem('kal_jr') } catch {} if (!y || seen === y || !years().includes(y)) return [];
    const done = () => { try { localStorage.setItem('kal_jr', y) } catch {} extras.draw() }; return [{ k: 'j' + y, i: '🎆', t: `Dein Jahresrückblick ${y} ist da!`, b: [['Ausblenden', done], ['Ansehen', () => { done(); open(y) }, 'p']] }];
  });
  return { open, data, years, pages };
})();
function yearReview() { jahr.open() }
redrawAll();
