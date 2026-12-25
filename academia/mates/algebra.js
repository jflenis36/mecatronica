// Álgebra lineal densa para matrices pequeñas (arreglos de filas). Sin dependencias ni acceso a la página.
const { abs, sqrt, hypot, max } = Math;
export const ceros = (n, m = n) => Array.from({ length: n }, () => Array(m).fill(0));
export const ident = (n) => ceros(n).map((f, i) => ((f[i] = 1), f));
export const diag = (d) => d.map((x, i) => d.map((_, j) => (i === j ? x : 0)));
export const copia = (A) => A.map((f) => f.slice());
export const tras = (A) => A[0].map((_, j) => A.map((f) => f[j]));
export const mul = (A, B) => { const m = B[0].length, k = B.length; return A.map((f) => { const s = Array(m).fill(0); for (let l = 0; l < k; l++) { const a = f[l]; if (a) for (let j = 0; j < m; j++) s[j] += a * B[l][j]; } return s; }); };
export const mv = (A, x) => A.map((f) => f.reduce((s, a, j) => s + a * x[j], 0));
export const suma = (A, B, k = 1) => A.map((f, i) => f.map((a, j) => a + k * B[i][j]));
export const esc = (A, k) => A.map((f) => f.map((a) => a * k));
export const col = (x) => x.map((a) => [a]);
export const punto = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
export const cruz = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
export const norma = (v) => hypot(...v);
export const unit = (v) => { const n = norma(v) || 1; return v.map((x) => x / n); };
export const vmas = (a, b, k = 1) => a.map((x, i) => x + k * b[i]);
export const vpor = (a, k) => a.map((x) => x * k);

// Factorización LU con pivoteo parcial. Devuelve null si la matriz es singular.
export function lu(A0) {
  const A = copia(A0), n = A.length, p = A.map((_, i) => i); let s = 1;
  for (let k = 0; k < n; k++) {
    let q = k; for (let i = k + 1; i < n; i++) if (abs(A[i][k]) > abs(A[q][k])) q = i;
    if (abs(A[q][k]) < 1e-14) return null;
    if (q !== k) { [A[k], A[q]] = [A[q], A[k]]; [p[k], p[q]] = [p[q], p[k]]; s = -s; }
    for (let i = k + 1; i < n; i++) { const f = (A[i][k] /= A[k][k]); if (f) for (let j = k + 1; j < n; j++) A[i][j] -= f * A[k][j]; }
  }
  return { A, p, s };
}
export function resuelve(A, b) {
  const F = lu(A); if (!F) return null; const n = b.length, x = F.p.map((i) => b[i]);
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) x[i] -= F.A[i][j] * x[j];
  for (let i = n - 1; i >= 0; i--) { for (let j = i + 1; j < n; j++) x[i] -= F.A[i][j] * x[j]; x[i] /= F.A[i][i]; }
  return x;
}
export const det = (A) => { const F = lu(A); return F ? F.A.reduce((d, f, i) => d * f[i], F.s) : 0; };
export function inv(A) { const n = A.length, c = ident(n).map((e) => resuelve(A, e)); return c[0] ? tras(c) : null; }

// Valores y vectores propios de una matriz simétrica (rotaciones de Jacobi), en orden ascendente.
export function autoSim(A0) {
  const n = A0.length, A = copia(A0), V = ident(n);
  for (let it = 0; it < 80; it++) {
    let o = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) o += A[i][j] ** 2; if (o < 1e-22) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (abs(A[p][q]) < 1e-300) continue; const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (abs(th) + sqrt(th * th + 1)), c = 1 / sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - s * b; A[k][q] = s * a + c * b; }
      for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - s * b; A[q][k] = s * a + c * b; }
      for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - s * b; V[k][q] = s * a + c * b; }
    }
  }
  const o = A.map((f, i) => [f[i], V.map((r) => r[i])]).sort((a, b) => a[0] - b[0]);
  return { val: o.map((x) => x[0]), vec: o.map((x) => x[1]) };
}
// Polinomio característico por Faddeev-LeVerrier: coeficientes de mayor a menor grado, el primero vale 1.
export function caracteristico(A) { const n = A.length, c = [1]; let M = ceros(n); for (let k = 1; k <= n; k++) { M = suma(mul(A, M), esc(ident(n), c[k - 1])); const AM = mul(A, M); c.push(-AM.reduce((s, f, i) => s + f[i], 0) / k); } return c; }
// Descomposición en valores singulares A = U diag(s) Vᵀ (s en orden descendente).
export function svd(A) {
  const { val, vec } = autoSim(mul(tras(A), A)), s = val.map((x) => sqrt(max(0, x))).reverse(), V = vec.reverse();
  const U = V.map((v, i) => (s[i] > 1e-12 ? vpor(mv(A, v), 1 / s[i]) : A.map(() => 0)));
  return { U: tras(U), s, V: tras(V) };
}
export const rango = (A, tol = 1e-9) => { const B = A.length < A[0].length ? tras(A) : A, { s } = svd(B); return s.filter((x) => x > tol * max(1, s[0])).length; };
// Seudoinversa amortiguada: con mu = 0 es la de Moore-Penrose (rango completo).
export function pinv(A, mu = 0) { const T = tras(A); if (A.length <= A[0].length) { const G = inv(suma(mul(A, T), esc(ident(A.length), mu * mu))); return G && mul(T, G); } const G = inv(suma(mul(T, A), esc(ident(T.length), mu * mu))); return G && mul(G, T); }
// Exponencial de matriz por escalado y cuadratura con serie de Taylor.
export function expm(A) { const m = max(...A.map((f) => f.reduce((s, x) => s + abs(x), 0))), k = max(0, Math.ceil(Math.log2(m || 1)) + 3), B = esc(A, 2 ** -k); let S = ident(A.length), T = S; for (let i = 1; i < 14; i++) { T = esc(mul(T, B), 1 / i); S = suma(S, T); } for (let i = 0; i < k; i++) S = mul(S, S); return S; }
// Mínimos cuadrados por ecuaciones normales: minimiza |Ax − b|.
export const minimos = (A, b) => { const T = tras(A); return resuelve(mul(T, A), mv(T, b)); };
