/* Avocados Gym in 3D: Bühne, Kamera, Training, Wege und Einrichten.
   create(o) → Objekt mit mount(platz), update(o), edit(an), place(id), drop(id), turn(), thumbs(ids), close().
   Positionen in o.gym: {id: {x, z, r}} in cm ab der hinteren linken Ecke, r = Vierteldrehungen, 0 = weggeräumt.
   Bauen: siehe README, Ergebnis ist gym3d.js. */
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { T, V, PI, mat, glow, M, bake, frei } from './bau.js';
import { avocado } from './avo.js';
import { THINGS, build, buildRoom } from './geraete.js';
export { THINGS };
export { figur } from './figur.js';
import { AKT, PAUSE, zieh, haltung } from './tanz.js';
/* Raumgrößen in m. o.max = größte Stufe, die das Level erlaubt (kommt aus zuhause.js), o.size = kleiner gewählt */
export const SIZES = [[5.1, 4.8], [6, 5.4], [6.9, 6], [7.8, 6.9], [9, 7.8], [10.5, 9], [12, 10.5], [14, 12]], stufe = l => [1, 3, 6, 9, 13, 17, 22, 28].findLastIndex(x => l >= x);
const byId = Object.fromEntries(THINGS.map(x => [x.id, x])), ease = t => t * t * (3 - 2 * t), lerp = (a, b, k) => a + (b - a) * k, both = (x, y, z) => [[-x, y, z], [x, y, z]];
/* Übung aus der App → [Gerät, Variante]; mehrere Geräte: das erste, das da ist */
const DO = { bench: 'bank,brust,schraeg druck', incline: 'schraeg druck,incpress,bank', dbbench: 'bank,schraeg druck', fly: 'butter,schraeg flieg,kabel oben,bank', dips: 'turm dips,ringe,bank', skull: 'bank', pushup: 'yoga stuetz', pullup: 'turm klimm,ringe zug,latzug', latpull: 'latzug', sapull: 'kturm zieh,latzug', highrow: 'latzug', row: 'platte rudern,tbar', cablerow: 'kabelrud,latzug', dbrow: 'platte rudern,tbar', tbar: 'tbar,platte rudern', deadlift: 'platte heben', rdl: 'platte heben', shrug: 'platte zucken,hantel seit', squat: 'rack beuge,smith beuge', lunge: 'rack beuge,smith beuge', bulgarian: 'rack beuge,smith beuge', goblet: 'kugel beuge,rack beuge', thrust: 'hip,yoga bruecke', bridge: 'hip,yoga bruecke', legpress: 'presse', legext: 'strecker,presse', legcurl: 'beuger,presse', lyingcurl: 'beuger,presse', adduct: 'addukt,presse', calf: 'waden,presse', hyper: 'hyper,yoga plank', ohp: 'rack druck,smith druck,schulter,hantel druck', dbohp: 'hantel druck,schulter', seatohp: 'schulter,hantel druck', lateral: 'hantel seit', front: 'hantel front', rfly: 'butter,hantel seit', curl: 'hantel curl,scott', hammer: 'hantel curl', recline: 'schraeg curl,hantel curl', pushdown: 'kturm trizeps,kabel trizeps', ohext: 'kturm seil,kabel trizeps', cfly: 'kabel oben,butter', clow: 'kabel unten', facepull: 'kturm face,kabel oben', clat: 'kabel seit', latone: 'kturm seit,kabel seit', ccurl: 'kturm curl,kabel curl,scott', pullthru: 'kugel schwung,kabel unten', kickback: 'kabel unten', ccrunch: 'yoga crunch', crunch: 'yoga crunch', plank: 'yoga plank', legraise: 'turm beine,ringe beine,yoga crunch', airbike: 'rad,lauf', bike: 'rad,lauf', erg: 'rower,lauf', cross: 'cross,lauf', stairs: 'treppe,lauf', treadmill: 'lauf', run: 'lauf', gait: 'lauf', skip: 'lauf', swim: 'rower,lauf', sled: 'lauf', climbers: 'yoga stuetz', hang: 'turm klimm,ringe zug', lsit: 'turm beine,ringe beine', hollow: 'yoga crunch', sideplank: 'yoga plank', wallsit: 'rack beuge', carry: 'hantel seit', ropes: 'boxsack' };
/* Der Name verrät es genauer als die Animation */
const WORT = [[/preacher|scott/i, 'scott'], [/hammer.*(seil|rope|kabel|cable)/i, 'kturm hammer'], [/(trizeps|triceps|pushdown).*(seil|rope)/i, 'kturm seil'], [/(curl).*(kabel|cable)/i, 'kturm curl'], [/smith|multipresse/i, 'smith beuge'], [/tri[zc]eps|french press|skull/i, 'kturm trizeps,kabel trizeps,turm dips,bank'], [/(incline|schr[äa]g).*(machine|maschine|press.*mach)/i, 'incpress'], [/butterfly|pec ?deck|chest fly.*mach/i, 'butter'], [/chest press.*mach|brustpresse|bench press.*machine/i, 'brust'], [/shoulder press.*mach|schulterpresse/i, 'schulter'], [/hip thrust/i, 'hip'], [/r[üu]cken ?strecker|hyperext|back ext/i, 'hyper'], [/crosstrainer|ellipti/i, 'cross'], [/trepp|stair/i, 'treppe'], [/ruderger[äa]t|rudererg|rowing machine/i, 'rower'], [/fahrrad|ergometer|bike|cycling|spinning/i, 'rad'], [/waden|calf/i, 'waden'], [/seated.*row|cable row|kabelrud|rudern.*kabel/i, 'kabelrud']];
/* sonst nach Muskelgruppe, etwa bei eigenen Übungen */
const GRP = { Brust: 'bank,brust,incpress,schraeg druck,butter', 'Rücken': 'latzug,kabelrud,tbar,platte rudern', Beine: 'rack beuge,presse,smith beuge,strecker', Schultern: 'hantel seit,schulter', Arme: 'hantel curl,scott', Bauch: 'yoga crunch,turm beine', Cardio: 'lauf,rad,rower,cross,treppe', 'Ganzkörper': 'kugel schwung,platte heben,rower' };
const NAME = { bank: 'Bankdrücken', rack: 'Kniebeugen', platte: 'Kreuzheben', latzug: 'Latzug', presse: 'Beinpresse', kabel: 'Kabelzug', lauf: 'Laufband', ringe: 'Klimmzüge', boxsack: 'Boxen', klein: 'Bizepscurls', gross: 'Bizepscurls', golden: 'Bizepscurls', kugel: 'Kettlebell Swings', yoga: 'Liegestütze', schraeg: 'Schrägbankdrücken', scott: 'Preacher Curls', brust: 'Brustpresse', incpress: 'Schrägbankpresse', butter: 'Butterfly', schulter: 'Schulterpresse', kabelrud: 'Rudern am Kabel', tbar: 'T-Bar-Rudern', strecker: 'Beinstrecker', beuger: 'Beinbeuger', addukt: 'Adduktoren', waden: 'Wadenheben', hip: 'Hip Thrusts', hyper: 'Rückenstrecker', smith: 'Multipresse', kturm: 'Kabelcurls', turm: 'Klimmzüge', rad: 'Radfahren', rower: 'Rudern', treppe: 'Treppensteigen', cross: 'Crosstrainer' };
const HANTEL = ['golden', 'gross', 'klein'];

