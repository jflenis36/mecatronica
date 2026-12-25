// Evaluación numérica: lee números escritos a mano, compara con tolerancia y reconoce errores típicos.
import { azar } from '../mates/estadistica.js';
const { abs, PI, max, floor, round, log10 } = Math;
const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': '-' };
// Acepta 125,5 · 1.250,5 · 1.2e-3 · 3×10^-4 · −0,5 · 1/3 · 3/4. Devuelve NaN si no se entiende.
export function numero(t) {
  if (typeof t === 'number') return t; let s = String(t ?? '').trim().replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/[⁰¹²³⁴-⁹⁻]+/g, (m) => '^' + [...m].map((c) => SUP[c]).join('')); if (!s) return NaN;
  const q = s.match(/^([^/]+)\/([^/]+)$/); if (q) { const a = numero(q[1]), b = numero(q[2]); return b ? a / b : NaN; }
  s = s.replace(/[x×·*]10\^?\(?(-?\+?\d+)\)?$/i, 'e$1').replace(/^(-?)10\^\(?(-?\d+)\)?$/, '$11e$2');
  if (/,/.test(s) && /\./.test(s)) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, ''); else s = s.replace(',', '.');
  return /^-?\+?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s) ? Number(s) : NaN;
}
export const cerca = (v, s, tol = 0.02, piso = 0) => abs(v - s) <= max(tol * abs(s), piso, 1e-12);
// Formato en español. dec: número de decimales, 'e3' (científica) o nada (tres o cuatro cifras significativas).
export function fmt(v, dec) {
  if (typeof v !== 'number') return String(v); if (!Number.isFinite(v)) return v > 0 ? '∞' : v < 0 ? '−∞' : '?';
  const a = abs(v), dec_ = typeof dec === 'string' && dec[0] !== 'e' && dec !== '' ? Number(dec) : dec; if (typeof dec_ === 'string' && dec_[0] === 'e' || (dec_ === undefined && a && (a < 1e-3 || a >= 1e6))) { const n = typeof dec_ === 'string' ? Number(dec_.slice(1) || 2) : 2; if (!a) return '0'; let e = floor(log10(a) + 1e-12), m = v / 10 ** e; if (abs(Number(m.toFixed(n))) >= 10) { m /= 10; e++; } return m.toFixed(n).replace('.', ',').replace('-', '−') + '·10^' + e; }
  const n = dec_ ?? (a === 0 || abs(v - round(v)) < 1e-9 * max(1, a) ? 0 : a >= 100 ? 1 : a >= 10 ? 2 : a >= 1 ? 3 : Math.min(6, 3 - floor(log10(a)) - 1 + 0)); let s = v.toFixed(n); if (dec_ === undefined && s.includes('.')) s = s.replace(/\.?0+$/, ''); return (Number(s) === 0 ? s.replace('-', '') : s).replace('.', ',').replace('-', '−');
}
// Sustituye {{nombre}} o {{nombre:decimales}} por valores de los objetos dados.
export const rellena = (t, ...o) => { const v = Object.assign({}, ...o); return t.replace(/\{\{([^{}:]+)(?::([^{}]+))?\}\}/g, (_, k, d) => { const x = k.trim() in v ? v[k.trim()] : undefined; return x === undefined ? `⟦${k}⟧` : fmt(x, d); }); };
// Generador para enunciados: r.e(a, b, paso), r.de(lista), r.n(media, s).
export function dado(semilla = floor(Math.random() * 2 ** 31)) { const r = azar(semilla); return Object.assign(() => r(), { e: (a, b, p = 1) => { const n = round((b - a) / p); return Number((a + p * floor(r() * (n + 1))).toFixed(10)); }, de: (l) => l[floor(r() * l.length)], n: r.normal, semilla }); }
export const baraja = (l, r = Math.random) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Causas frecuentes de un resultado que difiere por un factor conocido.
const FACTORES = [[-1, 'El valor es correcto, pero el signo está al revés. Revisa el sentido que tomaste como positivo.'], [1000, 'Te sobra un factor de 1000. Revisa los prefijos (mili, kilo) al pasar a unidades SI.'], [1e-3, 'Te falta un factor de 1000. Revisa los prefijos (mili, kilo) al pasar a unidades SI.'], [1e6, 'Te sobra un factor de un millón. Revisa mm² o micro al pasar a unidades SI.'], [1e-6, 'Te falta un factor de un millón. Revisa mm² o micro al pasar a unidades SI.'], [180 / PI, 'Parece que dejaste el resultado en grados y se pide en radianes, o usaste grados donde iban radianes.'], [PI / 180, 'Parece que hay radianes donde se piden grados.'], [2 * PI, 'Difiere en 2π. Distingue la frecuencia en hercios de la pulsación en rad/s.'], [1 / (2 * PI), 'Difiere en 2π. Distingue la frecuencia en hercios de la pulsación en rad/s.'], [9.81, 'Difiere en 9,81. ¿Confundiste masa con peso?'], [1 / 9.81, 'Difiere en 9,81. ¿Confundiste masa con peso?'], [2, 'Obtuviste justo el doble. ¿Diámetro por radio, o te faltó un ½?'], [0.5, 'Obtuviste justo la mitad. ¿Radio por diámetro, o sobra un ½?'], [60, 'Difiere en 60. Revisa minutos y segundos.'], [1 / 60, 'Difiere en 60. Revisa minutos y segundos.'], [100, 'Difiere en 100. Revisa porcentajes o centímetros.'], [0.01, 'Difiere en 100. Revisa porcentajes o centímetros.'], [Math.SQRT2, 'Difiere en √2. Distingue el valor pico del valor eficaz.'], [Math.SQRT1_2, 'Difiere en √2. Distingue el valor pico del valor eficaz.']];
export const pista = (v, s) => (s && v ? FACTORES.find(([f]) => cerca(v, s * f, 0.004))?.[1] : null) ?? null;
// Evalúa una respuesta. ej: ejercicio, d: datos, v: textos escritos. Devuelve { ok, campos: { k: { ok, msg } } }.
export function evalua(ej, d, v) {
  const s = ej.s(d), campos = {}; let ok = true, falta = false;
  for (const [k, , , o] of ej.p) { if (Array.isArray(o)) { const bien = v[k] === s[k]; if (!v[k]) falta = true; campos[k] = { ok: bien, msg: !v[k] ? 'Elige una opción.' : bien ? '' : null }; } else { const x = numero(v[k]), tol = o ?? 0.02, piso = ej.piso?.[k] ?? (s[k] === 0 ? 0.01 : 0); if (Number.isNaN(x)) falta = true; const bien = !Number.isNaN(x) && cerca(x, s[k], tol, piso); campos[k] = { ok: bien, x, msg: Number.isNaN(x) ? 'Escribe un número, por ejemplo 12,5 o 3e-4.' : bien ? '' : null }; } ok &&= campos[k].ok; }
  if (!ok && !falta) for (const [k, , , o] of ej.p) { const c = campos[k]; if (c.ok || c.msg) continue; const m = (ej.m ?? []).find(([f]) => { const w = f(d, s); return k in w && (typeof w[k] === 'string' ? v[k] === w[k] : cerca(c.x, w[k], 0.01)); }); c.msg = m ? m[1] : (!Array.isArray(o) && pista(c.x, s[k])) || 'No coincide. Revisa el planteamiento antes que la aritmética.'; }
  return { ok, falta, campos, s };
}
