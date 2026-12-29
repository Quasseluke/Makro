/* Avocado-Level mit Outfits, Wochenrückblick, Training verschieben, eigene Produkte.
   Wird nach dem Hauptskript in index.html geladen und benutzt dessen Funktionen (S, el, save, gymDay, …). */
const extras = (() => {
  const css = document.createElement('style');
  css.textContent = `
.ovl{position:fixed;inset:0;background:#000b;z-index:6;display:flex;align-items:flex-end;justify-content:center;padding:12px;animation:fade .2s}.ovl>.card{width:100%;max-width:416px;max-height:100%;overflow:auto;margin:0;animation:up .3s;overscroll-behavior:contain}
.ovl h2:first-child{margin-top:0;font-size:1.15rem;text-transform:none;letter-spacing:0;color:var(--fg)}
#notes .note{display:flex;gap:12px;align-items:center;background:var(--card);border:1px solid color-mix(in srgb,var(--ac) 45%,var(--line));border-radius:20px;padding:13px 14px;margin-bottom:12px;flex-wrap:wrap}#notes .note>span{font-size:1.5rem;line-height:1}#notes .note>div{flex:1;min-width:0;font-size:.92rem;line-height:1.35}#notes .note>nav{all:unset;display:flex;gap:8px;width:100%}#notes .note>nav button{flex:1;max-width:none;font-size:.9rem;padding:10px;color:var(--fg);background:var(--bg)}#notes .note>nav button.p{color:#fff}
#gym .scene button.later{background:none!important;border:0!important;padding:9px 2px 0;font-size:.85rem;font-weight:600;color:#ffffffd0;text-decoration:underline;text-underline-offset:3px}
.lvb{position:absolute;right:-7px;bottom:-6px;min-width:22px;height:22px;padding:0 5px;border-radius:99px;background:var(--ac);border:2px solid var(--bg);color:#fff;font-size:11px;font-weight:800;line-height:18px;text-align:center}
#avoCard{padding:0;overflow:hidden}#avoCard .scene{min-height:200px;align-items:flex-end}#avoCard .in{padding:14px 15px 15px}.xpb{height:10px;border-radius:9px;background:var(--bg);overflow:hidden;margin:8px 0 5px}.xpb i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,var(--ac),#6fe3b8)}
.outs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}.outs button{padding:10px 4px;font-size:.78rem;line-height:1.25;min-width:0}.outs span{display:block;font-size:1.45rem;margin-bottom:3px}.outs small{display:block;color:var(--mut);font-weight:500}.outs button[aria-pressed=true]{border-color:var(--ac)!important;background:color-mix(in srgb,var(--ac) 18%,var(--card))!important}.outs button:disabled{opacity:.45}
@media(max-width:360px){.outs{gap:6px}.outs button{font-size:.72rem;padding:9px 1px}}#avoCard details{margin-top:12px;font-size:.88rem;color:var(--mut)}#avoCard summary{cursor:pointer;padding:4px 0}#avoCard li{margin:3px 0}
.wrh{display:flex;align-items:center;gap:8px;margin-bottom:10px}.wrh b{flex:1;text-align:center;line-height:1.25}.wrh small{display:block;color:var(--mut);font-weight:500}.wrh button{width:44px;height:44px;padding:0;flex:none;font-size:1.3rem}.wrh button:disabled{opacity:.3}
#wrBody .scene{border-radius:18px;min-height:176px}.wrg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.wrg>div{background:var(--bg);border-radius:14px;padding:10px 4px;text-align:center;min-width:0}.wrg b{display:block;font-size:1.2rem;font-weight:800;font-variant-numeric:tabular-nums}.wrg span{font-size:.74rem;color:var(--mut);display:block;line-height:1.3}
.wrr{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid var(--line);font-size:.9rem}.wrr b{color:var(--c);white-space:nowrap}
.tick{display:flex;align-items:center;gap:10px;margin:12px 0;font-size:.88rem;line-height:1.35}.tick input{width:22px;height:22px;flex:none;margin:0;accent-color:var(--ac)}
.days button{display:flex;justify-content:space-between;gap:10px;margin-bottom:7px;text-align:left;padding:13px 14px}.days small{color:var(--mut);font-weight:500}
#prodList .row{cursor:pointer}#prodList .row>div{overflow:hidden}#prodQ{margin-bottom:10px}`;
  document.head.append(css);
  const box = (id, html) => { const o = el('div', null, 'ovl'); o.id = id; o.hidden = true; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.innerHTML = `<div class="card">${html}</div>`; o.onclick = e => { if (e.target === o) o.hidden = true }; document.body.append(o); return o };
  const btn = (t, f, c) => { const b = el('button', t, c); b.type = 'button'; b.onclick = f; return b };
  const isoOf = n => new Date(n * 864e5).toISOString().slice(0, 10), wdN = n => ((n + 3) % 7 + 7) % 7, de = (v, d = 0) => v.toLocaleString('de-DE', { maximumFractionDigits: d });
  const dayName = n => { const g = n - dayNo(today()); return g === 0 ? 'Heute' : g === 1 ? 'Morgen' : g === -1 ? 'Gestern' : WD[wdN(n)] };
  const lsGet = k => { try { return localStorage.getItem(k) } catch { return null } }, lsSet = (k, v) => { try { localStorage.setItem(k, v) } catch {} };

  /* ================= Level: Punkte je Tag in S.xp, sie sinken nie ================= */
  const need = l => 50 * l * (l - 1);
  /* Rekordpunkte je Tag: pro Übung und Workout zählt nur der beste Rekord */
  let recRaw = null, recPt = {};
  function recPoints(W, iso) {
    const raw = lsGet('wo_items') + lsGet('wo_names'); if (raw === recRaw) return recPt; recRaw = raw; recPt = {};
    const names = wo('names', {}), H = {};
    for (const w of [...W].reverse()) {
      const by = {}; for (const e of w.ex) if (!names[e.id]?.[2]) (by[e.id] ||= []).push(...(e.sets || []));
      for (const id in by) { const h = H[id] || rekord.leer(), p = rekord.PT[rekord.best(h, by[id])], d = iso(w.date); if (p) recPt[d] = (recPt[d] || 0) + p; H[id] = by[id].reduce((a, s) => rekord.dazu(a, s), h) }
    }
    return recPt;
  }
  function points(d, worked, rec) {
    let p = (worked ? 50 : 0) + rec; const f = S.days[d] || [];
    if (f.length) p += 10;
    const e = S.profile && calculate(S.profile).e; if (e && f.reduce((a, x) => a + x.e, 0) >= e - .5) p += 15;
    if (waterTotal(d) >= waterGoal()) p += 10;
    const s = suppList(); if (s.length && s.every(([id]) => S.taken[d]?.[id])) p += 5;
    return p;
  }
  function xpSync() {
    const { W, iso } = gymDay(today()), worked = new Set(W.map(w => iso(w.date))), rec = recPoints(W, iso), t = today(); let ch = null;
    for (const d of new Set([...Object.keys(S.days), ...Object.keys(S.water), ...Object.keys(S.taken), ...worked])) {
      if (d > t) continue; const p = Math.min(1000, points(d, worked.has(d), rec[d] || 0)); if (p > (S.xp[d] || 0)) { S.xp[d] = p; ch = d }
    }
    if (ch) save('xp', ch);
  }
  function level() {
    const xp = Object.values(S.xp).reduce((a, v) => a + (+v || 0), 0) + 150 * Object.keys(S.badge).filter(k => /^c\d/.test(k)).length, l = Math.floor((1 + Math.sqrt(1 + xp / 12.5)) / 2);
    return { xp, l, from: need(l), to: need(l + 1) };
  }
  const RANK = [[20, 'Avocado-Legende'], [15, 'Goldstück'], [12, 'Eisenkern'], [10, 'Hantelkönig'], [8, 'Kraftpaket'], [6, 'Stammgast'], [4, 'Gym-Avocado'], [2, 'Durchstarter'], [1, 'Frischling']];
  /* slot: head hat immer genau ein Teil, alles andere lässt sich an- und ausziehen */
  const OUT = [
    { id: 'blue', slot: 'head', l: 1, i: '🔵', n: 'Stirnband blau' }, { id: 'red', slot: 'head', l: 2, i: '🔴', n: 'Stirnband rot' }, { id: 'belt', l: 3, i: '🥋', n: 'Gürtel' },
    { id: 'shades', l: 4, i: '😎', n: 'Sonnenbrille' }, { id: 'gloves', l: 5, i: '🧤', n: 'Handschuhe' }, { id: 'cap', slot: 'head', l: 6, i: '🧢', n: 'Kappe' },
    { id: 'medal', l: 7, i: '🏅', n: 'Medaille' }, { id: 'cape', l: 8, i: '🦸', n: 'Umhang' }, { id: 'crown', slot: 'head', l: 10, i: '👑', n: 'Krone' },
    { id: 'gold', l: 12, i: '🏋️', n: 'Goldhantel' }, { id: 'skin', l: 15, i: '🌟', n: 'Goldene Avocado' }];
  const head = () => { const h = S.avo.head, o = OUT.find(x => x.id === h); return o && o.l <= level().l ? h : 'blue' };
  const has = id => !!S.avo[id] && OUT.find(x => x.id === id).l <= level().l;
  /* Liefert gymArt die Teile. Koordinaten wie im Körper: Mitte 512, oben 160, unten 846 */
  function look() {
    const h = head(), o = { face: typeof avocado === 'undefined' ? '' : avocado.face(), band: { blue: '#5b8cff', red: '#e5484d' }[h] || '', behind: '', front: '' };
    if (has('cape')) o.behind = '<path d="M420 440Q250 640 196 872 340 936 512 912 684 936 828 872 774 640 604 440z" fill="#d6363b"/><path d="M420 440Q320 640 300 905M604 440Q704 640 724 905" fill="none" stroke="#a3252a" stroke-width="12"/>';
    if (has('belt')) o.front += '<path d="M292 716Q512 792 732 716L712 790Q512 866 312 790z" fill="#7a4524"/><path d="M296 730Q512 806 728 730" fill="none" stroke="#a8683c" stroke-width="7"/><rect x="466" y="752" width="92" height="66" rx="12" fill="#f2c14e"/><rect x="486" y="770" width="52" height="30" rx="6" fill="#7a4524"/>';
    if (has('medal')) o.front += '<path d="M424 500 512 598 600 500" fill="none" stroke="#e5484d" stroke-width="22" stroke-linejoin="round"/><circle cx="512" cy="630" r="52" fill="#f2c14e" stroke="#c98f1d" stroke-width="9"/><path d="M512 598l10 21 23 3-17 16 4 23-20-11-20 11 4-23-17-16 23-3z" fill="#fff6d6"/>';
    if (has('shades')) o.front += '<path d="M396 386H628" stroke="#15181d" stroke-width="16"/><path d="M408 382h94q4 72-47 72t-47-72zM522 382h94q4 72-47 72t-47-72z" fill="#15181d"/><path d="M428 396h26l-17 32zM542 396h26l-17 32z" fill="#fff" opacity=".5"/>';
    if (h === 'cap') o.front += '<path d="M368 322Q372 142 512 138 652 142 656 322 512 272 368 322z" fill="#e5484d"/><path d="M512 288Q640 282 736 334 690 372 520 330z" fill="#a92c31"/><circle cx="512" cy="142" r="15" fill="#a92c31"/>';
    if (h === 'crown') o.front += '<path d="M384 306 356 128 440 208 512 96 584 208 668 128 640 306Q512 262 384 306z" fill="#f2c14e" stroke="#c98f1d" stroke-width="8" stroke-linejoin="round"/><circle cx="512" cy="226" r="19" fill="#e5484d"/><circle cx="430" cy="246" r="13" fill="#5b8cff"/><circle cx="594" cy="246" r="13" fill="#5b8cff"/>';
    if (has('gloves')) o.hand = '#e5484d';
    if (has('gold')) { o.plate = '#c98f1d'; o.edge = '#ffe08a' }
    if (has('skin')) { o.skin = '#d79a1e'; o.flesh = '#ffe89a'; o.limb = '#b57d12' }
    return o;
  }
  const redraw = () => { gymKey = ''; gym() };
  $('v-me').querySelector('h1').insertAdjacentHTML('afterend', '<div class="card" id="avoCard"></div>');
  let avoKey = '';
  function avoCard() {
    const v = level(), key = JSON.stringify([v, S.avo]); if (key === avoKey) return; avoKey = key;
    const c = $('avoCard'), sc = el('div', null, 'scene'), inn = el('div', null, 'in'), bar = el('div', null, 'xpb'), i = el('i');
    sc.innerHTML = gymArt('curl'); sc.append(el('div', 'Deine Avocado', 'k'), el('div', 'Level ' + v.l, 't'), el('div', RANK.find(r => v.l >= r[0])[1], 'x'));
    i.style.width = (v.xp - v.from) / (v.to - v.from) * 100 + '%'; bar.append(i);
    const nx = OUT.find(o => o.l > v.l), grid = el('div', null, 'outs');
    inn.append(bar, el('div', `Noch ${de(v.to - v.xp)} Punkte bis Level ${v.l + 1}` + (nx ? ` · Nächstes Teil: ${nx.n} ab Level ${nx.l}` : ''), 'mut'));
    for (const o of OUT) {
      const b = btn('', () => { if (o.slot) S.avo.head = o.id; else S.avo[o.id] = S.avo[o.id] ? 0 : 1; save('avo', o.slot || o.id); avoCard(); redraw() });
      b.append(el('span', v.l >= o.l ? o.i : '🔒'), o.n); if (v.l < o.l) { b.append(el('small', 'ab Level ' + o.l)); b.disabled = true } b.setAttribute('aria-pressed', v.l >= o.l && (o.slot ? head() === o.id : has(o.id))); grid.append(b);
    }
    const d = el('details'), ul = el('ul'); d.append(el('summary', 'So sammelst du Punkte'));
    for (const t of ['Workout gemacht: 50', '🏆 Rekord mit neuem Gewicht: 15', '🏆 Rekord mit mehr Wiederholungen: 5', 'Eiweißziel erreicht: 15', 'Essen eingetragen: 10', 'Wasserziel erreicht: 10', 'Alle Supplemente abgehakt: 5', 'Monats-Challenge geschafft: 150']) ul.append(el('li', t));
    d.append(ul, 'Gezählt wird einmal pro Tag, Rekorde einmal pro Übung und Workout. Verlieren kannst du nichts, auch nicht an Pausentagen.');
    inn.append(grid, d); c.replaceChildren(sc, inn);
  }
  const up = box('lvBox', '<div class="scene" id="lvArt" style="border-radius:18px"></div><div id="lvTxt" style="margin:12px 0"></div><div class="g"><button type="button" id="lvNo">Später</button><button type="button" class="p" id="lvYes">Anziehen</button></div>');
  function levelUp() {
    const v = level(), seen = +S.avo.seen || 1; if (v.l <= seen) return;
    if (tab !== 'today' || $('v-today').hidden || document.querySelector('.ovl:not([hidden])') || !$('sheet').hidden || !$('detail').hidden || !$('planBox').hidden || !$('sForm').hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
    const neu = OUT.filter(o => o.l > seen && o.l <= v.l); S.avo.seen = v.l; save('avo', 'seen');
    $('lvArt').innerHTML = gymArt('push'); $('lvArt').append(el('div', 'Geschafft', 'k'), el('div', 'Level ' + v.l, 't'), el('div', RANK.find(r => v.l >= r[0])[1], 'x'));
    $('lvTxt').textContent = neu.length ? `Neu für deine Avocado: ${neu.map(o => o.i + ' ' + o.n).join(', ')}.` : 'Weiter so! Beim nächsten Teil sagen wir dir Bescheid.';
    $('lvYes').textContent = neu.length ? 'Anziehen' : 'Weiter'; $('lvNo').hidden = !neu.length;
    $('lvYes').onclick = () => { for (const o of neu) { if (o.slot) S.avo.head = o.id; else if (o.id !== 'skin' || neu.length === 1) S.avo[o.id] = 1; save('avo', o.slot || o.id) } up.hidden = true; redraw(); avoCard() };
    $('lvNo').onclick = () => up.hidden = true; up.hidden = false;
  }
  const logo = document.querySelector('header .logo'); logo.style.cursor = 'pointer'; logo.onclick = () => show('me'); const lvb = el('span', '', 'lvb'); logo.append(lvb);

  /* ================= Training verschieben: S.move = {Datum: Vorlagen-ID oder 'rest', from: gilt ab} ================= */
  const mv = box('moveBox', '<h2 id="mvT"></h2><p class="mut" id="mvP"></p><div class="days" id="mvD"></div><button type="button" id="mvX">Abbrechen</button>');
  $('mvX').onclick = () => mv.hidden = true;
  const setMove = async (d, v) => { S.move[d] = v; await save('move', d) };
  const after = () => { gymPick = null; mv.hidden = true; render(); repDraw() };
  function moveOpen(from, t) {
    const { W, iso, tpl } = gymDay(today()), t0 = dayNo(today()), busy = W.some(w => iso(w.date) === today()) || wo('active', null);
    $('mvT').textContent = `${t.name} verschieben`; $('mvP').textContent = 'Auf welchen Tag? Dein fester Wochenplan bleibt gleich, die Änderung gilt nur diesmal.';
    const l = []; for (let n = t0; n < t0 + 7; n++) if (n !== from && !(n === t0 && busy)) { const p = planOf(n), o = tpl.find(x => x.id === p); l.push([n, p === 'rest' ? 'Ruhetag' : o ? 'ersetzt ' + o.name : 'frei', p === 'rest' ? 0 : 1]) }
    $('mvD').replaceChildren(...l.map(([n, s]) => { const b = btn(dayName(n), async () => { setMove(isoOf(n), t.id); setMove(isoOf(from), 'rest'); after() }); b.append(el('small', s)); return b }));
    mv.hidden = false;
  }
  /* Geplantes Training der letzten 3 Tage, das weder am Tag selbst noch danach gemacht wurde */
  function missed() {
    if (!Object.keys(S.plan).length) return null; if (!S.move.from) { S.move.from = today(); save('move', 'from') }
    const { W, iso, tpl } = gymDay(today()), t0 = dayNo(today());
    for (let n = t0 - 1; n >= t0 - 3; n--) {
      const d = isoOf(n); if (d < S.move.from) break; const t = tpl.find(x => x.id === planOf(n)); if (!t) continue;
      if (W.some(w => iso(w.date) === d || w.name === t.name && iso(w.date) > d)) continue;
      if ([0, 1, 2, 3, 4, 5, 6].some(i => S.move[isoOf(t0 + i)] === t.id)) continue;
      return { n, t };
    }
    return null;
  }

  /* ================= Wochenrückblick ================= */
  const wr = box('wrBox', '<div class="wrh"><button type="button" id="wrL" aria-label="Woche davor">‹</button><b id="wrT"></b><button type="button" id="wrR" aria-label="Woche danach">›</button></div><div id="wrBody"></div><label class="tick"><input type="checkbox" id="wrPriv">Kalorien und Gewicht mit aufs Bild</label><div class="g"><button type="button" id="wrC">Schließen</button><button type="button" class="p" id="wrS">Bild teilen</button></div>');
  const mondayOf = n => n - wdN(n);
  function weekData(mon) {
    const { W, iso, want } = gymDay(today()), names = wo('names', {}), inW = w => { const d = dayNo(iso(w.date)); return d >= mon && d < mon + 7 }, prevW = w => { const d = dayNo(iso(w.date)); return d >= mon - 7 && d < mon };
    const sets = w => w.ex.flatMap(e => names[e.id]?.[2] ? [] : (e.sets || []).filter(s => !s.w)), vol = l => l.reduce((a, w) => a + sets(w).reduce((b, s) => b + (+s.kg || 0) * (+s.r || 0), 0), 0);
    const ws = W.filter(inW), old = {}, best = {};
    for (const w of W) { const d = dayNo(iso(w.date)); if (d >= mon + 7) continue; for (const e of w.ex) { if (names[e.id]?.[2]) continue; const k = Math.max(0, ...(e.sets || []).filter(s => !s.w && s.r > 0).map(s => +s.kg || 0)), T = d < mon ? old : best; T[e.id] = Math.max(T[e.id] || 0, k) } }
    const rec = Object.keys(best).filter(k => old[k] > 0 && best[k] > old[k]).map(k => ({ n: names[k]?.[0] || 'Übung', kg: best[k], up: best[k] - old[k] })).sort((a, b) => b.up / b.kg - a.up / a.kg);
    const days = [...Array(7)].map((_, i) => isoOf(mon + i)), food = days.filter(d => d <= today() && (S.days[d] || []).length), avg = k => food.length ? food.reduce((a, d) => a + S.days[d].reduce((x, y) => x + y[k], 0), 0) / food.length : 0;
    const wat = days.map(waterTotal).filter(Boolean), kg = m => { const v = weighIns(isoOf(m)).filter(p => p[0] < isoOf(m + 7)).map(p => +p[1]); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null }, k1 = kg(mon), k0 = kg(mon - 7), v0 = vol(W.filter(prevW)), v1 = vol(ws);
    return { mon, n: ws.length, want, min: ws.reduce((a, w) => a + (+w.min || 0), 0), sets: ws.reduce((a, w) => a + w.ex.reduce((b, e) => b + (e.sets || []).filter(s => !s.w).length, 0), 0), vol: v1, volUp: v0 && v1 && dayNo(today()) >= mon + 6 ? Math.round((v1 / v0 - 1) * 100) : null, rec, food: food.length, kcal: avg('k'), prot: avg('e'), water: wat.length ? wat.reduce((a, b) => a + b, 0) / wat.length : 0, kg: k1, kgUp: k1 != null && k0 != null ? k1 - k0 : null, xp: days.reduce((a, d) => a + (+S.xp[d] || 0), 0), now: mon === mondayOf(dayNo(today())) };
  }
  const range = m => `${new Date(m * 864e5).toLocaleDateString('de-DE', { day: 'numeric', month: 'short', timeZone: 'UTC' })} – ${new Date((m + 6) * 864e5).toLocaleDateString('de-DE', { day: 'numeric', month: 'short', timeZone: 'UTC' })}`;
  const volTxt = v => v >= 1000 ? [de(v / 1000, 1), 'Tonnen'] : [de(v), 'kg bewegt'];
  const verdict = d => !d.n ? (d.now ? 'Noch kein Training in dieser Woche.' : 'Eine ruhige Woche. Auch das gehört dazu.') : d.rec.length ? `${d.rec.length === 1 ? 'Ein neuer Rekord' : d.rec.length + ' neue Rekorde'}, stark!` : d.want && d.n >= d.want ? 'Alle geplanten Trainings geschafft!' : 'Du bist drangeblieben.';
  let wrMon = 0, blob = null, job = 0;
  function wrDraw() {
    const d = weekData(wrMon), cur = mondayOf(dayNo(today())), T = $('wrT'), B = $('wrBody');
    T.replaceChildren(d.now ? 'Diese Woche' : wrMon === cur - 7 ? 'Letzte Woche' : 'Wochenrückblick', el('small', range(wrMon))); $('wrR').disabled = wrMon >= cur;
    const sc = el('div', null, 'scene'); sc.innerHTML = gymArt(d.n ? 'push' : 'rest'); const x = el('div', verdict(d), 'x'); sc.append(el('div', 'Training', 'k'), el('div', d.want ? `${d.n} von ${d.want}` : `${d.n}×`, 't'), x);
    const grid = l => { const g = el('div', null, 'wrg'); for (const [v, n] of l) { const c = el('div'); c.append(el('b', v), el('span', n)); g.append(c) } return g }, out = [sc];
    if (d.n) { const [v, u] = volTxt(d.vol); out.push(grid([[de(d.min), 'Minuten'], [de(d.sets), d.sets === 1 ? 'Satz' : 'Sätze'], [v, u + (d.volUp == null ? '' : ` (${d.volUp > 0 ? '+' : d.volUp < 0 ? '−' : '±'}${Math.abs(d.volUp)} %)`)]])) }
    if (d.food) out.push(grid([[de(d.kcal), 'kcal pro Tag'], [de(d.prot) + ' g', 'Eiweiß pro Tag'], [d.water ? de(d.water / 1000, 1) + ' l' : '–', 'Wasser pro Tag']]));
    const l3 = []; if (d.kg != null) l3.push([de(d.kg, 1) + ' kg', 'Gewicht im Schnitt']); if (d.kgUp != null) l3.push([signed(d.kgUp, 1) + ' kg', 'zur Vorwoche']); l3.push(['+' + d.xp, 'Punkte']); out.push(grid(l3));
    if (d.rec.length) { out.push(el('h2', '🏆 Neue Rekorde')); for (const r of d.rec.slice(0, 5)) { const q = el('div', null, 'wrr'); q.append(el('span', r.n), el('b', `${de(r.kg, 2)} kg (+${de(r.up, 2)})`)); out.push(q) } if (d.rec.length > 5) out.push(el('div', `und ${d.rec.length - 5} weitere`, 'mut')) }
    if (d.food && d.food < 7) out.push(el('p', `Essen: Schnitt aus ${d.food} ${d.food === 1 ? 'Tag' : 'Tagen'} mit Einträgen.`, 'mut'));
    B.replaceChildren(...out); picture(d);
  }
  /* Das Bild wird vorab gemalt: iOS öffnet das Teilen-Menü nur direkt nach dem Tippen */
  async function picture(d) {
    const my = ++job, priv = $('wrPriv').checked; blob = null; $('wrS').disabled = true;
    try {
      const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), F = 'system-ui,-apple-system,sans-serif';
      const img = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) });
      const [bg, avo] = gymArt(d.n ? 'push' : 'rest', true), fit = (s, w, h) => s.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `);
      const a = await img(fit(bg, 1080, 636)), b = await img(fit(avo, 560, 620)); if (my !== job) return;
      g.fillStyle = '#0e1013'; g.fillRect(0, 0, W, H); g.drawImage(a, 0, 0, 1080, 636); let G = g.createLinearGradient(350, 0, W, 0); G.addColorStop(0, '#0b0d1000'); G.addColorStop(.5, '#0b0d10a6'); G.addColorStop(1, '#0b0d10d9'); g.fillStyle = G; g.fillRect(0, 0, W, 636); g.drawImage(b, 20, 8, 560, 620);
      const txt = (t, x, y, s, w = 700, col = '#fff', al = 'left', max = 900) => { g.font = `${w} ${s}px ${F}`; g.fillStyle = col; g.textAlign = al; g.fillText(t, x, y, max) };
      txt('MEINE WOCHE', 1020, 190, 34, 800, '#a9c3ff', 'right'); txt(range(d.mon), 1020, 240, 34, 500, '#ffffffcc', 'right'); g.font = `italic 900 120px ${F}`; g.fillStyle = '#fff'; g.textAlign = 'right'; g.fillText(d.want ? `${d.n} von ${d.want}` : `${d.n}×`, 1020, 380, 500); txt(d.n === 1 && !d.want ? 'Training' : 'Trainings', 1020, 440, 44, 700, '#fff', 'right');
      const tile = (x, y, w, v, n) => { g.fillStyle = '#181b20'; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, 170, 34) : g.rect(x, y, w, 170); g.fill(); txt(v, x + w / 2, y + 88, 62, 800, '#fff', 'center', w - 30); txt(n, x + w / 2, y + 136, 30, 500, '#9aa3b2', 'center', w - 30) };
      const row = (y, l) => l.forEach(([v, n], i) => { const w = (960 - 24 * (l.length - 1)) / l.length; tile(60 + i * (w + 24), y, w, v, n) });
      let y = 680; const [v, u] = volTxt(d.vol); if (d.n) { row(y, [[de(d.min), 'Minuten'], [de(d.sets), 'Sätze'], [v, u]]); y += 194 }
      const p = []; if (priv && d.food) p.push([de(d.kcal), 'kcal pro Tag']); if (priv && d.kg != null) p.push([de(d.kg, 1) + ' kg', d.kgUp != null ? signed(d.kgUp, 1) + ' kg zur Vorwoche' : 'Gewicht']); if (d.food && p.length < 3) p.push([de(d.prot) + ' g', 'Eiweiß pro Tag']); if (d.water && p.length < 3) p.push([de(d.water / 1000, 1) + ' l', 'Wasser pro Tag']); if (p.length) { row(y, p); y += 194 }
      if (d.rec.length) { y += 40; txt('🏆 Neue Rekorde', 64, y, 38, 800, '#ffb547'); for (const r of d.rec.slice(0, y > 1080 ? 2 : 3)) { y += 58; txt(r.n, 64, y, 36, 500, '#f2f3f5', 'left', 700); txt(de(r.kg, 2) + ' kg', 1016, y, 36, 800, '#ffb547', 'right') } }
      txt(`Makro 🥑 Level ${level().l}`, W / 2, 1310, 32, 700, '#9aa3b2', 'center');
      const f = await new Promise(r => c.toBlob(r, 'image/png')); if (my !== job || !f) return; blob = new File([f], 'meine-woche.png', { type: 'image/png' }); $('wrS').disabled = false;
    } catch (e) { console.warn('Bild nicht erstellt', e) }
  }
  $('wrPriv').onchange = () => picture(weekData(wrMon)); $('wrC').onclick = () => wr.hidden = true;
  $('wrL').onclick = () => { wrMon -= 7; wrDraw() }; $('wrR').onclick = () => { wrMon += 7; wrDraw() };
  $('wrS').onclick = () => { if (!blob) return; if (navigator.canShare?.({ files: [blob] })) navigator.share({ files: [blob] }).catch(() => {}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = blob.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3) } };
  function week(mon) { wrMon = mon ?? mondayOf(dayNo(today())); wrDraw(); wr.hidden = false; wr.firstChild.scrollTop = 0 }
  $('weekly').before(btn('🗓 Wochenrückblick ansehen', () => week())); $('weekly').previousSibling.style.marginBottom = '12px';

  /* ================= Hinweise auf „Heute“ ================= */
  $('gym').insertAdjacentHTML('beforebegin', '<div id="notes"></div>'); let noteKey = ''; const noteFns = [];
  function notes() {
    const l = [], t0 = dayNo(today()), here = $('date').value === today();
    if (here && !wo('active', null)) {
      const m = missed(); if (m) l.push({ k: 'm' + m.n + m.t.id + m.t.name, i: '⏭️', t: `${m.t.name} von ${m.n === t0 - 1 ? 'gestern' : WD[wdN(m.n)]} ist ausgefallen. Nachholen?`, b: [['Auslassen', () => { setMove(isoOf(m.n), 'rest'); after() }], ['Tag wählen', () => moveOpen(m.n, m.t), 'p']] });
      const wd = wdN(t0), mon = wd === 6 ? t0 - 6 : wd === 0 ? t0 - 7 : null;
      if (mon != null && lsGet('kal_wr') !== String(mon)) { const d = weekData(mon); if (d.n || d.food > 1) { const seen = () => { lsSet('kal_wr', String(mon)); notes() }; l.push({ k: 'w' + mon, i: '🗓', t: 'Dein Wochenrückblick ist da.', b: [['Ausblenden', seen], ['Ansehen', () => { seen(); week(mon) }, 'p']] }) } }
    }
    if (here) for (const f of noteFns) l.push(...f());
    l.splice(2); /* höchstens zwei Hinweise, der Rest rückt nach */
    const key = JSON.stringify(l.map(x => x.k)); if (key === noteKey) return; noteKey = key;
    $('notes').replaceChildren(...l.map(x => { const n = el('div', null, 'note'), v = el('nav'); v.append(...x.b.map(q => btn(...q))); n.append(el('span', x.i), el('div', x.t), v); return n }));
  }
  /* Verschieben-Link in der Karte „Heute dran“ */
  function later() {
    const g = $('gym').querySelector('.scene'); if (!g) return; const old = g.querySelector('.later'), { sel, next, planned, free, tpl } = gymDay($('date').value), on = planned && free && sel && sel === next && tpl.some(t => t.id === planOf(dayNo(today())));
    if (!on) old?.remove(); else if (!old) g.append(btn('Heute nicht? Verschieben', () => moveOpen(dayNo(today()), gymDay(today()).sel), 'later'));
  }

  /* ================= Eigene Produkte ================= */
  const h2 = [...$('v-me').querySelectorAll('h2')].find(x => x.textContent === 'Produktliste');
  h2.insertAdjacentHTML('beforebegin', '<h2>Eigene Produkte</h2><div class="card"><input id="prodQ" type="search" placeholder="Suchen" aria-label="Eigene Produkte suchen"><div id="prodList"></div></div>');
  const pb = box('prodBox', '<h2>Produkt bearbeiten</h2><p class="mut" id="pbC"></p><label>Name<input id="pbN" maxlength="80"></label><div class="g"><label>kcal<input id="pbk" inputmode="decimal"></label><label>Eiweiß g<input id="pbe" inputmode="decimal"></label><label>Kohlenhydrate g<input id="pbc" inputmode="decimal"></label><label>Fett g<input id="pbf" inputmode="decimal"></label><label>Einheit<select id="pbU"><option value="g">Gramm</option><option value="ml">Milliliter</option></select></label><label>Portion (optional)<input id="pbP" inputmode="decimal"></label></div><p class="mut" id="pbM" role="status"></p><div class="g"><button type="button" id="pbX">Abbrechen</button><button type="button" class="p" id="pbS">Speichern</button></div><button type="button" id="pbD" style="margin-top:8px;color:#ff7a7a"></button>');
  let pk = '', prodMax = 8;
  function prods() {
    const all = Object.entries(S.products).filter(p => p[1]?.n).sort((a, b) => a[1].n.localeCompare(b[1].n, 'de')), q = $('prodQ').value.trim().toLowerCase(), l = q ? all.filter(p => p[1].n.toLowerCase().includes(q) || p[0].includes(q)) : all, L = $('prodList');
    $('prodQ').hidden = all.length < 6;
    if (!l.length) return L.replaceChildren(el('p', all.length ? 'Nichts gefunden.' : 'Noch keine. Produkte, die du scannst oder selbst einträgst, findest du hier.', 'mut'));
    L.replaceChildren(...l.slice(0, prodMax).map(([k, p]) => { const r = btn('', () => prodOpen(k), 'row'), d = el('div'); d.append(el('div', p.n), el('div', `${de(+p.k || 0)} kcal · E ${de(+p.e || 0, 1)} · K ${de(+p.c || 0, 1)} · F ${de(+p.f || 0, 1)} pro 100 ${p.u === 'ml' ? 'ml' : 'g'}`, 'mut')); r.append(el('span', emoji(p.n), 'ico'), d, el('span', '✎', 'mut')); return r }));
    if (l.length > prodMax) L.append(btn(`Alle ${l.length} anzeigen`, () => { prodMax = 1e4; prods() }));
  }
  $('prodQ').oninput = prods;
  const nr = id => parseFloat($(id).value.replace(',', '.'));
  function prodOpen(k) {
    const p = S.products[k]; pk = k; $('pbN').value = p.n; for (const x of 'kecf') $('pb' + x).value = p[x] == null ? '' : String(p[x]).replace('.', ','); $('pbU').value = p.u === 'ml' ? 'ml' : 'g'; $('pbP').value = p.por ? String(p.por).replace('.', ',') : '';
    $('pbC').textContent = 'Werte pro 100 g oder 100 ml.' + (/^\d{8,13}$/.test(k) ? ' Barcode ' + k : ''); $('pbM').textContent = ''; $('pbD').textContent = 'Produkt löschen'; pb.hidden = false; pb.firstChild.scrollTop = 0;
  }
  $('pbX').onclick = () => pb.hidden = true;
  $('pbS').onclick = async () => {
    const n = $('pbN').value.trim(), v = {}; for (const x of 'kecf') v[x] = nr('pb' + x); const por = nr('pbP'), say = t => $('pbM').textContent = t;
    if (!n || Object.values(v).some(x => !(x >= 0))) return say('Bitte Name und alle vier Werte ausfüllen.');
    if (v.k > 950 || v.e > 100 || v.c > 100 || v.f > 100 || v.e + v.c + v.f > 105) return say('Das kann nicht stimmen: Pro 100 g sind höchstens 950 kcal und zusammen 100 g Nährstoffe möglich.');
    const o = { ...S.products[pk], n, ...v, u: $('pbU').value }; if (por > 0) o.por = por; else delete o.por; S.products[pk] = o; pb.hidden = true; prods(); await save('products', pk);
  };
  $('pbD').onclick = async () => { const b = $('pbD'); if (b.textContent === 'Produkt löschen') { b.textContent = 'Wirklich löschen? Nochmal tippen'; return } delete S.products[pk]; pb.hidden = true; prods(); dbInfo(); await save('products', pk) };

  function draw() {
    if (!S.profile) return; if (typeof avocado !== 'undefined') avocado.draw(); xpSync(); lvb.textContent = level().l; logo.setAttribute('aria-label', `Level ${level().l}, Avocado ansehen`); logo.setAttribute('role', 'button'); logo.removeAttribute('aria-hidden');
    notes(); later(); if (!$('v-me').hidden) { avoCard(); prods() } setTimeout(levelUp, 700);
  }
  return { noteFns, draw, look, later, week, level, weekData, missed, moveOpen };
})();
/* Für den Trainingsteil im Rahmen */
function weekReview(){extras.week()}
gymKey = ''; gym(); redrawAll();
