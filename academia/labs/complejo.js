// Plano complejo: producto como giro y escala, y fasores que giran.
import { cmul, cdiv, cabs, carg, cpol, cmas } from '../mates/complejo.js';
export default {
  id: 'complejo', tipo: '2d', h: 0.01, vel: 0.6, p: { ver: ['Operación', { mul: 'z·w', div: 'z/w', sum: 'z + w' }, 'mul'], r1: ['Módulo de $z$', '', 0.2, 2.5, 0.05, 1.5], a1: ['Ángulo de $z$', '°', -180, 180, 1, 30], r2: ['Módulo de $w$', '', 0.2, 2.5, 0.05, 1.2], a2: ['Ángulo de $w$', '°', -180, 180, 1, 60], gira: ['Hacerlos girar como fasores', false] },
  calc: (p) => { const z = cpol(p.r1, (p.a1 * Math.PI) / 180), w = cpol(p.r2, (p.a2 * Math.PI) / 180); return { z, w, r: { mul: cmul, div: cdiv, sum: cmas }[p.ver](z, w) }; },
  ini: () => ({ f: 0 }), paso(s, p, h) { if (p.gira) s.f += 2 * Math.PI * h; },
  pinta(g, s, p, { z, w, r }) { g.vista(-4.4, -3.2, 4.4, 3.2); g.rejilla(1); g.ejes('Re', 'Im'); g.circ(0, 0, 1, null, 1, 'metal', 1.5); const e = cpol(1, p.gira ? s.f : 0), Q = (q) => (p.gira ? cmul(q, e) : q), [a, b, c] = [z, w, r].map(Q); g.flecha(0, 0, ...a, 'a', 'z'); g.flecha(0, 0, ...b, 'b', 'w'); g.flecha(0, 0, ...c, 'c', { mul: 'z·w', div: 'z/w', sum: 'z+w' }[p.ver]); if (p.ver === 'sum') { g.linea([a, c], 'b', 1.5, [6, 5]); g.linea([b, c], 'a', 1.5, [6, 5]); } if (!p.gira) { g.arco(0, 0, 0.5, 0, carg(z), 'a'); g.arco(0, 0, 0.7, 0, carg(w), 'b'); g.arco(0, 0, 0.9, 0, carg(r), 'c'); } else for (const [q, k] of [[a, 'a'], [b, 'b'], [c, 'c']]) g.linea([q, [q[0], 0]], k, 1, [4, 4]); },
  tiempo: [{ t: 'Parte real en el tiempo', T: 3, y: [['z', (s, p, c) => cmul(c.z, cpol(1, s.f))[0]], ['w', (s, p, c) => cmul(c.w, cpol(1, s.f))[0]], ['resultado', (s, p, c) => cmul(c.r, cpol(1, s.f))[0]]] }],
  lee: (s, p, c) => [['Resultado, módulo', cabs(c.r)], ['Resultado, ángulo', (carg(c.r) * 180) / Math.PI, '°', 1], ['Parte real', c.r[0]], ['Parte imaginaria', c.r[1]]],
  eq: () => ['z\\,w=|z||w|\\,e^{j(\\theta_z+\\theta_w)}', 'e^{j\\theta}=\\cos\\theta+j\\sin\\theta'],
  retos: [{ t: 'Con z·w, obtén un resultado real negativo.', ok: (s, p, c, q) => q.movio && p.ver === 'mul' && c.r[0] < -0.3 && Math.abs(c.r[1]) < 0.03 }, { t: 'Con z + w, anula la suma.', ok: (s, p, c) => p.ver === 'sum' && cabs(c.r) < 0.05 }],
};
