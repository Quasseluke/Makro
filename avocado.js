/* Stimmung der Avocado, Abzeichen, Monats-Challenge und Offline-Vorrat. Wird nach extras.js geladen. */
const avocado = (() => {
  const css = document.createElement('style');
  css.textContent = `#mood{position:relative;margin:-6px 0 14px;padding:9px 14px;border-radius:14px;background:var(--card);border:1px solid var(--line);font-size:.9rem;font-weight:600;line-height:1.35;width:fit-content;max-width:100%}#mood::before{content:'';position:absolute;left:20px;top:-7px;width:12px;height:12px;background:var(--card);border:1px solid var(--line);border-width:1px 0 0 1px;transform:rotate(45deg)}
header .logo svg.hd{width:100%;height:100%;border-radius:inherit}
.chal{position:relative}.chal .big{font-size:1.25rem;font-weight:800;margin:2px 0 8px}.chal .xpb i{background:linear-gradient(90deg,#ffb547,#ff7aa8)}
.bdg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}.bdg button{padding:10px 2px 8px;font-size:.68rem;line-height:1.2;min-width:0;hyphens:auto}@media(max-width:360px){.bdg{gap:6px}.bdg button{font-size:.6rem;padding-inline:0}}.bdg span{display:block;font-size:1.6rem;margin-bottom:4px}.bdg .off span{filter:grayscale(1);opacity:.35}.bdg .off{color:var(--mut)}.bdg button[aria-pressed=true]{border-color:var(--ac)!important}#bdTxt{margin:10px 0 0;min-height:2.6em}`;
  document.head.append(css);
  const de = (v, d = 0) => v.toLocaleString('de-DE', { maximumFractionDigits: d }), isoOf = n => new Date(n * 864e5).toISOString().slice(0, 10);
  const prot = d => (S.days[d] || []).reduce((a, x) => a + x.e, 0), eGoal = () => S.profile && calculate(S.profile).e || 0;
  const good = { e: d => eGoal() > 0 && prot(d) >= eGoal() - .5, w: d => waterTotal(d) >= waterGoal(), f: d => (S.days[d] || []).length > 0 };
  const setsOf = w => w.ex.reduce((a, e) => a + (e.sets || []).filter(s => !s.w).length, 0);

  /* ================= Stimmung ================= */
  function mood() {
    const d = today(), h = new Date().getHours() + new Date().getMinutes() / 60, g = gymDay(d), ml = waterTotal(d), W = waterGoal(), e = good.e(d), noW = typeof heute !== 'undefined' && heute.hidden('water'), w = noW || ml >= W, did = g.done.length > 0;
    if (g.act) return ['proud', 'Los gehts, du schaffst das! 💪'];
    if (e && w && (did || g.rest || !g.want)) return ['happy', 'Was für ein Tag! Alles geschafft 🎉'];
    if (h >= 22 || h < 5) return ['sleepy', 'Ich bin müde. Schlaf gut, Muskeln wachsen nachts 😴'];
    if (!noW && h >= 10 && ml < W * (Math.min(1, (h - 8) / 13) - .2)) return ['thirsty', `Ich hab Durst! Bis zum Ziel fehlen ${de((W - ml) / 1000, 1)} l 💧`];
    if (h >= 12.5 && !good.f(d)) return ['hungry', 'Mein Bauch knurrt. Was gab es heute schon?'];
    if (did) return ['proud', e ? 'Training und Eiweiß geschafft, stark!' : 'Starkes Training! Jetzt noch genug Eiweiß.'];
    if (e) return ['happy', 'Eiweißziel geschafft 💪'];
    if (g.planned && g.next && g.free && h >= 14) return ['', `Heute ist noch ${g.next.name} dran. Bist du dabei?`];
    if (g.rest) return ['', h < 11 ? 'Guten Morgen! Heute ist Ruhetag.' : 'Heute wird sich erholt.'];
    if (h < 11) return ['', 'Guten Morgen! Auf einen guten Tag.'];
    return ['', 'Läuft bei uns! Weiter so.'];
  }
  let now = ['', ''], headKey = '';
  $('date').insertAdjacentHTML('beforebegin', '<div id="mood"></div>');
  function drawMood() {
    const old = now[0]; now = mood(); const here = $('date').value === today(); $('mood').hidden = !here; $('mood').textContent = now[1];
    const L = extras.look(), k = JSON.stringify([now[0], L]); if (k !== headKey) { headKey = k; const v = document.querySelector('header .logo svg'); if (v) v.outerHTML = gymArt('head', true); if (old !== now[0]) { gymKey = ''; gym() } }
  }

  /* ================= Monats-Challenge: Ziel je Monat in S.chal, geschafft in S.badge['cJJJJ-MM'] ================= */
  const KINDS = {
    train: { i: '🏋️', t: n => `${n} Trainings`, goal: w => Math.max(4, (w || 3) * 4), has: (m, W) => new Set(W.map(x => x.d).filter(d => d.startsWith(m))).size },
    water: { i: '💧', t: n => `${n} Mal Wasserziel erreichen`, goal: () => 20, has: m => count(m, good.w) },
    prot: { i: '🥩', t: n => `${n} Mal Eiweißziel erreichen`, goal: () => 15, has: m => count(m, good.e) },
    sets: { i: '🔥', t: n => `${n} Arbeitssätze`, goal: w => Math.max(4, (w || 3) * 4) * 12, has: (m, W) => W.filter(x => x.d.startsWith(m)).reduce((a, x) => a + setsOf(x.w), 0) },
    log: { i: '📒', t: n => `An ${n} Tagen Essen eintragen`, goal: () => 25, has: m => count(m, good.f) }
  };
  const ORDER = ['train', 'water', 'prot', 'sets', 'train', 'water', 'log', 'train', 'prot', 'sets', 'log', 'train'], FIRST = '2027-01';
  const daysIn = m => new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(), count = (m, f) => { let n = 0; for (let i = 1; i <= daysIn(m); i++) { const d = m + '-' + String(i).padStart(2, '0'); if (d <= today() && f(d)) n++ } return n };
  const mName = m => new Date(m + '-15').toLocaleDateString('de-DE', { month: 'long' });
  function challenge() {
    const t = today().slice(0, 7), m = t < FIRST ? FIRST : t, k = KINDS[ORDER[+m.slice(5) - 1]], g = gymDay(today()), W = g.W.map(w => ({ w, d: g.iso(w.date) }));
    if (t >= FIRST && !(S.chal[m] > 0)) { S.chal[m] = k.goal(g.want); save('chal', m) }
    const goal = S.chal[m] || k.goal(g.want), n = t < FIRST ? 0 : k.has(m, W), id = 'c' + m;
    if (t >= FIRST && n >= goal && !S.badge[id]) { S.badge[id] = today(); save('badge', id) }
    return { m, k, goal, n, soon: t < FIRST, done: !!S.badge[id], left: daysIn(m) - +today().slice(8) };
  }

  /* ================= Abzeichen: Freischaltdatum in S.badge, bleibt für immer ================= */
  const LIST = [
    ['w1', '🥇', 'Erstes Workout', 'Mach dein erstes Workout.', x => x.n, 1], ['w10', '💪', '10 Workouts', 'Mach 10 Workouts.', x => x.n, 10], ['w50', '🏋️', '50 Workouts', 'Mach 50 Workouts.', x => x.n, 50], ['w100', '💯', '100 Workouts', 'Mach 100 Workouts.', x => x.n, 100],
    ['w250', '🏛️', '250 Workouts', 'Mach 250 Workouts.', x => x.n, 250], ['r10', '📈', 'Rekordjäger', 'Stell 10 neue Rekorde auf.', x => x.rec, 10], ['t10', '🚚', '10 Tonnen', 'Beweg 10 Tonnen in einer Woche.', x => x.week, 10, 't'], ['t100', '🐋', '100 Tonnen', 'Beweg insgesamt 100 Tonnen.', x => x.vol, 100, 't'],
    ['p4', '📅', 'Dranbleiber', 'Schaff dein Trainingsziel 4 Wochen hintereinander.', x => x.row, 4], ['early', '🌅', 'Früher Vogel', 'Starte ein Workout vor 8 Uhr.', x => x.early, 1], ['late', '🌙', 'Nachteule', 'Starte ein Workout nach 21 Uhr.', x => x.late, 1], ['goal', '🎯', 'Ziel erreicht', 'Schaff eines deiner Kraftziele.', x => x.goals, 1],
    ['l7', '🔥', '7 Tage Serie', 'Trag 7 Tage hintereinander dein Essen ein.', x => x.streak, 7], ['l30', '☄️', '30 Tage Serie', 'Trag 30 Tage hintereinander dein Essen ein.', x => x.streak, 30], ['e10', '🥩', 'Eiweiß-Fan', 'Erreich 10 Mal dein Eiweißziel.', x => x.prot, 10], ['h10', '💧', 'Gut getränkt', 'Erreich 10 Mal dein Wasserziel.', x => x.water, 10]];
  function facts() {
    const { W, iso, want } = gymDay(today()), names = wo('names', {}), asc = [...W].reverse(), best = {}, wk = {}, cnt = {}; let rec = 0, vol = 0, early = 0, late = 0;
    for (const w of asc) {
      const h = new Date(w.date).getHours(), n = dayNo(iso(w.date)), m = n - (n + 3) % 7; if (h >= 4 && h < 8) early++; if (h >= 21) late++; cnt[m] = (cnt[m] || 0) + 1; let v = 0;
      for (const e of w.ex) { if (names[e.id]?.[2]) continue; const s = (e.sets || []).filter(q => !q.w && q.r > 0 && q.kg > 0), k = Math.max(0, ...s.map(q => +q.kg)); for (const q of s) v += q.kg * q.r; if (k > (best[e.id] || 0)) { if (best[e.id]) rec++; best[e.id] = k } }
      vol += v; wk[m] = (wk[m] || 0) + v;
    }
    let row = 0, run = 0, last = null; if (want) for (const m of Object.keys(cnt).map(Number).sort((a, b) => a - b)) { run = cnt[m] >= want ? (last === m - 7 ? run + 1 : 1) : 0; last = m; row = Math.max(row, run) }
    const D = Object.keys(S.days).filter(d => good.f(d) && d <= today()).sort(); let streak = 0, r = 0, p = null; for (const d of D) { const n = dayNo(d); r = p === n - 1 ? r + 1 : 1; p = n; streak = Math.max(streak, r) }
    const goals = gymItems.filter(x => x?.type === 'goal').filter(g => W.some(w => w.ex.some(e => e.id === g.ex && (e.sets || []).some(s => !s.w && s.kg >= g.kg && s.r >= g.r))));
    return { n: W.length, rec, vol: vol / 1000, week: Math.max(0, ...Object.values(wk)) / 1000, row, early, late, streak, goals: goals.length, hit: goals, prot: D.filter(good.e).length, water: [...new Set([...Object.keys(S.water), ...D])].filter(d => d <= today() && good.w(d)).length };
  }
  const seen = () => { try { return new Set(JSON.parse(localStorage.getItem('kal_seen')) || []) } catch { return new Set() } }, see = ids => { try { localStorage.setItem('kal_seen', JSON.stringify([...new Set([...seen(), ...ids])])) } catch {} };
  let fx_ = {}, pick = '', cardKey = '';
  $('avoCard').insertAdjacentHTML('afterend', '<div class="card chal" id="chalCard"></div><div class="card" id="bdCard"></div>');
  function cards() {
    const c = challenge(), have = LIST.filter(b => S.badge[b[0]]), key = JSON.stringify([c.m, c.n, c.goal, c.done, c.left, S.badge, fx_, pick]); if (key === cardKey) return; cardKey = key;
    const bar = el('div', null, 'xpb'), i = el('i'); i.style.width = Math.min(100, c.n / c.goal * 100) + '%'; bar.append(i);
    $('chalCard').replaceChildren(el('div', `${c.k.i} Challenge im ${mName(c.m)}`, 'mut'), el('div', c.k.t(c.goal), 'big'), bar, el('div', c.done ? 'Geschafft! 150 Extrapunkte für dein Level 🎉' : c.soon ? 'Startet am 1. ' + mName(c.m) + '. Belohnung: 150 Extrapunkte' : `${de(c.n)} von ${de(c.goal)} · ${c.left ? `noch ${c.left} ${c.left === 1 ? 'Tag' : 'Tage'}` : 'letzter Tag'} · Belohnung: 150 Extrapunkte`, 'mut'));
    const won = Object.keys(S.badge).filter(k => /^c\d/.test(k)).length, g = el('div', null, 'bdg'), t = el('p', null, 'mut'); t.id = 'bdTxt'; t.setAttribute('role', 'status');
    const tell = b => { const d = S.badge[b[0]], v = b[4](fx_) || 0; return b[3] + (d ? ` Geschafft am ${new Date(d).toLocaleDateString('de-DE', { timeZone: 'UTC' })}.` : b[5] > 1 ? ` Bisher ${de(Math.min(v, b[5]), b[6] ? 1 : 0)}${b[6] ? ' ' + b[6] : ''}.` : '') };
    for (const b of LIST) { const q = el('button', null, S.badge[b[0]] ? '' : 'off'); q.type = 'button'; q.append(el('span', b[1]), b[2]); q.setAttribute('aria-pressed', pick === b[0]); q.onclick = () => { pick = b[0]; cards() }; g.append(q) }
    const p = LIST.find(b => b[0] === pick); t.textContent = p ? tell(p) : 'Tipp auf ein Abzeichen, um mehr zu sehen.';
    $('bdCard').replaceChildren(el('b', `Abzeichen: ${have.length} von ${LIST.length}`), ...won ? [el('div', `${won} ${won === 1 ? 'Challenge' : 'Challenges'} geschafft 🏆`, 'mut')] : [], g, t);
  }
  /* Hinweise auf „Heute“, erscheinen einmal */
  extras.noteFns.push(() => {
    const l = [], s = seen(), go = (ids, id) => () => { see(ids); extras.draw(); if (id) { show('me'); $(id).scrollIntoView({ block: 'center' }) } };
    const neu = LIST.filter(b => S.badge[b[0]] && !s.has(b[0])); if (neu.length) l.push({ k: 'b' + neu.map(b => b[0]), i: neu.length === 1 ? neu[0][1] : '🏅', t: neu.length === 1 ? `Neues Abzeichen: ${neu[0][2]}!` : `${neu.length} neue Abzeichen freigeschaltet!`, b: [['Ausblenden', go(neu.map(b => b[0]))], ['Ansehen', go(neu.map(b => b[0]), 'bdCard'), 'p']] });
    for (const g of (fx_.hit || []).filter(g => !s.has(g.id))) l.push({ k: g.id, i: '🎯', t: `Kraftziel geschafft: ${de(+g.kg, 2)} kg ${wo('names', {})[g.ex]?.[0] || ''}`.trim() + '!', b: [['Ausblenden', go([g.id])], ['Ansehen', () => { see([g.id]); show('prog') }, 'p']] });
    const c = challenge(), id = 'c' + c.m; if (c.done && !s.has(id)) l.push({ k: id, i: '🏆', t: `Challenge im ${mName(c.m)} geschafft! +150 Punkte`, b: [['Ausblenden', go([id])], ['Ansehen', go([id], 'chalCard'), 'p']] });
    else if (!c.soon && !c.done && +today().slice(8) <= 3 && !s.has('n' + c.m)) l.push({ k: 'n' + c.m, i: c.k.i, t: `Neue Challenge im ${mName(c.m)}: ${c.k.t(c.goal)}`, b: [['Ausblenden', go(['n' + c.m])], ['Ansehen', go(['n' + c.m], 'chalCard'), 'p']] });
    return l;
  });

  /* ================= Offline-Vorrat: alles Nötige einmal speichern ================= */
  const ready = el('p', '', 'mut'); $('ver').after(ready);
  async function stock() {
    if (VERSION === 'dev' || !('serviceWorker' in navigator) || !window.caches) return;
    try {
      await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); const c = await caches.open('makro-1'), D = rep.contentDocument, base = location.origin + location.pathname, R = base + 'repup/';
      const src = d => [...d?.querySelectorAll('script[src]') || []].map(s => s.src).filter(u => u.startsWith(base)), fig = D?.documentElement.innerHTML.match(/fig3d\.js\?v=\w+/)?.[0];
      const l = [base, R, ...src(document), ...src(D), ...typeof zuhause === 'undefined' ? [] : [base + zuhause.SRC], ...typeof jahr === 'undefined' ? [] : jahr.SRC.map(u => base + u), base + 'bls.csv', base + 'manifest.webmanifest', base + 'avocado.svg', base + 'avocado-180.png', base + 'avocado-192.png', ...fig ? [R + fig, R + 'body.bin?v=1'] : []];
      let bad = 0; for (const u of new Set(l)) if (!await c.match(u)) try { await c.add(u) } catch { bad++ }
      ready.textContent = bad ? '' : '✓ Startet auch ohne Internet';
    } catch (e) { console.warn('Offline-Vorrat nicht angelegt', e) }
  }
  if (document.readyState === 'complete') setTimeout(stock, 5000); else addEventListener('load', () => setTimeout(stock, 5000)); addEventListener('online', stock);

  function draw() {
    if (!S.profile) return; fx_ = facts(); for (const b of LIST) if (!S.badge[b[0]] && b[4](fx_) >= b[5]) { S.badge[b[0]] = today(); save('badge', b[0]) }
    drawMood(); if (!$('v-me').hidden) cards();
  }
  setInterval(() => { if (!document.hidden && tab === 'today') drawMood() }, 6e4); document.addEventListener('visibilitychange', () => { if (!document.hidden) drawMood() });
  return { draw, face: () => now[0], challenge, facts, stock, mood };
})();
gymKey = ''; redrawAll();
