// Robots móviles: modelos cinemáticos, odometría y equilibrio de robots con patas.
const { sin, cos, atan2, PI, sqrt, exp, hypot, tan } = Math;
export const envuelve = (a) => atan2(sin(a), cos(a));
// Diferencial: radio r, distancia entre ruedas b. Integración exacta del arco.
export const difVel = (wd, wi, r, b) => [(r * (wd + wi)) / 2, (r * (wd - wi)) / b], difRuedas = (v, w, r, b) => [(v + (w * b) / 2) / r, (v - (w * b) / 2) / r];
export const mueve = ([x, y, th], v, w, dt) => (Math.abs(w) < 1e-9 ? [x + v * dt * cos(th), y + v * dt * sin(th), th] : [x + (v / w) * (sin(th + w * dt) - sin(th)), y - (v / w) * (cos(th + w * dt) - cos(th)), envuelve(th + w * dt)]);
// Mecanum: L semidistancia entre ejes, W semiancho de vía. Orden: del. izq., del. der., tras. izq., tras. der.
export const mecanumRuedas = (vx, vy, w, r, L, W) => [(vx - vy - (L + W) * w) / r, (vx + vy + (L + W) * w) / r, (vx + vy - (L + W) * w) / r, (vx - vy + (L + W) * w) / r];
export const mecanumVel = ([a, b, c, d], r, L, W) => [((a + b + c + d) * r) / 4, ((-a + b + c - d) * r) / 4, ((-a + b - c + d) * r) / (4 * (L + W))];
// Tres ruedas omnidireccionales a 120° y radio R.
export const omni3 = (vx, vy, w, r, R) => [0, 1, 2].map((i) => { const a = PI / 2 + (2 * PI * i) / 3; return (-sin(a) * vx + cos(a) * vy + R * w) / r; });
export const ackermann = ([x, y, th], v, del, L, dt) => mueve([x, y, th], v, (v * tan(del)) / L, dt);
// Persecución pura: curvatura hacia un punto objetivo.
export const persigue = ([x, y, th], [X, Y]) => { const d = hypot(X - x, Y - y), a = envuelve(atan2(Y - y, X - x) - th); return { d, a, k: (2 * sin(a)) / (d || 1e-9) }; };
// Péndulo invertido lineal: x'' = (g/h)(x − p). p es el centro de presión.
export const lipm = (x, v, p, h, t, g = 9.81) => { const w = sqrt(g / h), a = (x - p + v / w) / 2, b = (x - p - v / w) / 2; return [p + a * exp(w * t) + b * exp(-w * t), w * (a * exp(w * t) - b * exp(-w * t))]; };
export const captura = (x, v, h, g = 9.81) => x + v * sqrt(h / g);
// Envolvente convexa y margen de estabilidad estática de un polígono de apoyo.
export function envolvente(P) { const p = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), m = (l) => { const s = []; for (const q of l) { while (s.length > 1 && c(s.at(-2), s.at(-1), q) <= 0) s.pop(); s.push(q); } s.pop(); return s; }; return p.length < 3 ? p : [...m(p), ...m(p.reverse())]; }
export const margen = (P, [x, y]) => { const H = envolvente(P); if (H.length < 3) return -Infinity; return Math.min(...H.map((a, i) => { const b = H[(i + 1) % H.length], L = hypot(b[0] - a[0], b[1] - a[1]); return ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / L; })); };
// Pata de tres articulaciones (cadera, muslo, pantorrilla). Pie en el marco de la cadera, z hacia arriba.
export function pata([x, y, z], a, b, lado = 0) { const q0 = lado ? atan2(y, -z) : 0, h = lado ? hypot(y, z) : -z, d = hypot(x, h), c = (d * d - a * a - b * b) / (2 * a * b); if (Math.abs(c) > 1) return null; const k = -Math.acos(c), al = atan2(x, h) - atan2(b * sin(k), a + b * cos(k)); return [q0, al, k]; }
