// Aprendizaje automático pequeño y transparente: redes, agrupamiento, vecinos, árboles y refuerzo.
const { exp, tanh, log, max, min, hypot, floor, abs } = Math;
const F = { tanh: [tanh, (y) => 1 - y * y], sigmoide: [(x) => 1 / (1 + exp(-x)), (y) => y * (1 - y)], relu: [(x) => max(0, x), (y) => (y > 0 ? 1 : 0)], lineal: [(x) => x, () => 1] };
// Perceptrón multicapa con salida sigmoide (clasificación) o lineal (regresión) y retropropagación.
export class Red {
  constructor(capas, { act = 'tanh', sal = 'sigmoide', r = Math.random } = {}) { this.capas = capas; this.act = act; this.sal = sal; this.W = capas.slice(1).map((n, l) => Array.from({ length: n }, () => Array.from({ length: capas[l] + 1 }, (_, j) => (j === capas[l] ? 0 : (r() * 2 - 1) * Math.sqrt((act === 'relu' ? 6 : 3) / capas[l]))))); this.V = this.W.map((M) => M.map((f) => f.map(() => 0))); }
  adelante(x) { const A = [x]; this.W.forEach((M, l) => { const f = F[l === this.W.length - 1 ? this.sal : this.act][0], a = A[l]; A.push(M.map((w) => f(a.reduce((s, v, j) => s + v * w[j], w[a.length])))); }); return A; }
  predice(x) { return this.adelante(x).at(-1); }
  gradiente(x, y) { const A = this.adelante(x), n = this.W.length, G = []; let d = A[n].map((o, i) => o - y[i]); for (let l = n - 1; l >= 0; l--) { const a = A[l]; G[l] = d.map((q) => [...a.map((v) => q * v), q]); if (l) { const df = F[this.act][1]; d = a.map((v, j) => df(v) * d.reduce((s, q, i) => s + q * this.W[l][i][j], 0)); } } return G; }
  // Una época por lotes con inercia y regularización L2. Devuelve la pérdida media.
  epoca(X, Y, { lr = 0.1, lote = 16, m = 0.9, l2 = 0, r = Math.random } = {}) { const id = X.map((_, i) => i); for (let i = id.length - 1; i > 0; i--) { const j = floor(r() * (i + 1)); [id[i], id[j]] = [id[j], id[i]]; } for (let b = 0; b < id.length; b += lote) { const L = id.slice(b, b + lote), S = this.W.map((M) => M.map((f) => f.map(() => 0))); for (const i of L) this.gradiente(X[i], Y[i]).forEach((M, l) => M.forEach((f, p) => f.forEach((v, q) => (S[l][p][q] += v / L.length)))); this.W.forEach((M, l) => M.forEach((f, p) => f.forEach((w, q) => { const v = (this.V[l][p][q] = m * this.V[l][p][q] - lr * (S[l][p][q] + (q < f.length - 1 ? l2 * w : 0))); f[q] += v; }))); } return this.perdida(X, Y); }
  perdida(X, Y) { return X.reduce((s, x, i) => { const o = this.predice(x); return s + (this.sal === 'sigmoide' ? -o.reduce((q, v, k) => q + Y[i][k] * log(max(1e-12, v)) + (1 - Y[i][k]) * log(max(1e-12, 1 - v)), 0) : o.reduce((q, v, k) => q + (v - Y[i][k]) ** 2 / 2, 0)); }, 0) / X.length; }
}
export const exactitud = (f, X, Y) => X.filter((x, i) => (f(x) > 0.5 ? 1 : 0) === Y[i][0]).length / X.length;
export const confusion = (P, Y) => { const m = { vp: 0, fp: 0, vn: 0, fn: 0 }; P.forEach((p, i) => m[p ? (Y[i] ? 'vp' : 'fp') : Y[i] ? 'fn' : 'vn']++); const pr = m.vp / (m.vp + m.fp || 1), re = m.vp / (m.vp + m.fn || 1); return { ...m, precision: pr, recall: re, f1: (2 * pr * re) / (pr + re || 1), exactitud: (m.vp + m.vn) / P.length }; };
// Conjuntos de datos de dos clases en [−1, 1]².
export function datos(tipo, n, r, ruido = 0.08) { const X = [], Y = []; for (let i = 0; i < n; i++) { const c = i % 2; let p; if (tipo === 'lineal') { const x = r() * 2 - 1, y = r() * 2 - 1; p = [x, c ? max(y, -0.5 * x + 0.12) : min(y, -0.5 * x - 0.12)]; if ((p[1] > -0.5 * p[0]) !== !!c) p[1] = -0.5 * p[0] + (c ? 0.15 : -0.15); } else if (tipo === 'xor') { const x = r() * 2 - 1, y = abs(r() * 0.9 + 0.05) * (Math.sign(x) * (c ? 1 : -1)); p = [x, y]; } else if (tipo === 'circulo') { const a = r() * 6.283, q = c ? r() * 0.4 : 0.62 + r() * 0.3; p = [q * Math.cos(a), q * Math.sin(a)]; } else { const t = (floor(i / 2) / (n / 2)) * 3.4 * Math.PI * 0.75 + 0.6, q = t / 9; p = [q * Math.cos(t + (c ? Math.PI : 0)), q * Math.sin(t + (c ? Math.PI : 0))]; } X.push(p.map((v) => v + r.normal(0, ruido))); Y.push([c]); } return { X, Y }; }
export function kmeans(X, k, r, n = 50) { const d = (a, b) => hypot(...a.map((v, i) => v - b[i])); let C = [X[floor(r() * X.length)]]; while (C.length < k) { const w = X.map((x) => min(...C.map((c) => d(x, c))) ** 2), t = w.reduce((a, b) => a + b); let u = r() * t, i = 0; while ((u -= w[i]) > 0) i++; C.push(X[i]); } let L = []; const H = [C]; for (let it = 0; it < n; it++) { L = X.map((x) => C.reduce((m, c, j) => (d(x, c) < d(x, C[m]) ? j : m), 0)); const N = C.map((c, j) => { const G = X.filter((_, i) => L[i] === j); return G.length ? c.map((_, q) => G.reduce((s, g) => s + g[q], 0) / G.length) : c; }), m = max(...N.map((c, j) => d(c, C[j]))); C = N; H.push(C); if (m < 1e-9) break; } return { C, L, H, inercia: X.reduce((s, x, i) => s + d(x, C[L[i]]) ** 2, 0) }; }
export const vecinos = (X, Y, k) => (x) => X.map((p, i) => [hypot(...p.map((v, j) => v - x[j])), Y[i][0]]).sort((a, b) => a[0] - b[0]).slice(0, k).reduce((s, q) => s + q[1], 0) / k;
// Mundo de rejilla: mapa de texto (. libre, # muro, X peligro, M meta). Acciones: →, ↑, ←, ↓.
export class Rejilla {
  constructor(M, { desliza = 0, paso = -0.04 } = {}) { this.M = M; this.ny = M.length; this.nx = M[0].length; this.desliza = desliza; this.paso_ = paso; }
  c(x, y) { return this.M[y]?.[x] ?? '#'; }
  fin(x, y) { return 'XM'.includes(this.c(x, y)); }
  mueve(x, y, a) { const [i, j] = [[1, 0], [0, -1], [-1, 0], [0, 1]][a]; return this.c(x + i, y + j) === '#' ? [x, y] : [x + i, y + j]; }
  premio(x, y) { const c = this.c(x, y); return c === 'M' ? 1 : c === 'X' ? -1 : this.paso_; }
  trans(x, y, a) { const p = this.desliza; return p ? [[1 - p, ...this.mueve(x, y, a)], [p / 2, ...this.mueve(x, y, (a + 1) % 4)], [p / 2, ...this.mueve(x, y, (a + 3) % 4)]] : [[1, ...this.mueve(x, y, a)]]; }
  valor(gam = 0.95, n = 200) { const V = this.M.map((f) => [...f].map(() => 0)); for (let k = 0; k < n; k++) for (let y = 0; y < this.ny; y++) for (let x = 0; x < this.nx; x++) if (this.c(x, y) !== '#' && !this.fin(x, y)) V[y][x] = max(...[0, 1, 2, 3].map((a) => this.trans(x, y, a).reduce((s, [p, i, j]) => s + p * (this.premio(i, j) + (this.fin(i, j) ? 0 : gam * V[j][i])), 0))); return V; }
}
export class QLearning {
  constructor(E, { a = 0.3, g = 0.95, e = 0.2, r }) { Object.assign(this, { E, a, g, e, r }); this.Q = E.M.map((f) => [...f].map(() => [0, 0, 0, 0])); }
  mejor(x, y) { const q = this.Q[y][x]; return q.indexOf(max(...q)); }
  paso(x, y) { const A = this.r() < this.e ? floor(this.r() * 4) : this.mejor(x, y); let u = this.r(), s = [x, y]; for (const [p, i, j] of this.E.trans(x, y, A)) { if ((u -= p) <= 0) { s = [i, j]; break; } } const R = this.E.premio(...s), f = this.E.fin(...s), q = this.Q[y][x]; q[A] += this.a * (R + (f ? 0 : this.g * max(...this.Q[s[1]][s[0]])) - q[A]); return { s, R, f, A }; }
  episodio(x, y, n = 200) { let s = [x, y], G = 0, k = 0; for (; k < n; k++) { const p = this.paso(...s); G += p.R; s = p.s; if (p.f) break; } return { G, k, meta: this.E.c(...s) === 'M' }; }
}
