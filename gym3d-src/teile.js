/* Teile, die viele Geräte brauchen: Pfosten, Scheiben, Stangen, Seil und Umrechnung auf den Körper */
import { V, PI, mat, M, add, box, cyl, ball, tor, lathe, rod, grp } from './bau.js';
export const two = f => { f(-1); f(1) }, RED = '#e5484d', BLUE = '#4f80ff';
export const post = (g, x, z, h, w = .075, y = 0) => add(g, box(w, h, w, .012), M.frame, x, y + h / 2, z);
/* Punkt im Gerät → Punkt am Körper, wenn dieser bei p steht und um rx gekippt ist */
export const loc = (p, rx, x, y, z) => { const dy = y - p[1], dz = z - p[2], c = Math.cos(rx), s = Math.sin(rx); return [x - p[0], dy * c + dz * s, -dy * s + dz * c] };
export const both = (x, y, z) => [[-x, y, z], [x, y, z]], mix = (a, b, u) => a + (b - a) * u;
export function plate(p, r, w, c, x, y, z) { const g = grp(p, x, y, z); g.rotation.z = PI / 2; add(g, lathe([[0, -w / 2], [r * .93, -w / 2], [r, -w * .3], [r, w * .3], [r * .93, w / 2], [r * .8, w / 2], [r * .74, w * .28], [r * .4, w * .28], [r * .34, w / 2], [0, w / 2]]), mat(c, .5)); add(g, cyl(r * .16, w * 1.05), M.chrome) }
export function barbell(p, [c1, c2], len = 2.05) { const g = grp(p, 0, 0, 0, 1); rod(g, V(-len / 2, 0, 0), V(len / 2, 0, 0), .017, M.chrome); two(s => { rod(g, V(s * (len / 2 - .34), 0, 0), V(s * len / 2, 0, 0), .028, M.chrome); plate(g, .23, .065, c1, s * (len / 2 - .3), 0, 0); plate(g, .19, .065, c2, s * (len / 2 - .225), 0, 0); add(g, cyl(.045, .035), M.gold, s * (len / 2 - .17), 0, 0, 0, 0, PI / 2) }); return g }
export function dumbbell(p, c = BLUE, k = 1) { const g = grp(p); g.scale.setScalar(k); rod(g, V(-.1, 0, 0), V(.1, 0, 0), .02, M.chrome); two(s => add(g, cyl(.082, .085, .082, 6), mat(c, .5), s * .115, 0, 0, 0, 0, PI / 2)); return g }
export const kettle = (p, x, z, c, k = 1) => { const g = grp(p, x, 0, z); g.scale.setScalar(k); add(g, ball(.13), mat(c, .45), 0, .125, 0); add(g, tor(.075, .02, PI * 1.25), M.black, 0, .27, 0, 0, 0, -.39); return g };
/* Seil zwischen zwei Punkten, wird je Bild neu gespannt */
export const rope = p => { const o = add(p, cyl(.009, 1, .009, 8), M.black); o.userData.move = 1; return (a, b) => { o.position.copy(a).add(b).multiplyScalar(.5); const d = b.clone().sub(a); o.scale.y = d.length(); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()) } };
