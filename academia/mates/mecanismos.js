// Mecanismos y elementos de máquinas: cinemática cerrada, levas, engranajes, resortes, uniones y rodamientos.
const { PI, sin, cos, tan, atan2, acos, sqrt, abs, hypot, max, min } = Math;
// Cuatro barras: a manivela, b biela, c balancín, d bancada. th = ángulo de la manivela (rad).
export function cuatroBarras(a, b, c, d, th, rama = 1) { const Ax = a * cos(th), Ay = a * sin(th), dx = d - Ax, dy = -Ay, L = hypot(dx, dy), k = (b * b + L * L - c * c) / (2 * b * L); if (abs(k) > 1) return null; const t3 = atan2(dy, dx) + rama * acos(k), Bx = Ax + b * cos(t3), By = Ay + b * sin(t3), t4 = atan2(By, Bx - d), mu = acos(max(-1, min(1, (b * b + c * c - L * L) / (2 * b * c)))); return { A: [Ax, Ay], B: [Bx, By], t3, t4, mu, w3: (a * sin(t4 - th)) / (b * sin(t3 - t4)), w4: (a * sin(th - t3)) / (c * sin(t4 - t3)) }; }
export const grashof = (a, b, c, d) => { const o = [a, b, c, d].sort((x, y) => x - y), s = o[0] + o[3] - o[1] - o[2]; return s > 1e-9 ? 'triple balancín' : abs(s) <= 1e-9 ? 'punto de cambio' : d === o[0] ? 'doble manivela' : a === o[0] || c === o[0] ? 'manivela y balancín' : 'doble balancín'; };
export const gruebler = (n, j1, j2 = 0) => 3 * (n - 1) - 2 * j1 - j2;
export function bielaManivela(r, L, th, w = 1) { const s = (r / L) * sin(th), c = sqrt(1 - s * s), x = r * cos(th) + L * c, v = -r * w * (sin(th) + ((r / L) * sin(th) * cos(th)) / c), a = -r * w * w * (cos(th) + ((r / L) * (cos(2 * th) + (r / L) ** 2 * sin(th) ** 4)) / c ** 3); return { x, v, a, f: Math.asin(s) }; }
// Leyes de movimiento de seguidor: s, v y a normalizadas en u ∈ [0, 1].
export const LEYES = { uniforme: (u) => [u, 1, 0], armonica: (u) => [(1 - cos(PI * u)) / 2, (PI / 2) * sin(PI * u), ((PI * PI) / 2) * cos(PI * u)], cicloidal: (u) => [u - sin(2 * PI * u) / (2 * PI), 1 - cos(2 * PI * u), 2 * PI * sin(2 * PI * u)], '345': (u) => [10 * u ** 3 - 15 * u ** 4 + 6 * u ** 5, 30 * u ** 2 - 60 * u ** 3 + 30 * u ** 4, 60 * u - 180 * u ** 2 + 120 * u ** 3] };
// Leva: subida en [0, bs], reposo hasta br, bajada en bb. Devuelve [s, ds/dθ, d²s/dθ²].
export function leva(ley, h, bs, br, bb, th) { th = ((th % (2 * PI)) + 2 * PI) % (2 * PI); const f = LEYES[ley]; if (th < bs) { const [s, v, a] = f(th / bs); return [h * s, (h * v) / bs, (h * a) / bs ** 2]; } if (th < bs + br) return [h, 0, 0]; if (th < bs + br + bb) { const [s, v, a] = f((th - bs - br) / bb); return [h * (1 - s), (-h * v) / bb, (-h * a) / bb ** 2]; } return [0, 0, 0]; }
// Tren planetario (fórmula de Willis): ws·Zs + wc·Zc = wp·(Zs + Zc). Se fija un miembro y se impulsa otro.
export function planetario(Zs, Zc, fijo, entra, w = 1) { const v = { [fijo]: 0, [entra]: w }, S = Zs + Zc; if (!('sol' in v)) v.sol = (v.porta * S - v.corona * Zc) / Zs; if (!('corona' in v)) v.corona = (v.porta * S - v.sol * Zs) / Zc; if (!('porta' in v)) v.porta = (v.sol * Zs + v.corona * Zc) / S; const Zp = (Zc - Zs) / 2; return { ...v, Zp, planeta: v.porta - (Zs / Zp) * (v.sol - v.porta) }; }
// Perfil evolvente de un diente (medio flanco) y grado de recubrimiento.
export const involuta = (rb, t) => [rb * (cos(t) + t * sin(t)), rb * (sin(t) - t * cos(t))];
export const recubrimiento = (z1, z2, al = PI / 9) => { const f = (z) => sqrt((z / 2 + 1) ** 2 - ((z / 2) * cos(al)) ** 2); return (f(z1) + f(z2) - ((z1 + z2) / 2) * sin(al)) / (PI * cos(al)); };
export const contornoDiente = (z, m, al = PI / 9, n = 6) => { const r = (m * z) / 2, rb = r * cos(al), ra = r + m, rf = r - 1.25 * m, inv = (a) => tan(a) - a, g = PI / (2 * z) + inv(al), P = []; for (let k = 0; k < z; k++) { const c = (2 * PI * k) / z, F = []; for (let i = 0; i <= n; i++) { const R = max(rb, rf) + (i / n) * (ra - max(rb, rf)), a = acos(min(1, rb / R)); F.push([R, g - inv(a)]); } P.push([rf * cos(c - F[0][1]), rf * sin(c - F[0][1])]); for (const [R, a] of F) P.push([R * cos(c - a), R * sin(c - a)]); for (const [R, a] of F.reverse()) P.push([R * cos(c + a), R * sin(c + a)]); P.push([rf * cos(c + F.at(-1)[1]), rf * sin(c + F.at(-1)[1])]); } return P; };
// Esfuerzo de Lewis en la raíz del diente, con factor de forma aproximado para 20° y profundidad completa.
export const lewis = (Ft, b, m, z) => Ft / (b * m * (0.484 - 2.87 / z));
// Resorte helicoidal: rigidez y esfuerzo cortante con factor de Wahl.
export const resorte = (d, D, Na, Gm) => { const C = D / d, Kw = (4 * C - 1) / (4 * C - 4) + 0.615 / C; return { k: (Gm * d ** 4) / (8 * D ** 3 * Na), C, Kw, tau: (F) => (Kw * 8 * F * D) / (PI * d ** 3) }; };
// Vida L10 en horas, correa (Euler-Eytelwein) y husillo de potencia.
export const L10h = (C, P, rpm, p = 3) => ((C / P) ** p * 1e6) / (60 * rpm);
export const eytelwein = (T2, mu, th) => T2 * Math.exp(mu * th);
export const husillo = (F, dm, l, mu, al = 0) => { const s = 1 / cos(al), up = ((F * dm) / 2) * ((l + PI * mu * dm * s) / (PI * dm - mu * l * s)), dn = ((F * dm) / 2) * ((PI * mu * dm * s - l) / (PI * dm + mu * l * s)); return { sube: up, baja: dn, ef: (F * l) / (2 * PI * up), auto: dn > 0 }; };
// Eje bajo flexión y torsión combinadas (DE-Goodman): diámetro mínimo.
export const ejeGoodman = ({ Ma = 0, Mm = 0, Ta = 0, Tm = 0, Kf = 1, Kfs = 1, Se, Sut, n = 1 }) => (((16 * n) / PI) * (sqrt(4 * (Kf * Ma) ** 2 + 3 * (Kfs * Ta) ** 2) / Se + sqrt(4 * (Kf * Mm) ** 2 + 3 * (Kfs * Tm) ** 2) / Sut)) ** (1 / 3);
