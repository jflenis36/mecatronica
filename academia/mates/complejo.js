// Números complejos [re, im] y polinomios (coeficientes de mayor a menor grado).
const { hypot, atan2, cos, sin, exp, abs, sqrt } = Math;
export const cx = (a, b = 0) => [a, b], cpol = (r, f) => [r * cos(f), r * sin(f)];
export const cmas = (a, b) => [a[0] + b[0], a[1] + b[1]], cres = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const cdiv = (a, b) => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
export const cabs = (a) => hypot(...a), carg = (a) => atan2(a[1], a[0]), cexp = (a) => cpol(exp(a[0]), a[1]), conj = (a) => [a[0], -a[1]];
export const csqrt = (a) => { const r = cabs(a), x = sqrt((r + a[0]) / 2), y = sqrt((r - a[0]) / 2); return [x, a[1] < 0 ? -y : y]; };
export const pval = (p, z) => p.reduce((s, c) => cmas(cmul(s, z), [c, 0]), [0, 0]);
export const pmul = (a, b) => { const r = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => (r[i + j] += x * y))); return r; };
export const pmas = (a, b, k = 1) => { const n = Math.max(a.length, b.length), r = Array(n).fill(0); a.forEach((x, i) => (r[n - a.length + i] += x)); b.forEach((x, i) => (r[n - b.length + i] += k * x)); return r; };
export const limpia = (p) => { let i = 0; while (i < p.length - 1 && abs(p[i]) < 1e-13) i++; return p.slice(i); };
// Todas las raíces a la vez (Durand-Kerner). Las parejas conjugadas se ajustan al eje real cuando corresponde.
export function raices(p0) {
  const p = limpia(p0), n = p.length - 1; if (n < 1) return []; const m = p.map((x) => x / p[0]), R = 1 + Math.max(...m.slice(1).map(abs));
  if (n === 1) return [[-m[1], 0]];
  if (n === 2) { const d = csqrt([m[1] ** 2 - 4 * m[2], 0]); return [[(-m[1] + d[0]) / 2, d[1] / 2], [(-m[1] - d[0]) / 2, -d[1] / 2]]; }
  let z = Array.from({ length: n }, (_, i) => cpol(R * 0.6, (2 * Math.PI * i) / n + 0.4));
  for (let it = 0; it < 500; it++) { let d = 0; z = z.map((x, i) => { let q = [1, 0]; z.forEach((y, j) => i !== j && (q = cmul(q, cres(x, y)))); const s = cdiv(pval(m, x), cabs(q) < 1e-300 ? [1e-300, 0] : q); d = Math.max(d, cabs(s)); return cres(x, s); }); if (d < 1e-13 * R) break; }
  return z.map(([a, b]) => [a, abs(b) < 1e-6 * Math.max(1, abs(a)) ? 0 : b]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
