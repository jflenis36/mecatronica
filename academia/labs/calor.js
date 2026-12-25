// Conducción de calor transitoria en una barra: ecuación en derivadas parciales resuelta con Crank-Nicolson.
import { difusion } from '../mates/numerico.js';
const M = { al: ['Aluminio', 9.7e-5, 237], ac: ['Acero al carbono', 1.2e-5, 45], pla: ['PLA', 9e-8 * 1.0, 0.13], cu: ['Cobre', 1.11e-4, 401] }, N = 41;
export default {
  id: 'calor', tipo: '2d', h: 0.05, vel: 8, max: 60, dec: 0, p: { mat: ['Material', Object.fromEntries(Object.entries(M).map(([k, v]) => [k, v[0]])), 'al'], L: ['Longitud', 'mm', 20, 300, 10, 100], A: ['Extremo izquierdo', '°C', 0, 200, 5, 150], B: ['Extremo derecho', '°C', 0, 200, 5, 20], T0: ['Temperatura inicial', '°C', 0, 200, 5, 20] },
  calc: (p) => { const [, a, k] = M[p.mat], L = p.L / 1000; return { a, k, L, tau: (L * L) / (Math.PI ** 2 * a), dx: L / (N - 1) }; },
  ini: (p) => ({ u: Array.from({ length: N }, (_, i) => (i === 0 ? p.A : i === N - 1 ? p.B : p.T0)) }),
  paso(s, p, h, c) { s.u[0] = p.A; s.u[N - 1] = p.B; const r = (c.a * h) / c.dx ** 2; s.u = difusion(s.u, Math.min(r, 50)); },
  pinta(g, s, p) { g.vista(-0.4, -0.7, 10.4, 5.2); for (let i = 0; i < N - 1; i++) { const v = (s.u[i] + s.u[i + 1]) / 400, C = `hsl(${220 - 210 * Math.min(1, v)} 85% ${45 + 8 * v}%)`; g.rect((i * 10) / (N - 1), -0.6, 10.3 / (N - 1), 0.7, C); } g.rejilla(1); g.linea(s.u.map((v, i) => [(i * 10) / (N - 1), 0.3 + v / 45]), 'b', 3); const est = [[0, 0.3 + p.A / 45], [10, 0.3 + p.B / 45]]; g.linea(est, 'suave', 1.5, [6, 6]); g.texto(5, 5, 'Perfil de temperatura; la guía punteada es el régimen permanente', { c: 'suave', fondo: true }); },
  tiempo: [{ t: 'Temperatura en el centro', u: '°C', T: 60, y: [['centro', (s) => s.u[(N - 1) / 2]]] }],
  lee: (s, p, c) => [['Centro', s.u[(N - 1) / 2], '°C', 1], ['Constante de tiempo', c.tau, 's'], ['Flujo de entrada', (c.k * (s.u[0] - s.u[1])) / c.dx / 1000, 'kW/m²'], ['Flujo de salida', (c.k * (s.u[N - 2] - s.u[N - 1])) / c.dx / 1000, 'kW/m²']],
  eq: () => ['\\frac{\\partial T}{\\partial t}=\\alpha\\,\\frac{\\partial^2 T}{\\partial x^2}', '\\tau_1=\\frac{L^2}{\\pi^2\\alpha}'],
  retos: [{ t: 'Llega al régimen permanente con otro material: que el flujo que entra y el que sale difieran menos de 2 %.', ok: (s, p, c) => p.mat !== 'al' && s.t > 1 && Math.abs(p.A - p.B) > 20 && Math.abs((s.u[0] - s.u[1]) / (s.u[N - 2] - s.u[N - 1] || 1e-9) - 1) < 0.02 }, { t: 'Compara: consigue una constante de tiempo mayor que 100 s sin usar plástico.', ok: (s, p, c) => p.mat !== 'pla' && c.tau > 100 }],
  nota: 'Conducción en una sola dirección, con los lados aislados y propiedades constantes.',
};
