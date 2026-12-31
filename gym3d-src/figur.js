/* Die Avocado groß auf einem Podest, für das Fenster beim Umziehen. Eigenes Bild neben dem Gym.
   Bewegungen stehen in tanz.js. Finger: ziehen dreht, antippen macht etwas.
   figur(platz, ruhig) → { wear(teile, was), start(), stop(), turn(rad) }, was = {id, g} oder 'aus' */
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { T, V, PI, mat, glow, add, cyl, tor, grp, frei } from './bau.js';
import { avocado } from './avo.js';
import { dumbbell } from './teile.js';
import { AKT, GRUND, FREI, zieh, passend, haltung } from './tanz.js';

export function figur(host, ruhig) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }), cv = r.domElement; r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.1; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab'; host.append(cv);
  const S = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 40), pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .4; pm.dispose(); S.add(new T.HemisphereLight('#e6edff', '#6a5a50', .9));
  const k = new T.DirectionalLight('#fff1dc', 2.4); k.position.set(2.4, 4.6, 4.2); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -1.6, right: 1.6, top: 2.4, bottom: -1.2, near: .5, far: 12 }); k.shadow.radius = 4; k.shadow.bias = -.0005; k.shadow.normalBias = .02; S.add(k); const rim = new T.DirectionalLight('#9fc0ff', 1.3); rim.position.set(-3, 2.6, -3); S.add(rim);
  add(S, cyl(.74, .09, .8, 56), mat('#2a3263', .5, .1), 0, -.045, 0); add(S, cyl(.8, .06, .84, 56), mat('#1c2248', .6), 0, -.12, 0); add(S, tor(.745, .012, PI * 2, 64), glow('#8fb0ff'), 0, -.004, 0, PI / 2).castShadow = false;
  const G = grp(S); let avo = null, hantel = null, raf = 0, last = 0, t = 0, akt = null, ab = 0, weiter = 3, ist = null, ang = 0, zug = null, zurueck = false, schub = 0, top = 1.8, topT = 1.8, W = 0, H = 0, an = false;
  function wear(on, was) {
    if (avo) { G.remove(avo.root); frei(avo.root) } avo = avocado(on); hantel = null; if (on.has('gold') || on.has('neon')) { hantel = grp(avo.root); dumbbell(hantel, avo.plate[0], 1.15) } G.add(avo.root); avo.root.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true }); pose(0); if (hantel) hantel.visible = false; topT = Math.max(1.78, new T.Box3().setFromObject(avo.root).max.y + .06); if (hantel) hantel.visible = true; if (last === 0 || ruhig) top = topT;
    if (was && !ruhig) los(was === 'aus' ? passend('aus') : passend(was.id, was.g), 1); draw();
  }
  /* Bewegung starten. vorn = dafür zuerst wieder nach vorne schauen */
  function los(n, vorn) { akt = n; ab = t; zurueck = !!vorn; if (vorn) { ang %= PI * 2; if (ang > PI) ang -= PI * 2; if (ang < -PI) ang += PI * 2 } }
  const RUHE = { p: [0, .44, 0], rx: 0, rz: 0, rot: 0, hands: GRUND.hands, feet: [[-.17, -.44, 0], [.17, -.44, 0]], elbow: GRUND.elbow, knee: GRUND.knee, face: 'froh', toe: .25, fr: [0, 0], footR: 0 }, HALT = [[-.44, .34, .1], [.34, .5, .4]];
  const zahl = (a, b, k) => Array.isArray(a) ? a.map((v, i) => zahl(v, b[i], k)) : a + (b - a) * k;
  function pose(dt) {
    let q; if (akt) { const u = (t - ab) / AKT[akt][0]; if (u >= 1) { ist && (ist.rot -= Math.round(ist.rot / (PI * 2)) * PI * 2); akt = null; weiter = t + 2.2 + Math.random() * 2.6 } else q = haltung(akt, u) }
    if (!q) { if (!ruhig && zug == null && t > weiter) los(zieh(FREI)); const w = Math.sin(t * 2.1); q = { ...RUHE, rot: Math.sin(t * .55) * .14, rz: Math.sin(t * 1.05) * .015 }; if (!ruhig) { q.p = [0, .44 + w * .008, 0]; q.feet = RUHE.feet.map(([x, y, z]) => [x, y - w * .008, z]) } if (hantel) q.hands = HALT; if (ruhig) q.rot = 0 }
    if (zurueck && zug == null) ang += (0 - ang) * Math.min(1, dt * 6);
    /* alles weich nachführen, dann passen auch die Übergänge zwischen zwei Bewegungen */
    if (!ist || ruhig) ist = { ...q, elbow: [...q.elbow], knee: [...q.knee] }; else { const k = 1 - Math.exp(-dt * 20); for (const n of ['p', 'rx', 'rz', 'rot', 'hands', 'feet', 'elbow', 'knee', 'toe', 'fr', 'footR']) ist[n] = zahl(ist[n], q[n], k); ist.face = q.face }
    avo.set({ ...ist, sy: .6 }); avo.root.position.set(...ist.p); avo.root.rotation.set(ist.rx, 0, ist.rz); G.rotation.y = ang + ist.rot; if (hantel) hantel.position.set(...ist.hands[1]); avo.tick(t);
  }
  function draw() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h || !avo) return; if (w !== W || h !== H) { W = w; H = h; r.setSize(w, h, false); cam.aspect = w / h } const lo = -.2, luft = Math.max(0, (ist?.p[1] || .44) - .44), m = (top + lo) / 2 + luft * .45, tan = Math.tan(cam.fov * PI / 360), dist = Math.max((top - lo) / 2 * 1.12 / tan, .95 / (tan * cam.aspect)) + .5; cam.position.set(0, m + dist * .13, dist); cam.lookAt(0, m, 0); cam.updateProjectionMatrix(); r.render(S, cam) }
  function frame(n) { raf = 0; if (!an || document.hidden) { last = 0; return } raf = requestAnimationFrame(frame); if (last && n - last < 15) return; const dt = last ? Math.min(.06, (n - last) / 1000) : .016; last = n; t += dt; top += (topT - top) * Math.min(1, dt * 6); if (avo) { pose(dt); draw() } }
  const lauf = () => { if (an && !raf && !ruhig) raf = requestAnimationFrame(frame); else if (an && avo) { pose(0); draw() } }; document.addEventListener('visibilitychange', lauf);
  cv.addEventListener('pointerdown', e => { zug = e.clientX; schub = 0; zurueck = false; try { cv.setPointerCapture(e.pointerId) } catch {} }); cv.addEventListener('pointermove', e => { if (zug == null) return; schub += Math.abs(e.clientX - zug); if (schub > 8 && akt) { ang += ist.rot; ist.rot = 0; akt = null; weiter = t + 3 } ang += (e.clientX - zug) * .012; zug = e.clientX; if (ruhig) { pose(0); draw() } }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { if (zug != null && n === 'pointerup' && schub < 8 && !ruhig) los(zieh(FREI)); zug = null });
  return { wear, turn(a) { ang += a; pose(0); draw() }, start() { an = true; ang = 0; akt = null; ist = null; weiter = t + 2.5; lauf() }, stop() { an = false; cancelAnimationFrame(raf); raf = last = 0 }, el: cv, gruss() { if (!ruhig) los('winken', 1) }, get macht() { return akt }, get winkel() { return G.rotation.y }, /* nur für Tests */ zeig(n, u) { an = false; akt = null; ist = null; t = 5; const q = haltung(n, u); ist = { ...q }; const h = [...q.hands]; avo.set({ ...ist, sy: .6 }); avo.root.position.set(...q.p); avo.root.rotation.set(q.rx, 0, q.rz); G.rotation.y = q.rot; if (hantel) hantel.position.set(...h[1]); draw(); return cv.toDataURL() } };
}
