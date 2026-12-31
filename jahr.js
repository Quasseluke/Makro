/* Jahresrückblick als Story: läuft von selbst weiter, tippen = blättern, halten = Pause. Jede Seite wird auf ein Canvas
   gemalt, das Bild zum Teilen ist genau das, was man sieht. Farben und Muster kommen von Hantelscheiben.
   Schrift: Archivo (schrift/, OFL). Wird nach extras.js und avocado.js geladen. Rechnet nur auf dem Gerät. */
const jahr = (() => {
  const css = document.createElement('style');
  css.textContent = `#jrBox{padding:0;background:#1746ff;flex-direction:column;align-items:center;justify-content:flex-start;gap:0;transition:background-color .35s;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#jrTop{display:flex;align-items:center;gap:10px;width:100%;max-width:440px;padding:10px 12px 6px}#jrBars{flex:1;display:flex;gap:4px}#jrBars i{flex:1;height:4px;border-radius:9px;background:color-mix(in srgb,var(--jr) 30%,transparent);overflow:hidden}#jrBars b{display:block;height:100%;width:0;background:var(--jr);border-radius:9px}#jrTop button{width:44px;height:44px;padding:0;flex:none;background:none;border:0;color:var(--jr);font-size:20px}
#jrStage{position:relative;flex:1;min-height:0;width:100%;max-width:440px;display:flex;align-items:center;justify-content:center;touch-action:manipulation}#jrC{max-width:100%;max-height:100%;display:block}#jrStage button{position:absolute;top:0;bottom:0;background:none!important;border:0!important;opacity:0;-webkit-tap-highlight-color:transparent}#jrP{left:0;width:33%}#jrN{right:0;width:67%}#jrBot{display:flex;gap:8px;align-items:center;width:100%;max-width:440px;min-height:72px;padding:8px 12px calc(12px + env(safe-area-inset-bottom))}#jrBot select{width:auto;margin:0;background:#0000001f;color:var(--jr);border-color:transparent}#jrBot select option{color:#fff;background:#111}#jrBot #jrS{flex:1;background:var(--jr);color:var(--jrb);border:0;box-shadow:none;border-radius:99px}#jrS[hidden]{display:none}#jrF{display:flex;gap:4px}#jrF[hidden]{display:none}#jrF button{width:34px;height:44px;padding:0;border:0;background:none;display:grid;place-items:center}#jrF button::before{content:"";width:26px;height:26px;border-radius:50%;background:var(--c);border:3px solid color-mix(in srgb,var(--jr) 55%,transparent)}#jrF button.on::before{border-color:var(--jr)}`;
  document.head.append(css);
  const de = (v, d = 0) => v.toLocaleString('de-DE', { maximumFractionDigits: d }), short = n => n.replace(/ *\([^)]*\)$/, ''), MON = [...'JFMAMJJASOND'];
  const MONL = i => new Date(2026, i, 15).toLocaleDateString('de-DE', { month: 'long' }), pl = (n, a, b) => `${de(n)} ${n === 1 ? a : b}`;

  /* ---------- Zahlen ---------- */
  function years() { const { W, iso } = gymDay(today()), s = new Set([...W.map(w => iso(w.date)), ...Object.keys(S.days).filter(d => (S.days[d] || []).length)].filter(d => d <= today()).map(d => d.slice(0, 4))); return [...s].sort().reverse() }
  function data(y) {
    const { W, iso } = gymDay(today()), N = wo('names', {}), A = [...W].reverse(), L = A.filter(w => iso(w.date).startsWith(y)), months = Array(12).fill(0), wds = Array(7).fill(0), ex = {}, mus = {}, wk = new Set(), H = {}; let min = 0, sets = 0, reps = 0, vol = 0, rec = 0, early = 0, late = 0;
    /* Rekorde: einmal pro Übung und Workout, wie bei den Punkten. Auch frühere Jahre zählen als Stand davor */
    for (const w of A) { const by = {}; for (const e of w.ex) if (!N[e.id]?.[2]) (by[e.id] ||= []).push(...e.sets || []); for (const id in by) { const h = H[id] || rekord.leer(); if (rekord.best(h, by[id]) && iso(w.date).startsWith(y)) rec++; H[id] = by[id].reduce((a, s) => rekord.dazu(a, s), h) } }
    for (const w of L) {
      const d = iso(w.date), n = dayNo(d), hr = new Date(w.date).getHours(); if (hr >= 4 && hr < 10) early++; if (hr >= 19 || hr < 3) late++; months[+d.slice(5, 7) - 1]++; wds[wdOf(d)]++; wk.add(n - wdOf(d)); min += Math.min(+w.min || 0, 300);
      const seen = {}; for (const e of w.ex) {
        const s = (e.sets || []).filter(q => !q.w), time = N[e.id]?.[2], x = ex[e.id] ||= { id: e.id, n: short(N[e.id]?.[0] || 'Übung'), sets: 0, days: 0, first: 0, best: 0 }; x.sets += s.length; sets += s.length; if (!seen[e.id]) { seen[e.id] = 1; x.days++ } const m = N[e.id]?.[1]; if (m) mus[m] = (mus[m] || 0) + s.length;
        if (time) continue; for (const q of s) { reps += +q.r || 0; vol += (+q.kg || 0) * (+q.r || 0) } const k = Math.max(0, ...s.filter(q => q.r > 0).map(q => +q.kg || 0)); if (k > 0) { if (!x.first) x.first = k; x.best = Math.max(x.best, k) }
      }
    }
    let run = 0, streak = 0, p = null; for (const m of [...wk].sort((a, b) => a - b)) { run = p === m - 7 ? run + 1 : 1; p = m; streak = Math.max(streak, run) }
    const E = Object.values(ex), days = Object.keys(S.days).filter(d => d.startsWith(y) && d <= today() && (S.days[d] || []).length).sort(); let fr = 0, food = 0, q = null, prot = 0; const cnt = {};
    for (const d of days) { const n = dayNo(d); fr = q === n - 1 ? fr + 1 : 1; q = n; food = Math.max(food, fr); for (const x of S.days[d]) { prot += x.e; cnt[x.n] = (cnt[x.n] || 0) + 1 } }
    const water = [...new Set([...Object.keys(S.water), ...days])].filter(d => d.startsWith(y) && d <= today()).reduce((a, d) => a + waterTotal(d), 0) / 1000, w = weighIns(y).filter(p => p[0] < +y + 1 + ''), M = Object.entries(mus).sort((a, b) => b[1] - a[1])[0];
    const o = { y, n: L.length, min, sets, reps, vol, rec, months, wds, streak, kinds: E.length, early, late, top: [...E].sort((a, b) => b.sets - a.sets).slice(0, 5), up: E.filter(x => x.days > 1 && x.best > x.first).map(x => ({ ...x, d: x.best - x.first })).sort((a, b) => b.d / b.first - a.d / a.first).slice(0, 4), mus: M?.[0], share: M && sets ? M[1] / sets : 0, days: days.length, food, prot: prot / 1000, water, foods: Object.entries(cnt).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 3), kg: w.length > 1 && dayNo(w.at(-1)[0]) - dayNo(w[0][0]) >= 14 ? [+w[0][1], +w.at(-1)[1]] : null, line: w.map(p => [dayNo(p[0]), +p[1]]), live: y === today().slice(0, 4) };
    o.typ = typ(o); return o;
  }
  /* Trainingstyp: das Auffälligste zuerst, immer mit der Zahl dahinter */
  function typ(d) {
    if (d.n < 5) return null; const pc = v => Math.round(v / d.n * 100) + ' %';
    if (d.early / d.n >= .6) return ['Frühschicht', `${pc(d.early)} deiner Workouts waren vor 10 Uhr morgens.`, '🌅'];
    if (d.late / d.n >= .6) return ['Nachtschicht', `${pc(d.late)} deiner Workouts gingen erst nach 19 Uhr los.`, '🌙'];
    if (d.streak >= 12) return ['Uhrwerk', `${d.streak} Wochen hintereinander trainiert, ohne eine auszulassen.`, '⏱️'];
    if (d.rec >= 10 && d.rec / d.n >= .6) return ['Rekordjagd', `${pl(d.rec, 'Rekord', 'Rekorde')} in ${de(d.n)} Workouts.`, '🎯'];
    if (d.mus && !['Sonstiges', 'Ganzkörper'].includes(d.mus) && d.share >= .35) return ['Team ' + d.mus, `${Math.round(d.share * 100)} % deiner Sätze gingen auf ${d.mus}.`, '💪'];
    if (d.vol / d.n >= 7000) return ['Schwertransport', `Im Schnitt ${de(d.vol / d.n / 1000, 1)} Tonnen pro Workout.`, '🚚'];
    return ['Allrounder', `${de(d.kinds)} verschiedene Übungen hast du gemacht.`, '🧰'];
  }
  const HEAVY = [[150000, 'Blauwal', 'Blauwale', '🐋'], [6000, 'Elefant', 'Elefanten', '🐘'], [1200, 'Kleinwagen', 'Kleinwagen', '🚗'], [500, 'Pferd', 'Pferde', '🐎'], [80, 'Mensch', 'Menschen', '🧍']];
  function like(v) { const u = HEAVY.find(h => v >= h[0]); if (!u) return null; const n = v / u[0], t = n >= 10 ? Math.round(n) : Math.round(n * 10) / 10; return { t: `So schwer wie ${t === 1 ? '1 ' + u[1] : de(t, 1) + ' ' + u[2]}`, i: u[3], n: Math.min(10, Math.max(1, Math.round(n))) } }

  /* ---------- Malen (1080 × 1920) ---------- */
  const W = 1080, H = 1920, X = 70, B = W - 2 * X, SRC = ['schrift/breit.woff2?v=1', 'schrift/text.woff2?v=1'], TX = 'JrText,system-ui,-apple-system,"Segoe UI",sans-serif', WI = 'JrBreit,system-ui,-apple-system,"Segoe UI",sans-serif';
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }, cv = mk(W, H), old = mk(W, H), still = mk(W, H); cv.id = 'jrC'; cv.setAttribute('role', 'img'); let g = cv.getContext('2d');
  /* Farben der Wettkampfscheiben: 25, 20, 15 und 10 kg, dazu Gummi und Kreide */
  const C = { rot: '#e3241b', blau: '#1746ff', gelb: '#ffc917', gruen: '#0a8f45', gummi: '#0a0a0a', kreide: '#ffffff' };
  const k = (t, d = 0, n = .7) => 1 - (1 - Math.min(1, Math.max(0, (t - d) / n))) ** 4, pop = (t, d = 0) => { const x = Math.min(1, Math.max(0, (t - d) / .6)); return x === 0 ? 0 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2 };
  const font = (s, o) => { g.font = o.w ? `900 ${s}px ${WI}` : `700 ${s}px ${TX}`; g.letterSpacing = o.w ? `${-s * .02}px` : '0px' };
  const fit = (t, s, m, o = {}) => { font(s, o); const w = g.measureText(t).width; if (w > m) { s = Math.floor(s * m / w); font(s, o) } return s };
  /* Text schiebt sich von unten in seine Zeile */
  function T(t, x, y, s, o = {}, tm = 99, d = 0) { s = fit(t, s, o.m || B, o); const e = k(tm, d); if (!e) return s; g.save(); g.fillStyle = o.c; g.textAlign = o.a || 'left'; if (e < 1) { g.beginPath(); g.rect(0, y - s * 1.05, W, s * 1.35); g.clip() } g.fillText(t, x, y + (1 - e) * s * 1.3); g.restore(); return s }
  function lines(t, s, m, o = {}) { font(s, o); const l = ['']; for (const w of t.split(' ')) { const n = (l.at(-1) + ' ' + w).trim(); if (g.measureText(n).width > m && l.at(-1)) l.push(w); else l[l.length - 1] = n } return l }
  function P_(t, x, y, s, o, tm = 99, d = 0) { for (const [i, l] of lines(t, s, o.m || B, o).entries()) { T(l, x, y, s, o, tm, d + i * .08); y += s * (o.w ? 1.02 : 1.28) } return y }
  /* Zahl zählt hoch, die Größe richtet sich nach dem Endwert */
  function N(v, f, x, y, s, o, tm, d = 0) { s = fit(f(v), s, o.m || B, { w: 1 }); const e = k(tm, d, 1.6); if (tm < d) return s; g.fillStyle = o.c; g.textAlign = o.a || 'left'; g.fillText(f(e > .999 ? v : v * e), x, y); return s }
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill() }, fill = c => { g.fillStyle = c; g.fillRect(-4, -4, W + 8, H + 8) };
  const emo = (t, x, y, s, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.font = `${s}px ${TX}`; g.letterSpacing = '0px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(t, 0, 0); g.restore() };
  /* Hantelscheibe von vorn, einmal gemalt und dann nur noch gedreht */
  const disc = {}; function scheibe(x, y, r, rot, c, t, ink, big) {
    if (r <= 0) return; const key = [c, t, ink, big].join(); if (!disc[key]) {
      const R = 500, m = mk(1000, 1000), save = g; g = m.getContext('2d'); g.translate(R, R); const ci = (q, s) => { g.beginPath(); g.arc(0, 0, q, 0, 7); g.fillStyle = s; g.fill() }; ci(R, c); g.lineWidth = 12; g.strokeStyle = ink; g.globalAlpha = .28; for (const q of big ? [488] : [476, 300]) { g.beginPath(); g.arc(0, 0, q, 0, 7); g.stroke() } g.globalAlpha = 1;
      if (!big) { ci(120, ink); ci(56, c) } g.fillStyle = ink; const s = big ? 62 : 88, at = big ? 412 : 352; g.font = `900 ${s}px ${WI}`; g.textAlign = 'center'; const one = [...t], wd = one.map(q => g.measureText(q).width + s * .1), sum = wd.reduce((a, b) => a + b, 0), U = Math.PI * 2 * at, n = t ? Math.max(1, Math.floor(U / (sum + s * 1.1))) : 0; for (let j = 0; j < n; j++) { let p = j * U / n; one.forEach((q, i) => { g.save(); g.rotate((p + wd[i] / 2) / at); g.fillText(q, 0, -at); g.restore(); p += wd[i] }) } g = save; disc[key] = m }
    g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(disc[key], -r, -r, r * 2, r * 2); g.restore();
  }
  const avos = {}, avo = async p => avos[p] ||= await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(gymArt(p, true)[1].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="888" height="984" ')) });
  /* Avocado, wippt im Takt. y = Boden */
  function put(p, x, y, h, t, d = .3) { const i = avos[p]; if (!i || !h) return; const e = pop(t, d); if (e <= 0) return; const b = t > 50 ? 0 : Math.sin(t * 4.6), w = h * 888 / 984; g.save(); g.translate(x, y); g.scale(e * (1 + b * .012), e * (1 - b * .018)); g.drawImage(i, -w / 2, -h, w, h); g.restore() }
  const foot = (d, c) => { g.globalAlpha = .7; T(`Makro ${d.y}`, W / 2, 1868, 34, { a: 'center', c }); g.globalAlpha = 1 };

  function pages(d) {
    const P = [], lk = like(d.vol), K = '#fff', S_ = '#0a0a0a', add = (bg, ink, t, f, o = {}) => P.push({ bg, ink, t, f, s: 6.5, ...o });
    /* 1 Auftakt: Scheiben werden aufgelegt */
    add(C.blau, K, `Dein ${d.y}`, t => {
      fill(C.blau); const y = 860; [[520, C.gelb, S_, 1], [410, C.rot, K, -1], [305, C.kreide, S_, 1], [205, C.gruen, K, -1]].forEach(([r, c, i, s], n) => scheibe(W / 2, y, r * pop(t, .1 + n * .16), s * (t * .22 + n), c, ['DEIN JAHR IN MAKRO', 'WORKOUTS UND REKORDE', 'SATZ FÜR SATZ', ''][n], i, 1)); put('push', W / 2, y + 190, 430, t, .8);
      T('Dein', X, 200, 120, { c: K, w: 1 }, t, .2); N(+d.y, () => d.y, X, 1700, 420, { c: K }, t, .5); T('Tippen für weiter, halten für Pause', X, 1800, 42, { c: K }, t, 1.2) });
    /* 2 Minuten */
    if (d.n && d.min >= 60) add(C.gelb, S_, `${de(d.min)} Minuten im Gym`, t => {
      fill(C.gelb); scheibe(700, 1690, 560 * pop(t, .1), t * .35, C.rot, `${d.y} IM GYM`, K, 1); put('pull', 700, 1830, 640, t, .5); P_('So lange warst du heuer im Gym'.replace('heuer', d.live ? 'dieses Jahr' : d.y), X, 230, 76, { c: S_, m: 800 }, t, .1); N(d.min, v => de(Math.round(v)), X - 8, 720, 330, { c: S_ }, t, .4); T('Minuten', X, 850, 110, { c: S_, w: 1 }, t, .6);
      const h = Math.round(d.min / 60), dy = Math.floor(h / 24); P_(dy ? `Das sind ${pl(dy, 'Tag', 'Tage')}${h % 24 ? ` und ${pl(h % 24, 'Stunde', 'Stunden')}` : ''} am Stück.` : `Das sind ${pl(h, 'Stunde', 'Stunden')}.`, X, 955, 56, { c: S_, m: 860 }, t, 1.6) });
    /* 3 Monate als Scheiben auf einer Hantel */
    if (d.n) add(C.gummi, K, pl(d.n, 'Workout', 'Workouts'), t => {
      fill(C.gummi); N(d.n, v => de(Math.round(v)), X - 8, 480, 400, { c: K, m: 760 }, t, .1); T(d.n === 1 ? 'Workout' : 'Workouts', X, 610, 110, { c: K, w: 1 }, t, .3);
      const mx = Math.max(...d.months), y = 1010, st = 78; g.fillStyle = '#8d929c'; const bw = W * k(t, .5, .8); g.fillRect(0, y - 13, bw, 26); d.months.forEach((v, i) => { const e = pop(t, .8 + i * .07), x = 72 + i * st; if (v) { const h = (120 + 380 * v / mx) * e, q = v / mx; g.fillStyle = q > .95 ? C.rot : q > .75 ? '#2f5cff' : q > .5 ? C.gelb : q > .25 ? '#12a454' : K; rr(x, y - h / 2, 68, h, 20); if (e > .9) T(String(v), x + 34, y + 16, 40, { a: 'center', c: q > .75 || q > .25 && q <= .5 ? K : S_ }) } T(MON[i], x + 34, 1345, 40, { a: 'center', c: v ? K : '#8d929c' }, t, .9 + i * .05) });
      let yy = 1500; if (d.n >= 5) { if (d.months.filter(Boolean).length > 1) yy = P_(`Am meisten los war im ${MONL(d.months.indexOf(mx))}.`, X, yy, 56, { c: K }, t, 1.7); yy = P_(`Dein Lieblingstag: ${WD[d.wds.indexOf(Math.max(...d.wds))]}.`, X, yy, 56, { c: K }, t, 1.9) } else yy = P_('Der Anfang ist gemacht.', X, yy, 56, { c: K }, t, 1.7); if (d.streak > 1) P_(`${d.streak} Wochen hintereinander dabei.`, X, yy, 56, { c: K }, t, 2.1); foot(d, K) });
    /* 4 Tonnen */
    if (d.vol >= 80) add(C.rot, K, `${de(d.vol / 1000, 1)} Tonnen bewegt`, t => {
      fill(C.rot); const to = d.vol >= 1000; P_('Alles zusammen hast du bewegt', X, 230, 76, { c: K, m: 800 }, t, .1); N(to ? d.vol / 1000 : d.vol, v => de(v, to && d.vol < 1e5 ? 1 : 0), X - 8, 720, 400, { c: K }, t, .4); T(to ? 'Tonnen' : 'Kilo', X, 850, 110, { c: K, w: 1 }, t, .6);
      T(lk.t, X, 980, 60, { c: K }, t, 1.7); for (let i = 0; i < lk.n; i++) { const q = Math.min(1, Math.max(0, (t - 1.9 - i * .12) / .45)); if (!q) continue; const x = 160 + (i % 5) * 190, y = 1120 + Math.floor(i / 5) * 175, b = q < 1 ? 1 - Math.abs(Math.cos(q * Math.PI * 1.5)) * (1 - q) : 1; emo(lk.i, x, -200 + (y + 200) * b, 150, t < 50 ? Math.sin(t * 3 + i) * .05 : 0) }
      put('legs', W / 2, 1800, lk.n > 5 ? 440 : 540, t, .7); foot(d, K) });
    /* 5 Ratefrage */
    const mx = d.top[0]?.sets, opt = [...d.top.slice(0, 3)].sort((a, b) => a.n.localeCompare(b.n, 'de'));
    if (opt.length > 2 && new Set(opt.map(x => x.n)).size > 2) add(C.blau, K, 'Rate mal: Welche Übung hast du am meisten gemacht?', (t, q) => {
      fill(C.blau); emo('🤔', 915, 275, 190, Math.sin(Math.min(t, 50) * 2) * .12); T('Rate mal', X, 330, 130, { c: K, w: 1, m: 640 }, t, .1); P_('Welche Übung hast du am meisten gemacht?', X, 500, 76, { c: K }, t, .3);
      opt.forEach((x, i) => { const e = pop(t, .7 + i * .12), y = 800 + i * 230, ok = x.sets === mx, on = q.pick != null; g.save(); g.translate(W / 2, y + 95); g.scale(e, e); g.fillStyle = on ? ok ? '#19c264' : i === q.pick ? C.rot : '#ffffff40' : K; rr(-B / 2, -95, B, 190, 95); T(x.n, 0, 22, 62, { a: 'center', c: on ? K : S_, m: B - 130 }); g.restore() });
      if (q.pick != null) T(opt[q.pick].sets === mx ? 'Richtig!' : 'Knapp daneben', X, 1640, 110, { c: K, w: 1 }, q.at === 99 ? 99 : t - q.at); foot(d, K) }, { quiz: (x, y) => { const i = Math.floor((y - 800) / 230); return x > X && x < W - X && i >= 0 && i < 3 && y - 800 - i * 230 < 190 ? i : null }, s: 9 });
    /* 6 Rangliste: je weiter oben, desto schwerer die Scheibe */
    if (d.top.length) add(C.kreide, S_, 'Deine Top-Übungen', t => {
      fill(C.kreide); T(d.top.length > 1 ? `Deine Top ${d.top.length}` : 'Deine Übung', X, 230, 130, { c: S_, w: 1 }, t, .1); let y = 330; const L = [[C.rot, K, 290], [C.blau, K, 250], [C.gelb, S_, 225], [C.gruen, K, 205], [C.gummi, K, 190]];
      d.top.forEach((x, i) => { const [c, ink, s] = L[i], o = .35 + (d.top.length - 1 - i) * .28, e = k(t, o, .7), cy = y + s / 2, cx = X + 145; g.save(); g.translate(-(1 - e) * 500, 0); g.fillStyle = c; g.beginPath(); g.arc(cx, cy, s / 2, 0, 7); g.fill(); g.strokeStyle = ink; g.globalAlpha = .3; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, s / 2 - 14, 0, 7); g.stroke(); g.globalAlpha = 1; T(String(i + 1), cx, cy + s * .19, s * .54, { c: ink, w: 1, a: 'center' }); g.restore(); const f = i ? 58 : 80; T(x.n, 400, cy - (i ? 2 : 6), f, { c: S_, m: 620 }, t, o + .2); T(`${pl(x.sets, 'Satz', 'Sätze')} in ${pl(x.days, 'Workout', 'Workouts')}`, 400, cy + (i ? 54 : 64), 42, { c: '#5b5b5b', m: 620 }, t, o + .3); y += s + 26 });
      if (d.top.length < 4) put('push', W / 2, 1740, 640, t, .9); else if (d.mus && d.mus !== 'Sonstiges') T(`Am häufigsten dran: ${d.mus}`, X, 1770, 54, { c: S_ }, t, 2); foot(d, S_) }, { s: 8 });
    /* 7 Rekorde */
    if (d.up.length || d.rec) add(C.gelb, S_, d.rec ? pl(d.rec, 'Rekord', 'Rekorde') : 'Deine größte Steigerung', t => {
      fill(C.gelb); let y = 230; if (d.rec) { N(d.rec, v => de(Math.round(v)), X - 8, 470, 400, { c: S_, m: 640 }, t, .1); emo('🏆', 870, 330, 260 * Math.max(.01, pop(t, .3)), Math.sin(Math.min(t, 50) * 2.4) * .1); T(d.rec === 1 ? 'Rekord' : 'Rekorde', X, 600, 110, { c: S_, w: 1 }, t, .3); y = 760 }
      const u = d.up[0]; if (u) { P_('Dein größter Sprung', X, y, 56, { c: S_ }, t, 1); T(u.n, X, y + 100, 88, { c: S_ }, t, 1.1); const cy = y + 400, r2 = 230, r1 = Math.max(120, 230 * Math.max(.5, u.first / u.best)), cx = W - X - r2; for (const [x, r, v, c, dl] of [[X + r1, r1, u.first, C.gummi, 1.3], [cx, r2, u.best, C.rot, 1.7]]) { const e = pop(t, dl); g.save(); g.translate(x, cy); g.scale(e, e); g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = '#ffffff50'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, r - 20, 0, 7); g.stroke(); T(de(v, 2), 0, r * .14, r * .62, { c: K, w: 1, a: 'center', m: r * 1.6 }); T('kg', 0, r * .48, r * .26, { c: K, a: 'center' }); g.restore() }
        const e = k(t, 1.55); g.globalAlpha = e; T('auf', (X + r1 * 2 + cx - r2) / 2, cy + 18, 56, { c: S_, a: 'center' }); g.globalAlpha = 1; let yy = y + 740; for (const [i, x] of d.up.slice(1, d.rec ? 4 : 5).entries()) { const q = 2.1 + i * .15; T(x.n, X, yy, 52, { c: S_, m: 620 }, t, q); T(`+${de(x.d, 2)} kg`, W - X, yy, 52, { c: S_, a: 'right' }, t, q); yy += 88 } } else put('push', W / 2, 1780, 800, t, .8); foot(d, S_) }, { s: 8 });
    /* 8 Trainingstyp mit Trommelwirbel */
    if (d.typ) add(C.gummi, K, `Dein Trainingstyp: ${d.typ[0]}`, t => {
      fill(C.gummi); const e = k(t, 1.5, .7); if (e < 1) { for (let i = 0; i < 3; i++) scheibe(W / 2, 960, 420 - i * 120 + Math.sin(t * 14 + i) * 10, t * (3 + i) * (i % 2 ? -1 : 1), [C.rot, C.gelb, C.blau][i], 'MAKRO', [K, S_, K][i], 1); T('Dein Trainingstyp ist …', X, 260, 80, { c: K }, t, .1) }
      if (e) { g.save(); g.beginPath(); g.arc(W / 2, 960, 1200 * e, 0, 7); g.clip(); fill(C.gruen); P_('Dein Trainingstyp', X, 230, 64, { c: K }); scheibe(W / 2, 840, 470, t * .3, C.gelb, d.typ[0].toUpperCase(), S_, 1); emo(d.typ[2], W / 2, 850, 420, Math.sin(Math.min(t, 50) * 3) * .08); T(d.typ[0], W / 2, 1530, 200, { c: K, w: 1, a: 'center' }, t, 1.8); let y = 1640; for (const l of lines(d.typ[1], 56, 900)) { T(l, W / 2, y, 56, { c: K, a: 'center' }, t, 2.2); y += 72 } g.restore() } foot(d, K) }, { s: 8 });
    /* 9 Essen */
    if (d.days > 2) add(C.rot, K, `An ${d.days} Tagen Essen eingetragen`, t => {
      fill(C.rot); const f = d.foods[0], fy = f ? 1 : 0; P_(`An ${de(d.days)} Tagen hast du dein Essen eingetragen`, X, 230, 76, { c: K }, t, .1); let y = 640;
      if (fy) { const b = Math.abs(Math.sin(Math.min(t, 50) * 2.6)) * 50; emo(emoji(f[0]), W / 2, 700 - (t > 50 ? 0 : b), 420 * Math.max(.01, pop(t, .4)), Math.sin(Math.min(t, 50) * 2.6) * .1); T('Am liebsten', W / 2, 1010, 56, { c: K, a: 'center' }, t, .9); T(f[0], W / 2, 1130, 120, { c: K, w: 1, a: 'center' }, t, 1); T(`${f[1]}-mal gegessen`, W / 2, 1205, 52, { c: K, a: 'center' }, t, 1.2); y = 1330; const r = d.foods.slice(1).map(x => `${emoji(x[0])} ${x[0]} ${x[1]}×`).join('   '); if (r) { T(r, W / 2, y, 46, { c: K, a: 'center' }, t, 1.4); y += 60 } }
      else { put('curl', W / 2, 1230, 640, t); y = 1330 } for (const [i, [v, n]] of [[d.prot >= 1 ? de(d.prot, 1) + ' kg' : de(d.prot * 1000) + ' g', 'Eiweiß gegessen'], [de(d.water, d.water < 100 ? 1 : 0) + ' l', 'getrunken']].entries()) { const x = X + i * (B / 2 + 10); T(v, x, 1590, 120, { c: K, w: 1, m: B / 2 - 20 }, t, 1.7 + i * .15); T(n, x, 1660, 48, { c: K, m: B / 2 - 20 }, t, 1.8 + i * .15) } if (d.food > 2) T(`${d.food} Tage hintereinander`, X, 1770, 52, { c: K }, t, 2.2); foot(d, K) }, { s: 7.5 });
    /* 10 Gewicht */
    if (d.kg) add(C.kreide, S_, `Gewicht von ${de(d.kg[0], 1)} auf ${de(d.kg[1], 1)} Kilo`, t => {
      fill(C.kreide); const df = Math.round((d.kg[1] - d.kg[0]) * 10) / 10; T('Deine Waage sagt', X, 230, 76, { c: S_ }, t, .1); T(signed(df, 1), X - 8, 560, 330, { c: S_, w: 1 }, t, .3); T('Kilo', X, 690, 110, { c: S_, w: 1 }, t, .5); const L = d.line, a = L[0][0], z = L.at(-1)[0], v = L.map(p => p[1]), lo = Math.min(...v), hi = Math.max(...v), px = n => X + 20 + (n - a) / Math.max(1, z - a) * (B - 40), py = q => 1330 - (q - lo) / Math.max(.5, hi - lo) * 420, e = k(t, .8, 1.8);
      g.save(); g.beginPath(); g.rect(0, 800, X + 20 + (B - 20) * e, 640); g.clip(); g.strokeStyle = C.blau; g.lineWidth = 22; g.lineCap = g.lineJoin = 'round'; g.beginPath(); L.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1]))); g.stroke(); g.restore(); for (const [p, dl, al] of [[L[0], .7, 'left'], [L.at(-1), 2.3, 'right']]) { const q = pop(t, dl); g.fillStyle = C.rot; g.beginPath(); g.arc(px(p[0]), py(p[1]), 30 * Math.max(0, q), 0, 7); g.fill() }
      T(`${de(d.kg[0], 1)} kg`, X, 1500, 76, { c: S_ }, t, 1); T('am Anfang', X, 1560, 44, { c: '#5b5b5b' }, t, 1.1); T(`${de(d.kg[1], 1)} kg`, W - X, 1500, 76, { c: S_, a: 'right' }, t, 2.3); T('zuletzt', W - X, 1560, 44, { c: '#5b5b5b', a: 'right' }, t, 2.4); foot(d, S_) });
    /* 11 Karte zum Teilen, Farbe wählbar */
    add(C.blau, K, 'Dein Jahr auf einen Blick', (t, q) => {
      const [bg, ink, a, ai] = CARD[q.col || 0]; fill(bg); scheibe(W / 2, 560, 440 * pop(t, .1), t * .25, a, `MEIN ${d.y}`, ai, 1); put(d.n ? 'push' : 'curl', W / 2, 860, 640, t, .3); let y = 1130; const o = { c: ink }, half = B / 2 - 20, x2 = X + B / 2 + 20;
      const l = []; if (d.n) l.push([de(d.n), d.n === 1 ? 'Workout' : 'Workouts']); if (d.min >= 60) l.push([de(d.min), 'Minuten']); if (d.vol >= 80) l.push(d.vol >= 1000 ? [de(d.vol / 1000, d.vol < 1e5 ? 1 : 0), 'Tonnen'] : [de(d.vol), 'Kilo bewegt']); if (d.rec) l.push([de(d.rec), d.rec === 1 ? 'Rekord' : 'Rekorde']); if (d.days) l.push([de(d.days), d.days === 1 ? 'Tag eingetragen' : 'Tage eingetragen']); l.push([String(extras.level().l), 'Avocado-Level']);
      const rows = d.top.length ? 3 : 2, z = d.top.length ? l.slice(0, 3) : l.slice(0, 4);
      if (d.top.length) { T('Top-Übungen', X, y, 44, { ...o, m: half }, t, .5); d.top.forEach((x, i) => { T(String(i + 1), X, y + 84 + i * 82, 54, { ...o, w: 1 }, t, .6 + i * .08); T(x.n, X + 66, y + 84 + i * 82, 50, { ...o, m: half - 66 }, t, .6 + i * .08) }); z.forEach(([v, n], i) => { T(v, x2, y + 60 + i * 168, 100, { ...o, w: 1, m: half }, t, .7 + i * .1); T(n, x2, y + 112 + i * 168, 42, { ...o, m: half }, t, .75 + i * .1) }) }
      else z.forEach(([v, n], i) => { const x = i % 2 ? x2 : X, yy = y + 60 + Math.floor(i / 2) * 190; T(v, x, yy, 120, { ...o, w: 1, m: half }, t, .7 + i * .1); T(n, x, yy + 56, 42, { ...o, m: half }, t, .75 + i * .1) });
      if (d.typ) { T('Trainingstyp', X, 1690, 44, o, t, 1.2); T(d.typ[0], X, 1790, 96, { ...o, w: 1 }, t, 1.25) } g.globalAlpha = .75; T(`Makro ${d.y}`, W - X, 1868, 34, { ...o, a: 'right' }); g.globalAlpha = 1 }, { last: 1 });
    return P;
  }
  const CARD = [[C.blau, '#fff', C.gelb, '#0a0a0a'], [C.rot, '#fff', C.kreide, '#0a0a0a'], [C.gelb, '#0a0a0a', C.rot, '#fff'], [C.gruen, '#fff', C.gelb, '#0a0a0a'], [C.gummi, '#fff', C.blau, '#fff']];

  /* ---------- Oberfläche ---------- */
  const box = el('div', null, 'ovl'); box.id = 'jrBox'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Jahresrückblick');
  box.innerHTML = `<div id="jrTop"><div id="jrBars" aria-hidden="true"></div><button type="button" id="jrX" aria-label="Schließen">✕</button></div><div id="jrStage"><button type="button" id="jrP" aria-label="Zurück"></button><button type="button" id="jrN" aria-label="Weiter"></button></div><div id="jrBot"><select id="jrY" aria-label="Jahr"></select><div id="jrF" role="group" aria-label="Farbe der Karte">${CARD.map((c, i) => `<button type="button" data-c="${i}" style="--c:${c[0]}" aria-label="${['Blau', 'Rot', 'Gelb', 'Grün', 'Schwarz'][i]}"></button>`).join('')}</div><button type="button" id="jrS">Seite teilen</button></div>`; document.body.append(box); $('jrStage').prepend(cv);
  let P = [], D = null, at = 0, job = 0, blob = null, t = 0, prev = 0, hold = false, q = {}, wipe = null, shot = false, fonts = null;
  const main = cv.getContext('2d'), paint = (c, tm) => { g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.textBaseline = 'alphabetic'; P[at].f(tm, tm > 50 ? { ...q, at: 99 } : q); g = main };
  const tint = () => { const c = P[at].last ? CARD[q.col || 0] : [P[at].bg, P[at].ink]; box.style.backgroundColor = c[0]; box.style.setProperty('--jr', c[1]); box.style.setProperty('--jrb', c[0]) };
  const pic = () => { const my = job, i = at; shot = true; blob = null; $('jrS').disabled = true; paint(still, 99); still.toBlob(b => { if (my !== job || !b) return; blob = new File([b], `mein-jahr-${D.y}-${i + 1}.png`, { type: 'image/png' }); $('jrS').disabled = false }, 'image/png') };
  function step(n, my) {
    if (my !== job || box.hidden) return; const p = P[at], dt = Math.min(.05, Math.max(0, (n - prev) / 1000)); prev = n; if (!hold) t += dt;
    if (wipe && t < .5 && !calm.matches) { main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1; main.drawImage(old, 0, 0); main.save(); main.beginPath(); main.arc(wipe[0], wipe[1], 2250 * (t / .5) ** 1.6, 0, 7); main.clip(); paint(cv, t); main.restore() } else { wipe = null; paint(cv, calm.matches ? 99 : t) }
    $('jrBars').children[at].firstChild.style.width = (p.last || calm.matches ? 100 : Math.min(100, t / p.s * 100)) + '%';
    if (!shot && (t > 2.6 || calm.matches) && !p.quiz) pic();
    if (q.pick != null && t - q.at > 1.9 && !hold) return go(at + 1); if (t > p.s && !p.last && !hold && !calm.matches) return go(at + 1);
    requestAnimationFrame(m => step(m, my));
  }
  function go(i, xy) {
    if (i < 0) i = 0; if (i >= P.length) return close(); const o = old.getContext('2d'); o.drawImage(cv, 0, 0); wipe = xy || [W, H / 2]; at = i; const my = ++job; t = 0; q = {}; shot = false; hold = false; blob = null; $('jrS').disabled = true; $('jrS').textContent = P[i].last ? 'Teilen' : 'Seite teilen'; $('jrS').hidden = !!P[i].quiz; $('jrF').hidden = !P[i].last; $('jrY').hidden = !!P[i].last || $('jrY').options.length < 2; mark();
    $('jrBars').replaceChildren(...P.map((_, n) => { const b = el('i'); b.append(el('b')); if (n < i) b.firstChild.style.width = '100%'; return b })); cv.setAttribute('aria-label', P[i].t); tint(); prev = performance.now(); step(prev, my);
  }
  const mark = () => $('jrF').querySelectorAll('button').forEach(b => { const on = +b.dataset.c === (q.col || 0); b.className = on ? 'on' : ''; b.setAttribute('aria-pressed', on) });
  function close() { job++; box.hidden = true }
  async function load(y) {
    const my = ++job; D = data(y); for (const n in avos) delete avos[n]; for (const n in disc) delete disc[n];
    fonts ||= Promise.allSettled([['JrBreit', SRC[0]], ['JrText', SRC[1]]].map(async ([n, u]) => document.fonts.add(await new FontFace(n, `url(${u})`).load())));
    await Promise.race([Promise.allSettled([fonts, ...['push', 'pull', 'legs', 'curl'].map(avo)]), new Promise(ok => setTimeout(ok, 2500))]); if (my !== job || box.hidden) return; P = pages(D); main.clearRect(0, 0, W, H); go(0, [W / 2, 860]);
  }
  function open(y) {
    const l = years(), c = today().slice(0, 4); if (!l.length) l.push(c); y = l.includes(y) ? y : l[0]; $('jrY').replaceChildren(...l.map(v => new Option(v, v))); $('jrY').value = y; $('jrY').hidden = l.length < 2; box.hidden = false; load(y);
  }
  /* Tippen, halten, raten */
  let held = false, timer = 0; const xy = e => { const r = cv.getBoundingClientRect(); return e.clientX || e.clientY ? [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H] : null };
  const tap = d => e => { if (held) { held = false; return } if (!P.length) return; const p = xy(e), z = P[at]; if (z.quiz) { if (q.pick != null) return go(at + d, p); const i = p && z.quiz(...p); if (i != null) return pick(i) } go(at + d, p) }, pick = i => { q = { pick: i, at: t }; t = Math.min(t, P[at].s - 2.5); q.at = t };
  $('jrStage').addEventListener('pointerdown', () => { held = false; clearTimeout(timer); timer = setTimeout(() => { hold = held = true }, 260) }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('jrStage').addEventListener(n, () => { clearTimeout(timer); hold = false; prev = performance.now() }); $('jrStage').addEventListener('contextmenu', e => e.preventDefault());
  $('jrX').onclick = close; $('jrP').onclick = tap(-1); $('jrN').onclick = tap(1); $('jrY').onchange = () => load($('jrY').value); $('jrF').onclick = e => { const c = e.target.dataset?.c; if (c == null) return; q = { col: +c }; mark(); tint(); pic() };
  document.addEventListener('keydown', e => { if (box.hidden || !P.length) return; if (e.key === 'ArrowRight') go(at + 1); else if (e.key === 'ArrowLeft') go(at - 1); else if (e.key === 'Escape') close(); else if (P[at].quiz && q.pick == null && /^[123]$/.test(e.key)) pick(e.key - 1) });
  $('jrS').onclick = () => { if (!blob) return; if (navigator.canShare?.({ files: [blob] })) { hold = true; navigator.share({ files: [blob] }).catch(() => {}).finally(() => { hold = false; prev = performance.now() }) } else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = blob.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3) } };
  { const b = el('button', '🎆 Jahresrückblick ansehen'); b.type = 'button'; b.id = 'jrOpen'; b.style.marginBottom = '12px'; b.onclick = () => open(); $('weekly').before(b) }
  /* Hinweis auf „Heute“ vom 26. Dezember bis 10. Januar, einmal pro Jahr */
  extras.noteFns.push(() => {
    const t = today(), md = t.slice(5), y = md >= '12-26' ? t.slice(0, 4) : md <= '01-10' ? String(+t.slice(0, 4) - 1) : ''; let seen = ''; try { seen = localStorage.getItem('kal_jr') } catch {} if (!y || seen === y || !years().includes(y)) return [];
    const done = () => { try { localStorage.setItem('kal_jr', y) } catch {} extras.draw() }; return [{ k: 'j' + y, i: '🎆', t: `Dein Jahresrückblick ${y} ist da!`, b: [['Ausblenden', done], ['Ansehen', () => { done(); open(y) }, 'p']] }];
  });
  return { open, data, years, pages, typ, SRC, state: () => ({ at, t, q, hold, n: P.length }) };
})();
function yearReview() { jahr.open() }
redrawAll();
