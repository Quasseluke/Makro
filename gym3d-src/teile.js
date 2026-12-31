/* Teile, die viele Geräte brauchen: Pfosten, Scheiben, Stangen, Seil und Umrechnung auf den Körper */
import { T, V, PI, mat, M, add, box, cyl, ball, tor, lathe, rod, grp, tex, sign } from './bau.js';
/* Gewicht aus dem Training in kg, build() setzt es vor dem Bauen. null = Standard */
export const last = { kg: null };
export const two = f => { f(-1); f(1) }, RED = '#e5484d', BLUE = '#4f80ff';
export const post = (g, x, z, h, w = .075, y = 0) => add(g, box(w, h, w, .012), M.frame, x, y + h / 2, z);
/* Punkt im Gerät → Punkt am Körper, wenn dieser bei p steht und um rx gekippt ist */
export const loc = (p, rx, x, y, z) => { const dy = y - p[1], dz = z - p[2], c = Math.cos(rx), s = Math.sin(rx); return [x - p[0], dy * c + dz * s, -dy * s + dz * c] };
export const both = (x, y, z) => [[-x, y, z], [x, y, z]], mix = (a, b, u) => a + (b - a) * u;
export function plate(p, r, w, c, x, y, z) { const g = grp(p, x, y, z); g.rotation.z = PI / 2; add(g, lathe([[0, -w / 2], [r * .93, -w / 2], [r, -w * .3], [r, w * .3], [r * .93, w / 2], [r * .8, w / 2], [r * .74, w * .28], [r * .4, w * .28], [r * .34, w / 2], [0, w / 2]]), mat(c, .5)); add(g, cyl(r * .16, w * 1.05), M.chrome) }
/* Scheiben in Wettkampffarben: [kg, Farbe, Radius, Dicke] */
const SCH = [[25, '#e5484d', .23, .062], [20, '#4f80ff', .23, .054], [15, '#f2c14e', .21, .048], [10, '#3fae5a', .185, .042], [5, '#f3f4f7', .15, .034], [2.5, '#2a2e39', .125, .028], [1.25, '#cfd6e2', .105, .022]];
/* kg je Seite auf eine Hülse stecken, ab x nach außen (s = ±1). Rückgabe: wo die letzte endet */
export function laden(p, kg, s, x, platz = .3, k = 1) { const l = []; let r = kg; for (const q of SCH) while (r >= q[0] - .01 && l.length < 9) { l.push(q); r -= q[0] } const f = Math.min(1, platz / (l.reduce((a, q) => a + q[3], 0) || 1)); for (const [, c, R, w] of l) { plate(p, R * k, w * f * .96, c, s * (x + w * f / 2), 0, 0); x += w * f } return x }
export function barbell(p, [c1, c2], len = 2.05) { const g = grp(p, 0, 0, 0, 1), kg = last.kg; rod(g, V(-len / 2, 0, 0), V(len / 2, 0, 0), .017, M.chrome); two(s => { rod(g, V(s * (len / 2 - .34), 0, 0), V(s * len / 2, 0, 0), .028, M.chrome); if (kg == null) { plate(g, .23, .065, c1, s * (len / 2 - .3), 0, 0); plate(g, .19, .065, c2, s * (len / 2 - .225), 0, 0); add(g, cyl(.045, .035), M.gold, s * (len / 2 - .17), 0, 0, 0, 0, PI / 2) } else { const x = laden(g, Math.max(0, (kg - 20) / 2), s, len / 2 - .335, .28); add(g, cyl(.045, .03), M.gold, s * (x + .017), 0, 0, 0, 0, PI / 2) } }); return g }
/* Hantel in der Hand: so groß wie das Gewicht, mit der Zahl darauf */
export function handhantel(p, c, k) { const kg = last.kg; if (kg == null) return dumbbell(p, c, k); const f = Math.min(1.75, .8 + Math.sqrt(Math.max(1, kg)) * .125), g = grp(p); rod(g, V(-.12, 0, 0), V(.12, 0, 0), .022, M.chrome); const r = .078 * f, w = .06 * f + .02, x = .075 + w / 2, t = tex(128, 128, q => { q.fillStyle = c; q.fillRect(0, 0, 128, 128); q.fillStyle = ['#f2c14e', '#4dff9d'].includes(c) ? '#1d2433' : '#ffffff'; q.font = '900 74px system-ui,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(String(Math.round(kg * 10) / 10).replace('.', ','), 64, 68, 116) }); two(s => { add(g, cyl(r, w, r, 6), mat(c, .5), s * x, 0, 0, 0, 0, PI / 2); sign(g, r * 1.15, r * 1.15, t, s * (x + w / 2 + .003), 0, 0, s * PI / 2) }); return g }
/* Gewichtsblock: so viele Platten gehen mit nach oben, der Rest bleibt liegen */
export const STAPEL = 11, hub = () => last.kg == null ? 5 : Math.min(10, Math.max(1, Math.round(last.kg / 8)));
export function stapel(fest, geht, x, z, w = .4, d = .19, h = .068) { const n = STAPEL - hub(); for (let i = 0; i < STAPEL; i++) add(i < n ? fest : geht, box(w, h * .89, d, .01), i < n ? M.black : M.rubber, x, .12 + i * h, z); if (last.kg != null) add(geht, cyl(.012, .1, .012, 8), M.gold, x, .12 + n * h, z + d / 2 + .02, PI / 2) }
export function dumbbell(p, c = BLUE, k = 1) { const g = grp(p); g.scale.setScalar(k); rod(g, V(-.1, 0, 0), V(.1, 0, 0), .02, M.chrome); two(s => add(g, cyl(.082, .085, .082, 6), mat(c, .5), s * .115, 0, 0, 0, 0, PI / 2)); return g }
export const kettle = (p, x, z, c, k = 1) => { const g = grp(p, x, 0, z); g.scale.setScalar(k); add(g, ball(.13), mat(c, .45), 0, .125, 0); add(g, tor(.075, .02, PI * 1.25), M.black, 0, .27, 0, 0, 0, -.39); return g };
/* Seil zwischen zwei Punkten, wird je Bild neu gespannt */
export const rope = p => { const o = add(p, cyl(.009, 1, .009, 8), M.black); o.userData.move = 1; return (a, b) => { o.position.copy(a).add(b).multiplyScalar(.5); const d = b.clone().sub(a); o.scale.y = d.length(); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()) } };
