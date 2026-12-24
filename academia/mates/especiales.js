// Modelos de las especializaciones: cuadricóptero, vehículo submarino, brazo continuo, nado por fricción y automóvil dinámico.
import { mul, resuelve, norma } from './algebra.js';
import { qmul, qR, ry, rz } from './robotica.js';
const { sin, cos, atan, atan2, sqrt, abs, max } = Math;

// Cuadricóptero en X. Motores en (±d, ±d); los de giro contrario compensan el par de guiñada. c: par de arrastre por newton de empuje (m).
export function cuadri({ m, L, J, c = 0.016, g = 9.81, ka = 0.1 }) {
  const d = L / sqrt(2), M = [[d, d, 1], [-d, d, -1], [-d, -d, 1], [d, -d, -1]];
  return {
    M,
    mezcla: (T, [a, b, e]) => M.map(([x, y, s]) => T / 4 + (y * a - x * b) / (4 * d * d) + (s * e) / (4 * c)),
    fuerzas: (f) => [f.reduce((a, b) => a + b, 0), [f.reduce((a, q, i) => a + M[i][1] * q, 0), -f.reduce((a, q, i) => a + M[i][0] * q, 0), f.reduce((a, q, i) => a + M[i][2] * c * q, 0)]],
    paso({ x, v, q, w }, f, viento, h) {
      const [T, t] = this.fuerzas(f), R = qR(q), a = [0, 1, 2].map((i) => (R[i][2] * T - ka * (v[i] - viento[i])) / m - (i === 2 ? g : 0));
      const gi = [w[1] * w[2] * (J[2] - J[1]), w[2] * w[0] * (J[0] - J[2]), w[0] * w[1] * (J[1] - J[0])], W = w.map((u, i) => u + (h * (t[i] - gi[i])) / J[i]);
      const V = v.map((u, i) => u + h * a[i]), dq = qmul(q, [0, ...W]), Q = q.map((u, i) => u + (h / 2) * dq[i]), n = norma(Q);
      return { x: x.map((u, i) => u + h * V[i]), v: V, q: Q.map((u) => u / n), w: W };
    },
  };
}
// Actitud deseada a partir de la aceleración pedida y el rumbo: el eje z del cuerpo apunta a donde debe empujar.
export function actitud(a, rumbo, g = 9.81) { const f = [a[0], a[1], a[2] + g], n = norma(f) || 1e-9, z = f.map((v) => v / n), xc = [cos(rumbo), sin(rumbo), 0], y = [z[1] * xc[2] - z[2] * xc[1], z[2] * xc[0] - z[0] * xc[2], z[0] * xc[1] - z[1] * xc[0]], ny = norma(y) || 1e-9, Y = y.map((v) => v / ny), X = [Y[1] * z[2] - Y[2] * z[1], Y[2] * z[0] - Y[0] * z[2], Y[0] * z[1] - Y[1] * z[0]]; return { n, R: [0, 1, 2].map((i) => [X[i], Y[i], z[i]]) }; }
// Error de rotación en el cuerpo: ½ vee(RdᵀR − RᵀRd).
export const errorR = (R, Rd) => { const A = [0, 1, 2].map((i) => [0, 1, 2].map((j) => Rd.reduce((s, _, k) => s + Rd[k][i] * R[k][j], 0))); return [(A[2][1] - A[1][2]) / 2, (A[0][2] - A[2][0]) / 2, (A[1][0] - A[0][1]) / 2]; };

// Movimiento vertical de un sumergible: masa añadida, flotación que baja con la profundidad y arrastre cuadrático. z hacia abajo.
export const sumergible = ({ m, V, ma, cd, A, rho = 1025, beta = 0, g = 9.81 }) => ({ B: (z) => rho * g * V * (1 - beta * max(0, z)), acel(z, w, F) { return (m * g - this.B(z) - 0.5 * rho * cd * A * abs(w) * w + F) / (m + ma); } });
export const presion = (z, rho = 1025, g = 9.81) => rho * g * z;

// Tramo continuo de curvatura constante: curvatura k, plano f, longitud l. Devuelve R y p a la distancia s.
export function arcoCte(k, f, s) { const t = k * s, r = abs(k) < 1e-9 ? [s * s * k / 2, s] : [(1 - cos(t)) / k, sin(t) / k]; return { p: [r[0] * cos(f), r[0] * sin(f), r[1]], R: mul(rz(f), mul(ry(t), rz(-f))) }; }

// Nado por fricción anisótropa: la forma del cuerpo cambia y la fuerza total debe ser nula. Devuelve [vx, vy, giro].
export function nado(P, U, tan, cn, ct) {
  const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0];
  P.forEach(([x, y], i) => { const a = tan[i], c = cos(a), s = sin(a), D = [[ct * c * c + cn * s * s, (ct - cn) * c * s], [(ct - cn) * c * s, ct * s * s + cn * c * c]], G = [[1, 0, -y], [0, 1, x]];
    for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) A[r][q] += G[u][r] * D[u][v] * G[v][q];
    for (let r = 0; r < 3; r++) for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) b[r] -= G[u][r] * D[u][v] * U[i][v]; });
  return resuelve(A, b) ?? [0, 0, 0];
}
// Red de osciladores de fase con acople a sus vecinos.
export const kuramoto = (th, w, k, desf) => th.map((t, i) => w[i] + (i ? k * sin(th[i - 1] - t - desf) : 0) + (i < th.length - 1 ? k * sin(th[i + 1] - t + desf) : 0));

// Automóvil con neumáticos que saturan. Estado [x, y, rumbo, vy, r] a velocidad v constante.
export function auto({ m, Iz, a, b, mu, Ca, g = 9.81 }) {
  const Fz = [(m * g * b) / (a + b), (m * g * a) / (a + b)], ll = (al, F) => { const D = mu * F, B = Ca / (1.3 * mu); return -D * sin(1.3 * atan(B * al)); };
  return { Fz, ll, dx: ([, , f, vy, r], v, de) => { const aF = atan2(vy + a * r, v) - de, aR = atan2(vy - b * r, v), F = ll(aF, Fz[0]), R = ll(aR, Fz[1]); return [v * cos(f) - vy * sin(f), v * sin(f) + vy * cos(f), r, (F * cos(de) + R) / m - v * r, (a * F * cos(de) - b * R) / Iz]; } };
}

