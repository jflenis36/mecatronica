// Modelos físicos: movimiento, choques, cuerpo rígido, osciladores, ondas, fluidos, calor y campos.
import { rk4 } from './numerico.js';
import { cruz, vmas, vpor } from './algebra.js';
const { sin, cos, PI, sqrt, hypot, exp, abs, atan2, log10 } = Math;
export const g = 9.81, k0 = 8.9875517923e9, e0 = 8.8541878128e-12, mu0 = 1.25663706212e-6, sigmaSB = 5.670374419e-8, R = 8.314462618, c0 = 299792458;
// Proyectil con arrastre cuadrático: estado [x, y, vx, vy]; b = ½ρCdA/m.
export const proyectil = (b = 0) => (t, [x, y, vx, vy]) => { const v = hypot(vx, vy); return [vx, vy, -b * v * vx, -g - b * v * vy]; };
export const tiro = (v, a, b = 0, h = 0, dt = 0.01) => { const f = proyectil(b), s = [[0, [0, h, v * cos(a), v * sin(a)]]]; let x = s[0][1]; for (let i = 1; i < 20000; i++) { const y = rk4(f, 0, x, dt); if (y[1] < 0) { const k = x[1] / (x[1] - y[1]); s.push([(i - 1 + k) * dt, x.map((q, j) => q + k * (y[j] - q))]); break; } x = y; s.push([i * dt, x]); } return s; };
// Choque entre dos esferas en el plano con restitución e: devuelve las velocidades después.
export function choque(m1, m2, p1, p2, v1, v2, e = 1) { const d = vmas(p2, p1, -1), L = hypot(...d) || 1, n = vpor(d, 1 / L), vr = (v2[0] - v1[0]) * n[0] + (v2[1] - v1[1]) * n[1]; if (vr >= 0) return [v1, v2, 0]; const J = (-(1 + e) * vr) / (1 / m1 + 1 / m2); return [vmas(v1, n, -J / m1), vmas(v2, n, J / m2), J]; }
// Cuerpo rígido libre: ecuaciones de Euler en ejes principales y actitud por cuaternión [w, x, y, z].
export const eulerRigido = (I, M = () => [0, 0, 0]) => (t, s) => { const w = s.slice(0, 3), q = s.slice(3), T = M(t, s), H = w.map((x, i) => I[i] * x), c = cruz(w, H); return [...w.map((_, i) => (T[i] - c[i]) / I[i]), 0.5 * (-q[1] * w[0] - q[2] * w[1] - q[3] * w[2]), 0.5 * (q[0] * w[0] + q[2] * w[2] - q[3] * w[1]), 0.5 * (q[0] * w[1] - q[1] * w[2] + q[3] * w[0]), 0.5 * (q[0] * w[2] + q[1] * w[1] - q[2] * w[0])]; };
export const inercia = { cilindro: (m, r) => (m * r * r) / 2, tubo: (m, a, b) => (m * (a * a + b * b)) / 2, esfera: (m, r) => (2 * m * r * r) / 5, barra: (m, L) => (m * L * L) / 12, barraExtremo: (m, L) => (m * L * L) / 3, bloque: (m, a, b) => (m * (a * a + b * b)) / 12, steiner: (I, m, d) => I + m * d * d };
// Masa, resorte y amortiguador.
export function oscilador(m, c, k) { const wn = sqrt(k / m), z = c / (2 * sqrt(k * m)); return { wn, z, wd: wn * sqrt(Math.max(0, 1 - z * z)), cc: 2 * sqrt(k * m), libre: (t, x0 = 1, v0 = 0) => { if (z < 1 - 1e-9) { const w = wn * sqrt(1 - z * z); return exp(-z * wn * t) * (x0 * cos(w * t) + ((v0 + z * wn * x0) / w) * sin(w * t)); } if (z < 1 + 1e-9) return exp(-wn * t) * (x0 + (v0 + wn * x0) * t); const q = wn * sqrt(z * z - 1), a = -z * wn + q, b = -z * wn - q, A = (v0 - b * x0) / (a - b); return A * exp(a * t) + (x0 - A) * exp(b * t); }, amp: (r) => 1 / hypot(1 - r * r, 2 * z * r), trans: (r) => hypot(1, 2 * z * r) / hypot(1 - r * r, 2 * z * r), fase: (r) => atan2(2 * z * r, 1 - r * r) }; }
export const pendulo = (L, b = 0) => (t, [a, w]) => [w, -(g / L) * sin(a) - b * w];
export const periodoPendulo = (L, a) => { let x = 1, y = cos(a / 2); for (let i = 0; i < 20; i++) [x, y] = [(x + y) / 2, sqrt(x * y)]; return (2 * PI * sqrt(L / g)) / x; };
// Fluidos: Reynolds, factor de fricción (Haaland) y pérdida de carga.
export const reynolds = (rho, v, D, mu) => (rho * v * D) / mu;
export const friccion = (Re, eD = 0) => (Re < 2300 ? 64 / Re : (-1.8 * log10((eD / 3.7) ** 1.11 + 6.9 / Re)) ** -2);
export const perdida = (f, L, D, rho, v) => (f * (L / D) * rho * v * v) / 2;
// Calor: conducción, enfriamiento exponencial y radiación.
export const enfria = (T0, Ta, tau, t) => Ta + (T0 - Ta) * exp(-t / tau);
export const conduce = (k, A, L, dT) => (k * A * dT) / L, radia = (ep, A, T, Ta) => ep * sigmaSB * A * (T ** 4 - Ta ** 4);
// Campo y potencial de cargas puntuales en el plano: Q = [[q (C), x, y], …].
export const campoE = (Q, x, y) => Q.reduce(([a, b, v], [q, X, Y]) => { const dx = x - X, dy = y - Y, r = Math.max(1e-6, hypot(dx, dy)), k = (k0 * q) / r ** 3; return [a + k * dx, b + k * dy, v + (k0 * q) / r]; }, [0, 0, 0]);
export const bHilo = (I, r) => (mu0 * I) / (2 * PI * r), bSolenoide = (N, L, I, mur = 1) => (mu0 * mur * N * I) / L;
// Campo en el eje de una espira por ley de Biot y Savart.
export const bEspira = (I, a, z) => (mu0 * I * a * a) / (2 * (a * a + z * z) ** 1.5);
// Óptica: Snell y lente delgada.
export const snell = (n1, n2, a) => { const s = (n1 / n2) * sin(a); return abs(s) > 1 ? null : Math.asin(s); };
export const lente = (f, o) => { const i = 1 / (1 / f - 1 / o); return { i, m: -i / o }; };
// Aire a presión: exponente politrópico y ley de los gases.
export const gas = { P: (n, T, V) => (n * R * T) / V, trabajoIso: (n, T, V1, V2) => n * R * T * Math.log(V2 / V1), politropica: (P1, V1, V2, k) => P1 * (V1 / V2) ** k };
