// Probabilidad y estadística para ingeniería. El generador con semilla hace repetible cada experimento.
import { minimos, tras, mul, inv } from './algebra.js';
const { sqrt, exp, log, abs, PI, cos, floor, max, min } = Math;
export function azar(semilla = 1) { let a = semilla >>> 0; const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r.normal = (m = 0, s = 1) => m + s * sqrt(-2 * log(1 - r())) * cos(2 * PI * r()); return r; }
export const media = (x) => x.reduce((s, v) => s + v, 0) / x.length;
export const varianza = (x) => { const m = media(x); return x.reduce((s, v) => s + (v - m) ** 2, 0) / (x.length - 1); };
export const desv = (x) => sqrt(varianza(x));
export const percentil = (x, p) => { const o = [...x].sort((a, b) => a - b), k = (o.length - 1) * p, i = floor(k); return o[i] + (k - i) * ((o[i + 1] ?? o[i]) - o[i]); };
export function correlacion(x, y) { const a = media(x), b = media(y); let s = 0, p = 0, q = 0; x.forEach((v, i) => { s += (v - a) * (y[i] - b); p += (v - a) ** 2; q += (y[i] - b) ** 2; }); return s / sqrt(p * q); }
export function histograma(x, n = 20, a = min(...x), b = max(...x)) { const w = (b - a) / n || 1, h = Array(n).fill(0); for (const v of x) { const i = floor((v - a) / w); if (i >= 0 && (i < n || v === b)) h[min(n - 1, i)]++; } return h.map((c, i) => ({ x: a + (i + 0.5) * w, n: c, d: c / (x.length * w) })); }
export const fNormal = (x, m = 0, s = 1) => exp(-((x - m) ** 2) / (2 * s * s)) / (s * sqrt(2 * PI));
// Función gamma (Lanczos) y beta incompleta regularizada: de ellas salen las distribuciones t y F.
export function lgamma(z) { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let x = z, t = x + 5.5, s = 1.000000000190015; t -= (x + 0.5) * log(t); for (const c of g) s += c / ++x; return -t + log((2.5066282746310005 * s) / z); }
export function betaI(a, b, x) {
  if (x <= 0) return 0; if (x >= 1) return 1; const k = exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * log(x) + b * log(1 - x));
  const cf = (a, b, x) => { let c = 1, d = 1 - ((a + b) * x) / (a + 1); d = 1 / (abs(d) < 1e-300 ? 1e-300 : d); let h = d; for (let m = 1; m < 300; m++) { let q = (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m)); d = 1 / (1 + q * d); c = 1 + q / c; h *= d * c; q = (-(a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1)); d = 1 / (1 + q * d); c = 1 + q / c; const e = d * c; h *= e; if (abs(e - 1) < 1e-14) break; } return h; };
  return x < (a + 1) / (a + b + 2) ? (k * cf(a, b, x)) / a : 1 - (k * cf(b, a, 1 - x)) / b;
}
export const cdfT = (t, v) => { const p = betaI(v / 2, 0.5, v / (v + t * t)) / 2; return t > 0 ? 1 - p : p; };
export const cdfF = (f, a, b) => (f <= 0 ? 0 : betaI(a / 2, b / 2, (a * f) / (a * f + b)));
export const cdfNormal = (x, m = 0, s = 1) => { const z = (x - m) / s; return abs(z) < 1e-12 ? 0.5 : cdfT(z, 1e7); };
const invierte = (F, p, a, b) => { for (let i = 0; i < 100; i++) { const c = (a + b) / 2; if (F(c) < p) a = c; else b = c; } return (a + b) / 2; };
export const tCrit = (conf, v) => invierte((t) => cdfT(t, v), 1 - (1 - conf) / 2, 0, 700);
export const zCrit = (conf) => invierte((t) => cdfNormal(t), 1 - (1 - conf) / 2, 0, 40);
// Intervalo de confianza de la media con varianza desconocida.
export const intervalo = (x, conf = 0.95) => { const m = media(x), e = (tCrit(conf, x.length - 1) * desv(x)) / sqrt(x.length); return { m, e, a: m - e, b: m + e }; };
// Prueba t de Welch para dos muestras independientes.
export function welch(x, y) { const a = varianza(x) / x.length, b = varianza(y) / y.length, t = (media(x) - media(y)) / sqrt(a + b), v = (a + b) ** 2 / (a * a / (x.length - 1) + b * b / (y.length - 1)); return { t, v, p: 2 * (1 - cdfT(abs(t), v)), d: (media(x) - media(y)) / sqrt((varianza(x) + varianza(y)) / 2) }; }
export function anova(G) { const T = G.flat(), m = media(T), k = G.length, n = T.length, e = G.reduce((s, g) => s + g.length * (media(g) - m) ** 2, 0), d = G.reduce((s, g) => s + g.reduce((q, x) => q + (x - media(g)) ** 2, 0), 0), F = e / (k - 1) / (d / (n - k)); return { F, a: k - 1, b: n - k, p: 1 - cdfF(F, k - 1, n - k), eta2: e / (e + d) }; }
// Regresión polinómica por mínimos cuadrados: coeficientes [b0, b1, …], incertidumbre estándar y R².
export function regresion(x, y, g = 1) { const A = x.map((v) => Array.from({ length: g + 1 }, (_, i) => v ** i)), b = minimos(A, y), f = (v) => b.reduce((s, c, i) => s + c * v ** i, 0), m = media(y), se = y.reduce((s, v, i) => s + (v - f(x[i])) ** 2, 0), s2 = se / max(1, x.length - g - 1), C = inv(mul(tras(A), A)); return { b, f, r2: 1 - se / y.reduce((s, v) => s + (v - m) ** 2, 0), u: C.map((q, i) => sqrt(s2 * q[i])), s: sqrt(s2) }; }
// Propagación de incertidumbre: lineal (GUM) y por Monte Carlo. X = [[valor, u], …].
export function propaga(f, X) { const x = X.map((q) => q[0]), c = X.map(([v, u], i) => { const h = (abs(v) || 1) * 1e-5, a = x.slice(), b = x.slice(); a[i] += h; b[i] -= h; return ((f(...a) - f(...b)) / (2 * h)) * u; }); return { y: f(...x), u: sqrt(c.reduce((s, q) => s + q * q, 0)), c }; }
export const montecarlo = (f, X, n = 5000, r = azar(7)) => Array.from({ length: n }, () => f(...X.map(([v, u]) => r.normal(v, u))));
