// Movimiento de un proyectil con arrastre cuadrático y sin él.
import { proyectil, tiro, g as G } from '../mates/fisica.js';
import { rk4 } from '../mates/numerico.js';
const rad = Math.PI / 180;
export default {
  id: 'proyectil', tipo: '2d', h: 0.005, vel: 1, dec: 2, p: { v: ['Rapidez inicial $v_0$', 'm/s', 2, 30, 0.5, 16], a: ['Ángulo $\\theta$', '°', 5, 85, 1, 45], y0: ['Altura inicial', 'm', 0, 8, 0.5, 0], b: ['Arrastre $\\beta$', '1/m', 0, 0.12, 0.002, 0] },
  calc: (p) => { const A = p.a * rad, T = tiro(p.v, A, p.b, p.y0), V = tiro(p.v, A, 0, p.y0), f = T.at(-1), q = V.at(-1), h = Math.max(...T.map((s) => s[1][1])); return { T, V, R: f[1][0], t: f[0], Rv: q[1][0], h, vf: Math.hypot(f[1][2], f[1][3]), f: proyectil(p.b) }; },
  ini: (p) => ({ t: 0, x: [0, p.y0, p.v * Math.cos(p.a * rad), p.v * Math.sin(p.a * rad)] }), rehace: (p) => JSON.stringify(p),
  paso(s, p, h, c) { s.x = rk4(c.f, 0, s.x, h); if (s.x[1] <= 0 && s.x[3] < 0) { s.x = [...c.T.at(-1)[1]]; s.fin = true; } }, fin: (s) => !!s.fin,
  pinta(g, s, p, c) { const X = Math.max(8, c.Rv * 1.08, c.R * 1.08), Y = Math.max(5, c.h * 1.15, ...c.V.map((q) => q[1][1])) + 0.5; g.vista(-X * 0.06, -Y * 0.12, X, Y); g.rejilla(X > 45 ? 10 : X > 18 ? 5 : 1); g.linea([[-X, 0], [2 * X, 0]], 'metal', 4); if (p.y0) g.rect(-X * 0.05, 0, X * 0.05, p.y0, 'metal', 0.5); g.linea(c.V.map((q) => [q[1][0], q[1][1]]), 'metal', 2, [6, 6]); g.linea(c.T.map((q) => [q[1][0], q[1][1]]), 'a', 3); const [x, y, u, v] = s.x, k = X / 90; g.flecha(x, y, u * k * 2.2, 0, 'c', 'vₓ'); g.flecha(x, y, 0, v * k * 2.2, 'd', 'v_y'); g.punto(x, y, 'marca', 9); g.punto(c.R, 0, 'a', 5); },
  lee: (s, p, c) => [['Alcance', c.R, 'm'], ['Alcance sin aire', c.Rv, 'm'], ['Altura máxima', c.h, 'm'], ['Tiempo de vuelo', c.t, 's'], ['Rapidez al caer', c.vf, 'm/s'], ['Rapidez ahora', Math.hypot(s.x[2], s.x[3]), 'm/s']],
  tiempo: [{ t: 'Velocidad', u: 'm/s', T: 4, y: [['vₓ', (s) => s.x[2], 'c'], ['v_y', (s) => s.x[3], 'd', 'guiones']] }],
  eq: (s, p) => [p.b ? '\\dot{\\vec v}=\\vec g-\\beta\\,|\\vec v|\\,\\vec v,\\qquad \\beta=\\frac{\\rho C_d A}{2m}' : 'x=v_0\\cos\\theta\\,t,\\qquad y=y_0+v_0\\sin\\theta\\,t-\\tfrac12 g t^2'],
  retos: [{ t: 'Sin aire y desde el suelo, encuentra el ángulo de máximo alcance.', ok: (s, p, c, q) => q.movio && p.a === 45 && p.y0 === 0 && p.b === 0 }, { t: 'Con altura inicial de 5 m o más y sin aire, supera el alcance de 45° con otro ángulo.', ok: (s, p, c) => p.y0 >= 5 && p.b === 0 && p.a !== 45 && c.R > tiro(p.v, 45 * rad, 0, p.y0).at(-1)[1][0] + 0.02 }, { t: 'Pierde más de un tercio del alcance por culpa del aire.', ok: (s, p, c) => c.R < 0.66 * c.Rv }],
  nota: `Se integra con Runge-Kutta de cuarto orden y g = ${String(G).replace('.', ',')} m/s². La línea a trazos es la trayectoria sin aire.`,
};
