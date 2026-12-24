// Figuras compuestas para los cartuchos: gráficas, circuitos, engranajes, tableros y rótulos de resultado.
import { mix } from './util.js';
const { sin, cos, PI, min, max, hypot, sqrt } = Math;

// Rótulo final de un reto. textos: { tipo: 'RÓTULO' }; 'alarma' sale en ámbar si no se indica otro.
export function cartel(K, t, r, bien, textos, pos = [0, 0, 5.1], cuando = 0.6) { if (r && t > cuando) K.texto('zz', pos, r.ok ? bien : textos[r.tipo] ?? 'LECTURA DISTINTA', r.ok ? 'bien' : r.tipo === 'alarma' ? 'ojo' : 'mal'); }

// Gráfica en el plano vertical. o: esquina [x, z]; w, h: tamaño; dx, dy: rangos; n: nombres de los ejes.
export function grafica(K, k, { o = [-3.4, 0.5], w = 6.8, h = 3.6, dx = [0, 1], dy = [0, 1], n = ['', ''] }) {
  const P = (x, y) => [o[0] + ((x - dx[0]) / (dx[1] - dx[0])) * w, 0, o[1] + ((y - dy[0]) / (dy[1] - dy[0])) * h], y0 = min(max(0, dy[0]), dy[1]);
  K.linea(k + 'ex', K.C.acero, P(dx[0], y0), P(dx[1], y0), 0.025); K.linea(k + 'ey', K.C.acero, P(dx[0], dy[0]), P(dx[0], dy[1]), 0.025);
  if (n[0]) K.texto(k + 'nx', [o[0] + w, 0, P(0, y0)[2] - 0.4], n[0], 'eje'); if (n[1]) K.texto(k + 'ny', [o[0], 0, o[1] + h + 0.35], n[1], 'eje');
  return { P, curva(q, color, f, a = dx[0], b = dx[1], m = 60, r = 0.04) { if (b - a < 1e-6 * (dx[1] - dx[0])) return; const p = []; for (let i = 0; i <= m; i++) { const x = mix(a, b, i / m); p.push(P(x, min(dy[1] * 1.04, max(dy[0] * 1.04, f(x))))); } K.curva(k + q, color, p, r); }, punto(q, m, x, y, r = 0.12) { K.objeto(k + q + m, P(x, y), (g, pz) => pz.bola(g, m, r)); } };
}
// Señal cuadrada como lista de puntos, con flancos verticales.
export function cuadrada(P, a, b, T, duty, alto, bajo = 0, fase = 0) { const p = []; let x = a; while (x < b - 1e-9) { const f = (((x + fase) / T) % 1 + 1) % 1, on = f < duty - 1e-9, fin = min(b, x + ((on ? duty : 1) - f) * T + 1e-9), y = on ? alto : bajo; p.push(P(x, y), P(fin, y)); x = max(fin, x + 1e-6); } return p; }

// Cargas que recorren un camino cerrado o abierto. f: avance (vueltas); n: cantidad.
export function corriente(K, k, pts, f, n = 10, m = 'cian', r = 0.07) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + hypot(...pts[i].map((v, j) => v - pts[i - 1][j]))); const T = L.at(-1);
  for (let i = 0; i < n; i++) { const s = ((((i / n + f) % 1) + 1) % 1) * T; let j = 1; while (j < pts.length - 1 && L[j] < s) j++; const u = (s - L[j - 1]) / (L[j] - L[j - 1] || 1); K.objeto(k + m + i, pts[j - 1].map((v, q) => mix(v, pts[j][q], u) - (q === 1 ? 0.06 : 0)), (g, pz) => pz.bola(g, m, r)); }
}
export const hilo = (K, k, color, pts, r = 0.035) => { for (let i = 1; i < pts.length; i++) K.linea(k + i, color, pts[i - 1], pts[i], r); };

