// Teoría de control: funciones de transferencia, respuesta en frecuencia, espacio de estados y reguladores.
// Función de transferencia: { n: numerador, d: denominador } con coeficientes de mayor a menor grado.
import { pval, pmul, pmas, limpia, raices, cdiv, cabs, carg, cmul } from './complejo.js';
import { ceros, ident, mul, tras, suma, esc, inv, expm, mv, rango, resuelve } from './algebra.js';
const { PI, log10, abs, exp, sqrt, max, min } = Math;
export const tf = (n, d) => ({ n: limpia(n), d: limpia(d) });
export const serieTF = (a, b) => tf(pmul(a.n, b.n), pmul(a.d, b.d));
export const paralelo = (a, b) => tf(pmas(pmul(a.n, b.d), pmul(b.n, a.d)), pmul(a.d, b.d));
export const lazo = (g, h = { n: [1], d: [1] }) => tf(pmul(g.n, h.d), pmas(pmul(g.d, h.d), pmul(g.n, h.n)));
export const polos = (g) => raices(g.d), ceros_ = (g) => raices(g.n);
export const estable = (g) => polos(g).every((p) => p[0] < -1e-9);
// Respuesta en jω con retardo opcional (segundos).
export const enJw = (g, w, L = 0) => { const z = cdiv(pval(g.n, [0, w]), pval(g.d, [0, w])); return L ? cmul(z, [Math.cos(w * L), -Math.sin(w * L)]) : z; };
// Diagrama de Bode con la fase continua: [{ w, db, f }].
export function bode(g, a = 0.01, b = 1000, n = 300, L = 0) { const s = []; let ant = null; const cero = raices(g.d).filter((p) => Math.hypot(...p) < 1e-9).length; for (let i = 0; i <= n; i++) { const w = a * (b / a) ** (i / n), z = enJw(g, w, L); let f = (carg(z) * 180) / PI; if (ant === null) { const q = -90 * cero; while (f - q > 190) f -= 360; while (q - f > 190) f += 360; } else { while (f - ant > 180) f -= 360; while (ant - f > 180) f += 360; } ant = f; s.push({ w, db: 20 * log10(cabs(z) || 1e-300), f }); } return s; }
// Márgenes de ganancia y fase sobre el lazo abierto.
export function margenes(g, L = 0) { const B = bode(g, 1e-3, 1e5, 4000, L); let mf = Infinity, wc = NaN, mg = Infinity, wp = NaN; for (let i = 1; i < B.length; i++) { const p = B[i - 1], q = B[i]; if (p.db > 0 !== q.db > 0) { const k = p.db / (p.db - q.db), f = p.f + k * (q.f - p.f); if (Number.isNaN(wc)) { wc = p.w * (q.w / p.w) ** k; mf = 180 + f; } } if ((p.f + 180) * (q.f + 180) < 0 && Number.isNaN(wp)) { const k = (p.f + 180) / (p.f - q.f); wp = p.w * (q.w / p.w) ** k; mg = -(p.db + k * (q.db - p.db)); } } return { mf, wc, mg, wp }; }
// Forma canónica controlable.
export function aEstados(g) { const a = g.d.map((x) => x / g.d[0]), n = a.length - 1, b0 = Array(n + 1 - g.n.length).fill(0).concat(g.n.map((x) => x / g.d[0])), D = b0[0], A = ceros(n), B = ceros(n, 1), C = [Array(n).fill(0)]; for (let i = 0; i < n - 1; i++) A[i][i + 1] = 1; if (n) { for (let j = 0; j < n; j++) { A[n - 1][j] = -a[n - j]; C[0][j] = b0[n - j] - a[n - j] * D; } B[n - 1][0] = 1; } return { A, B, C, D }; }
export function discretiza(A, B, h) { const n = A.length, m = B[0].length, M = ceros(n + m); A.forEach((f, i) => { f.forEach((x, j) => (M[i][j] = x * h)); B[i].forEach((x, j) => (M[i][n + j] = x * h)); }); const E = expm(M); return { A: E.slice(0, n).map((f) => f.slice(0, n)), B: E.slice(0, n).map((f) => f.slice(n)) }; }
// Respuesta de g a la entrada u(t), exacta para entradas constantes por tramos: [[t, y], …].
export function responde(g, u, T, n = 400) { const S = aEstados(g), h = T / n; if (!S.A.length) return Array.from({ length: n + 1 }, (_, i) => [i * h, S.D * u(i * h)]); const { A, B } = discretiza(S.A, S.B, h), s = []; let x = S.A.map(() => 0); for (let i = 0; i <= n; i++) { const t = i * h, w = u(t); s.push([t, S.C[0].reduce((q, c, j) => q + c * x[j], 0) + S.D * w]); x = mv(A, x).map((v, j) => v + B[j][0] * w); } return s; }
export const escalon = (g, T, n) => responde(g, () => 1, T, n);
// Medidas de una respuesta al escalón: subida 10-90 %, pico, sobrepaso, establecimiento 2 % y valor final.
export function medidas(y, fin = y.at(-1)[1]) { const e = y.map(([t, v]) => [t, v / fin]), cruza = (q) => e.find((p) => p[1] >= q)?.[0] ?? NaN, pk = e.reduce((a, b) => (b[1] > a[1] ? b : a)); let ts = 0; for (const [t, v] of e) if (abs(v - 1) > 0.02) ts = t; return { tr: cruza(0.9) - cruza(0.1), tp: pk[0], Mp: max(0, pk[1] - 1), ts, fin }; }
// Tabla de Routh: devuelve la primera columna; los cambios de signo cuentan polos en el semiplano derecho.
export function routh(d) { const m = Math.ceil(d.length / 2), F = [Array.from({ length: m }, (_, i) => d[2 * i] ?? 0), Array.from({ length: m }, (_, i) => d[2 * i + 1] ?? 0)]; for (let i = 2; i < d.length; i++) { const a = F[i - 2], b = F[i - 1], p = b[0] || 1e-9; F.push(Array.from({ length: m }, (_, j) => (p * (a[j + 1] ?? 0) - a[0] * (b[j + 1] ?? 0)) / p)); } const c = F.map((f) => f[0]); return { tabla: F, col: c, cambios: c.slice(1).filter((x, i) => x * c[i] < 0).length }; }
export const lugar = (g, ks) => ks.map((k) => raices(pmas(g.d, g.n, k)));
// Controlabilidad, observabilidad y diseño de realimentación.
export const ctrb = (A, B) => { let M = B, S = B.map((f) => [...f]); for (let i = 1; i < A.length; i++) { M = mul(A, M); S = S.map((f, j) => [...f, ...M[j]]); } return S; };
export const obsv = (A, C) => tras(ctrb(tras(A), tras(C)));
export const controlable = (A, B) => rango(ctrb(A, B)) === A.length, observable = (A, C) => rango(obsv(A, C)) === A.length;
// Fórmula de Ackermann para una entrada: K tal que los polos de A − BK sean los pedidos.
export function ackermann(A, B, ps) { const n = A.length, p = ps.reduce((q, r) => { const s = Array(q.length + 1).fill(0).map(() => [0, 0]); q.forEach((c, i) => { s[i] = [s[i][0] + c[0], s[i][1] + c[1]]; const m = cmul(c, [-r[0], -r[1]]); s[i + 1] = [s[i + 1][0] + m[0], s[i + 1][1] + m[1]]; }); return s; }, [[1, 0]]).map((c) => c[0]); let P = ceros(n); for (const c of p) P = suma(mul(P, A), esc(ident(n), c)); const Ci = inv(ctrb(A, B)); return Ci && mul([Ci[n - 1]], P); }
// Regulador cuadrático lineal: integra la ecuación de Riccati discreta hasta su valor estacionario.
export function dlqr(A, B, Q, Rr, it = 5000) { let P = Q; const At = tras(A), Bt = tras(B); for (let i = 0; i < it; i++) { const BP = mul(Bt, P), K = mul(inv(suma(Rr, mul(BP, B))), mul(BP, A)), N = suma(Q, mul(mul(At, P), suma(A, mul(B, K), -1))); const d = max(...N.flatMap((f, r) => f.map((x, c) => abs(x - P[r][c])))); P = N.map((f, r) => f.map((x, c) => (x + N[c][r]) / 2)); if (d < 1e-10 * max(1, abs(P[0][0]))) break; } const BP = mul(Bt, P); return { K: mul(inv(suma(Rr, mul(BP, B))), mul(BP, A)), P }; }
export function lqr(A, B, Q, R) { const n = A.length, h = 1e-3, D = discretiza(A, B, h); const { K, P } = dlqr(D.A, D.B, esc(Q, h), esc(R, h), 60000); return { K, P }; }
// PID discreto con derivada filtrada sobre la medida, saturación y anti-windup por retrocálculo.
// La integral se congela mientras el actuador está saturado y el error empujaría más hacia el límite.
export class PID {
  constructor({ kp = 1, ki = 0, kd = 0, N = 20, min: a = -Infinity, max: b = Infinity, aw = true } = {}) { Object.assign(this, { kp, ki, kd, N, a, b, aw }); this.reinicia(); }
  reinicia() { this.i = 0; this.d = 0; this.y = null; }
  paso(r, y, h) { const e = r - y; if (this.y === null) this.y = y; const f = this.N * h; this.d = (this.d - this.kd * this.N * (y - this.y)) / (1 + f); this.y = y; const p = this.kp * e, v = p + this.i + this.d, u = min(this.b, max(this.a, v)); const di = this.ki * e * h; if (!(this.aw && ((v > this.b && di > 0) || (v < this.a && di < 0)))) this.i += di; Object.assign(this, { p, u, e, v }); return u; }
}
// Segundo orden: relación entre amortiguamiento, sobrepaso y tiempos.
export const seg2 = { Mp: (z) => (z < 1 ? exp((-PI * z) / sqrt(1 - z * z)) : 0), z: (M) => { const l = Math.log(M); return -l / sqrt(PI * PI + l * l); }, tp: (z, w) => PI / (w * sqrt(1 - z * z)), ts: (z, w) => 4 / (z * w) };
// Aproximación de Padé de primer orden de un retardo.
export const pade = (L) => tf([-L / 2, 1], [L / 2, 1]);
