// Robótica: rotaciones, transformaciones homogéneas, cinemática, dinámica y trayectorias.
import { mul, tras, mv, ident, inv, svd, det, pinv, cruz, vmas, vpor, punto, resuelve, norma } from './algebra.js';
const { sin, cos, atan2, acos, sqrt, abs, PI, hypot, max, min, tan } = Math;
export const rx = (a) => [[1, 0, 0], [0, cos(a), -sin(a)], [0, sin(a), cos(a)]], ry = (a) => [[cos(a), 0, sin(a)], [0, 1, 0], [-sin(a), 0, cos(a)]], rz = (a) => [[cos(a), -sin(a), 0], [sin(a), cos(a), 0], [0, 0, 1]];
// Alabeo, cabeceo y guiñada: R = Rz(guiñada)·Ry(cabeceo)·Rx(alabeo).
export const rpy = (r, p, y) => mul(rz(y), mul(ry(p), rx(r)));
export function aRpy(R) { const p = atan2(-R[2][0], hypot(R[0][0], R[1][0])); return abs(cos(p)) < 1e-7 ? [0, p, atan2(-R[0][1], R[1][1])] : [atan2(R[2][1], R[2][2]), p, atan2(R[1][0], R[0][0])]; }
export const skew = ([a, b, c]) => [[0, -c, b], [c, 0, -a], [-b, a, 0]];
// Fórmula de Rodrigues y su inversa.
export function ejeAng(k, a) { const n = norma(k) || 1, [x, y, z] = k.map((q) => q / n), c = cos(a), s = sin(a), v = 1 - c; return [[x * x * v + c, x * y * v - z * s, x * z * v + y * s], [x * y * v + z * s, y * y * v + c, y * z * v - x * s], [x * z * v - y * s, y * z * v + x * s, z * z * v + c]]; }
export function logR(R) { const c = max(-1, min(1, (R[0][0] + R[1][1] + R[2][2] - 1) / 2)), a = acos(c); if (a < 1e-9) return [0, 0, 0]; if (PI - a < 1e-5) { const i = [0, 1, 2].reduce((m, j) => (R[j][j] > R[m][m] ? j : m), 0), v = [0, 1, 2].map((j) => R[j][i] + (i === j ? 1 : 0)), n = norma(v); return v.map((x) => (x / n) * a); } const k = a / (2 * sin(a)); return [(R[2][1] - R[1][2]) * k, (R[0][2] - R[2][0]) * k, (R[1][0] - R[0][1]) * k]; }
// Cuaterniones [w, x, y, z].
export const qmul = ([a, b, c, d], [e, f, g, h]) => [a * e - b * f - c * g - d * h, a * f + b * e + c * h - d * g, a * g - b * h + c * e + d * f, a * h + b * g - c * f + d * e];
export const qeje = (k, a) => { const n = norma(k) || 1; return [cos(a / 2), ...k.map((x) => (x / n) * sin(a / 2))]; };
export const qR = ([w, x, y, z]) => [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]];
export function Rq(R) { const v = logR(R), a = norma(v); return a < 1e-12 ? [1, 0, 0, 0] : qeje(v, a); }
export function slerp(p, q, t) { let d = punto(p, q); if (d < 0) { q = q.map((x) => -x); d = -d; } if (d > 0.9995) { const r = p.map((x, i) => x + t * (q[i] - x)), n = norma(r); return r.map((x) => x / n); } const a = acos(d); return p.map((x, i) => (sin((1 - t) * a) * x + sin(t * a) * q[i]) / sin(a)); }
// Transformaciones homogéneas.
export const hom = (R, p) => [...R.map((f, i) => [...f, p[i]]), [0, 0, 0, 1]], rotDe = (T) => T.slice(0, 3).map((f) => f.slice(0, 3)), posDe = (T) => T.slice(0, 3).map((f) => f[3]);
export const invT = (T) => { const Rt = tras(rotDe(T)), p = posDe(T); return hom(Rt, vpor(mv(Rt, p), -1)); };
export const aplica = (T, p) => mv(T, [...p, 1]).slice(0, 3);
export const trans = (x, y, z) => hom(ident(3), [x, y, z]);
// Denavit-Hartenberg clásico: Rz(θ)·Tz(d)·Tx(a)·Rx(α).
export const dh = (th, d, a, al) => [[cos(th), -sin(th) * cos(al), sin(th) * sin(al), a * cos(th)], [sin(th), cos(th) * cos(al), -cos(th) * sin(al), a * sin(th)], [0, sin(al), cos(al), d], [0, 0, 0, 1]];
// Robot: lista de { a, al, d, th, tipo: 'r'|'p' }. Devuelve los marcos T0…Tn.
export const directa = (rob, q, base = ident(4)) => rob.reduce((T, j, i) => [...T, mul(T.at(-1), j.tipo === 'p' ? dh(j.th ?? 0, (j.d ?? 0) + q[i], j.a, j.al) : dh((j.th ?? 0) + q[i], j.d, j.a, j.al))], [base]);
// Jacobiano geométrico 6×n: [Jv; Jω].
export function jacobiano(rob, q) { const T = directa(rob, q), pn = posDe(T.at(-1)), C = rob.map((j, i) => { const z = [0, 1, 2].map((k) => T[i][k][2]); return j.tipo === 'p' ? [...z, 0, 0, 0] : [...cruz(z, vmas(pn, posDe(T[i]), -1)), ...z]; }); return tras(C); }
export const errorPose = (T, Td) => [...vmas(posDe(Td), posDe(T), -1), ...logR(mul(rotDe(Td), tras(rotDe(T))))];
// Cinemática inversa por mínimos cuadrados amortiguados. filas elige las componentes controladas.
export function inversa(rob, q0, Td, { filas = [0, 1, 2, 3, 4, 5], mu = 0.05, n = 200, tol = 1e-6, paso = 1 } = {}) { let q = q0.slice(); const h = []; for (let i = 0; i < n; i++) { const e = errorPose(directa(rob, q).at(-1), Td), v = filas.map((k) => e[k]), er = norma(v); h.push(er); if (er < tol) return { q, ok: true, it: i, h }; const J = jacobiano(rob, q), Jr = filas.map((k) => J[k]), dq = mv(pinv(Jr, mu * min(1, er * 4)), v), m = max(...dq.map(abs)); q = q.map((x, k) => x + (paso * dq[k]) / max(1, m / 0.5)); } return { q, ok: false, it: n, h }; }
// Brazo plano de dos eslabones: solución cerrada. codo = +1 o −1.
export const ik2 = (x, y, a, b, codo = 1) => { const c = (x * x + y * y - a * a - b * b) / (2 * a * b); if (abs(c) > 1 + 1e-9) return null; const q2 = codo * acos(max(-1, min(1, c))); return [atan2(y, x) - atan2(b * sin(q2), a + b * cos(q2)), q2]; };
export const fk2 = ([p, q], a, b) => [a * cos(p) + b * cos(p + q), a * sin(p) + b * sin(p + q)];
export const jac2 = ([p, q], a, b) => [[-a * sin(p) - b * sin(p + q), -b * sin(p + q)], [a * cos(p) + b * cos(p + q), b * cos(p + q)]];
export const manip = (J) => { const s = svd(J).s; return { w: s.reduce((a, b) => a * b, 1), k: s[0] / max(1e-12, s.at(-1)), s }; };
// Dinámica del brazo plano 2R: M(q)q̈ + C(q,q̇)q̇ + G(q) = τ. Eslabones con masa m, centro c e inercia I.
export function din2({ a = 1, m1 = 1, m2 = 1, c1 = a / 2, c2 = 0.5, I1 = 0, I2 = 0, g = 9.81 }) { return { M: ([, q]) => { const h = m2 * a * c2 * cos(q), d = m2 * c2 * c2 + I2; return [[m1 * c1 * c1 + I1 + m2 * a * a + d + 2 * h, d + h], [d + h, d]]; }, C: ([, q], [u, v]) => { const h = -m2 * a * c2 * sin(q); return [[h * v, h * (u + v)], [-h * u, 0]]; }, G: ([p, q]) => [(m1 * c1 + m2 * a) * g * cos(p) + m2 * c2 * g * cos(p + q), m2 * c2 * g * cos(p + q)] }; }
export const acel2 = (D, q, w, tau) => { const C = mv(D.C(q, w), w), G = D.G(q); return resuelve(D.M(q), tau.map((t, i) => t - C[i] - G[i])); };
// Newton-Euler recursivo para articulaciones de rotación con parámetros DH. L = [{ m, c (en el marco i), I (3×3) }].
export function rnea(rob, L, q, w, dw, g = [0, 0, -9.81], fe = [0, 0, 0], ne = [0, 0, 0]) {
  const n = rob.length, T = rob.map((j, i) => dh((j.th ?? 0) + q[i], j.d, j.a, j.al)), R = T.map(rotDe), z = [0, 0, 1], S = []; let o = [0, 0, 0], al = [0, 0, 0], a = vpor(g, -1);
  for (let i = 0; i < n; i++) { const Rt = tras(R[i]), p = mv(Rt, posDe(T[i])), al2 = mv(Rt, vmas(vmas(al, vpor(z, dw[i])), cruz(o, vpor(z, w[i])))); o = mv(Rt, vmas(o, vpor(z, w[i]))); al = al2; a = vmas(vmas(mv(Rt, a), cruz(al, p)), cruz(o, cruz(o, p))); const c = L[i].c, ac = vmas(vmas(a, cruz(al, c)), cruz(o, cruz(o, c))); S.push({ p, c, F: vpor(ac, L[i].m), N: vmas(mv(L[i].I, al), cruz(o, mv(L[i].I, o))) }); }
  const t = Array(n); let f = fe, m = ne; for (let i = n - 1; i >= 0; i--) { const s = S[i], F = vmas(f, s.F), M = vmas(vmas(vmas(m, cruz(s.p, f)), cruz(vmas(s.p, s.c), s.F)), s.N); t[i] = punto(M, mv(tras(R[i]), z)); f = mv(R[i], F); m = mv(R[i], M); } return t;
}
// Trayectorias punto a punto. Cada una devuelve [posición, velocidad, aceleración] en t.
export const cubica = (a, b, T) => (t) => { const s = max(0, min(1, t / T)), d = b - a; return [a + d * (3 * s * s - 2 * s ** 3), (d * (6 * s - 6 * s * s)) / T, (d * (6 - 12 * s)) / T ** 2]; };
export const quintica = (a, b, T) => (t) => { const s = max(0, min(1, t / T)), d = b - a; return [a + d * (10 * s ** 3 - 15 * s ** 4 + 6 * s ** 5), (d * (30 * s ** 2 - 60 * s ** 3 + 30 * s ** 4)) / T, (d * (60 * s - 180 * s ** 2 + 120 * s ** 3)) / T ** 2]; };
export function trapecio(a, b, v, ac) { const d = abs(b - a), s = Math.sign(b - a) || 1; let ta = v / ac; if (ac * ta * ta > d) { ta = sqrt(d / ac); v = ac * ta; } const tc = (d - ac * ta * ta) / (v || 1), T = 2 * ta + max(0, tc); const f = (t) => { t = max(0, min(T, t)); if (t < ta) return [a + (s * ac * t * t) / 2, s * ac * t, s * ac]; if (t < T - ta) return [a + s * ((ac * ta * ta) / 2 + v * (t - ta)), s * v, 0]; const r = T - t; return [b - (s * ac * r * r) / 2, s * ac * r, -s * ac]; }; return Object.assign(f, { T, ta, v, tipo: tc > 1e-9 ? 'trapecio' : 'triángulo' }); }
// Robot delta: B y P son los radios de base y plataforma, l brazo, m antebrazo. z negativo hacia abajo.
export function deltaIK(x, y, z, { B, P, l, m }) { const q = []; for (let i = 0; i < 3; i++) { const f = (2 * PI * i) / 3, X = x * cos(f) + y * sin(f), Y = -x * sin(f) + y * cos(f), r = B - P - X, F = 2 * l * r, E = 2 * l * z, k = (m * m - r * r - l * l - Y * Y - z * z) / hypot(E, F); if (abs(k) > 1) return null; const c = atan2(E, F), s = [c + acos(k), c - acos(k)].sort((a, b) => cos(b) - cos(a))[0]; q.push(atan2(sin(s), cos(s))); } return q; }
export function deltaCodo(q, i, { B, l }) { const f = (2 * PI * i) / 3, r = B + l * cos(q); return [r * cos(f), r * sin(f), -l * sin(q)]; }
export { det, inv, tan };
