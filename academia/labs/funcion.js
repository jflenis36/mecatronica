// Función, recta tangente y suma de Riemann.
import { derivada, simpson } from '../mates/numerico.js';
const F = { cuad: ['x²/2 − 1', (x) => (x * x) / 2 - 1], cub: ['x³/6 − x', (x) => x ** 3 / 6 - x], sen: ['2·sen(x)', (x) => 2 * Math.sin(x)], exp: ['e^(x/2) − 1', (x) => Math.exp(x / 2) - 1], gau: ['3·e^(−x²)', (x) => 3 * Math.exp(-x * x)], abs: ['|x| − 1', (x) => Math.abs(x) - 1] };
export default {
  id: 'funcion', tipo: '2d', p: { f: ['Función', Object.fromEntries(Object.entries(F).map(([k, v]) => [k, v[0]])), 'cub'], a: ['Punto $a$', '', -4, 4, 0.05, 1.5], h: ['Separación $h$', '', 0.01, 3, 0.01, 1.5], n: ['Rectángulos', '', 1, 60, 1, 8], ver: ['Mostrar', { der: 'Derivada', int: 'Integral' }, 'der'] },
  calc: (p) => { const f = F[p.f][1], m = derivada(f, p.a), s = (f(p.a + p.h) - f(p.a)) / p.h, d = p.a / p.n; let r = 0; for (let i = 0; i < p.n; i++) r += f((i + 0.5) * d) * d; return { f, m, s, r, I: Math.sign(p.a || 1) * simpson(f, Math.min(0, p.a), Math.max(0, p.a)) }; },
  pinta(g, s, p, { f, m, s: q }) {
    g.vista(-5, -3.6, 5, 3.9); g.rejilla(1); g.ejes('x', 'f(x)'); const P = []; for (let x = -6; x <= 6; x += 0.04) P.push([x, f(x)]);
    if (p.ver === 'int') { const d = p.a / p.n; for (let i = 0; i < p.n; i++) { const y = f((i + 0.5) * d); g.rect(i * d, 0, d, y, y * d >= 0 ? 'a' : 'b', 0.28, y * d >= 0 ? 'a' : 'b', 1); } }
    g.linea(P, 'a', 3); const y = f(p.a);
    if (p.ver === 'der') { g.linea([[p.a - 6, y - 6 * m], [p.a + 6, y + 6 * m]], 'c', 2.5); g.linea([[p.a - 6, y - 6 * q], [p.a + 6, y + 6 * q]], 'b', 2, [7, 6]); g.punto(p.a + p.h, f(p.a + p.h), 'b', 6); }
    g.punto(p.a, y, 'marca', 7); g.texto(p.a, y + 0.42, 'a', { w: 700, fondo: true });
  },
  toca([x], fase, s, p) { p.a = Math.round(Math.max(-4, Math.min(4, x)) * 20) / 20; },
  lee: (s, p, c) => (p.ver === 'der' ? [['f(a)', c.f(p.a)], ['Pendiente secante', c.s], ['Derivada f′(a)', c.m], ['Diferencia', c.s - c.m]] : [['Suma de Riemann', c.r], ['Integral de 0 a a', c.I], ['Error', c.r - c.I]]),
  graf: (s, p, { f }) => { const A = [], B = []; for (let x = -4.5; x <= 4.5; x += 0.06) { A.push([x, derivada(f, x)]); B.push([x, derivada((u) => derivada(f, u, 1e-3), x, 1e-3)]); } return [{ t: 'Derivadas', x: 'x', s: [[A, "f'(x)", 'c'], ...(p.f === 'abs' ? [] : [[B, "f''(x)", 'b', 'guiones']])], m: [[p.a, derivada(f, p.a)]] }]; },
  eq: (s, p) => [p.ver === 'der' ? "f'(a)=\\lim_{h\\to 0}\\frac{f(a+h)-f(a)}{h}" : '\\int_0^a f(x)\\,dx=\\lim_{n\\to\\infty}\\sum_{i=1}^{n} f(x_i)\\,\\Delta x'],
  retos: [{ t: 'Haz que la secante y la tangente difieran en menos de 0,01.', ok: (s, p, c) => p.ver === 'der' && Math.abs(c.s - c.m) < 0.01 }, { t: 'Encuentra un máximo o un mínimo: pendiente menor que 0,03.', ok: (s, p, c, q) => q.movio && p.ver === 'der' && Math.abs(c.m) < 0.03 }, { t: 'Aproxima la integral con error menor que 0,5 % y no más de 20 rectángulos.', ok: (s, p, c) => p.ver === 'int' && p.n <= 20 && Math.abs(p.a) >= 1 && Math.abs(c.I) > 0.1 && Math.abs(c.r / c.I - 1) < 0.005 }],
  nota: 'La derivada se calcula con diferencias centradas y la integral de referencia con la regla de Simpson.',
};