// ---- Componentes eléctricos (eje largo en x, centrados) ----
export const resistor = (bandas = ['rojo', 'verde', 'cobre'], L = 1.1) => (g, pz) => { pz.cil(g, 'beige', 0.2, L, [0, 0, 0], 'x'); for (const s of [-1, 1]) pz.cil(g, 'beige', 0.25, 0.2, [s * (L / 2 - 0.1), 0, 0], 'x'); bandas.forEach((b, i) => pz.cil(g, b, 0.21, 0.09, [-L * 0.24 + i * L * 0.2, 0, 0], 'x')); pz.cil(g, 'pulido', 0.035, L + 0.6, [0, 0, 0], 'x'); };
export const bateria = (h = 1.5) => (g, pz) => { pz.cil(g, 'petroleo', 0.42, h, [0, 0, 0]); pz.cil(g, 'cobre', 0.425, h * 0.3, [0, h * 0.36, 0]); pz.cil(g, 'pulido', 0.15, 0.12, [0, h / 2 + 0.05, 0]); };
export const led = (on, m = 'rojo') => (g, pz) => { pz.cil(g, on ? m : 'apagado', 0.25, 0.4, [0, 0.1, 0]); pz.bola(g, on ? m : 'apagado', 0.25, [0, 0.3, 0]); pz.cil(g, 'acero', 0.29, 0.07, [0, -0.1, 0]); for (const x of [-0.12, 0.12]) pz.cil(g, 'pulido', 0.025, 0.6, [x, -0.42, 0]); };
export const capacitor = (r = 0.35, h = 0.9) => (g, pz) => { pz.cil(g, 'petroleo', r, h, [0, 0, 0]); pz.caja(g, 'alu', [0.1, h * 0.95, 0.02], [r * 0.6, 0, r * 0.82]); pz.cil(g, 'pulido', r * 0.94, 0.03, [0, h / 2 + 0.01, 0]); for (const x of [-0.14, 0.14]) pz.cil(g, 'pulido', 0.03, 0.4, [x, -h / 2 - 0.18, 0]); };
export const bobina = (n = 8, r = 0.32, L = 1.5) => (g, pz) => { pz.cil(g, 'acero', r * 0.72, L + 0.2, [0, 0, 0], 'x'); for (let i = 0; i < n; i++) pz.aro(g, 'cobre', r, 0.055, [-L / 2 + (L * (i + 0.5)) / n, 0, 0]).rotation.y = PI / 2; };
export const diodo = (g, pz) => { pz.cil(g, 'acero', 0.18, 0.7, [0, 0, 0], 'x'); pz.cil(g, 'alu', 0.185, 0.1, [0.22, 0, 0], 'x'); pz.cil(g, 'pulido', 0.035, 1.3, [0, 0, 0], 'x'); };
export const mosfet = (g, pz) => { pz.caja(g, 'acero', [0.9, 0.8, 0.28], [0, 0, 0]); pz.placa(g, 'pulido', [[-0.45, 0.4], [0.45, 0.4], [0.45, 0.95], [-0.45, 0.95]], 0.1, [0, 0, -0.08], [[0, 0.7, 0.13]]); for (const x of [-0.28, 0, 0.28]) pz.caja(g, 'pulido', [0.09, 0.7, 0.05], [x, -0.72, 0]); };
export const motor = (r = 0.6, L = 1.3, m = 'acero') => (g, pz) => { pz.cil(g, m, r, L, [0, 0, 0], 'x'); for (const s of [-1, 1]) pz.cil(g, 'pulido', r * 0.96, 0.1, [(s * L) / 2, 0, 0], 'x'); pz.cil(g, 'pulido', 0.09, 0.7, [L / 2 + 0.35, 0, 0], 'x'); };
export const nema = (s = 1.5) => (g, pz) => { pz.caja(g, 'acero', [s, s, s * 0.8], [0, 0, -s * 0.4]); pz.caja(g, 'alu', [s, s, s * 0.16], [0, 0, -s * 0.07]); pz.cil(g, 'alu', s * 0.26, 0.06, [0, 0, 0.03], 'z'); pz.cil(g, 'pulido', s * 0.06, 0.5, [0, 0, 0.25], 'z'); for (const x of [-1, 1]) for (const y of [-1, 1]) pz.cil(g, 'cobre', 0.06, 0.04, [x * s * 0.4, y * s * 0.4, 0.03], 'z'); };
// Módulo con cuerpo, borneras y luces: PLC, driver, fuente, placa.
export const modulo = (w = 2, h = 2.6, m = 'petroleo', bornes = 6, luces = 0) => (g, pz) => { pz.caja(g, m, [w, h, 0.7], [0, 0, 0]); pz.caja(g, 'alu', [w * 0.86, h * 0.5, 0.02], [0, 0, 0.36]); for (const s of [-1, 1]) { pz.caja(g, 'verde', [w * 0.94, 0.28, 0.3], [0, s * (h / 2 - 0.16), 0.3]); for (let i = 0; i < bornes; i++) pz.cil(g, 'pulido', 0.06, 0.04, [-w * 0.42 + (w * 0.84 * i) / max(1, bornes - 1), s * (h / 2 - 0.16), 0.46], 'z'); } for (let i = 0; i < luces; i++) pz.cil(g, 'papel', 0.06, 0.03, [-w * 0.35 + i * 0.24, 0.1, 0.38], 'z'); };
export const esp32 = (g, pz) => { pz.caja(g, 'petroleo', [1.7, 3.2, 0.14], [0, 0, 0]); pz.caja(g, 'pulido', [1.05, 1.1, 0.16], [0, 0.75, 0.14]); pz.caja(g, 'alu', [0.6, 0.35, 0.2], [0, -1.5, 0.12]); for (const s of [-1, 1]) for (let i = 0; i < 12; i++) pz.caja(g, 'laton', [0.1, 0.1, 0.3], [s * 0.76, -1.3 + i * 0.235, 0]); for (const s of [-1, 1]) pz.caja(g, 'acero', [0.22, 0.22, 0.1], [s * 0.45, -1.1, 0.1]); };
export const luz = (K, k, pos, on, m = 'verde', r = 0.13) => K.objeto(k + (on ? 1 : 0), pos, (g, pz) => { pz.bola(g, on ? m : 'apagado', r); pz.aro(g, 'acero', r * 1.15, 0.03); });

