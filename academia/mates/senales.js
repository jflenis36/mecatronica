// Procesamiento digital de señales: transformada, ventanas, filtros, muestreo y cuantización.
import { cx, cmas, cmul, cdiv, cpol, cabs, pval } from './complejo.js';
const { PI, sin, cos, tan, sqrt, round, floor, max, min, log2, ceil } = Math;
// FFT de longitud potencia de dos. Devuelve [reales, imaginarias].
export function fft(re, im = re.map(() => 0)) {
  const n = re.length, R = Float64Array.from(re), I = Float64Array.from(im);
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [R[i], R[j]] = [R[j], R[i]]; [I[i], I[j]] = [I[j], I[i]]; } }
  for (let L = 2; L <= n; L <<= 1) { const a = (-2 * PI) / L; for (let i = 0; i < n; i += L) for (let k = 0; k < L / 2; k++) { const c = cos(a * k), s = sin(a * k), p = i + k, q = p + L / 2, x = R[q] * c - I[q] * s, y = R[q] * s + I[q] * c; R[q] = R[p] - x; I[q] = I[p] - y; R[p] += x; I[p] += y; } }
  return [R, I];
}
export const hann = (n) => Array.from({ length: n }, (_, i) => 0.5 - 0.5 * cos((2 * PI * i) / (n - 1)));
// Espectro de amplitud de un solo lado: [[Hz, amplitud], …]. Con ventana compensa su ganancia.
export function espectro(x, fs, ventana = false) { const n = 2 ** floor(log2(x.length)), w = ventana ? hann(n) : null, g = w ? w.reduce((a, b) => a + b) / n : 1, [R, I] = fft(x.slice(0, n).map((v, i) => (w ? v * w[i] : v))); return Array.from({ length: n / 2 + 1 }, (_, k) => [(k * fs) / n, ((k && k < n / 2 ? 2 : 1) * Math.hypot(R[k], I[k])) / n / g]); }
export const convol = (x, h) => x.map((_, i) => h.reduce((s, c, k) => s + (i - k >= 0 ? c * x[i - k] : 0), 0));
// Filtro IIR directo: b y a en potencias de z⁻¹, con a[0] = 1.
export const iir = (b, a, x) => { const y = []; x.forEach((_, n) => y.push(b.reduce((s, c, k) => s + c * (x[n - k] ?? 0), 0) - a.slice(1).reduce((s, c, k) => s + c * (y[n - k - 1] ?? 0), 0))); return y; };
export const pasaBajos1 = (fc, fs) => { const a = 1 - Math.exp((-2 * PI * fc) / fs); return { b: [a], a: [1, a - 1] }; };
// Sección de segundo orden por transformación bilineal con corrección de frecuencia.
export function biquad(tipo, fc, fs, Q = Math.SQRT1_2) { const w = (2 * PI * fc) / fs, c = cos(w), k = sin(w) / (2 * Q), n = 1 + k, B = { bajo: [(1 - c) / 2, 1 - c, (1 - c) / 2], alto: [(1 + c) / 2, -1 - c, (1 + c) / 2], banda: [k, 0, -k], muesca: [1, -2 * c, 1] }[tipo]; return { b: B.map((x) => x / n), a: [1, (-2 * c) / n, (1 - k) / n] }; }
// Filtro FIR pasa bajos por ventana de Hamming, ganancia unitaria en continua.
export function fir(fc, fs, n = 31) { const m = (n - 1) / 2, h = Array.from({ length: n }, (_, i) => { const k = i - m, s = k ? sin((2 * PI * fc * k) / fs) / (PI * k) : (2 * fc) / fs; return s * (0.54 - 0.46 * cos((2 * PI * i) / (n - 1))); }), g = h.reduce((a, b) => a + b); return h.map((x) => x / g); }
export const respuesta = ({ b, a }, f, fs) => { const z = cpol(1, (-2 * PI * f) / fs), P = (p) => p.reduceRight((s, c) => cmas(cmul(s, z), cx(c)), [0, 0]); return cdiv(P(b), P(a)); };
export const alias = (f, fs) => Math.abs(f - fs * round(f / fs));
export const cuantiza = (v, bits, ref) => { const n = 2 ** bits, c = min(n - 1, max(0, floor((v / ref) * n))); return { cuenta: c, v: ((c + 0.5) * ref) / n, lsb: ref / n }; };
// Coeficientes de Fourier de una función periódica por integración numérica.
export function serie(f, T, N, m = 2000) { const h = T / m, a = [], b = []; for (let n = 0; n <= N; n++) { let p = 0, q = 0; for (let i = 0; i < m; i++) { const t = (i + 0.5) * h; p += f(t) * cos((2 * PI * n * t) / T); q += f(t) * sin((2 * PI * n * t) / T); } a.push((2 * p) / m); b.push((2 * q) / m); } a[0] /= 2; return { a, b, suma: (t, K = N) => { let s = a[0]; for (let n = 1; n <= K; n++) s += a[n] * cos((2 * PI * n * t) / T) + b[n] * sin((2 * PI * n * t) / T); return s; } }; }
export const siguiente2 = (n) => 2 ** ceil(log2(n));
export const rms = (x) => sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
