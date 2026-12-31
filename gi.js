/* Glykämischer Index (GI) und glykämische Last (GL). Aus, bis man es im Profil einschaltet: S.gi = {on: 1, g_<name>: eigener GI}.
   GL = GI × Kohlenhydrate in g / 100. Der GI einer Mahlzeit ist der Schnitt, gewichtet nach Kohlenhydraten.
   Werte (Glukose = 100): Atkinson u. a., International Tables of Glycemic Index and Glycemic Load Values, 2021 und 2008. Was dort fehlt, bekommt keinen Wert. */
const gi = (() => {
  /* [GI, Name in der Quelle, Muster]. Der erste Treffer zählt, GI 0 = bewusst ohne Wert. Geprüft wird ' name ' in Kleinbuchstaben, nur Buchstaben, Ziffern und % */
  const T = [
    [0, '', /protein|whey|eiwei(ß|ss)|low ?carb|zuckerfrei|ohne zucker|zuckerreduz|erythrit|süßstoff|stevia|babynahrung|säugling|mehl |stärke|teig |trockenhefe|gewürz|pulver/],
    /* Zucker und Aufstriche */
    [100, 'Traubenzucker', /^ (traubenzucker|glu[ck]ose|dextrose)/], [24, 'Fruktose', /^ (fru[ck]tose|fruchtzucker)/], [13, 'Agavensirup', /agaven/], [60, 'Honig', /^ (\S*blüten|wald|bienen|imker)?honig /], [66, 'Haushaltszucker', /^ (haushalts|kristall|rohr|rüben|staub|puder|würfel|vanille|brauner |weißer )*zucker /],
    [33, 'Nuss-Nougat-Creme', /nutella|nuss ?nou?gat|nougat ?creme/], [49, 'Erdbeermarmelade', /marmelade|konfitüre|fruchtaufstrich| gelee /],
    /* Süßes */
    [62, 'Mars Riegel', /^ mars |mars riegel/], [62, 'Milky Way', /milky way/], [44, 'Twix', / twix /], [33, 'M&M’s mit Erdnuss', / m ?m s? ?.*(peanut|erdnu)/], [70, 'Skittles', /skittles/], [62, 'Marshmallows', /marshmallow/], [76, 'Fruchtgummi', /gummib|fruchtgummi|weingummi|haribo|goldbären|jelly ?bean/],
    [0, '', /milchschnitte|schoko\S*(eis|kuchen|torte|croissant|brötchen|pudding|milch|getränk|drink|müsli|soße|sauce|glasur)|schokolade(ntorte|nkuchen|neis)/],
    [51, 'Speiseeis', / (eis|\S*(vanille|schoko\S*|frucht|sahne|milch|soft|stiel|erdbeer|nuss|speise)eis|eiscreme|magnum|cornetto) (?!salat|tee|kaffee)/],
    [77, 'Schoko-Reispops', /coco pops|choco(lade)? (crisp|kris|pop)/], [41, 'Weiße Schokolade', /weiße (milch)?schoko|schokolade weiß/], [29, 'Dunkle Schokolade', /((zart)?bitter|dunkle|edelbitter)\S* ?schoko|schoko\S* (zart|edel)?bitter|schokolade (7|8|9)\d ?%/], [45, 'Milchschokolade', /schokolade|schokoriegel|milka /],
    [61, 'Müsliriegel', /müsliriegel|getreideriegel|granola bar/], [0, '', /riegel|bonbon|praline|nougat|marzipan|waffel(?!n? ?reis)(?<!reiswaffel)|donut|krapfen|brownie/],
    /* Getränke */
    [104, 'Bier', /^ (?!.*(alkoholfrei|suppe|teig|käse|rettich|schinken|wurst|schink)).*bier /], [80, 'Alkoholfreies Bier', /bier.*alkoholfrei|alkoholfrei\S* .*bier/], [86, 'Reisdrink', /reis ?(drink|milch|getränk)/], [34, 'Sojadrink', /soja ?(drink|milch|getränk)/], [0, '', /(hafer|mandel|kokos|dinkel|cashew|erbsen) ?(drink|milch|getränk)|(bananen|erdbeer|vanille) ?milch|leberpudding/],
    [48, 'Orangensaft', /orangen?(frucht)?saft/], [46, 'Apfelsaft', /apfel(frucht)?saft|apfelschorle|apfelsaft gespritzt/], [63, 'Traubensaft', /traubensaft/], [38, 'Tomatensaft', /tomatensaft/], [59, 'Cranberrysaft', /cranberry ?saft/],
    [0, '', /saft|nektar|smoothie|sirup|energy|red bull|monster|eistee|eiskaffee|likör|wein |punsch|cocktail|shake|schorle|gespritzt/], [59, 'Limonade', / (cola|coca|pepsi|fanta|sprite|almdudler|spezi|mezzo|\S*limo(nade)?) /],
    [51, 'Kakaogetränk', /trinkschokolade|kakaogetränk|kakao .*milch|^ kakao /],
    /* Milch */
    [49, 'Milchreis', /milchreis/], [0, '', /quark|topfen|skyr|frischkäse|buttermilch|kefir|molke|kondensmilch|milch.*pulver|käse|soße|sauce(?!.*(nudel|spag))|dressing|mayo|ketchup|senf/], [19, 'Naturjoghurt', /natur ?joghurt|joghurt (natur|mild|pur|griech|\d)|griechisch\S* joghurt|^ joghurt $/], [33, 'Joghurt', /joghurt|yog(h)?urt/], [40, 'Pudding', /pudding/], [37, 'Fettarme Milch', /^ (?=.*milch )(?=.*(fettarm|entrahmt|mager|leicht| 1 | 0 | 5 %))/], [39, 'Vollmilch', /^ (\S+ )?(voll|h ?|kuh|frisch|heu|roh|weide|alpen)?milch /],
    /* Frühstück */
    [69, 'Weizenflocken-Kekse', /weetabix/], [69, 'Special K', /special k/], [55, 'Gezuckerte Cornflakes', /frosties/], [80, 'Cornflakes', /corn ?flakes/], [53, 'Granola', /granola|(knusper|crunchy)\S* ?müsli|müsli.*(knusper|crunchy)|crunchy/], [55, 'Müsli', /müsli/], [82, 'Instant-Haferbrei', /(schmelz|instant)\S* ?(hafer|flocken)|haferflocken.*(instant|löslich)/], [58, 'Porridge', /porridge|haferbrei|overnight|haferschleim/], [59, 'Haferflocken', /hafer ?flocken|hafer .*flocken/],
    /* Beilagen */
    [87, 'Reiscracker', /reis ?(waffel|cracker|kuchen)/], [53, 'Reisnudeln', /reis ?(band)?nudel/], [48, 'Sushi', /sushi| maki | nigiri /], [67, 'Curry mit Reis', /curry.*reis|reis.*curry/], [60, 'Basmatireis', /basmati/], [89, 'Jasminreis', /jasmin/], [64, 'Parboiled Reis', /reis.*parboiled|parboiled.*reis/], [68, 'Naturreis', /(voll ?korn|natur|brauner |ungeschält\S* ) ?reis|reis .*(vollkorn|ungeschält|braun)/], [62, 'Langkornreis', /langkorn/], [73, 'Weißer Reis', / (\S*[^pk])?reis | reis(fleisch|pfanne|salat|gericht)/],
    [30, 'Gerste', /gerste|graupen|rollgerste/], [53, 'Quinoa', /quinoa/], [65, 'Couscous', /couscous/], [64, 'Hirse', /hirse/],
    [28, 'Teigtaschen mit Fleisch', /gyoza|wan ?tan/], [58, 'Ravioli', /ravioli|tortell|maultasche|schlutzkrapfen|kärntner nudel/], [53, 'Lasagne', /lasagne/], [51, 'Instantnudeln', /(instant|minuten|mie) ?nudel|ramen|yum yum/], [55, 'Udon-Nudeln', / udon/], [0, '', /glasnudel|mohnnudel|schupfnudel|dampfnudel|nudelsuppe|brühe|bouillon/], [50, 'Vollkornnudeln', /voll ?korn.*(nudel|pasta|spag|penne|fusilli|teigwaren)|(nudel|pasta|spag|penne|fusilli|teigwaren).*voll ?korn/], [58, 'Glutenfreie Nudeln', /glutenfrei.*(nudel|pasta|spag|penne|fusilli)|(nudel|pasta|spag|penne|fusilli).*glutenfrei/], [35, 'Tomatensoße', /(tomaten|nudel|pasta) ?(soße|sauce)|passata|passierte tomaten/], [49, 'Nudeln', /nudel|pasta |spaghetti|penne|fusilli|mak+aroni|tagliatelle|linguine|farfalle|rigatoni|teigwaren|carbonara|bolognese/],
    [71, 'Süßkartoffel, frittiert', /süß ?kartoffel ?(pommes|fritt)/], [88, 'Süßkartoffel, geröstet', /süß ?kartoffel.*(ofen|gebacken|geröstet)/], [46, 'Süßkartoffel, gekocht', /süß ?kartoffel|batate/], [56, 'Kartoffelchips', /(kartoffel|erdäpfel|paprika|stapel) ?chips|^ chips|pringles/], [63, 'Pommes', /pommes|fritten|pom ?frit/], [84, 'Kartoffelpüree aus der Packung', /(kartoffel|erdäpfel)\S*(püree|brei).*(instant|trocken|fertig)/], [79, 'Kartoffelpüree', /(kartoffel|erdäpfel) ?(püree|brei|stampf)|stampfkartoffel/], [49, 'Kartoffeln, gekocht und gekühlt', /(kartoffel|erdäpfel) ?salat/], [0, '', /(kartoffel|erdäpfel) ?(knödel|kloß|klöße|puffer|suppe|gratin|auflauf|teig|gulasch)|krokette|rösti|gnocchi|knödel|klöße|spätzle|nockerl/], [86, 'Ofenkartoffel', /(ofen|back|folien) ?(kartoffel|erdäpfel)|(kartoffel|erdäpfel).*gebacken/], [73, 'Gekochte Kartoffeln', /kartoffel|erdäpfel/],
    /* Snacks */
    [62, 'Popcorn', /popcorn/], [42, 'Maischips', /tortilla ?chips|nachos|mais ?chips/], [63, 'Käse-Maissnack', /erdnussflips|flips/], [84, 'Salzbrezeln', /salz ?(stange|brezel|brezn|stick)/], [57, 'Kräcker', /cracker|kräcker/], [47, 'Kekse', /keks|cookie/],
    /* Brot und Gebäck */
    [0, '', /bananenbrot|knäcke|zwieback|brotaufstrich|leberkäs|toast hawaii|brot ?(chips|suppe)|semmelbrösel|paniermehl|semmelknödel|burger(?! ?(bun|brötchen|semmel))|döner|kebab|dürüm|hot ?dog/], [49, 'Pumpernickel', /pumpernickel/], [74, 'Weizenvollkornbrot', /vollkorn ?toast|toast.*vollkorn|weizen ?vollkorn ?\S*(brot|bröt|semmel|weck)|graham/], [53, 'Mehrkornbrot', /(mehrkorn|körner|saaten|kürbiskern|sonnenblumen\S*|leinsamen|\S*korn) ?(brot|bröt|semmel|weckerl|weggli|spitz)(?<!vollkornbrot)(?<!vollkornbröt)/], [60, 'Roggenbrot', /roggen ?\S*(brot|bröt|weck)|(voll ?korn|schwarz|bauern) ?\S*(brot|bröt|weck)|brot.*(roggen|vollkorn)/], [67, 'Mischbrot (Mittel aus Weizen und Roggen)', /(misch|grau|haus) ?brot/],
    [68, 'Pita', / pita|fladenbrot/], [71, 'Naan', / naan/], [49, 'Maistortilla', /mais ?tortilla/], [50, 'Tortilla-Wrap', /tortilla|wrap /], [56, 'Croissant', /croissant|kipferl/], [73, 'Weißbrot', /weiß ?brot|toast|baguette|ciabatta|semmel|bröt(chen|li)|weizen ?brot|sandwichbrot|weckerl|laugen|brezel|breze |^ brot |burger ?bun/],
    [52, 'Pizzaboden (je nach Belag 36 bis 80)', /pizza/], [61, 'Pfannkuchen', /pfannkuchen|palatschinke|pancake/], [53, 'Muffin', /muffin/], [56, 'Blätterteig', /blätterteig/], [46, 'Hähnchennuggets', /nuggets/],
    /* Hülsenfrüchte und Nüsse */
    [0, '', /hummus|falafel|suppe|eintopf|chili/], [48, 'Gebackene Bohnen', /baked beans|gebackene bohnen|bohnen.*tomaten/], [28, 'Kichererbsen', /kichererbse/], [32, 'Linsen', / \S*linsen/], [24, 'Kidneybohnen', /kidney|(schwarze|weiße|rote) bohnen|käferbohnen/], [16, 'Sojabohnen', /sojabohne|edamame/], [24, 'Nussmischung', / (\S*(erd|wal|hasel|macadamia|para|pekan)nüss?e?|\S*(erd|wal|hasel)nuss|mandeln?|cashew\S*|nussmischung|studentenfutter|pistazien?) /],
    /* Obst: zuerst alles, was nur nach Obst heißt */
    [0, '', /kuchen|torte|strudel|schnitte|tasche|essig|aufstrich|kompott|chips|sorbet|salat(?!gurke)|kürbiskern|öl |brand/], [42, 'Apfelmus', /apfelmus|apfelmark/], [29, 'Getrocknete Äpfel', /apfel\S* .*getrocknet|getrocknet\S* äpfel/], [36, 'Apfel', / (apfel|äpfel) /], [32, 'Getrocknete Marillen', /(aprikose|marille)\S* .*getrocknet|getrocknet\S* (aprikose|marille)/], [34, 'Marille', /aprikose|marille/], [40, 'Dörrpflaumen', /(dörr|trocken|back) ?(pflaume|zwetschke)|pflaume\S* .*getrocknet/], [51, 'Banane', / banane/], [43, 'Orange', / (orange|mandarine|clementine)/], [43, 'Pfirsich', / (nektarine|pfirsich)/], [33, 'Birne', / birne/], [40, 'Erdbeeren', / erdbeere?n? /], [53, 'Heidelbeeren', /heidelbeer|blaubeer/], [41, 'Kirschen', /kirsche/], [55, 'Rosinen', /rosine|sultanine/], [54, 'Trauben', /traube/], [58, 'Kiwi', / kiwi/], [59, 'Ananas', / ananas/], [51, 'Mango', / mango/], [50, 'Wassermelone', /wassermelone/], [38, 'Papaya', / papaya/], [53, 'Datteln', / dattel/], [58, 'Getrocknete Feigen', /feige\S* .*getrocknet|getrocknet\S* feige/], [62, 'Getrocknete Cranberrys', /cranberr/], [47, 'Grapefruit', /grapefruit/], [61, 'Kaki', / kaki/], [57, 'Litschi', / l[iy]t?s?chi/],
    /* Gemüse */
    [39, 'Karotten', /karotte|möhre/], [36, 'Erbsen', /erbse/], [52, 'Zuckermais', /zuckermais|kukuruz| mais |maiskolben/], [64, 'Kürbis', /kürbis/], [52, 'Pastinake', /pastinake/]
  ];
  const norm = n => ' ' + String(n || '').toLowerCase().replace(/ä/g, 'ä').replace(/ö/g, 'ö').replace(/ü/g, 'ü').replace(/[^a-zäöüß0-9%]+/g, ' ').trim() + ' ', cache = new Map();
  /* Bei „X mit Y“ zählt X. Kennt die Liste X nicht, zählt Y nur, wenn es eine Beilage wie Reis oder Nudeln ist, also nicht die Milch im Kaiserschmarrn */
  const BEI = /^(basmati|jasmin|natur|langkorn|weißer|parboiled).*reis|reisnudeln|nudeln$|kartoffel(n|püree)?(,.*)?$|kartoffeln|^pommes|weißbrot|roggenbrot|mischbrot|mehrkornbrot|couscous|quinoa/i, find = s => T.find(x => x[2].test(s));
  function look(n) { let r = cache.get(n); if (r === undefined) { const s = norm(n), i = s.indexOf(' mit '), a = i > 0 ? s.slice(0, i + 1) : s; let t = T[0][2].test(s) ? null : find(a); if (!t && i > 0 && !T[0][2].test(s)) { t = find(s.slice(i + 4)); if (t && !BEI.test(t[1])) t = null } r = t && t[0] ? { gi: t[0], q: t[1] } : null; cache.set(n, r) } return r }
  const key = n => 'g_' + slug(n || ''), own = n => S.gi[key(n)], on = () => !!S.gi.on;
  /* Ein Eintrag {n, a, c, items?}: gi, gl, q = Quelle, wenig = kaum Kohlenhydrate, teil = Anteil der Kohlenhydrate mit bekanntem GI */
  function of(x) {
    const c = +x.c || 0, o = own(x.n); if (o !== undefined) return { gi: o, gl: o * c / 100, q: 'eigen', teil: 1 };
    if (c < .5 || 100 * c / (x.a || 100) < 1) return { gi: null, gl: 0, wenig: true, teil: 1 };
    if (x.items?.length) { const s = sum(x.items), ic = x.items.reduce((a, y) => a + (+y.c || 0), 0); return { ...s, gl: s.gl == null || !ic ? s.gl : s.gl * c / ic, q: 'zutaten' } }
    const t = look(x.n); if (t) return { gi: t.gi, gl: t.gi * c / 100, q: t.q, teil: 1 };
    return 100 * c / (x.a || 100) < 5 ? { gi: null, gl: 0, wenig: true, teil: 1 } : { gi: null, gl: null, teil: 0 };
  }
  function sum(l) {
    let gl = 0, kn = 0, all = 0; for (const x of l) { const r = of(x), c = +x.c || 0; if (r.wenig) continue; all += c; kn += c * r.teil; gl += r.gl || 0 }
    return all < .5 ? { gi: null, gl: 0, wenig: true, teil: 1 } : kn < .5 ? { gi: null, gl: null, teil: 0 } : { gi: gl / kn * 100, gl, teil: kn / all };
  }
  const R = v => Math.round(v), stufe = v => R(v) <= 55 ? ['niedrig', 'g1'] : R(v) < 70 ? ['mittel', 'g2'] : ['hoch', 'g3'], last = v => R(v) <= 10 ? 'niedrig' : R(v) < 20 ? 'mittel' : 'hoch', punkt = v => el('i', null, 'gp ' + stufe(v)[1]);
  /* Kurz für Listen: „GL 12“, mit ab, wenn etwas unbekannt ist */
  const gl = r => r.gl == null ? 'GL ?' : `GL ${r.teil < .9 ? 'ab ' : ''}${R(r.gl)}`;
  const row = x => on() ? ' · ' + gl(of(x)) : '', pre = x => { if (!on()) return ''; const r = of(x); return ` · GI ${r.gi == null ? r.wenig ? '–' : '?' : R(r.gi)} · ${gl(r)}` };
  /* Zeile unter einer Mahlzeit */
  function meal(l) {
    if (!on()) return null; const r = sum(l), d = el('div', null, 'gz'); if (r.wenig) { d.append('Kaum Kohlenhydrate, GL 0'); return d }
    if (r.gl == null) { d.append('GI und GL unbekannt'); return d } d.append(punkt(r.gi), `GI ${R(r.gi)} (${stufe(r.gi)[0]}) · ${gl(r)}`); if (r.teil < .9) d.append(el('small', `Nur für ${R(r.teil * 100)} % der Kohlenhydrate bekannt`)); return d;
  }
  /* Im Fenster eines Eintrags: Werte, woher sie kommen und ein Feld für einen eigenen GI */
  function detail(x, neu) {
    if (!on()) return []; const r = of(x), z = (a, b) => { const l = el('div', null, 'dl'); l.append(el('span', a), b); return l }, w = el('span'), v = el('span', r.gl == null ? 'unbekannt' : `${R(r.gl)} (${last(r.gl)})`); if (r.teil < .9 && r.gl != null) v.textContent = 'mindestens ' + R(r.gl);
    if (r.gi == null) w.textContent = r.wenig ? 'kaum Kohlenhydrate' : 'unbekannt'; else w.append(punkt(r.gi), `${R(r.gi)} (${stufe(r.gi)[0]})`);
    const out = [z('Glykämischer Index', w), z('Glykämische Last', v)], src = r.q === 'eigen' ? 'Dein eigener GI-Wert.' : r.q === 'zutaten' ? 'Berechnet aus den Zutaten.' : r.q ? `Richtwert für: ${r.q}` : r.wenig ? '' : 'Für dieses Lebensmittel habe ich keinen Messwert.'; if (src) out.push(el('p', src, 'mut'));
    const f = el('form', null, 'gf'), i = el('input'), ok = el('button', 'Merken'); i.type = 'number'; i.min = 0; i.max = 150; i.inputMode = 'numeric'; i.placeholder = 'Eigener GI'; i.setAttribute('aria-label', 'Eigener GI-Wert'); if (r.q === 'eigen') i.value = r.gi; ok.type = 'submit'; f.append(i, ok);
    f.onsubmit = e => { e.preventDefault(); const k = key(x.n), n = i.value.trim(); if (n === '') delete S.gi[k]; else { if (!(+n >= 0 && +n <= 150)) return; S.gi[k] = R(+n) } save('gi', k); neu(); render() }; if (!r.wenig) out.push(f); return out;
  }
  function day(l) {
    let b = $('giDay'); if (!b) { b = el('div'); b.id = 'giDay'; b.className = 'xday'; $('macros').append(b) } if (!on() || !l.length) return b.remove(); const r = sum(l); b.replaceChildren(el('span', $('date').value > today() ? 'Glykämische Last geplant' : 'Glykämische Last'), el('b', r.gl == null ? '?' : (r.teil < .9 ? 'ab ' : '') + R(r.gl)), el('span', r.gi == null ? '' : `Ø GI ${R(r.gi)}`));
  }
  /* ---------- Schalter im Profil ---------- */
  const css = el('style'); css.textContent = `.gp{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:7px}.g1{background:#4fd6a0}.g2{background:#ffc83d}.g3{background:#ff7a6b}.gz{margin-top:7px;color:var(--mut)}.gz small{display:block;margin-top:2px;font-size:.78rem}#macros .xday{grid-column:1/-1;display:flex;align-items:baseline;gap:8px;padding:11px 16px;text-align:left;font-size:.88rem;color:var(--mut)}.xday b{color:var(--fg,#fff);font-size:1.05rem}.xday span:last-child{margin-left:auto}.gf{display:flex;gap:8px;margin:8px 0 12px}.gf input{flex:1;min-width:0;margin:0}.gf button{width:auto}#giInfo p{margin:0 0 8px}#giInfo p:last-child{margin:0}`; document.head.append(css);
  $('fxBtn').insertAdjacentHTML('afterend', `<button type="button" id="giBtn" style="margin-bottom:8px"></button><div class="card" id="giInfo" hidden><p><b>GI:</b> wie stark ein Lebensmittel den Blutzucker bei gleicher Kohlenhydratmenge ansteigen lässt. Bis 55 niedrig, ab 70 hoch.</p><p><b>GL:</b> wie groß die Belastung durch deine Portion ist (GI × Kohlenhydrate ÷ 100). Bis 10 niedrig, ab 20 hoch, pro Lebensmittel.</p><p class="mut">Richtwerte nach Namen, echte Werte schwanken je nach Sorte, Zubereitung und Beilagen. Nicht geeignet, um Insulin zu berechnen. Tipp auf ein Lebensmittel, um einen eigenen GI einzutragen.</p><p class="mut">Quelle: <a href="https://doi.org/10.1093/ajcn/nqab233">Internationale GI-Tabellen 2021</a> und <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2584181/">2008</a>, einzelne Werte aus anderen Tabellen.</p></div>`);
  const btn = () => { $('giBtn').textContent = '🩸 GI und GL anzeigen: ' + (on() ? 'an' : 'aus'); $('giBtn').setAttribute('aria-pressed', on()); $('giInfo').hidden = !on() };
  $('giBtn').onclick = () => { if (on()) delete S.gi.on; else S.gi.on = 1; save('gi', 'on'); btn(); render() }; btn();
  return { on, of, sum, row, pre, meal, detail, day, look, btn };
})();
if (gi.on() || pe.on()) render();