// ---- Transmisiones ----
export function dientes(z, m) { const r = (z * m) / 2, a = r + m, f = max(r - 1.25 * m, r * 0.3), p = []; for (let i = 0; i < z; i++) for (const [q, R] of [[-0.31, f], [-0.24, r], [-0.12, a], [0.12, a], [0.24, r], [0.31, f]]) { const w = ((i + q) / z) * 2 * PI; p.push([R * cos(w), R * sin(w)]); } return p; }
export const engrane = (z, m, mat = 'laton', b = 0.35) => (g, pz) => { const r = (z * m) / 2, hs = r > 0.8 ? [0, 1, 2, 3, 4].map((i) => [r * 0.58 * cos(i * 1.257), r * 0.58 * sin(i * 1.257), r * 0.17]) : []; pz.placa(g, mat, dientes(z, m), b, [0, 0, 0], hs); pz.cil(g, 'acero', max(0.09, r * 0.2), b + 0.12, [0, 0, 0], 'z'); pz.cil(g, 'pulido', max(0.05, r * 0.1), b + 0.4, [0, 0, 0], 'z'); pz.caja(g, 'rojo', [r * 0.16, r * 0.16, 0.03], [r * 0.84, 0, b / 2 + 0.02]); };
export const corona = (z, m, b = 0.35) => (g, pz) => { const R = (z * m) / 2, N = 64, c = [...Array(N)].map((_, i) => [(R + m * 3) * cos((i / N) * 2 * PI), (R + m * 3) * sin((i / N) * 2 * PI)]); const p = []; for (let i = 0; i < z; i++) for (const [q, k] of [[-0.31, R + 1.2 * m], [-0.22, R], [-0.12, R - m], [0.12, R - m], [0.22, R], [0.31, R + 1.2 * m]]) { const w = ((i + q) / z) * 2 * PI; p.push([k * cos(w), k * sin(w)]); } pz.placa(g, 'acero', c, b, [0, 0, 0], [p.reverse()]); };
export const cremallera = (n, m, b = 0.35) => (g, pz) => { const p = [[0, -m * 2.6]]; for (let i = 0; i < n; i++) for (const [q, y] of [[0.19, -1.25], [0.31, 0], [0.42, 1], [0.58, 1], [0.69, 0], [0.81, -1.25]]) p.push([(i + q) * PI * m, y * m]); p.push([n * PI * m, -m * 2.6]); pz.placa(g, 'alu', p, b); };
// Barra articulada entre dos puntos del plano vertical, con ojales.
export function barra(K, k, m, P, Q, w = 0.26, y = 0) { const L = hypot(Q[0] - P[0], Q[2] - P[2]), g = K.objeto(`${k}${m}${L.toFixed(2)}`, [P[0], y, P[2]], (g, pz) => { pz.caja(g, m, [L, w, 0.16], [L / 2, 0, 0]); for (const x of [0, L]) { pz.cil(g, m, w * 0.72, 0.17, [x, 0, 0], 'z'); pz.cil(g, 'pulido', w * 0.3, 0.3, [x, 0, 0], 'z'); } }); g.rotation.z = Math.atan2(Q[2] - P[2], Q[0] - P[0]); return g; }
// Intersección de dos círculos en el plano x-z; s elige la solución.
export function cruce(A, ra, B, rb, s = 1) { const dx = B[0] - A[0], dz = B[2] - A[2], d = hypot(dx, dz) || 1e-9, a = (ra * ra - rb * rb + d * d) / (2 * d), h2 = ra * ra - a * a, h = sqrt(max(0, h2)); return [A[0] + (a * dx - s * h * dz) / d, 0, A[2] + (a * dz + s * h * dx) / d, h2 >= 0]; }
export const resorte = (P, Q, n = 7, r = 0.22) => { const p = []; for (let i = 0; i <= n * 10; i++) { const u = i / (n * 10), a = u * n * 2 * PI, d = [Q[0] - P[0], 0, Q[2] - P[2]], L = hypot(...d) || 1, q = [-d[2] / L, 0, d[0] / L]; p.push([P[0] + d[0] * u + q[0] * r * cos(a), P[1] + r * sin(a), P[2] + d[2] * u + q[2] * r * cos(a)]); } return p; };