export function create(o) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }), cv = r.domElement; r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.08;
  const pm = new T.PMREMGenerator(r), env = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  let sun = null; const lights = (s, big) => { s.environment = env; s.environmentIntensity = .34; s.add(new T.HemisphereLight('#dfe8ff', '#6a5a50', .8)); const k = new T.DirectionalLight('#fff1dc', 2.5); k.position.set(4.5, 8.5, 6.5); if (big) { sun = k; k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 }); k.shadow.radius = 4; k.shadow.bias = -.0005; k.shadow.normalBias = .025 } s.add(k); return k };
  const S = new T.Scene(), cam = new T.PerspectiveCamera(25, 1, .1, 80); lights(S, 1);
  let X = 0, Z = 0, room = null, avo = null, items = {}, pos = {}, keyR = '', keyA = '', host = null, W = 0, H = 0, editing = false, sel = null, dead = false;
  const avoG = new T.Group(); S.add(avoG);

  /* ---------- Aufstellen ---------- */
  const foot = (x, q) => q & 1 ? [x.d, x.w] : [x.w, x.d];
  const hit = (id, p, all = pos) => { const x = byId[id], [w, h] = foot(x, p.r); if (p.x < w * 50 - 1 || p.z < h * 50 - 1 || p.x > X * 100 - w * 50 + 1 || p.z > Z * 100 - h * 50 + 1) return true; if (x.flat) return false; for (const k in all) { const q = all[k], y = byId[k]; if (k === id || !q || y.flat) continue; const o1 = q.r & 1, a = o1 ? y.d : y.w, b = o1 ? y.w : y.d; if (Math.abs(p.x - q.x) < (w + a) * 50 - 3 && Math.abs(p.z - q.z) < (h + b) * 50 - 3) return true } return false };
  /* freier Platz, am liebsten nah am Wunschpunkt */
  function spot(id, all, wx, wz, rs = [0, 1]) { let best = null, bd = 1e9; for (const q of rs) { const [w, h] = foot(byId[id], q); for (let x = Math.ceil(w * 50); x <= X * 100 - w * 50 + .5; x += 15) for (let z = Math.ceil(h * 50); z <= Z * 100 - h * 50 + .5; z += 15) { const p = { x: Math.round(x), z: Math.round(z), r: q }, e = (x - wx) ** 2 + (z - wz) ** 2 + rs.indexOf(q) * 4000; if (e < bd && !hit(id, p, all)) { best = p; bd = e } } } return best }
  function standard() {
    const a = {}, x = X * 100, z = Z * 100, used = () => Object.keys(a).reduce((s, k) => s + (byId[k].flat ? 0 : byId[k].w * byId[k].d), 0), put = (id, wx, wz, rs) => { const b = byId[id]; if (!id || !o.free.has(id) || b.sport && used() + b.w * b.d > X * Z * .52) return; const p = spot(id, a, wx, wz, rs); if (p) a[id] = p }, w = o.wish || [];
    put(HANTEL.find(h => o.free.has(h) && (w.includes(h) || !w.some(q => HANTEL.includes(q)))) || HANTEL.find(h => o.free.has(h)), x * .3, 0, [0]); put('bank', x * .56, z * .5, [0]); put('rack', x, 0, [0]); put('latzug', 0, z * .22, [1]); put('platte', x * .5, z, [0]); put('presse', 0, z, [1, 0]); put('lauf', x, z, [0]); put('yoga', x * .45, z, [1, 0]); put('ringe', x, z * .5, [1, 0]); put('boxsack', x, z * .7, [0]); put('kabel', x * .6, z, [0]); put('kugel', x * .4, z * .3, [0, 1]); for (const id of ['schraeg', 'scott', 'kturm', 'incpress', 'butter', 'kabelrud', 'strecker', 'beuger', 'rad', 'brust', 'schulter', 'tbar', 'turm', 'hip', 'waden', 'addukt', 'hyper', 'smith', 'rower', 'cross', 'treppe']) put(id, x * .6, z * .4, [0]);
    for (const [id, wx, wz] of [['kaktus', 0, 0], ['topf', 0, 0], ['palme', 0, 0], ['rot', x * .56, z * .55], ['welle', x * .56, z * .55], ['kern', x * .56, z * .6], ['kroete', x * .3, z], ['katze', x * .3, z], ['hund', x * .3, z], ['papagei', 0, z * .5], ['shaker', x * .8, z * .5], ['radio', x * .8, z * .5], ['eisbad', x, z * .5]]) if (w.includes(id)) put(id, wx, wz, id === 'papagei' || id === 'eisbad' ? [1, 0] : [0]); return a;
  }
  /* Alles in Reihen: Hohes nach hinten, Niedriges nach vorne. null, wenn es nicht passt */
  const HOCH = ['spind', 'automat', 'golden', 'gross', 'klein', 'smith', 'rack', 'kabel', 'turm', 'ringe', 'latzug', 'kturm', 'boxsack', 'treppe', 'butter', 'brust', 'waden'], hoch = i => { const k = HOCH.indexOf(i); return k < 0 ? 99 : k };
  function reihen(ids) {
    const l = ids.filter(i => !byId[i].flat).sort((a, b) => hoch(a) - hoch(b) || byId[b].sport - byId[a].sport || byId[b].d - byId[a].d), fl = ids.filter(i => byId[i].flat);
    for (const gap of [.45, .3, .15, .04]) { const R = [[]]; let w = gap; for (const id of l) { const b = byId[id].w + gap; if (w + b > X && R.at(-1).length) { R.push([]); w = gap } R.at(-1).push(id); w += b } const D = R.map(r => Math.max(0, ...r.map(i => byId[i].d))), sum = D.reduce((a, b) => a + b, 0); if (sum + gap * (R.length - 1) > Z || R.some(r => r.reduce((a, i) => a + byId[i].w, 0) > X)) continue;
      const a = {}, gz = R.length > 1 ? Math.min(1, (Z - sum) / R.length) : 0; let z = 0; R.forEach((r, n) => { const W = r.reduce((a, i) => a + byId[i].w, 0), gx = (X - W) / (r.length + (r.length > 1 ? 0 : 1)); let x = r.length > 1 ? gx / 2 : gx; for (const id of r) { const b = byId[id]; a[id] = { x: Math.round((x + b.w / 2) * 100), z: Math.round((z + (n ? D[n] / 2 : b.d / 2)) * 100), r: 0 }; x += b.w + gx } z += D[n] + gz }); for (const id of fl) { const q = spot(id, a, X * 50, Z * 62, [0, 1]); if (q) a[id] = q } return a }
    return stopf(l.concat(fl));
  }
  const stopf = l => { const a = {}; for (const id of [...l].sort((a, b) => byId[b].w * byId[b].d - byId[a].w * byId[a].d)) { const q = spot(id, a, 0, 0, [0, 1]); if (!q) return null; a[id] = q } return a };
  /* gewünschte Plätze übernehmen; was nicht passt, rückt an die nächste freie Stelle. Rückgabe: was keinen Platz hat */
  function setzen(raw) { const a = {}, weg = []; for (const id in raw) if (raw[id] && byId[id]) { const p = { x: +raw[id].x || 0, z: +raw[id].z || 0, r: (+raw[id].r || 0) & 3 }; if (!hit(id, p, a)) a[id] = p; else { const q = spot(id, a, p.x, p.z, [p.r, p.r ^ 1]); q ? a[id] = q : weg.push(id) } } return [a, weg] }
  const gr = () => Math.min(SIZES.length - 1, o.max ?? stufe(o.level)), idx = () => Math.min(o.size ?? gr(), gr()), eigen = () => o.gym && Object.keys(o.gym).length > 0;
  const world = p => [p.x / 100 - X / 2, p.z / 100 - Z / 2];
  function sync() {
    for (const id in items) if (!pos[id]) { S.remove(items[id].g); frei(items[id].g); delete items[id] }
    for (const id in pos) { if (!pos[id]) continue; const it = items[id] ||= (q => { q.g.userData.id = id; S.add(q.g); return q })(build(byId[id], avo)); const [x, z] = world(pos[id]); it.g.position.set(x, 0, z); it.g.rotation.y = pos[id].r * PI / 2 }
  }

  /* ---------- Kamera ---------- */
  let az = .64, el = .47, zoom = 1, zoomT = 1, weit = 20, voll = false; const grund = () => Math.max(1, X / 7.9); const foc = V(0, .8, 0), mid = V();
  function aim() {
    const dir = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), pts = []; for (const x of [-1, 1]) for (const z of [-1, 1]) { pts.push(V(x * X / 2, -.1, z * Z / 2)); if (x < 0 || z < 0) pts.push(V(x * X / 2, 2.5, z * Z / 2)) }
    /* Abstand, bei dem der ganze Raum ins Bild passt */
    mid.set(0, .75, 0); let lo = 4, hi = 60; const q = V(), look = (c, d) => { cam.position.copy(c).addScaledVector(dir, d); cam.lookAt(c); cam.updateMatrixWorld() }, fit = d => { look(mid, d); let y0 = 9, y1 = -9, ok = true; for (const p of pts) { q.copy(p).project(cam); ok &&= Math.abs(q.x) < .985; y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y) } return ok && y1 - y0 < 1.94 };
    for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; fit(m) ? hi = m : lo = m }
    const k = Math.min(1, (zoom - 1) / .7), c = mid.clone().lerp(foc, k); look(c, weit = hi / zoom);
  }

  /* ---------- Training ---------- */
  const STAND = { p: [0, .44, 0], hands: both(.44, .34, .1), feet: both(.17, -.44, 0), elbow: [.8, -.8, -.4], knee: [.2, 0, 1], face: 'froh', sy: .6, toe: .25 };
  const me = { x: 0, z: .6, h: .6, mode: 'geh', t: 0, item: null, v: null, path: [], from: null }; let job = -1, want = null, now = 0;
  const jobs = () => { const L = []; for (const j of o.jobs || []) for (const s of [...WORT.filter(w => w[0].test(j.voll || j.name || '')).flatMap(w => w[1].split(',')), ...(DO[j.id] || DO[j.a] || '').split(','), ...(GRP[j.m] || '').split(',')]) { let [id, v] = s.split(' '); if (id === 'hantel') id = HANTEL.find(h => pos[h]); if (id && pos[id]) { L.push({ id, v, name: j.name, kg: j.kg ?? null, r: j.r }); break } } const da = new Set(L.map(q => q.id)); for (const x of THINGS) if ((o.frei || da.size < 3) && x.sport && pos[x.id] && !da.has(x.id)) { da.add(x.id); L.push({ id: x.id, name: NAME[x.id] }) } return L };
  /* Außerhalb vom Training: jedes Gerät einmal in zufälliger Reihenfolge, dann neu mischen. Bei mehreren Übungen am selben Gerät eine andere als zuletzt */
  let beutel = [], fest = null; const vorher = {}; function mischen(L) {
    const da = [...new Set(L.map(q => q.id))]; beutel = beutel.filter(i => da.includes(i)); if (!beutel.length) { beutel = da.map(i => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]); for (const x of mischen.zwei || []) if (beutel.length > 2 && beutel.includes(x)) { beutel.splice(beutel.indexOf(x), 1); beutel.push(x) } }
    const id = beutel.shift(), l = L.filter(q => q.id === id), m = l.filter(q => q.name !== vorher[id]), j = (m.length ? m : l)[Math.floor(Math.random() * (m.length || l.length))]; vorher[id] = j.name; mischen.zwei = [...(mischen.zwei || []), id].slice(-2); return j }
  const spotOf = id => { const g = items[id].g, s = items[id].stand, a = V(s[0], 0, s[1]).applyAxisAngle(V(0, 1, 0), g.rotation.y).add(g.position); return [Math.min(X / 2 - .3, Math.max(-X / 2 + .3, a.x)), Math.min(Z / 2 - .3, Math.max(-Z / 2 + .3, a.z))] };
  /* Halde: kleinster Wert zuerst */
  const push = (Q, x) => { let i = Q.push(x) - 1; while (i) { const p = i - 1 >> 1; if (Q[p][0] <= x[0]) break; Q[i] = Q[p]; i = p } Q[i] = x }, pop = Q => { const top = Q[0], x = Q.pop(), n = Q.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && Q[c + 1][0] < Q[c][0]) c++; if (Q[c][0] >= x[0]) break; Q[i] = Q[c]; i = c } Q[i] = x } return top };
  /* Weg um die Geräte herum: Felder von 20 cm, durch ein Gerät zu gehen ist erlaubt, aber teuer */
  function route(ax, az_, bx, bz) {
    const c = .2, nx = Math.round(X / c), nz = Math.round(Z / c), n = nx * nz, cost = new Float32Array(n).fill(1), D = new Float64Array(n).fill(1e9), P = new Int32Array(n).fill(-1), cell = (x, z) => Math.min(nx - 1, Math.max(0, Math.floor((x + X / 2) / c))) + nx * Math.min(nz - 1, Math.max(0, Math.floor((z + Z / 2) / c)));
    for (const id in pos) if (pos[id] && !byId[id].flat) { const [w, h] = foot(byId[id], pos[id].r), [x, z] = world(pos[id]); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const px = (i + .5) * c - X / 2, pz = (j + .5) * c - Z / 2; if (Math.abs(px - x) < w / 2 + .12 && Math.abs(pz - z) < h / 2 + .12) cost[i + nx * j] = 14 } }
    const s = cell(ax, az_), e = cell(bx, bz), Q = [[0, s]]; D[s] = 0; while (Q.length) { const [d, u] = pop(Q); if (u === e) break; if (d > D[u]) continue; const ux = u % nx, uz = (u - ux) / nx; for (let dx = -1; dx < 2; dx++) for (let dz = -1; dz < 2; dz++) { const x = ux + dx, z = uz + dz; if ((!dx && !dz) || x < 0 || z < 0 || x >= nx || z >= nz) continue; const v = x + nx * z, k = d + cost[v] * (dx && dz ? 1.414 : 1); if (k < D[v]) { D[v] = k; P[v] = u; push(Q, [k, v]) } } }
    let L = [[bx, bz]]; for (let u = P[e]; u !== -1 && u !== s; u = P[u]) L.unshift([(u % nx + .5) * c - X / 2, (Math.floor(u / nx) + .5) * c - Z / 2]); L.unshift([ax, az_]);
    const line = (a, b) => { const k = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .1); for (let i = 1; i < k; i++) if (cost[cell(lerp(a[0], b[0], i / k), lerp(a[1], b[1], i / k))] > 1) return false; return true }, R = [L[0]]; for (let i = 0; i < L.length - 1;) { let j = L.length - 1; while (j > i + 1 && !line(L[i], L[j])) j--; R.push(L[j]); i = j } return R.slice(1);
  }
  const say = j => o.onJob?.(j?.name || '', j?.kg, j?.r);
  /* Gerät mit dem Gewicht aus dem Training neu beladen */
  const beladen = j => { const it = items[j.id], kg = j.kg > 0 ? j.kg : null; if (!it || it.kg === kg) return; S.remove(it.g); frei(it.g); const n = items[j.id] = build(byId[j.id], avo, kg); n.g.userData.id = j.id; n.g.position.copy(it.g.position); n.g.rotation.copy(it.g.rotation); S.add(n.g) };
  function next(id) {
    const L = jobs(); if (me.item) items[me.item]?.home?.(); me.item = null; me.t = 0; me.mode = 'geh'; if (!L.length) { me.path = []; me.goal = null; return say() }
    let j = id && (L.find(q => q.id === id) || { id, name: NAME[id] }); if (!j && o.frei) j = mischen(L); if (!j) { job = (job + 1) % L.length; j = L[job] } beladen(j); me.goal = j; me.path = route(me.x, me.z, ...spotOf(j.id));
  }
  const E = new T.Euler(0, 0, 0, 'YXZ');
  const poseOf = (it, u, t) => { const x = it.ex[me.v] || Object.values(it.ex)[0], q = x.f(u, t, avo); it.g.updateMatrixWorld(); q.P = V(...q.p).applyMatrix4(it.g.matrixWorld); q.Q = it.g.quaternion.clone().multiply(new T.Quaternion().setFromEuler(E.set(q.rx || 0, q.ry || 0, 0))); return q };
  const ground = (x, z, h, q = STAND) => ({ ...q, P: V(x, q.p[1], z), Q: new T.Quaternion().setFromEuler(E.set(q.rx || 0, h, 0)) });
  const blend = (a, b, k) => { const n = (q, i, j) => q[i][j], arr = f => [0, 1].map(i => [0, 1, 2].map(j => lerp(n(a[f], i, j), n(b[f], i, j), k))), one = (f, d) => lerp(a[f] ?? d, b[f] ?? d, k), tri = (f, d) => [0, 1, 2].map(j => lerp((a[f] || d)[j], (b[f] || d)[j], k)); return { P: a.P.clone().lerp(b.P, k), Q: a.Q.clone().slerp(b.Q, k), hands: arr('hands'), feet: arr('feet'), elbow: tri('elbow', [1, -.6, -.2]), knee: tri('knee', [.3, .2, 1]), sy: one('sy', .6), footR: one('footR', 0), toe: one('toe', .22), face: k < .5 ? a.face : b.face, lie: k > .5 ? b.lie : a.lie } };
  const gait = t => { const w = t * 8, k = i => { const a = w + i * PI; return [(i ? 1 : -1) * .16, -.44 + Math.max(0, -Math.sin(a)) * .13, Math.cos(a) * .17] }; return { p: [0, .44 + Math.abs(Math.sin(w)) * .03, 0], rx: .05, hands: [[-.44, .34 + .02, .12 - Math.cos(w) * .2], [.44, .36, .12 + Math.cos(w) * .2]], feet: [k(0), k(1)], elbow: [.7, -.7, -.7], knee: [.1, .2, 1], fr: [Math.max(0, -Math.sin(w)) * .5, Math.max(0, Math.sin(w)) * .5], face: 'froh', sy: .6, toe: .06 } };
  const show = q => { avo.root.position.copy(q.P); avo.root.quaternion.copy(q.Q); avo.set(q) };
  /* Pause: eine Bewegung nach der anderen, h = Blickrichtung */
  let pz = null; const pause = (x, z, h) => { if (!pz || now > pz.bis || now < pz.ab) pz = { n: zieh(PAUSE), ab: now, vor: pz?.q || null, q: null, bis: 0 }; if (!pz.bis) pz.bis = now + AKT[pz.n][0] + .9; const u = Math.min(1, (now - pz.ab) / AKT[pz.n][0]), q = u < 1 ? haltung(pz.n, u) : { ...STAND, p: [0, .44 + Math.sin(now * 2) * .006, 0] }, c = Math.cos(h), s = Math.sin(h), w = { ...q, fr: q.fr || [0, 0], P: V(x + (q.p[0] || 0) * c + (q.p[2] || 0) * s, q.p[1], z - (q.p[0] || 0) * s + (q.p[2] || 0) * c), Q: new T.Quaternion().setFromEuler(E.set(q.rx || 0, h + (q.rot || 0), q.rz || 0)) }; const r = pz.ist ? { ...blend(pz.ist, w, .45), fr: w.fr, face: w.face } : w; pz.ist = r; return r };
  function act(dt) {
    me.t += dt; if (editing) return show(pause(me.x, me.z, az));
    if (want) { const w = want; want = null; if (me.mode !== 'tu' || me.item !== w) { next(w) } }
    /* Nach der Übung kurz verschnaufen, zum Zuschauer gedreht */
    if (me.mode === 'ruh') { let d = az - me.h; d = Math.atan2(Math.sin(d), Math.cos(d)); me.h += d * Math.min(1, dt * 5); if (pz && now > pz.bis - .5) { pz = null; next(); return show(ground(me.x, me.z, me.h)) } return show(pause(me.x, me.z, me.h)) }
    if (me.mode === 'geh') {
      if (!me.goal) { if (me.t > 1.5) next(); return show(pause(me.x, me.z, me.h)) } if (!items[me.goal.id]) return next();
      let s = dt * 1.35; while (s > 0 && me.path.length) { const [x, z] = me.path[0], d = Math.hypot(x - me.x, z - me.z); if (d > .02) { let dh = Math.atan2(x - me.x, z - me.z) - me.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); me.h += dh * Math.min(1, dt * 9) } if (d <= s) { me.x = x; me.z = z; me.path.shift(); s -= d } else { me.x += (x - me.x) / d * s; me.z += (z - me.z) / d * s; s = 0 } }
      if (me.path.length) return show(ground(me.x, me.z, me.h, gait(now))); me.item = me.goal.id; me.v = me.goal.v; me.mode = 'auf'; me.t = 0; me.from = ground(me.x, me.z, me.h); say(me.goal);
    }
    const it = items[me.item]; if (!it) return next(); const x = it.ex[me.v] || Object.values(it.ex)[0], long = x.lauf ? 13 : Math.max(5, Math.round(14 / x.T)) * x.T;
    if (me.mode === 'auf') { const k = Math.min(1, me.t / .7), q = blend(me.from, poseOf(it, 0, 0), ease(k)); if (k < .5 && !x.lauf) { it.home(); if (HANTEL.includes(me.item) || me.item === 'kugel') poseOf(it, 0, 0) } q.P.y += Math.sin(k * PI) * .22; show(q); if (k === 1) { me.mode = 'tu'; me.t = 0 } return }
    if (me.mode === 'tu') { if (me.t >= long) { me.mode = 'ab'; me.from = poseOf(it, 0, 0); me.t = 0; it.home(); } else return show(poseOf(it, (1 - Math.cos(me.t * 2 * PI / x.T)) / 2, me.t)) }
    if (me.mode === 'ab') { const [a, b] = spotOf(me.item), k = Math.min(1, me.t / .6), q = blend(me.from, ground(a, b, me.h), ease(k)); q.P.y += Math.sin(k * PI) * .2; show(q); if (k === 1) { me.x = a; me.z = b; if (Math.random() < .7) { me.mode = 'ruh'; me.t = 0; pz = null } else next() } return }
  }

  /* ---------- Einrichten ---------- */
  const mark = new T.Mesh(new T.PlaneGeometry(1, 1), glow('#4fe3a0', { transparent: true, opacity: .42, depthWrite: false })); mark.rotation.x = -PI / 2; mark.position.y = .034; mark.visible = false; S.add(mark); let grid = null;
  function lines() { if (grid) { S.remove(grid); grid.geometry.dispose() } const p = []; for (let x = 0; x <= X + .01; x += .5) p.push(V(x - X / 2, .008, -Z / 2), V(x - X / 2, .008, Z / 2)); for (let z = 0; z <= Z + .01; z += .5) p.push(V(-X / 2, .008, z - Z / 2), V(X / 2, .008, z - Z / 2)); grid = new T.LineSegments(new T.BufferGeometry().setFromPoints(p), new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .22 })); grid.visible = editing; S.add(grid) }
  const saved = () => { const g = {}; for (const x of THINGS) if (pos[x.id]) g[x.id] = pos[x.id]; else if (o.gym?.[x.id] !== undefined) g[x.id] = 0; o.gym = g; o.onChange?.(g) };
  function pickItem(id) { sel = id && pos[id] ? id : null; o.onSelect?.(sel); paint() }
  function paint() { const p = sel && pos[sel]; mark.visible = editing && !!p; if (!p) return; const [w, h] = foot(byId[sel], p.r), [x, z] = world(p), bad = hit(sel, p); mark.scale.set(w + .06, h + .06, 1); mark.position.x = x; mark.position.z = z; mark.material.color.set(bad ? '#ff5c5c' : '#4fe3a0'); const it = items[sel]; it.g.position.set(x, drag ? .1 : 0, z); it.g.rotation.y = p.r * PI / 2; foc.set(x, .7, z); dirty = true }

  /* ---------- Finger ---------- */
  const ray = new T.Raycaster(), P2 = new T.Vector2(), flat = new T.Plane(V(0, 1, 0), 0), at = e => { const b = cv.getBoundingClientRect(); P2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(P2, cam) }, onFloor = () => ray.ray.intersectPlane(flat, V());
  const what = () => { const h = ray.intersectObjects([...Object.values(items).map(i => i.g), ...editing ? [] : [avoG]], true).filter(q => q.object.visible)[0]; if (!h) return null; for (let q = h.object; q; q = q.parent) { if (q === avoG) return 'avo'; if (q.userData.id) return q.userData.id } return null };
  const F = new Map(); let frei_ = 0, drag = null, moved = 0, pinch = 0, dirty = true;
  cv.addEventListener('pointerdown', e => { F.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId) } catch {} moved = 0; if (F.size === 2) { const [a, b] = [...F.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); if (drag) release(); return } if (!editing) return; at(e); let id = what(); const f = onFloor(); if (id === 'avo') id = null; if (!id && f && sel) { const p = pos[sel], [w, h] = foot(byId[sel], p.r), [x, z] = world(p); if (Math.abs(f.x - x) < w / 2 && Math.abs(f.z - z) < h / 2) id = sel } if (id && f) { if (id !== sel) pickItem(id); const [x, z] = world(pos[id]); drag = { id, dx: x - f.x, dz: z - f.z, ok: { ...pos[id] } } } });
  cv.addEventListener('pointermove', e => { const p = F.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy); dirty = true;
    if (F.size === 2) { const [a, b] = [...F.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoomT = zoom = Math.min(4.5, Math.max(1, zoom * d / pinch)); pinch = d; if (voll) schieb(dx / 2, dy / 2); return }
    if (drag) { if (moved < 6) return; at(e); const f = onFloor(); if (!f) return; const q = pos[drag.id], [w, h] = foot(byId[drag.id], q.r), cl = (v, a, b) => Math.round(Math.min(b, Math.max(a, v)) / 5) * 5; q.x = cl((f.x + drag.dx + X / 2) * 100, w * 50, X * 100 - w * 50); q.z = cl((f.z + drag.dz + Z / 2) * 100, h * 50, Z * 100 - h * 50); if (!hit(drag.id, q)) drag.ok = { ...q }; const keep = foc.clone(); paint(); foc.copy(keep); return }
    az = Math.min(1.42, Math.max(.12, az - dx * .008)); if (voll) el = Math.min(1.25, Math.max(.22, el + dy * .006)) });
  /* Blick verschieben, der Boden folgt dem Finger */
  const schieb = (dx, dy) => { const k = weit * .443 / (H || 1), a = dy * k / Math.max(.35, Math.sin(el)); foc.x = Math.min(X / 2, Math.max(-X / 2, foc.x - dx * k * Math.cos(az) - a * Math.sin(az))); foc.z = Math.min(Z / 2, Math.max(-Z / 2, foc.z + dx * k * Math.sin(az) - a * Math.cos(az))); frei_ = 1; dirty = true };
  const release = () => { if (!drag) return; const d = drag; drag = null; if (hit(d.id, pos[d.id])) { const p = pos[d.id], n = spot(d.id, pos, p.x, p.z, [p.r]); pos[d.id] = n && Math.hypot(n.x - p.x, n.z - p.z) < 100 ? n : d.ok; navigator.vibrate?.(40) } paint(); saved() };
  const end = e => { if (!F.delete(e.pointerId)) return; pinch = 0; if (drag) return release(); if (e.type === 'pointerup' && moved < 8) { at(e); const id = what(); if (editing) { if (!id || id === 'avo') pickItem(null) } else if (id === 'avo') { const q = avo.root.position.clone().setY(avo.root.position.y + .95).project(cam); o.onAvo?.((q.x + 1) / 2 * W, (1 - q.y) / 2 * H) } else if (id && byId[id].sport) want = id } };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('wheel', e => { if (!voll) return; e.preventDefault(); zoomT = Math.min(4.5, Math.max(1, zoomT * (e.deltaY < 0 ? 1.12 : .89))) }, { passive: false });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; o.onLost?.() });

  /* ---------- Bild für Bild, höchstens 30 je Sekunde und nur wenn man es sieht ---------- */
  let seen = true, last = 0, raf = 0; const io = window.IntersectionObserver && new IntersectionObserver(l => { seen = l.at(-1).isIntersecting; wake() }); io?.observe(cv);
  function draw() { aim(); r.render(S, cam) }
  let ruht = false; const live = () => !dead && !ruht && host?.isConnected && seen && !document.hidden && cv.offsetParent !== null;
  function frame(t) {
    raf = 0; if (!live()) { last = 0; return } raf = requestAnimationFrame(frame); if (last && t - last < 30) return; const dt = last ? Math.min(.1, (t - last) / 1000) : .033; last = t; const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; if (w !== W || h !== H) { W = w; H = h; r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true }
    if (o.calm && !dirty && Math.abs(zoom - zoomT) < .002) return; dirty = false; const step = o.calm ? 0 : dt; now += step;
    if (o.calm && !editing) { const l = jobs(), j = fest && l.find(q => q.id === fest.id && q.name === fest.name) || (fest = o.frei && l.length ? mischen(l) : l[0]); if (j && items[j.id]) { if (me.item !== j.id || items[j.id].kg !== (j.kg > 0 ? j.kg : null)) { beladen(j); me.item = j.id; me.v = j.v; say(j) } show(poseOf(items[j.id], .6, .8)) } else show(ground(me.x, me.z, me.h)) } else act(step);
    if (step) { avo.tick(now); room.tick(now); for (const id in items) items[id].tick(now) } zoom += (zoomT - zoom) * Math.min(1, dt * 7); if (!editing && !frei_) foc.lerp(V(avo.root.position.x, .8, avo.root.position.z), Math.min(1, dt * 3)); draw();
  }
  const wake = () => { dirty = true; if (!raf && live()) raf = requestAnimationFrame(frame) }; document.addEventListener('visibilitychange', wake);

  function update(n) {
    o = { ...o, ...n }; const s = SIZES[idx()], kR = JSON.stringify([s, o.room, o.view]), kA = [...o.on].sort().join();
    const grew = X !== s[0] || Z !== s[1]; X = s[0]; Z = s[1]; if (grew) { const q = Math.max(1, X / 7.8), c = sun.shadow.camera; sun.position.set(4.5, 8.5, 6.5).multiplyScalar(q); Object.assign(c, { left: -6 * q, right: 6 * q, top: 6 * q, bottom: -6 * q, far: 25 * q }); c.updateProjectionMatrix(); zoomT = voll ? 1 : grund(); foc.set(0, .8, 0) } if (kR !== keyR) { if (room) { S.remove(room.g); frei(room.g) } room = buildRoom(X, Z, o.room, o.view); S.add(room.g); keyR = kR; if (grew) lines() }
    if (kA !== keyA) { if (avo) { avoG.remove(avo.root); frei(avo.root) } avo = avocado(o.on); avoG.add(avo.root); keyA = kA; for (const id in items) if (byId[id].sport) { S.remove(items[id].g); frei(items[id].g); delete items[id] } avo.set(STAND) }
    /* gespeicherte Plätze, was nicht (mehr) passt, rückt an die nächste freie Stelle */
    pos = eigen() ? setzen(o.gym)[0] : standard();
    sync(); if (me.goal && !pos[me.goal.id] || me.item && !pos[me.item]) { me.item = null; me.goal = null; me.mode = 'geh'; me.path = []; me.t = 9 } me.x = Math.min(X / 2 - .3, Math.max(-X / 2 + .3, me.x)); me.z = Math.min(Z / 2 - .3, Math.max(-Z / 2 + .3, me.z)); job = -1; if (sel && !pos[sel]) pickItem(null); wake();
  }
  const api = {
    el: cv, update, wake,
    mount(h, full) { host = h; W = 0; voll = !!full; frei_ = 0; zoomT = voll ? 1 : grund(); el = voll ? .8 : .47; h.prepend(cv); cv.style.cssText = `display:block;width:100%;height:100%;touch-action:${full ? 'none' : 'pan-y'};outline:none`; wake() },
    edit(on) { editing = on; if (me.item) items[me.item]?.home?.(); if (on && me.item) [me.x, me.z] = spotOf(me.item); me.item = null; me.goal = null; me.mode = 'geh'; me.path = []; me.t = 0; zoomT = 1; if (!on) { for (const id in items) items[id].g.position.y = 0 } grid.visible = on; if (on) { const p = freeSpot(); if (p) [me.x, me.z] = p } pickItem(null); wake() },
    has: id => !!pos[id], count: () => Object.values(pos).filter(Boolean).length,
    /* 1 = hingestellt, 2 = dafür ist der Raum gewachsen, 0 = kein Platz */
    place(id) { let n = 1; if (!pos[id]) { const [cx, cz] = zoom > 1.4 ? [(foc.x + X / 2) * 100, (foc.z + Z / 2) * 100] : [X * 55, Z * 55]; let p = spot(id, pos, cx, cz, [0, 1]); while (!p && idx() < gr()) { api.grow(1); n = 2; p = spot(id, pos, X * 55, Z * 55, [0, 1]) } if (!p) return 0; pos[id] = p; sync(); saved() } pickItem(id); return n },
    /* Raum eine Stufe größer oder kleiner. false, wenn dann etwas keinen Platz mehr hat */
    grow(d) { const i = idx() + d; if (i < 0 || i > gr()) return false; if (d < 0) { const a = [X, Z]; [X, Z] = SIZES[i]; const all = { ...pos }; let [p, weg] = setzen(all); if (weg.length) { p = stopf(Object.keys(all).filter(k => all[k])); if (!p) { [X, Z] = a; return false } } [X, Z] = a; if (eigen()) o.gym = { ...o.gym, ...p } } update({ size: i }); pickItem(null); o.onSize?.(i); if (eigen()) saved(); return true },
    /* anhalten, solange ein Fenster davor ist */
    halt(v) { ruht = v; if (!v) wake() },
    get stufe() { return idx() }, get max() { return gr() },
    tidy() { const p = reihen(Object.keys(pos).filter(k => pos[k])); if (!p) return false; pos = p; sync(); pickItem(null); saved(); return true },
    drop(id = sel) { if (!id) return; delete pos[id]; (o.gym ||= {})[id] = 0; sync(); pickItem(null); saved() },
    pick: pickItem,
    turn() { if (!sel) return; const p = pos[sel]; for (let k = 1; k < 4; k++) { const q = { ...p, r: (p.r + k) & 3 }, [w, h] = foot(byId[sel], q.r); q.x = Math.min(X * 100 - w * 50, Math.max(w * 50, q.x)); q.z = Math.min(Z * 100 - h * 50, Math.max(h * 50, q.z)); if (!hit(sel, q)) { pos[sel] = q; break } const n = spot(sel, pos, q.x, q.z, [q.r]); if (n && Math.hypot(n.x - q.x, n.z - q.z) < 90) { pos[sel] = n; break } } paint(); saved() },
    zoom(v) { frei_ = 0; zoomT = v ?? (zoomT > 1.2 ? 1 : Math.max(2, grund() * 1.3)); wake(); return zoomT }, get zoomed() { return zoomT > 1.2 }, go: id => { want = id; wake() }, get sel() { return sel }, get pos() { return pos }, get size() { return [X, Z] }, say: () => me.item && me.goal?.name,
    /* kleine Bilder für die Auswahl */
    thumbs(ids, px = 132) {
      const s = new T.Scene(), c = new T.PerspectiveCamera(28, 1, .05, 60), out = {}, k = document.createElement('canvas'); k.width = k.height = px; const x = k.getContext('2d'), ratio = r.getPixelRatio(); lights(s); r.setPixelRatio(1); r.setSize(px, px, false); r.shadowMap.enabled = false;
      for (const id of ids) { const it = build(byId[id], avo); s.add(it.g); const b = new T.Box3().setFromObject(it.g), m = b.getCenter(V()), d = b.getSize(V()).length() / 2 / Math.sin(.245); c.position.copy(m).add(V(.62, .5, .95).normalize().multiplyScalar(d)); c.lookAt(m); r.render(s, c); x.clearRect(0, 0, px, px); x.drawImage(cv, 0, 0); out[id] = k.toDataURL('image/png'); s.remove(it.g); frei(it.g) }
      r.shadowMap.enabled = true; r.setPixelRatio(ratio); W = 0; if (host && host.clientWidth) { W = host.clientWidth; H = host.clientHeight; r.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); draw() } wake(); return out;
    },
    /* nur für Tests */
    test: { focus(x, y, z) { foc.set(x, y, z) }, kg(id, kg) { beladen({ id, kg }) }, pose(id, v, u, t = .8) { me.item = id; me.v = v; show(poseOf(items[id], u, t)); foc.set(items[id].g.position.x, .85, items[id].g.position.z); draw() }, cam(a, e, z) { az = a; el = e; zoom = zoomT = z }, stop() { cancelAnimationFrame(raf); raf = 1e9 }, ex: id => Object.keys(items[id].ex), run(s) { for (let i = 0; i < s * 30; i++) { now += 1 / 30; act(1 / 30) } return [me.mode, me.item, me.goal?.name] }, info: r.info, draw, avo: () => avo, items, S }
  };
  function freeSpot() { let b = null, bd = 1e9; for (let x = -X / 2 + .4; x < X / 2 - .3; x += .2) for (let z = -Z / 2 + .4; z < Z / 2 - .3; z += .2) if (!Object.entries(pos).some(([id, p]) => { if (!p || byId[id].flat) return false; const [w, h] = foot(byId[id], p.r), [a, c] = world(p); return Math.abs(a - x) < w / 2 + .3 && Math.abs(c - z) < h / 2 + .3 })) { const d = (x - X * .1) ** 2 + (z - Z * .25) ** 2; if (d < bd) { bd = d; b = [x, z] } } return b }
  update({}); return api;
}
