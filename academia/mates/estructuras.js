// Estructuras: vigas y armaduras por elementos finitos, esfuerzos principales, secciones, pandeo, fatiga y modos.
import { ceros, resuelve, autoSim, inv, mul, tras } from './algebra.js';
const { PI, sqrt, abs, atan2, max, cos, sin, hypot, log10 } = Math;
export const G = 9.81;
// Secciones: área, segundo momento de área y distancia a la fibra extrema (unidades coherentes).
export const seccion = { rect: (b, h) => ({ A: b * h, I: (b * h ** 3) / 12, c: h / 2 }), circ: (d) => ({ A: (PI * d * d) / 4, I: (PI * d ** 4) / 64, J: (PI * d ** 4) / 32, c: d / 2 }), tubo: (d, t) => { const q = d - 2 * t; return { A: (PI * (d * d - q * q)) / 4, I: (PI * (d ** 4 - q ** 4)) / 64, J: (PI * (d ** 4 - q ** 4)) / 32, c: d / 2 }; }, i: (b, h, tf, tw) => { const q = h - 2 * tf; return { A: b * h - (b - tw) * q, I: (b * h ** 3 - (b - tw) * q ** 3) / 12, c: h / 2 }; } };
// Viga de Euler-Bernoulli. apoyos: [[x, 'fijo'|'simple']]; cargas: puntual [x, P] (hacia abajo), repartida [a, b, w] (hacia abajo), momento [x, M] (antihorario).
export function viga({ L, E, I, apoyos, P = [], w = [], M = [], n = 60 }) {
  let xs = Array.from({ length: n + 1 }, (_, i) => (i * L) / n); for (const q of [...apoyos.map((a) => a[0]), ...P.map((p) => p[0]), ...M.map((m) => m[0]), ...w.flatMap((r) => [r[0], r[1]])]) if (!xs.some((x) => abs(x - q) < 1e-9 * L)) xs.push(q); xs.sort((a, b) => a - b);
  const N = xs.length, K = ceros(2 * N), F = Array(2 * N).fill(0), en = (x) => xs.findIndex((q) => abs(q - x) < 1e-9 * L), kel = [];
  for (let e = 0; e < N - 1; e++) { const h = xs[e + 1] - xs[e], c = (E * I) / h ** 3, k = [[12, 6 * h, -12, 6 * h], [6 * h, 4 * h * h, -6 * h, 2 * h * h], [-12, -6 * h, 12, -6 * h], [6 * h, 2 * h * h, -6 * h, 4 * h * h]].map((f) => f.map((x) => x * c)); kel.push(k); const xm = (xs[e] + xs[e + 1]) / 2, q = -w.reduce((s, [a, b, v]) => s + (xm > a && xm < b ? v : 0), 0), fe = [(q * h) / 2, (q * h * h) / 12, (q * h) / 2, (-q * h * h) / 12]; for (let i = 0; i < 4; i++) { F[2 * e + i] += fe[i]; for (let j = 0; j < 4; j++) K[2 * e + i][2 * e + j] += k[i][j]; } kel[e].fe = fe; }
  for (const [x, p] of P) F[2 * en(x)] -= p; for (const [x, m] of M) F[2 * en(x) + 1] += m;
  const fijo = new Set(); for (const [x, t] of apoyos) { fijo.add(2 * en(x)); if (t === 'fijo') fijo.add(2 * en(x) + 1); } const libre = K.map((_, i) => i).filter((i) => !fijo.has(i)), u = resuelve(libre.map((i) => libre.map((j) => K[i][j])), libre.map((i) => F[i])); if (!u) return null; const U = Array(2 * N).fill(0); libre.forEach((i, k) => (U[i] = u[k]));
  const Re = [...fijo].map((i) => ({ x: xs[i >> 1], t: i % 2 ? 'M' : 'F', v: K[i].reduce((s, k, j) => s + k * U[j], 0) - F[i] })), y = xs.map((x, i) => [x, U[2 * i]]), V = [], Mf = [];
  for (let e = 0; e < N - 1; e++) { const d = U.slice(2 * e, 2 * e + 4), f = kel[e].map((r, i) => r.reduce((s, k, j) => s + k * d[j], 0) - kel[e].fe[i]); V.push([xs[e], f[0]], [xs[e + 1], -f[2]]); Mf.push([xs[e], -f[1]], [xs[e + 1], f[3]]); }
  return { x: xs, y, V, M: Mf, R: Re, Mmax: max(...Mf.map((p) => abs(p[1]))), Vmax: max(...V.map((p) => abs(p[1]))), ymax: y.reduce((a, b) => (abs(b[1]) > abs(a[1]) ? b : a)) };
}
// Armadura plana. nodos [[x, y]], barras [[i, j, A]], fijos [[nodo, ux?, uy?]], cargas [[nodo, Fx, Fy]].
export function armadura({ nodos, barras, E, fijos, cargas }) {
  const n = 2 * nodos.length, K = ceros(n), F = Array(n).fill(0); const B = barras.map(([i, j, A]) => { const dx = nodos[j][0] - nodos[i][0], dy = nodos[j][1] - nodos[i][1], L = hypot(dx, dy), c = dx / L, s = dy / L, k = (E * A) / L, g = [2 * i, 2 * i + 1, 2 * j, 2 * j + 1], t = [-c, -s, c, s]; g.forEach((a, p) => g.forEach((b, q) => (K[a][b] += k * t[p] * t[q]))); return { i, j, A, L, k, g, t }; });
  for (const [i, x, y] of cargas) { F[2 * i] += x; F[2 * i + 1] += y; } const Fi = new Set(); for (const [i, x, y] of fijos) { if (x) Fi.add(2 * i); if (y) Fi.add(2 * i + 1); } const li = K.map((_, i) => i).filter((i) => !Fi.has(i)), u = resuelve(li.map((a) => li.map((b) => K[a][b])), li.map((a) => F[a])); if (!u) return null; const U = Array(n).fill(0); li.forEach((a, k) => (U[a] = u[k]));
  return { U, b: B.map((b) => { const N = b.k * b.g.reduce((s, g, q) => s + b.t[q] * U[g], 0); return { ...b, N, s: N / b.A }; }), R: [...Fi].map((a) => ({ nodo: a >> 1, eje: a % 2 ? 'y' : 'x', v: K[a].reduce((s, k, j) => s + k * U[j], 0) - F[a] })) };
}
// Esfuerzo plano: principales, cortante máximo, dirección y von Mises.
export function mohr(sx, sy, t) { const c = (sx + sy) / 2, r = hypot((sx - sy) / 2, t); return { c, r, s1: c + r, s2: c - r, tmax: r, th: (atan2(2 * t, sx - sy) * 90) / PI, vm: sqrt(sx * sx - sx * sy + sy * sy + 3 * t * t), gira: (g) => { const q = (2 * g * PI) / 180; return [c + ((sx - sy) / 2) * cos(q) + t * sin(q), c - ((sx - sy) / 2) * cos(q) - t * sin(q), -((sx - sy) / 2) * sin(q) + t * cos(q)]; } }; }
export const principales3 = (S) => { const s = autoSim(S).val.reverse(); return { s, tmax: (s[0] - s[2]) / 2, vm: sqrt(((s[0] - s[1]) ** 2 + (s[1] - s[2]) ** 2 + (s[2] - s[0]) ** 2) / 2) }; };
export const euler = (E, I, L, K = 1) => (PI * PI * E * I) / (K * L) ** 2;
// Vida a fatiga: recta de Basquin entre 10³ ciclos (0,9 Sut) y 10⁶ ciclos (Se). Goodman corrige la media.
export const basquin = (Sut, Se) => { const a = (0.9 * Sut) ** 2 / Se, b = -log10((0.9 * Sut) / Se) / 3; return { a, b, S: (N) => (N >= 1e6 ? Se : a * N ** b), N: (s) => (s <= Se ? Infinity : (s / a) ** (1 / b)) }; };
export const goodman = (sa, sm, Se, Sut) => 1 / (sa / Se + max(0, sm) / Sut);
export const miner = (l) => l.reduce((s, [n, N]) => s + n / N, 0);
// Curva real de un metal: elástica hasta la fluencia y endurecimiento de Hollomon después (σ = K·εⁿ).
export const curvaMetal = ({ E, Sy, K, n }) => { const ey = Sy / E, e0 = (Sy / K) ** (1 / n) - ey; return (e) => (e <= ey ? E * e : K * (e + e0) ** n); };
// Modos de K·x = ω²·M·x con masas diagonales. Devuelve ω ascendentes y formas normalizadas al máximo.
export function modos(m, K) { const D = m.map((x) => 1 / sqrt(x)), A = K.map((f, i) => f.map((k, j) => k * D[i] * D[j])), { val, vec } = autoSim(A); return { w: val.map((v) => sqrt(max(0, v))), f: vec.map((v) => { const x = v.map((q, i) => q * D[i]), k = x.reduce((a, b) => (abs(b) > abs(a) ? b : a)); return x.map((q) => q / k); }) }; }
export const cadena = (k) => { const n = k.length - 1, K = ceros(n); for (let i = 0; i < n; i++) { K[i][i] = k[i] + k[i + 1]; if (i) K[i][i - 1] = K[i - 1][i] = -k[i]; } return K; };
// Elemento triangular de esfuerzo plano (CST): rigidez, matriz B y esfuerzos.
export function cst(P, E, nu, t) { const [[x1, y1], [x2, y2], [x3, y3]] = P, A = ((x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1)) / 2, b = [y2 - y3, y3 - y1, y1 - y2], c = [x3 - x2, x1 - x3, x2 - x1], B = [[b[0], 0, b[1], 0, b[2], 0], [0, c[0], 0, c[1], 0, c[2]], [c[0], b[0], c[1], b[1], c[2], b[2]]].map((f) => f.map((v) => v / (2 * A))), k = E / (1 - nu * nu), D = [[k, k * nu, 0], [k * nu, k, 0], [0, 0, (k * (1 - nu)) / 2]]; return { A, B, D, K: mul(mul(tras(B), D), B).map((f) => f.map((v) => v * t * A)) }; }
export { inv };
