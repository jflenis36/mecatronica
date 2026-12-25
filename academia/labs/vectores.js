// Dos vectores en el espacio: suma, proyección y producto cruz.
import { pol } from '../../manual/motor/util.js';
import { cruz, punto, norma, vmas, vpor } from '../mates/algebra.js';
export default {
  id: 'vectores', tipo: '3d', cam: { mira: [0, 1.3, 0], desde: [-6, 7, 11] },
  p: { ver: ['Operación', { suma: 'Suma', pro: 'Proyección', cruz: 'Producto cruz' }, 'suma'], A: ['Magnitud de $\\vec A$', '', 0.5, 4, 0.1, 3], a: ['Azimut de $\\vec A$', '°', 0, 360, 5, 20], u: ['Elevación de $\\vec A$', '°', -80, 80, 5, 25], B: ['Magnitud de $\\vec B$', '', 0.5, 4, 0.1, 2.5], b: ['Azimut de $\\vec B$', '°', 0, 360, 5, 100], v: ['Elevación de $\\vec B$', '°', -80, 80, 5, 10] },
  calc: (p) => { const A = pol(p.A, p.a, p.u), B = pol(p.B, p.b, p.v), d = punto(A, B); return { A, B, d, ang: (Math.acos(Math.max(-1, Math.min(1, d / p.A / p.B))) * 180) / Math.PI, S: vmas(A, B), C: cruz(A, B) }; },
  dib(K, s, p, { A, B, S, C }) {
    const O = [0, 0, 0]; K.ejes(1); K.flecha('A', K.C.cian, O, A, 'A'); K.flecha('B', K.C.ambar, O, B, 'B');
    if (p.ver === 'suma') { K.flecha('B2', K.C.ambar, A, B); K.flecha('S', K.C.verde, O, S, 'A + B'); K.linea('d', K.C.alu, B, S, 0.015); }
    if (p.ver === 'pro') { const P = vpor(B, punto(A, B) / punto(B, B)); K.flecha('P', K.C.verde, O, P, 'proyección'); K.linea('d', K.C.rojo, A, P, 0.02); }
    if (p.ver === 'cruz') { K.area('q', K.C.verde, O, A, B, 0.3); K.flecha('C', K.C.rojo, O, vpor(C, 0.45), 'A × B'); }
  },
  lee: (s, p, c) => [['A', c.A.map((x) => x.toFixed(2).replace('.', ',')).join(' ; ')], ['B', c.B.map((x) => x.toFixed(2).replace('.', ',')).join(' ; ')], ['Ángulo', c.ang, '°'], ['A · B', c.d], ['|A + B|', norma(c.S)], ['|A × B|', norma(c.C)]],
  eq: (s, p) => [{ suma: '\\vec A+\\vec B=(A_x+B_x,\\;A_y+B_y,\\;A_z+B_z)', pro: '\\text{proy}_{B}\\vec A=\\frac{\\vec A\\cdot\\vec B}{|\\vec B|^2}\\,\\vec B', cruz: '|\\vec A\\times\\vec B|=|\\vec A||\\vec B|\\sin\\theta' }[p.ver]],
  retos: [{ t: 'Pon los vectores perpendiculares (A · B menor que 0,05).', ok: (s, p, c, q) => q.movio && Math.abs(c.d) < 0.05 }, { t: 'Logra que la suma sea casi cero con ambos vectores mayores que 2.', ok: (s, p, c) => norma(c.S) < 0.25 && p.A > 2 && p.B > 2 }, { t: 'Haz que el producto cruz apunte hacia abajo.', ok: (s, p, c) => c.C[2] < -1 }],
  nota: 'La flecha del producto cruz se dibuja a 45 % de su longitud para que quepa.',
};
