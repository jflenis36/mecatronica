// Herramientas comunes de los cartuchos: trigonometría en grados, vectores, formato de números y vistas.
const { sin, cos, PI, hypot, abs, max, min } = Math;
export const R = (g) => (g * PI) / 180, D = (r) => (r * 180) / PI, mix = (a, b, t) => a + (b - a) * t;
export const e = (t, a = 0, b = 1) => { const x = min(1, max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
export const num = (v, d) => { const a = abs(v); d ??= a >= 100 ? 0 : a >= 10 ? 1 : 2; return (a < 0.5 * 10 ** -d ? 0 : v).toLocaleString('es', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false }).replace('-', '−'); };
// Flecha polar: magnitud, azimut y elevación. pv trabaja en el plano vertical x-z.
export const pol = (F, a, h = 0) => [F * cos(R(h)) * cos(R(a)), F * cos(R(h)) * sin(R(a)), F * sin(R(h))];
export const pv = (F, a) => [F * cos(R(a)), 0, F * sin(R(a))];
export const mas = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), por = (a, k) => a.map((v) => v * k), uni = (a) => por(a, 1 / hypot(...a));
export const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
export const cerca = (a, b, tol = 0.02, piso = 0) => abs(a - b) <= max(tol * abs(b), piso);
export const elige = (rnd, l) => l[Math.floor(rnd() * l.length)];
// Resultado de un reto fallido: tipo de falla (para la escena), principio y explicación.
export const falla = (tipo, principio, texto, mas = {}) => ({ ok: false, tipo, principio, texto, ...mas });
// Vistas. FV: dibujos en el plano vertical, que en la página se inclinan como lámina desplegable.
export const FV = { mira: [0, 2.3, 0], desde: [0.4, 3.4, 13], plana: 0.6 }, TRES = { mira: [0, 1.7, 0], desde: [-4.5, 6.6, 12] }, TRES_ALTO = { ...TRES, plana: 0.42 }, PLANTA = { mira: [0, 0, 0], desde: [0.2, 13.5, 0.3] };
// Comprobación en serie. Regla: [campo, tipo, principio, texto, [[valor de un error típico, explicación], …]].
export function revisa(v, s, reglas, texto) { for (const [k, tipo, principio, txt, errores = []] of reglas) if (!cerca(v[k], s[k])) { const m = errores.find(([q]) => cerca(v[k], q)); return falla(tipo, principio, m ? m[1] : txt); } return { ok: true, texto }; }
