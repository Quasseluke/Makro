/* Bausteine: Materialien, Grundformen, Zusammenfassen fester Teile */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export { T };
export const V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI;
const cache = {};
export const mat = (c, r = .6, m = 0, o) => { if (o) return new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o }); return cache[c + r + m] ||= new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m }) };
export const glow = (c, o) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
export const M = { frame: mat('#4a5268', .42, .35), chrome: mat('#dfe5ee', .22, .9), pad: mat('#e0474d', .55), black: mat('#20242e', .7), rubber: mat('#2a2e39', .85), white: mat('#f3f4f7', .5), blue: mat('#4f80ff', .5), gold: mat('#f2c14e', .3, .6), wood: mat('#b07a48', .7), eye: mat('#1d2a18', .15) };
export function add(p, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; p.add(o); return o }
export const box = (w, h, d, r = .03) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (r, h, r2 = r, s = 22) => new T.CylinderGeometry(r, r2, h, s), ball = (r, a = 24, b = 16) => new T.SphereGeometry(r, a, b), cap = (r, l) => new T.CapsuleGeometry(r, l, 6, 14), tor = (r, t, arc = PI * 2, a = 26) => new T.TorusGeometry(r, t, 8, a, arc), lathe = (l, s = 30) => new T.LatheGeometry(l.map(a => new T.Vector2(...a)), s);
export function rod(p, a, b, r, m, round) { const d = b.clone().sub(a), l = d.length(), o = add(p, round ? cap(r, l) : cyl(r, l), m); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o }
export const grp = (p, x = 0, y = 0, z = 0, move) => { const g = new T.Group(); g.position.set(x, y, z); if (move) g.userData.move = 1; p.add(g); return g };
export function tex(w, h, f, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep) } return t }
export const sign = (p, w, h, t, x, y, z, ry = 0, lit) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), lit ? new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }) : new T.MeshStandardMaterial({ map: t, roughness: .7, transparent: true })); o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o };
/* Feste Teile mit gleichem Material zu einem Stück verschmelzen, das spart dem Handy viel Arbeit. Bewegte Gruppen (move) bleiben eigen. */
export function bake(g) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), by = new Map(), del = [], sub = [];
  const walk = o => { for (const c of o.children) { if (c.userData.move) { sub.push(c); continue } if (c.isMesh && !c.material.map && !c.geometry.attributes.color && !c.material.transparent) { let q = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); q.applyMatrix4(inv.clone().multiply(c.matrixWorld)); (by.get(c.material) || by.set(c.material, []).get(c.material)).push(q); del.push(c) } walk(c) } };
  walk(g); for (const c of del) { if (c.children.length) { c.geometry = new T.BufferGeometry(); c.visible = true } else c.removeFromParent() }
  for (const [m, l] of by) { const o = new T.Mesh(mergeGeometries(l), m); o.castShadow = o.receiveShadow = true; g.add(o) } sub.forEach(bake); return g;
}
export const frei = g => g.traverse(o => { o.geometry?.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose() } });
