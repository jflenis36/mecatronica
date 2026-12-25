// Métodos numéricos: ecuaciones diferenciales, raíces, integrales, interpolación y optimización.
import { resuelve } from './algebra.js';
const { abs, max, min } = Math;
const lin = (x, k, h) => x.map((v, i) => v + h * k[i]);
// Un paso de integración. f(t, x) devuelve la derivada del vector x.
export const euler = (f, t, x, h) => lin(x, f(t, x), h);
export const heun = (f, t, x, h) => { const a = f(t, x), b = f(t + h, lin(x, a, h)); return x.map((v, i) => v + (h * (a[i] + b[i])) / 2); };
export const rk4 = (f, t, x, h) => { const a = f(t, x), b = f(t + h / 2, lin(x, a, h / 2)), c = f(t + h / 2, lin(x, b, h / 2)), d = f(t + h, lin(x, c, h)); return x.map((v, i) => v + (h * (a[i] + 2 * b[i] + 2 * c[i] + d[i])) / 6); };
// Integra de t0 a t1 con n pasos y devuelve la trayectoria [[t, x], …].
export function integra(f, x0, t0, t1, n, paso = rk4) { const h = (t1 - t0) / n, s = [[t0, x0]]; let x = x0; for (let i = 0; i < n; i++) { x = paso(f, t0 + i * h, x, h); s.push([t0 + (i + 1) * h, x]); } return s; }
// Runge-Kutta-Fehlberg 4(5) con paso adaptable. Devuelve la trayectoria y el número de evaluaciones.
export function rk45(f, x0, t0, t1, tol = 1e-6) {
  const B = [[], [1 / 4], [3 / 32, 9 / 32], [1932 / 2197, -7200 / 2197, 7296 / 2197], [439 / 216, -8, 3680 / 513, -845 / 4104], [-8 / 27, 2, -3544 / 2565, 1859 / 4104, -11 / 40]], C = [0, 1 / 4, 3 / 8, 12 / 13, 1, 1 / 2], b5 = [16 / 135, 0, 6656 / 12825, 28561 / 56430, -9 / 50, 2 / 55], b4 = [25 / 216, 0, 1408 / 2565, 2197 / 4104, -1 / 5, 0];
  let t = t0, x = x0, h = (t1 - t0) / 50, ev = 0; const s = [[t, x]];
  for (let it = 0; it < 20000 && t < t1 - 1e-12; it++) { h = min(h, t1 - t); const k = []; for (let i = 0; i < 6; i++) k.push(f(t + C[i] * h, x.map((v, q) => v + h * B[i].reduce((a, b, j) => a + b * k[j][q], 0)))); ev += 6; const y = x.map((v, q) => v + h * b5.reduce((a, b, j) => a + b * k[j][q], 0)), e = max(1e-16, ...x.map((_, q) => abs(h * b5.reduce((a, b, j) => a + (b - b4[j]) * k[j][q], 0)))); if (e <= tol) { t += h; x = y; s.push([t, x]); } h *= min(4, max(0.1, 0.9 * (tol / e) ** 0.2)); }
  return { s, ev };
}
export function biseccion(f, a, b, tol = 1e-10) { let fa = f(a); if (fa * f(b) > 0) return NaN; const s = []; while (b - a > tol) { const c = (a + b) / 2, fc = f(c); s.push(c); if (fa * fc <= 0) b = c; else { a = c; fa = fc; } } return Object.assign([(a + b) / 2], { pasos: s })[0]; }
// Newton-Raphson. Devuelve la lista de iteraciones; la última es la raíz si convergió.
export function newton(f, df, x, n = 30, tol = 1e-12) { const s = [x]; for (let i = 0; i < n; i++) { const d = df(x); if (abs(d) < 1e-300) break; const y = x - f(x) / d; s.push(y); if (abs(y - x) < tol * max(1, abs(y))) break; x = y; } return s; }
export const derivada = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
export const gradiente = (f, x, h = 1e-5) => x.map((_, i) => { const a = x.slice(), b = x.slice(); a[i] += h; b[i] -= h; return (f(a) - f(b)) / (2 * h); });
export const hessiana = (f, x, h = 1e-4) => x.map((_, i) => gradiente((y) => gradiente(f, y, h)[i], x, h));
export const trapecio = (f, a, b, n = 100) => { const h = (b - a) / n; let s = (f(a) + f(b)) / 2; for (let i = 1; i < n; i++) s += f(a + i * h); return s * h; };
export const simpson = (f, a, b, n = 200) => { n += n % 2; const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
// Descenso de gradiente, con inercia opcional, y Newton multivariable. Devuelven el recorrido.
export function descenso(f, x, { a = 0.1, beta = 0, n = 100 } = {}) { const s = [x]; let v = x.map(() => 0); for (let i = 0; i < n; i++) { const g = gradiente(f, x); v = v.map((q, j) => beta * q - a * g[j]); x = x.map((q, j) => q + v[j]); if (!x.every((q) => abs(q) < 1e6)) break; s.push(x); } return s; }
export function newtonMin(f, x, n = 20) { const s = [x]; for (let i = 0; i < n; i++) { const g = gradiente(f, x), d = resuelve(hessiana(f, x), g); if (!d) break; x = x.map((q, j) => q - d[j]); s.push(x); if (Math.hypot(...d) < 1e-9) break; } return s; }
// Nelder-Mead: minimiza sin derivadas.
export function nelder(f, x0, paso = 0.5, n = 400) { let S = [x0, ...x0.map((_, i) => x0.map((v, j) => v + (i === j ? paso : 0)))].map((x) => [f(x), x]); const m = x0.length, ord = () => S.sort((a, b) => a[0] - b[0]); for (let i = 0; i < n; i++) { ord(); if (abs(S[m][0] - S[0][0]) < 1e-14) break; const c = x0.map((_, j) => S.slice(0, m).reduce((s, q) => s + q[1][j], 0) / m), P = (k) => { const x = c.map((v, j) => v + k * (S[m][1][j] - v)); return [f(x), x]; }, r = P(-1); if (r[0] < S[0][0]) { const e = P(-2); S[m] = e[0] < r[0] ? e : r; } else if (r[0] < S[m - 1][0]) S[m] = r; else { const k = P(r[0] < S[m][0] ? -0.5 : 0.5); if (k[0] < min(r[0], S[m][0])) S[m] = k; else S = S.map((q, j) => (j ? ((x) => [f(x), x])(q[1].map((v, l) => (v + S[0][1][l]) / 2)) : q)); } } ord(); return { x: S[0][1], f: S[0][0] }; }
// Interpolación: polinomio de Lagrange y trazador cúbico natural.
export const lagrange = (X, Y) => (x) => X.reduce((s, xi, i) => s + Y[i] * X.reduce((p, xj, j) => (i === j ? p : (p * (x - xj)) / (xi - xj)), 1), 0);
export function trazador(X, Y) {
  const n = X.length - 1, h = X.slice(1).map((x, i) => x - X[i]), A = X.map(() => Array(n + 1).fill(0)), b = Array(n + 1).fill(0); A[0][0] = A[n][n] = 1;
  for (let i = 1; i < n; i++) { A[i][i - 1] = h[i - 1]; A[i][i] = 2 * (h[i - 1] + h[i]); A[i][i + 1] = h[i]; b[i] = 6 * ((Y[i + 1] - Y[i]) / h[i] - (Y[i] - Y[i - 1]) / h[i - 1]); }
  const M = resuelve(A, b); return (x) => { let i = 0; while (i < n - 1 && x > X[i + 1]) i++; const a = X[i + 1] - x, c = x - X[i]; return (M[i] * a ** 3 + M[i + 1] * c ** 3) / (6 * h[i]) + (Y[i] / h[i] - (M[i] * h[i]) / 6) * a + (Y[i + 1] / h[i] - (M[i + 1] * h[i]) / 6) * c; };
}
// Difusión en una barra con temperaturas fijas en los extremos (Crank-Nicolson, siempre estable).
export function difusion(u, r) { const n = u.length, A = u.map((_, i) => u.map((_, j) => (i === j ? (i % (n - 1) ? 1 + r : 1) : i % (n - 1) && abs(i - j) === 1 ? -r / 2 : 0))), b = u.map((x, i) => (i % (n - 1) ? x + (r / 2) * (u[i - 1] - 2 * x + u[i + 1]) : x)); return resuelve(A, b); }
// Relajación de Laplace en rejilla. fijo[i][j] verdadero conserva el valor.
export function laplace(U, fijo, n = 1) { const N = U.length, M = U[0].length; for (let k = 0; k < n; k++) for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) if (!fijo[i][j]) { const v = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => U[min(N - 1, max(0, i + a))][min(M - 1, max(0, j + b))]); U[i][j] += 1.7 * ((v[0] + v[1] + v[2] + v[3]) / 4 - U[i][j]); } return U; }
