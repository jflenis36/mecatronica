// Cuerpo rígido libre en el espacio: momento angular, energía y teorema de la raqueta.
import { eulerRigido } from '../mates/fisica.js';
import { rk4 } from '../mates/numerico.js';
import { qR } from '../mates/robotica.js';
import { mv, norma } from '../mates/algebra.js';
const caja = { largo: 2.6, ancho: 1.5, alto: 0.5 };
export default {
  id: 'giro', tipo: '3d', suelo: false, h: 0.002, cam: { desde: [-5, 4, 11], mira: [0, 0, 0] }, p: { eje: ['Eje de giro inicial', { x: 'Menor inercia', y: 'Intermedia', z: 'Mayor inercia' }, 'y'], w: ['Velocidad de giro', 'rad/s', 1, 10, 0.5, 6], d: ['Perturbación', 'rad/s', 0, 1, 0.05, 0.1], m: ['Masa', 'kg', 0.5, 5, 0.5, 2] },
  calc: (p) => { const k = p.m / 12, { largo: a, ancho: b, alto: c } = caja; return { I: [k * (b * b + c * c), k * (a * a + c * c), k * (a * a + b * b)] }; },
  ini: (p, c) => { const w = { x: [p.w, p.d, p.d], y: [p.d, p.w, p.d], z: [p.d, p.d, p.w] }[p.eje]; return { x: [...w, 1, 0, 0, 0], L0: w.map((v, i) => v * c.I[i]) }; }, rehace: (p) => JSON.stringify(p),
  paso(s, p, h, c) { s.x = rk4(eulerRigido(c.I), 0, s.x, h); const n = Math.hypot(...s.x.slice(3)); for (let i = 3; i < 7; i++) s.x[i] /= n; },
  dib(K, s, p, c) { const w = s.x.slice(0, 3), R = qR(s.x.slice(3)), L = mv(R, w.map((v, i) => v * c.I[i])), W = mv(R, w), k = 2.6 / (norma(L) || 1), q = 2.4 / Math.max(1, norma(W)); K.objeto('caja', [0, 0, 0], (g, pz) => { pz.caja(g, 'alu', [caja.largo, caja.alto, caja.ancho]); pz.caja(g, 'ambar', [0.3, caja.alto * 1.02, 0.3], [0.9, 0, 0.4]); }); const o = K.objeto('caja', [0, 0, 0]); o.quaternion.set(s.x[4], s.x[6], -s.x[5], s.x[3]); K.flecha('L', K.C.verde, [0, 0, 0], L.map((v) => v * k), 'L'); K.flecha('w', K.C.cian, [0, 0, 0], W.map((v) => v * q), 'ω'); const e = [0, 1, 2].map((i) => [R[0][i], R[1][i], R[2][i]]); ['b1', 'b2', 'b3'].forEach((n, i) => K.linea(n, K.C.papel, e[i].map((v) => -1.7 * v), e[i].map((v) => 1.7 * v), 0.012)); },
  lee: (s, p, c) => { const w = s.x.slice(0, 3); return [['ω₁', w[0], 'rad/s', 2], ['ω₂', w[1], 'rad/s', 2], ['ω₃', w[2], 'rad/s', 2], ['|L|', norma(w.map((v, i) => v * c.I[i])), 'kg·m²/s', 4], ['Energía', w.reduce((t, v, i) => t + (c.I[i] * v * v) / 2, 0), 'J', 3], ['I₁ · I₂ · I₃', c.I.map((v) => v.toFixed(2).replace('.', ',')).join(' · '), 'kg·m²']]; },
  tiempo: [{ t: 'Velocidad angular en ejes del cuerpo', u: 'rad/s', T: 8, y: [['ω₁', (s) => s.x[0], 'a'], ['ω₂', (s) => s.x[1], 'b'], ['ω₃', (s) => s.x[2], 'c']] }],
  eq: () => ['I_1\\dot\\omega_1=(I_2-I_3)\\,\\omega_2\\omega_3', 'I_2\\dot\\omega_2=(I_3-I_1)\\,\\omega_3\\omega_1', 'I_3\\dot\\omega_3=(I_1-I_2)\\,\\omega_1\\omega_2'],
  retos: [{ t: 'Haz que la caja dé una voltereta sola: que ω₂ cambie de signo.', ok: (s, p) => p.eje === 'y' && s.x[1] < -0.5 * p.w }, { t: 'Comprueba que girar alrededor del eje de mayor inercia es estable durante 6 s.', ok: (s, p) => p.eje === 'z' && p.d >= 0.1 && s.t > 6 && s.x[2] > 0.9 * p.w }],
  nota: 'Las dimensiones de la caja son 2,6 × 1,5 × 0,5 m. No hay fuerzas externas: la flecha verde no se mueve nunca.',
};