// ---- Escalera (Ladder). filas: [[ [tipo, nombre, activo], … ]]; tipo: 'a' abierto, 'c' cerrado, 'b' bobina, 't' bloque. ----
export function escalera(K, k, filas, { x = 3.7, z = 4.4, paso = 1.25, ancho = 7.4 } = {}) {
  const x0 = -x, x1 = x0 + ancho, zf = z - paso * (filas.length - 1) - 0.6; K.linea(k + 'L', K.C.azul, [x0, 0, z + 0.5], [x0, 0, zf], 0.05); K.linea(k + 'N', K.C.azul, [x1, 0, z + 0.5], [x1, 0, zf], 0.05);
  filas.forEach((f, i) => { const zz = z - i * paso, n = f.length; let vivo = true, xa = x0; f.forEach(([tp, nombre, act], j) => { const cx = tp === 'b' || (tp === 't' && j === n - 1) ? x1 - 0.95 : x0 + ((j + 0.75) * (ancho - 1.2)) / max(2, n - 0.1), s = tp === 't' ? 0.55 : 0.2, id = `${k}${i}_${j}`, pasa = tp === 'c' ? !act : tp === 'a' ? !!act : vivo, col = vivo ? K.C.verde : 0x8a8478; K.linea(id + 'w', col, [xa, 0, zz], [cx - s, 0, zz], vivo ? 0.05 : 0.025); const c2 = vivo && pasa ? K.C.verde : 0x59636d;
      if (tp === 'b') { K.arco(id + 'c' + (vivo ? 1 : 0), vivo ? K.C.verde : 0x59636d, [cx, 0, zz], 0.24, 2 * PI, [1, 0, 0], [0, 0, 1]); } else if (tp === 't') { K.area(id + 'q', vivo ? K.C.verde : K.C.alu, [cx - s, 0, zz - 0.38], [2 * s, 0, 0], [0, 0, 0.76], 0.45); } else { for (const q of [-s, s]) K.linea(id + 'v' + (q > 0), c2, [cx + q * 0.7, 0, zz - 0.26], [cx + q * 0.7, 0, zz + 0.26], 0.045); K.linea(id + 'x', c2, [cx - s * 0.7, 0, zz], [cx - s, 0, zz], 0.04); if (tp === 'c') K.linea(id + 'd', c2, [cx - 0.26, 0, zz - 0.3], [cx + 0.26, 0, zz + 0.3], 0.035); }
      K.texto(id + 'n', tp === 't' ? [cx, -0.1, zz] : [cx, 0, zz + 0.5], nombre); xa = cx + (tp === 't' || tp === 'b' ? s + 0.04 : s * 0.7); vivo = vivo && pasa; }); K.linea(`${k}${i}f`, vivo ? K.C.verde : 0x8a8478, [xa, 0, zz], [x1, 0, zz], vivo ? 0.05 : 0.025); });
}
export const limita = (x, a = 0, b = 1) => min(b, max(a, x));

// Coloca una figura y la gira en el plano. columna: barra vertical con lectura.
export const pon = (K, k, fig, pos, giro = 0) => { const g = K.objeto(k, pos, fig); g.rotation.z = giro; return g; };
export function columna(K, k, color, x, z, h, txt, tipo) { K.linea(k, color, [x, 0, z], [x, 0, z + max(0.02, h)], 0.17); if (txt) K.texto(k, [x, 0, z + max(0, h) + 0.45], txt, tipo); }
export const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
// Valor comercial de la serie E12: el inmediato igual o mayor.
export function comercial(R) { const d = 10 ** Math.floor(Math.log10(R) - 1 + 1e-12); for (const v of [...E12, 100]) if (v * d >= R * (1 - 1e-9)) return v * d; return 100 * d; }
export const multimetro = (dial = 0) => (g, pz) => { pz.caja(g, 'ambar', [1.7, 2.6, 0.4], [0, 0, 0]); pz.caja(g, 'acero', [1.5, 2.4, 0.1], [0, 0, 0.18]); pz.caja(g, 'papel', [1.3, 0.7, 0.06], [0, 0.7, 0.23]); pz.cil(g, 'petroleo', 0.42, 0.12, [0, -0.25, 0.26], 'z'); pz.caja(g, 'papel', [0.08, 0.4, 0.05], [0, -0.12, 0.34]).rotation.z = 0; for (let i = 0; i < 8; i++) pz.bola(g, i === dial ? 'rojo' : 'alu', 0.05, [0.58 * cos(PI * 0.75 - i * 0.6), -0.25 + 0.58 * sin(PI * 0.75 - i * 0.6), 0.25]); for (const [x, m] of [[-0.45, 'rojo'], [0, 'acero'], [0.45, 'cobre']]) pz.cil(g, m, 0.1, 0.06, [x, -1, 0.25], 'z'); };
