// Síntesis de ondas periódicas con armónicos y su espectro.
import { serie, rms } from '../mates/senales.js';
const F = { cuad: ['Cuadrada', (t) => (t < 0.5 ? 1 : -1)], tri: ['Triangular', (t) => 1 - 4 * Math.abs(t - 0.5)], sier: ['Diente de sierra', (t) => 2 * t - 1], pwm: ['Pulsos (PWM)', (t, d) => (t < d ? 1 : 0)], rect: ['Seno rectificado', (t) => Math.abs(Math.sin(Math.PI * t))] };
export default {
  id: 'fourier', tipo: '2d', p: { f: ['Onda', Object.fromEntries(Object.entries(F).map(([k, v]) => [k, v[0]])), 'cuad'], n: ['Armónicos', '', 0, 40, 1, 5], d: ['Ciclo útil (PWM)', '%', 5, 95, 5, 30], f0: ['Frecuencia base', 'Hz', 1, 100, 1, 50] },
  calc: (p) => { const f = (t) => F[p.f][1](t, p.d / 100), S = serie(f, 1, 40), y = [], e = []; for (let i = 0; i < 400; i++) { const t = i / 400; y.push(f(t)); e.push(f(t) - S.suma(t, p.n)); } const A = S.a.map((a, i) => (i ? Math.hypot(a, S.b[i]) : Math.abs(a))), r = rms(y), a0 = S.a[0]; return { f, S, A, e: rms(e) / (r || 1), thd: Math.sqrt(A.slice(2).reduce((s, x) => s + x * x, 0)) / (A[1] || 1), r, a0 }; },
  pinta(g, s, p, { f, S }) { g.vista(-0.05, -1.5, 2.05 * 1.6, 1.5); g.rejilla(0.5); g.ejes('t', 'x(t)'); const k = 1.6, A = [], B = []; for (let i = 0; i <= 800; i++) { const t = i / 400; A.push([t * k, f(t % 1)]); B.push([t * k, S.suma(t, p.n)]); } g.linea(A, 'metal', 2); g.linea(B, 'a', 3); },
  lee: (s, p, c) => [['Valor medio', c.a0], ['Valor eficaz', c.r], ['Fundamental', c.A[1]], ['Distorsión (THD)', c.thd * 100, '%', 1], ['Error RMS restante', c.e * 100, '%', 1]],
  graf: (s, p, c) => [{ t: 'Espectro de amplitud', x: 'frecuencia (Hz)', s: [[c.A.map((a, i) => [i * p.f0, a]), '', 'a', 'barras']], lim: [-p.f0 / 2, 40.5 * p.f0, 0, null] }],
  eq: () => ['x(t)=a_0+\\sum_{n=1}^{N}\\left(a_n\\cos\\frac{2\\pi n t}{T}+b_n\\sin\\frac{2\\pi n t}{T}\\right)'],
  retos: [{ t: 'Aproxima la triangular con error menor que 2 %.', ok: (s, p, c) => p.f === 'tri' && c.e < 0.02 }, { t: 'Encuentra un ciclo útil de PWM que anule el segundo armónico.', ok: (s, p, c) => p.f === 'pwm' && c.A[2] < 0.01 }],
  nota: 'Con la onda cuadrada, el pico junto al salto no desaparece al sumar armónicos: es el fenómeno de Gibbs, cerca del 9 % del salto.',
};
