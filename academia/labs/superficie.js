// Superficie z = f(x, y): gradiente, curvas de nivel y optimizadores que bajan por ella.
import { gradiente, descenso, newtonMin, hessiana } from '../mates/numerico.js';
import { det } from '../mates/algebra.js';
const F = { tazon: ['Tazón', ([x, y]) => 0.28 * x * x + 0.14 * y * y], valle: ['Valle angosto', ([x, y]) => 0.55 * (x + 0.6 * y) ** 2 + 0.03 * (y - 0.6 * x) ** 2], silla: ['Silla', ([x, y]) => 1.6 + 0.18 * x * x - 0.18 * y * y], lomas: ['Varios mínimos', ([x, y]) => 1.2 + 0.07 * (x * x + y * y) + 0.55 * Math.sin(1.6 * x) * Math.cos(1.3 * y)], rosen: ['Rosenbrock', ([x, y]) => 0.1 * (1 - x) ** 2 + 0.12 * (y - x * x * 0.5) ** 2] };
export default {
  id: 'superficie', tipo: '3d', cam: { mira: [0, 1, 0], desde: [-7, 8, 11] }, clave: (p) => p.f,
  p: { f: ['Superficie', Object.fromEntries(Object.entries(F).map(([k, v]) => [k, v[0]])), 'tazon'], x: ['Inicio $x_0$', '', -3, 3, 0.1, 2.6], y: ['Inicio $y_0$', '', -3, 3, 0.1, 2.2], met: ['Método', { grad: 'Gradiente', mom: 'Con inercia', newton: 'Newton' }, 'grad'], a: ['Paso $\\alpha$', '', 0.02, 8, 0.02, 0.8], n: ['Iteraciones', '', 0, 80, 1, 12] },
  calc: (p) => { const f = F[p.f][1], x0 = [p.x, p.y], C = p.met === 'newton' ? newtonMin(f, x0, p.n) : descenso(f, x0, { a: p.a, beta: p.met === 'mom' ? 0.8 : 0, n: p.n }), g = gradiente(f, x0), u = C.at(-1), H = hessiana(f, u); return { f, C, g, u, gf: Math.hypot(...gradiente(f, u)), H, dH: det(H) }; },
  dib(K, s, p, { f, C, g }) {
    const mx = 4; K.malla('m', 40, 40, (u, v) => { const x = -mx + 2 * mx * u, y = -mx + 2 * mx * v, z = f([x, y]); return [x, y, Math.min(5.2, z), Math.min(1, z / 5)]; }, true);
    const L = C.filter((q) => Math.abs(q[0]) < 4.2 && Math.abs(q[1]) < 4.2); K.curva('r', K.C.rojo, L.map((q) => [q[0], q[1], Math.min(5.2, f(q)) + 0.08]), 0.045); L.slice(0, 81).forEach((q, i) => K.objeto('b' + i, [q[0], q[1], Math.min(5.2, f(q)) + 0.1], (o, pz) => pz.bola(o, i ? 'rojo' : 'verde', i ? 0.09 : 0.15)));
    const z = Math.min(5.2, f([p.x, p.y])) + 0.12, G = Math.hypot(...g); if (G > 0.02) K.flecha('g', K.C.tinta, [p.x, p.y, z], [(g[0] / G) * 1.3, (g[1] / G) * 1.3, 0], '∇f'); K.texto('i', [p.x, p.y, z + 0.5], 'inicio', 'bien'); if (L.length > 1) K.texto('f', [L.at(-1)[0], L.at(-1)[1], f(L.at(-1)) + 0.5], 'llegada', 'ojo');
  },
  lee: (s, p, c) => [['f inicial', c.f([p.x, p.y])], ['f final', c.f(c.u)], ['x final', c.u[0]], ['y final', c.u[1]], ['|∇f| final', c.gf], ['det H', c.dH]],
  graf: (s, p, c) => [{ t: 'Valor de f por iteración', x: 'iteración', s: [[c.C.map((q, i) => [i, c.f(q)]), 'f']] }],
  eq: (s, p) => [p.met === 'newton' ? 'x_{k+1}=x_k-H^{-1}\\nabla f(x_k)' : p.met === 'mom' ? 'v_{k+1}=\\beta v_k-\\alpha\\nabla f(x_k),\\quad x_{k+1}=x_k+v_{k+1}' : 'x_{k+1}=x_k-\\alpha\\,\\nabla f(x_k)'],
  retos: [{ t: 'En el valle angosto, llega a |∇f| < 0,02 con menos de 40 iteraciones.', ok: (s, p, c) => p.f === 'valle' && c.gf < 0.02 && p.n < 40 && Math.hypot(p.x, p.y) > 1.5 }, { t: 'Haz que el gradiente diverja con un paso demasiado grande.', ok: (s, p, c) => p.met === 'grad' && c.f(c.u) > 2 * c.f([p.x, p.y]) + 0.1 }, { t: 'Con varios mínimos, encuentra dos inicios que terminen en valles distintos (empieza con x₀ < 0 y termina con f < 0,8).', ok: (s, p, c) => p.f === 'lomas' && p.x < 0 && c.f(c.u) < 0.8 && c.gf < 0.05 }],
  nota: 'La flecha del gradiente muestra solo su dirección. Los valores muy altos se recortan para que la escena quepa.',
};
