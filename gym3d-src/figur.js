/* Die Avocado groß auf einem Podest, für das Fenster beim Umziehen. Eigenes Bild neben dem Gym.
   figur(platz, ruhig) → { wear(teile, gruppe), start(), stop(), turn(rad) } */
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { T, V, PI, mat, glow, add, cyl, tor, grp, frei } from './bau.js';
import { avocado } from './avo.js';
import { dumbbell } from './teile.js';

export function figur(host, ruhig) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }), cv = r.domElement; r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.1; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab'; host.append(cv);
  const S = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 40), pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .4; pm.dispose(); S.add(new T.HemisphereLight('#e6edff', '#6a5a50', .9));
  const k = new T.DirectionalLight('#fff1dc', 2.4); k.position.set(2.4, 4.6, 4.2); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -1.6, right: 1.6, top: 2.4, bottom: -1.2, near: .5, far: 12 }); k.shadow.radius = 4; k.shadow.bias = -.0005; k.shadow.normalBias = .02; S.add(k); const rim = new T.DirectionalLight('#9fc0ff', 1.3); rim.position.set(-3, 2.6, -3); S.add(rim);
  add(S, cyl(.74, .09, .8, 56), mat('#2a3263', .5, .1), 0, -.045, 0); add(S, cyl(.8, .06, .84, 56), mat('#1c2248', .6), 0, -.12, 0); add(S, tor(.745, .012, PI * 2, 64), glow('#8fb0ff'), 0, -.004, 0, PI / 2).castShadow = false;
  const G = grp(S); let avo = null, hantel = null, raf = 0, last = 0, t = 0, neu = -9, back = false, ang = 0, zug = null, top = 1.8, topT = 1.8, W = 0, H = 0, an = false;
  const ease = x => x * x * (3 - 2 * x), kl = x => Math.min(1, Math.max(0, x)), both = (x, y, z) => [[-x, y, z], [x, y, z]];
  function wear(on, g) {
    if (avo) { G.remove(avo.root); frei(avo.root) } avo = avocado(on); hantel = null; if (on.has('gold') || on.has('neon')) { hantel = grp(avo.root); dumbbell(hantel, avo.plate[0], 1.15) } G.add(avo.root); avo.root.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true }); pose(0); if (hantel) hantel.visible = false; topT = Math.max(1.78, new T.Box3().setFromObject(avo.root).max.y + .06); if (hantel) hantel.visible = true; if (last === 0 || ruhig) top = topT;
    if (g) { neu = t; back = g === 'back'; ang %= PI * 2; if (ang > PI) ang -= PI * 2; if (ang < -PI) ang += PI * 2 } draw();
  }
  /* Nach dem Anziehen: Hüpfer mit Drehung und Arme hoch. Umhang und Flügel zeigt sie kurz von hinten */
  function pose(dt) {
    const d = t - neu, f = !ruhig && d < 1.9, h = f ? Math.sin(kl(d / .62) * PI) * .3 : 0, up = f ? ease(kl(d / .22)) * (1 - ease(kl((d - 1.35) / .45))) : 0, w = Math.sin(t * 2.1), y = .44 + h + (ruhig ? 0 : w * .007), L = (a, b) => a + (b - a) * up;
    if (zug == null && d < 4) ang += (0 - ang) * Math.min(1, dt * 5);
    let q = ang; if (!ruhig && d < 4) q += back ? d < .8 ? PI * .86 * ease(kl(d / .8)) : PI * .86 * (1 - ease(kl((d - 2.4) / .8))) : PI * 2 * ease(kl(d / .8)); else if (!ruhig && zug == null) q += Math.sin(t * .55) * .16 * kl((d - 4) / 2);
    const hd = hantel ? [.3, .56, .4] : [.44, .34, .1]; const hands = [[-L(.44, .56), L(.34, 1.02), L(.1, .1)], [L(hd[0], .56), L(hd[1], 1.02), L(hd[2], .1)]];
    avo.set({ hands, feet: both(.17, -.44, 0), elbow: up > .5 ? [1, -.3, 0] : [.8, -.8, -.4], knee: [.2, 0, 1], face: up > .3 ? 'auf' : 'froh', sy: .6, toe: .25 }); avo.root.position.set(0, y, 0); G.rotation.y = q; if (hantel) hantel.position.set(...hands[1]); avo.tick(t);
  }
  function draw() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h || !avo) return; if (w !== W || h !== H) { W = w; H = h; r.setSize(w, h, false); cam.aspect = w / h } const lo = -.2, m = (top + lo) / 2, tan = Math.tan(cam.fov * PI / 360), dist = Math.max((top - lo) / 2 * 1.12 / tan, .95 / (tan * cam.aspect)) + .5; cam.position.set(0, m + dist * .13, dist); cam.lookAt(0, m, 0); cam.updateProjectionMatrix(); r.render(S, cam) }
  function frame(n) { raf = 0; if (!an || document.hidden) { last = 0; return } raf = requestAnimationFrame(frame); if (last && n - last < 15) return; const dt = last ? Math.min(.06, (n - last) / 1000) : .016; last = n; t += dt; top += (topT - top) * Math.min(1, dt * 6); if (avo) { pose(dt); draw() } }
  const lauf = () => { if (an && !raf && !ruhig) raf = requestAnimationFrame(frame); else if (an && avo) { pose(0); draw() } }; document.addEventListener('visibilitychange', lauf);
  cv.addEventListener('pointerdown', e => { zug = e.clientX; neu = Math.min(neu, t - 4); try { cv.setPointerCapture(e.pointerId) } catch {} }); cv.addEventListener('pointermove', e => { if (zug == null) return; ang += (e.clientX - zug) * .012; zug = e.clientX; if (ruhig) { pose(0); draw() } }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => zug = null);
  return { wear, turn(a) { ang += a; pose(0); draw() }, start() { an = true; ang = 0; neu = -9; lauf() }, stop() { an = false; cancelAnimationFrame(raf); raf = last = 0 }, el: cv, get winkel() { return G.rotation.y } };
}
