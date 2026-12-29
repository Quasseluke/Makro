/* Unterwegs essen: schlägt Fast-Food-Kombinationen zu einem Kalorienwunsch vor. Rechnet auf dem Gerät, ohne KI und ohne Netz.
   Stand Dezember 2026. Nährwerte: Angaben der Ketten bzw. Tabellen daraus (KFC: PDF September 2026), Imbiss aus dem BLS mit üblichen Portionen.
   Preise: ungefähre Filialpreise aus öffentlichen Preislisten, sie unterscheiden sich je Standort. Ein * im Preis heißt: von uns geschätzt. */
const unterwegs = (() => {
  /* Name; Art (m Hauptgericht, s Beilage, x Extra); kcal; Eiweiß; Kohlenhydrate; Fett; Preis AT; Preis DE; Menüpreis AT; Menüpreis DE; v = ohne Fleisch, p = Menü-Pommes; Gramm */
  const RAW = {
    mcd: { n: "McDonald's", i: '🍟', d: ['4', '3.99'], t: `Hamburger;m;259;13;29;9.5;1.9;2.19;;;;104
Cheeseburger;m;307;16;30;13;2.35;2.49;;;;118
Chickenburger;m;293;11;34;8.7;3;2.49;;;;130
Double Cheeseburger;m;460;27;31;25;4.1;3.99;;;;168
Big Mac;m;545;27;42;29;6.5;6.39;11;10.89;;235
Hamburger Royal TS;m;536;30;36;29;6.9;6.39;12;10.89;;230
McCrispy;m;525;24;58;21;7;6.39;12.3;10.89;;215
McChicken;m;451;18;49;20;;5.6;;10.49;;185
McVeggie TS;m;449;20;50;17;6.5*;6.2*;;;v;200
Big Tasty Bacon;m;912;49;51;57;8.8;8.19;14;11.99;;360
6 Chicken McNuggets;m;267;16;18;14;6;5.69;11.8;9.99;;107
9 Chicken McNuggets;m;401;24;27;21;7.2;7.19;12.9;10.89;;161
20 Chicken McNuggets;m;892;54;60;47;12.6;11.49;18.1;;;357
Pommes klein;s;231;2.8;29;11;2.9*;2.9*;;;v;80
Pommes mittel;s;329;3.9;41;16;3.5*;3.6*;;;vp;114
Pommes groß;s;463;5.5;58;22;4;4.2*;;;v;160
Snack Salad ohne Dressing;s;21;1.1;3.1;.2;3.2;3*;;;v;124
Apfeltasche;x;228;2.3;28;12;1.6;2.3*;;;v;80` },
    bk: { n: 'Burger King', i: '👑', d: ['4', '3.79'], t: `Hamburger;m;267;13.3;30.5;9.4;1.8;2.29;;;;110
Cheeseburger;m;307;15.6;30.8;12.5;2;2.69;;;;122
Double Cheeseburger;m;435;26.5;30.5;22.1;4*;4.49;8.8;8.99;;170
Whopper Jr.;m;315;13.4;29.3;15.3;5.1*;4.99;9.9;9.49;;145
Whopper;m;613;27.3;51;32.6;6.3*;7.19;11.1;11.69;;287
Plant-based Whopper;m;565;24.9;53;26.1;6.3*;7.09;11.1;;v;280
Double Whopper;m;846;47.1;51.1;49.6;9.3*;9;14.1;;;363
Big King;m;501;26.5;30.4;29.4;6.3*;6.49;11.1;10.99;;200
Crispy Chicken;m;493;16.2;40.8;28.6;6.2*;5.99;11;10.49;;185
Long Chicken;m;596;21.5;53.8;32.3;6.4*;6.29;11.2;10.79;;215
Bacon King;m;1026;59.7;49.5;64.6;8.2*;9.6;13;;;350
6 King Nuggets;m;271;16;18.2;14.8;5.5;6.69;;;;102
9 King Nuggets;m;407;24;27.3;22.2;7.1;8.39;11.9;;;153
20 King Nuggets;m;904;53.3;60.7;49.3;10.4;12.69;;;;340
King Pommes klein;s;243;3.1;32.4;10.8;3.1;3.29;;;v;84
King Pommes mittel;s;313;3.9;41.7;13.9;3.9;3.79;;;vp;108
King Pommes groß;s;429;5.4;57.2;19.1;4.4;4.1;;;v;148
Snack-Salat ohne Dressing;s;16;1;2;.2;4.3;3.99;;;v;100` },
    kfc: { n: 'KFC', i: '🍗', d: ['2.29', '3.5*'], t: `Crispy Cheese Burger;m;277;13;36;9;1.7;2.29;;;;116
Double Crispy Burger;m;399;20;38;18;3.29;3.59;;;;160
Zinger Burger;m;490;27;46;22;4.99;5.99;9.49;10.29;;200
Original Burger;m;494;26;48;21;4.99;6*;9.49;;;200
Kentucky BBQ Zinger Burger;m;518;29;51;21;;7.49;;11.99;;215
Veggie Burger;m;433;16;48;18;5.7;6*;10.2;;v;190
Twister Wrap;m;433;21;42;19;5;5.5*;9.49;;;180
3 Hot Wings;m;249;15;9;16.5;;4;;;;78
6 Hot Wings;m;498;30;18;33;5*;6.9;9.49;10.79;;156
3 Crispys;m;291;24;12;15;;5.49;;;;117
5 Crispy Strips;m;485;40;20;25;5*;;9.49;;;195
6 Crispys;m;582;48;24;30;;8.5;;;;234
Pommes;s;239;3;30;11;2.69;3*;;;vp;85
Pommes groß;s;347;4;44;16;;4*;;;v;124
Coleslaw;s;227;1.4;16.5;16.5;2.69;3*;;;v;130
Maiskolben;s;139;5;24;3;;3*;;;v;130` },
    sub: { n: 'Subway', i: '🥖', d: ['3*', '3*'], h: 'ohne Käse und Soße', t: `Chicken Teriyaki 15 cm;m;268;21;38;3.3;6.5*;6.1;;;;215
Chicken Fajita 15 cm;m;248;21;36;2.6;6.5*;6.1;;;;197
Turkey 15 cm;m;247;23;34;2.4;6.5*;6;;;;198
Italian B.M.T. 15 cm;m;351;21;35;14;6.5*;6.1;;;;201
Tuna 15 cm;m;332;20;36;12;6.5*;5.9;;;;215
Veggie Delite 15 cm;m;229;11;34;5.5;5.9*;5.6;;;v;153
Chicken Teriyaki 30 cm;m;536;42;76;6.6;11*;10.6;;;;430
Chicken Fajita 30 cm;m;496;42;72;5.2;11*;10.6;;;;394
Italian B.M.T. 30 cm;m;702;42;70;28;11*;10.6;;;;402
Tuna 30 cm;m;664;40;72;24;11*;10.2;;;;430
Chicken Teriyaki Salat;m;113;15;9.3;1.6;9.5*;9.5;;;;271
Cookie;x;215;2.3;29;10;2*;2;;;v;45` },
    imb: { n: 'Döner & Imbiss', i: '🥙', d: ['2.5*', '2.5*'], h: 'grob, je nach Größe', t: `Döner Kalb/Rind;m;620;39;70;18.6;6.9*;7.5;;;;350
Döner Hähnchen;m;697;46;63;27.7;6.9*;7.5;;;;350
Döner vegetarisch;m;508;15;46;27.3;6*;6.5*;;;v;350
Leberkässemmel;m;502;24;34;29.6;4.2*;4.2*;;;;180
Bratwurst im Brot;m;464;20.5;33;27.6;4.5*;4*;;;;180
Currywurst;m;446;21;14;34;5*;3.92;;;;210
Pommes;s;359;5;47;16;3.8*;3.8*;;;v;150` }
  };
  const num = s => s === '' || s == null ? null : parseFloat(s), DB = {};
  for (const [c, r] of Object.entries(RAW)) DB[c] = { ...r, l: r.t.split('\n').map(z => { const [n, t, k, e, kh, f, a, d, ma, md, fl = '', g] = z.split(';'); return { id: c + ':' + n, c, n, t, k: +k, e: +e, kh: +kh, f: +f, p: { AT: num(a), DE: num(d) }, est: { AT: a.includes('*'), DE: d.includes('*') }, m: { AT: num(ma), DE: num(md) }, v: fl.includes('v'), fries: fl.includes('p'), g: +g } }) };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
  const set = Object.assign({ land: 'AT', ch: ['mcd', 'bk'], drink: 'none', sort: 'fit', veg: 0, max: '' }, load('kal_uw', {})); if (!Array.isArray(set.ch) || !set.ch.some(c => DB[c])) set.ch = ['mcd', 'bk'];
  let own = load('kal_uwp', {}); /* selbst korrigierte Preise */
  const price = x => own[set.land + x.id] ?? x.p[set.land], isEst = x => own[set.land + x.id] == null && x.est[set.land];
  const de = (v, d = 0) => v.toLocaleString('de-DE', { maximumFractionDigits: d }), eur = v => v.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const DR = { none: null, zero: { n: 'Zero-Getränk 0,4 l', k: 1, e: 0, kh: 0, f: 0 }, cola: { n: 'Softdrink 0,4 l', k: 168, e: 0, kh: 42, f: 0 } };
  function combo(c, items, menu) {
    const L = set.land, dr = DR[set.drink], all = [...items, ...dr ? [dr] : []], dp = own[L + c + ':drink'] ?? num(DB[c].d[L === 'AT' ? 0 : 1]), s = q => all.reduce((a, x) => a + x[q], 0);
    let pr = items.reduce((a, x) => a + price(x), 0) + (dr ? dp : 0), est = items.some(isEst) || dr && own[L + c + ':drink'] == null && DB[c].d[L === 'AT' ? 0 : 1].includes('*'), isMenu = false;
    /* Hauptgericht + Menü-Pommes + Getränk: Menüpreis, falls günstiger */
    if (dr && items.length >= 2 && items[1].fries && items[0].m[L] != null) { const rest = items.slice(2).reduce((a, x) => a + price(x), 0), mp = items[0].m[L] + rest; if (mp < pr) { pr = mp; isMenu = true; est = items.slice(2).some(isEst) } }
    return { c, items, k: s('k'), e: s('e'), kh: s('kh'), f: s('f'), pr, est: !!est, isMenu, key: c + items.map(x => x.n).join('+') };
  }
  function find(target) {
    const out = [], max = parseFloat(String(set.max).replace(',', '.')) || 1e9;
    for (const c of set.ch) {
      if (!DB[c]) continue; const l = DB[c].l.filter(x => price(x) != null && (!set.veg || x.v)), M = l.filter(x => x.t === 'm'), S_ = [null, ...l.filter(x => x.t === 's')], X = [null, ...l.filter(x => x.t === 'x')];
      const heads = [...M.map(m => [m])]; M.forEach((a, i) => M.slice(i).forEach(b => { if (a.k <= 470 && b.k <= 470 && !/^\d+ /.test(a.n + b.n) && !/15 cm|30 cm|Salat|Döner/.test(a.n + b.n)) heads.push([a, b]) }));
      for (const h of heads) for (const s of S_) for (const x of X) { if (h.length === 2 && x) continue; const q = combo(c, [...h, s, x].filter(Boolean)); if (q.pr <= max + .001) out.push(q) }
    }
    const near = q => Math.abs(q.k - target) / target, ok = out.filter(q => q.k <= target * 1.06 && q.k >= target * .72);
    const pool = ok.length >= 3 ? ok : [...out].sort((a, b) => near(a) - near(b)).slice(0, 12), val = q => near(q) * 3 + q.items.length * .12 - Math.min(.5, q.e * 4 / q.k) + q.pr / 60;
    const by = { fit: val, prot: q => -q.e + near(q) * 12 + q.items.length, cheap: q => q.pr + near(q) * 5 };
    pool.sort((a, b) => by[set.sort](a) - by[set.sort](b));
    /* Abwechslung: jedes Hauptgericht höchstens einmal, Ketten abwechselnd */
    const seen = new Set(), res = []; for (const q of pool) { const h = q.c + q.items.filter(x => x.t === 'm').map(x => x.n).sort().join(); if (seen.has(h)) continue; seen.add(h); res.push(q) }
    const G = {}; for (const q of res) (G[q.c] ||= []).push(q); const mix = [], order = Object.values(G); if (set.sort === 'fit') { for (let i = 0; mix.length < res.length; i++) for (const g of order) if (g[i]) mix.push(g[i]) } else mix.push(...res);
    return { l: mix, exact: ok.length >= 3 };
  }

  /* ---------- Oberfläche ---------- */
  const css = document.createElement('style');
  css.textContent = `#uwBox>.card{height:100%;max-height:100%}#uwK{display:flex;gap:8px;align-items:center;margin:4px 0 8px}#uwK input{font-size:1.5rem;font-weight:800;text-align:center}#uwK b{flex:none}
.chips{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0}.chips button{width:auto;padding:9px 12px;border-radius:99px;font-size:.86rem}.chips button[aria-pressed=true]{background:color-mix(in srgb,var(--ac) 24%,var(--card))!important;border-color:var(--ac)!important}
#uwBox .seg{background:var(--bg);margin:8px 0}.uwo{display:grid;grid-template-columns:1fr 1fr;gap:8px}.uwo label{margin:0}
.uwr{border:1px solid var(--line);border-radius:18px;padding:14px;margin-bottom:10px;background:var(--bg)}.uwr .top{display:flex;justify-content:space-between;gap:10px;align-items:baseline}.uwr .top b{font-size:1.15rem;white-space:nowrap}.uwr ul{list-style:none;padding:0;margin:8px 0;line-height:1.5;font-weight:600}.uwr .nums{color:var(--ac);font-weight:700;font-size:.9rem;margin-bottom:10px}.uwr .tag{background:color-mix(in srgb,#ffb547 20%,transparent);color:#ffb547;border-radius:99px;padding:2px 9px;font-size:.72rem;font-weight:800;margin-left:6px}
.uwp{display:flex;align-items:center;gap:10px;padding:0;margin:0 0 6px!important;color:var(--fg)!important;font-size:.88rem}.uwp span{flex:1;min-width:0}.uwp input{width:84px;flex:none;text-align:right;padding:8px}#uwBox details{margin:10px 0}#uwBox summary{cursor:pointer;font-weight:600;padding:6px 0}`;
  document.head.append(css);
  const btn = (t, f, c) => { const b = el('button', t, c); b.type = 'button'; b.onclick = f; return b }, box = el('div', null, 'ovl'); box.id = 'uwBox'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = `<div class="card"><div style="display:flex;align-items:center;gap:10px"><h2 style="flex:1;margin:0;font-size:1.25rem;text-transform:none;letter-spacing:0;color:var(--fg)">🍔 Unterwegs essen</h2><button type="button" id="uwX" aria-label="Schließen" style="width:44px;height:44px;padding:0">✕</button></div>
<label style="margin-top:12px">Wie viele Kalorien möchtest du essen?</label><div id="uwK"><input id="uwN" type="number" inputmode="numeric" min="200" max="3000" step="50" aria-label="Kalorien"><b>kcal</b></div><div class="chips" id="uwQ"></div>
<div class="chips" id="uwC" role="group" aria-label="Restaurants"></div>
<details id="uwF"><summary>Filter</summary><div class="seg" id="uwL" role="group" aria-label="Land"><button type="button" data-l="AT">🇦🇹 Österreich</button><button type="button" data-l="DE">🇩🇪 Deutschland</button></div>
<div class="uwo"><label>Getränk<select id="uwD"><option value="none">Keins</option><option value="zero">Zero / ohne Zucker</option><option value="cola">Normaler Softdrink</option></select></label><label>Höchstens €<input id="uwM" inputmode="decimal" placeholder="egal"></label></div><div class="chips"><button type="button" id="uwV">🌱 Ohne Fleisch</button></div></details>
<div class="seg" id="uwS" role="group" aria-label="Sortieren"><button type="button" data-s="fit">Passend</button><button type="button" data-s="prot">Mehr Eiweiß</button><button type="button" data-s="cheap">Günstig</button></div>
<div id="uwR" aria-live="polite"></div><details id="uwP"><summary>✎ Preise anpassen</summary><p class="mut">Kostet es bei dir etwas anderes? Trag es ein, dann rechnet die App damit.</p><div id="uwPL"></div></details>
<p class="mut">Preise und Nährwerte sind ungefähr (Dezember 2026). Preise unterscheiden sich je Filiale, * ist von uns geschätzt. Dips und Dressing kommen extra dazu, meist 20 bis 140 kcal. Bei Allergien frag vor Ort nach.</p></div>`;
  document.body.append(box);
  const save_ = () => store('kal_uw', set); let more = 6;
  const left = () => { const p = S.profile && calculate(S.profile); return p?.goal ? Math.round(p.goal - ((d => d > today() ? S.vor[d] : S.days[today()])($('date').value) || []).reduce((a, x) => a + x.k, 0)) : null };
  function draw() {
    for (const [id, a, v] of [['uwL', 'l', set.land], ['uwS', 's', set.sort]]) $(id).querySelectorAll('button').forEach(b => { const o = b.dataset[a] === v; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o) });
    $('uwD').value = set.drink; $('uwV').setAttribute('aria-pressed', !!set.veg); if (document.activeElement !== $('uwM')) $('uwM').value = set.max;
    const f = [set.land === 'AT' ? '🇦🇹' : '🇩🇪', { none: 'ohne Getränk', zero: 'mit Zero', cola: 'mit Softdrink' }[set.drink], set.max && `bis ${set.max} €`, set.veg && 'ohne Fleisch'].filter(Boolean); $('uwF').querySelector('summary').textContent = 'Filter: ' + f.join(' · ');
    $('uwC').replaceChildren(...Object.entries(DB).map(([c, d]) => { const b = btn(d.i + ' ' + d.n, () => { set.ch = set.ch.includes(c) ? set.ch.filter(x => x !== c) : [...set.ch, c]; save_(); more = 6; draw() }); b.setAttribute('aria-pressed', set.ch.includes(c)); return b }));
    const L = left(), t = +$('uwN').value; $('uwQ').replaceChildren(...[...L >= 300 ? [[`Rest: ${de(L)}`, L]] : [], ['400', 400], ['600', 600], ['800', 800], ['1.000', 1000]].map(([n, v]) => { const b = btn(n, () => { $('uwN').value = v; more = 6; draw() }); b.setAttribute('aria-pressed', t === v); return b }));
    const R = $('uwR'); if (!set.ch.length) return R.replaceChildren(el('p', 'Wähl oben mindestens ein Restaurant aus.', 'mut'));
    if (!(t >= 200 && t <= 3000)) return R.replaceChildren(el('p', 'Gib einen Wert zwischen 200 und 3.000 kcal ein.', 'mut'));
    const { l, exact } = find(t); if (!l.length) return R.replaceChildren(el('p', 'Dazu habe ich nichts gefunden. Erhöh den Höchstpreis oder wähl mehr Restaurants aus.', 'mut'));
    R.replaceChildren(...exact ? [] : [el('p', 'Genau passend gibt es hier wenig. Das kommt am nächsten hin:', 'mut')], ...l.slice(0, more).map(card), ...l.length > more ? [btn('Mehr Vorschläge', () => { more += 6; draw() })] : []); if ($('uwP').open) prices();
  }
  function card(q) {
    const c = el('div', null, 'uwr'), top = el('div', null, 'top'), ul = el('ul'), cnt = new Map(), D = DB[q.c]; top.append(el('span', `${D.i} ${D.n}`, 'mut'), el('b', `ca. ${eur(Math.round(q.pr * 10) / 10)}${q.est ? ' *' : ''}`)); if (q.isMenu) top.firstChild.append(el('span', 'als Menü', 'tag'));
    for (const x of q.items) cnt.set(x.n, (cnt.get(x.n) || 0) + 1); ul.append(...[...cnt].map(([n, k]) => el('li', (k > 1 ? k + '× ' : '') + n))); if (DR[set.drink]) ul.append(el('li', DR[set.drink].n));
    const dr = set.drink, mp = q.items[0].m[set.land], hint = dr === 'none' && q.items.length === 2 && q.items[1].fries && mp != null ? el('div', `Als Menü mit Getränk: ca. ${eur(mp)}`, 'mut') : ''; c.append(top, ul, el('div', `${de(q.k)} kcal · E ${de(q.e)} · K ${de(q.kh)} · F ${de(q.f)}`, 'nums'), hint); if (D.h) c.append(el('div', D.h, 'mut'));
    const b = btn('Eintragen', () => log(q, dr)); b.style.marginTop = '8px'; c.append(b); return c;
  }
  function log(q, dr) {
    const d = $('date').value > today() ? $('date').value : today(), m = mealNow(), L = S.days[d] = S.days[d] || [], R = x => Math.round(x * 10) / 10;
    for (const x of q.items) L.push({ n: `${x.n} (${DB[q.c].n})`, a: x.g, k: x.k, e: R(x.e), c: R(x.kh), f: R(x.f), m });
    if (DR[dr]) L.push({ n: dr === 'zero' ? 'Cola Zero' : 'Cola', a: 400, u: 'ml', k: DR[dr].k, e: 0, c: DR[dr].kh, f: 0, m });
    save('days', d); $('date').value = d; box.hidden = true; show('today');
  }
  function prices() {
    const L = set.land, row = (id, n, v) => { const r = el('label', null, 'uwp'), i = el('input'); i.inputMode = 'decimal'; i.value = v == null ? '' : v.toFixed(2).replace('.', ','); i.setAttribute('aria-label', n + ' Preis in Euro'); r.append(el('span', n), i, '€'); i.onchange = () => { const p = parseFloat(i.value.replace(',', '.')); if (p > 0 && p < 100) own[L + id] = p; else delete own[L + id]; store('kal_uwp', own); draw() }; return r };
    $('uwPL').replaceChildren(...set.ch.flatMap(c => [el('b', DB[c].i + ' ' + DB[c].n), ...DB[c].l.filter(x => price(x) != null).map(x => row(x.id, x.n, price(x))), row(c + ':drink', 'Getränk', own[L + c + ':drink'] ?? num(DB[c].d[L === 'AT' ? 0 : 1]))]));
  }
  $('uwP').ontoggle = () => { if ($('uwP').open) prices() }; $('uwX').onclick = () => box.hidden = true;
  $('uwN').oninput = () => { more = 6; draw() }; $('uwL').onclick = e => { const l = e.target.dataset.l; if (l) { set.land = l; save_(); draw() } }; $('uwS').onclick = e => { const s = e.target.dataset.s; if (s) { set.sort = s; more = 6; save_(); draw() } };
  $('uwD').onchange = () => { set.drink = $('uwD').value; save_(); draw() }; $('uwM').oninput = () => { set.max = $('uwM').value.trim(); save_(); draw() }; $('uwV').onclick = () => { set.veg = set.veg ? 0 : 1; save_(); draw() };
  function open() { sheet(false); const L = left(); if (!$('uwN').value) $('uwN').value = L == null ? 600 : Math.min(1000, Math.max(400, Math.round(L / 50) * 50)); more = 6; box.hidden = false; box.firstChild.scrollTop = 0; draw() }
  $('sWeight').insertAdjacentHTML('beforebegin', '<button id="sFast"><span style="width:24px;text-align:center">🍔</span>Unterwegs essen</button>'); $('sFast').onclick = open;
  $('newRecipe').parentNode.insertAdjacentHTML('beforebegin', '<p><button type="button" id="uwOpen">🍔 Unterwegs essen (Fast Food)</button></p>'); $('uwOpen').onclick = open;
  return { open, find, DB, set };
})();
