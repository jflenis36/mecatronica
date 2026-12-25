// Una matriz de 2 × 2 deforma el plano: determinante, vectores propios y valores singulares.
import { svd } from '../mates/algebra.js';
import { raices } from '../mates/complejo.js';
export default {
  id: 'matriz', tipo: '2d', p: { a: ['$a_{11}$', '', -2, 2, 0.1, 1.5], b: ['$a_{12}$', '', -2, 2, 0.1, 0.5], c: ['$a_{21}$', '', -2, 2, 0.1, 0.5], d: ['$a_{22}$', '', -2, 2, 0.1, 1], k: ['Aplicada al', '%', 0, 100, 1, 100], x: ['Ángulo del vector', '°', 0, 360, 1, 35] },
  calc: ({ a, b, c, d }) => { const det = a * d - b * c, tr = a + d, L = raices([1, -tr, det]), V = L.map(([l, i]) => { if (Math.abs(i) > 1e-9) return null; const v = Math.abs(b) > 1e-9 ? [b, l - a] : Math.abs(c) > 1e-9 ? [l - d, c] : Math.abs(l - a) < 1e-9 ? [1, 0] : [0, 1], n = Math.hypot(...v) || 1; return v.map((q) => q / n); }); return { det, tr, L, V, s: svd([[a, b], [c, d]]).s }; },
  pinta(g, s, p, { V, L }) {
    const t = p.k / 100, A = [1 + t * (p.a - 1), t * p.b, t * p.c, 1 + t * (p.d - 1)], M = ([x, y]) => [A[0] * x + A[1] * y, A[2] * x + A[3] * y]; g.vista(-4, -3, 4, 3); g.rejilla(1); g.ejes('x', 'y');
    for (let i = -4; i <= 4; i++) { g.linea([M([i, -4]), M([i, 4])], 'a', 1); g.linea([M([-4, i]), M([4, i])], 'a', 1); } g.poli([[0, 0], [1, 0], [1, 1], [0, 1]].map(M), 'b', 0.3, 'b');
    const C = []; for (let i = 0; i <= 60; i++) C.push(M([Math.cos(i / 9.55), Math.sin(i / 9.55)])); g.linea(C, 'd', 2.5); V.forEach((v, i) => v && g.linea([[-5 * v[0], -5 * v[1]], [5 * v[0], 5 * v[1]]], 'c', 2, [8, 6]));
    const u = [Math.cos((p.x * Math.PI) / 180), Math.sin((p.x * Math.PI) / 180)], w = M(u); g.flecha(0, 0, ...u, 'suave', 'v'); g.flecha(0, 0, ...w, 'marca', 'A·v'); g.flecha(0, 0, ...M([1, 0]), 'a', 'î'); g.flecha(0, 0, ...M([0, 1]), 'a', 'ĵ'); void L;
  },
  toca([x, y], f, s, p) { p.x = Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360); },
  lee: (s, p, c) => [['Determinante', c.det], ['Traza', c.tr], ['λ₁', c.L[0][1] ? `${c.L[0][0].toFixed(2)} ± ${Math.abs(c.L[0][1]).toFixed(2)}i`.replace(/\./g, ',') : c.L[0][0]], ['λ₂', c.L[1][1] ? 'conjugado' : c.L[1][0]], ['σ máx', c.s[0]], ['σ mín', c.s[1]]],
  eq: () => ['A\\vec v=\\lambda\\vec v\\qquad \\det(A-\\lambda I)=0', '\\lambda^2-\\operatorname{tr}(A)\\,\\lambda+\\det(A)=0'],
  retos: [{ t: 'Aplasta el plano en una línea (determinante cero).', ok: (s, p, c, q) => q.movio && Math.abs(c.det) < 0.005 }, { t: 'Construye una rotación pura de 90°.', ok: (s, p) => Math.abs(p.a) < 0.01 && Math.abs(p.d) < 0.01 && Math.abs(p.b + 1) < 0.01 && Math.abs(p.c - 1) < 0.01 }, { t: 'Alinea v con un vector propio real distinto de los ejes: A·v no debe girar.', ok: (s, p, c, q) => { const v = [Math.cos((p.x * Math.PI) / 180), Math.sin((p.x * Math.PI) / 180)], w = [p.a * v[0] + p.b * v[1], p.c * v[0] + p.d * v[1]]; return q.movio && Math.hypot(...w) > 0.3 && Math.abs(p.b) + Math.abs(p.c) > 0.3 && Math.abs(v[0] * w[1] - v[1] * w[0]) / Math.hypot(...w) < 0.02; } }],
};
