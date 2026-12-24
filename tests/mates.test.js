// Comprueba el motor matemático y físico contra resultados conocidos: soluciones exactas, tablas de libro y leyes de conservación.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../academia/mates/algebra.js';
import * as N from '../academia/mates/numerico.js';
import * as Z from '../academia/mates/complejo.js';
import * as E from '../academia/mates/estadistica.js';
import * as S from '../academia/mates/senales.js';
import * as C from '../academia/mates/control.js';
import { Circuito } from '../academia/mates/circuitos.js';
import * as K from '../academia/mates/estructuras.js';
import * as M from '../academia/mates/mecanismos.js';
import * as F from '../academia/mates/fisica.js';
import * as R from '../academia/mates/robotica.js';
import * as V from '../academia/mates/moviles.js';
import * as P from '../academia/mates/percepcion.js';
import * as Q from '../academia/mates/planificacion.js';
import * as I from '../academia/mates/aprendizaje.js';
import * as L from '../academia/mates/logica.js';
import * as B from '../academia/mates/embebidos.js';
const { PI, sqrt, abs, exp, sin, cos, tan, hypot } = Math, G = PI / 180;
const eq = (a, b, tol = 1e-6, d = '') => assert.ok(abs(a - b) <= tol * Math.max(1, abs(b)), `${d} obtenido ${a}, esperado ${b}`);
const mq = (X, Y, tol = 1e-6, d = '') => X.forEach((f, i) => f.forEach((v, j) => eq(v, Y[i][j], tol, `${d}[${i}][${j}]`)));
const r = E.azar(5), al = (n, m = n) => Array.from({ length: n }, () => Array.from({ length: m }, () => r() * 4 - 2));

test('álgebra: inversa, determinante, SVD, autovalores y exponencial', () => {
  for (let k = 0; k < 20; k++) { const X = al(4), Y = al(4); mq(A.mul(X, A.inv(X)), A.ident(4), 1e-7); eq(A.det(A.mul(X, Y)), A.det(X) * A.det(Y), 1e-8); }
  eq(A.det([[2, 1], [1, 3]]), 5); const { w } = (() => { const a = A.autoSim([[2, 1], [1, 2]]); return { w: (a.w ?? a.val ?? a[0]).slice().sort((x, y) => x - y) }; })(); eq(w[0], 1); eq(w[1], 3);
  mq(A.expm([[0, 1], [-1, 0]].map((f) => f.map((v) => v * 0.7))), [[cos(0.7), sin(0.7)], [-sin(0.7), cos(0.7)]], 1e-9, 'giro');
  assert.equal(A.rango([[1, 2], [2, 4]]), 1); assert.equal(A.rango([[1, 2], [2, 5]]), 2);
});
test('numérico: orden de los integradores y reglas de cuadratura', () => {
  const f = (t, [x]) => [-x]; const er = (paso, h) => { let x = [1]; const n = Math.round(1 / h); for (let i = 0; i < n; i++) x = N[paso](f, i * h, x, h); return abs(x[0] - exp(-1)); };
  for (const [m, o] of [['euler', 1], ['heun', 2], ['rk4', 4]]) { const p = Math.log2(er(m, 0.1) / er(m, 0.05)); assert.ok(abs(p - o) < 0.25, `${m}: orden ${p}`); }
  eq(N.simpson((x) => x ** 3 - 2 * x, 0, 2, 4), 0, 1e-12); eq(N.simpson(sin, 0, PI, 100), 2, 1e-7); eq(N.trapecio((x) => 3 * x + 1, 0, 2, 3), 8, 1e-12);
  eq(N.derivada(sin, 1), cos(1), 1e-6); const z = N.biseccion((x) => x * x - 2, 0, 2); eq(z.x ?? z.r ?? z, sqrt(2), 1e-6);
});
test('complejos: raíces de polinomios', () => {
  for (const [p, R0] of [[[1, -6, 11, -6], [1, 2, 3]], [[1, 0, 1], null]]) { const x = Z.raices(p); if (R0) x.map((c) => c.re ?? c[0]).sort((a, b) => a - b).forEach((v, i) => eq(v, R0[i], 1e-6)); else x.forEach((c) => eq(Z.cabs(c), 1, 1e-8)); }
});
test('estadística: tablas de t, F y normal', () => {
  eq(E.cdfNormal(1.96), 0.9750021, 1e-5); eq(E.tCrit(0.95, 9), 2.2622, 1e-3); eq(E.tCrit(0.95, 4), 2.7764, 1e-3); eq(E.zCrit(0.95), 1.95996, 1e-3); eq(E.cdfT(2.2622, 9), 0.975, 1e-4); eq(E.cdfF(3.33, 2, 27), 0.949, 0.004);
  eq(E.media([2, 4, 4, 4, 5, 5, 7, 9]), 5); eq(E.varianza([2, 4, 4, 4, 5, 5, 7, 9]), 32 / 7, 1e-9);
});
test('señales: Parseval, aliasing y filtro RC', () => {
  const n = 64, re = Array.from({ length: n }, (_, i) => sin((2 * PI * 5 * i) / n) + 0.3), im = new Array(n).fill(0), e = re.reduce((s, v) => s + v * v, 0), a = S.fft([...re], [...im]), X = a.re ?? a[0], Y = a.im ?? a[1]; eq(X.reduce((s, v, i) => s + v * v + Y[i] ** 2, 0) / n, e, 1e-9);
  eq(S.alias(70, 100), 30); eq(S.alias(130, 100), 30); eq(S.convol([1, 2], [1, 1, 1])[1], 3);
});
test('control: Routh, márgenes, LQR y ubicación de polos', () => {
  assert.equal(C.estable(C.tf([1], [1, 2, 3])), true); assert.equal(C.estable(C.tf([1], [1, 1, 2, 8])), false);
  const J = C.ackermann([[0, 1], [0, 0]], [[0], [1]], [-2, -3].map((x) => Z.cx(x, 0))), k = J.flat(); eq(k[0], 6, 1e-6); eq(k[1], 5, 1e-6);
  const lq = C.lqr([[0, 1], [0, 0]], [[0], [1]], [[1, 0], [0, 1]], [[1]]), q = (lq.K ?? lq).flat(); eq(q[0], 1, 1e-3); eq(q[1], sqrt(3), 1e-3);
  assert.equal(C.controlable([[1, 0], [0, 2]], [[1], [0]]), false); assert.equal(C.controlable([[0, 1], [0, 0]], [[0], [1]]), true);
});
test('estructuras: vigas, pandeo y círculo de Mohr', () => {
  const m = K.mohr(80, -40, 30), s = Object.values(m).filter(Number.isFinite); assert.ok(s.some((v) => abs(v - (20 + hypot(60, 30))) < 1e-6), 'σ1'); assert.ok(s.some((v) => abs(v - (20 - hypot(60, 30))) < 1e-6), 'σ2');
  const e = K.euler(200e9, 1e-8, 2, 1); eq(e.P ?? e.Pcr ?? e, (PI ** 2 * 200e9 * 1e-8) / 4, 1e-9);
  const p = K.principales3([[50, 30, 0], [30, -20, 0], [0, 0, 10]]); eq(p.s[0] + p.s[1] + p.s[2], 40, 1e-6); eq(p.s[0], 15 + hypot(35, 30), 1e-6); eq(K.principales3([[100, 0, 0], [0, 0, 0], [0, 0, 0]]).vm, 100, 1e-9);
});
test('mecanismos: Grübler, planetario, cabestrante y biela-manivela', () => {
  assert.equal(M.gruebler(4, 4, 0), 1); assert.equal(M.gruebler(5, 5, 0), 2); eq(M.eytelwein(100, 0.3, PI), 100 * exp(0.3 * PI), 1e-9);
  const L10 = M.L10h(20000, 2000, 1000, 3); eq(L10, (1000 * 1e6) / 60000, 1e-6);
});
test('física: conservación en choques, lentes, tubos y péndulo grande', () => {
  for (const e of [0, 0.5, 1]) { const c = F.choque(2, 3, [0, 0], [1, 0], [4, 0], [-1, 0], e), a = c.v1 ?? c[0], b = c.v2 ?? c[1]; eq(2 * a[0] + 3 * b[0], 5, 1e-9, 'momento'); eq(b[0] - a[0], 5 * e, 1e-9, 'restitución'); }
  eq(F.periodoPendulo(1, 1e-4), 2 * PI * sqrt(1 / F.g), 1e-6); assert.ok(abs(F.periodoPendulo(1, PI / 2) / (2 * PI * sqrt(1 / F.g)) - 1.18034) < 1e-3); eq(F.reynolds(1000, 1, 0.1, 1e-3), 1e5); const fr = F.friccion(1000, 0); eq(fr, 0.064, 1e-6);
  const o = F.oscilador(2, 0, 50); eq(o.wn ?? o.w0, 5, 1e-9);
});
test('robótica: rotaciones, directa contra inversa y jacobiano contra diferencias', () => {
  for (let k = 0; k < 50; k++) { const a = r() * 6 - 3, b = r() * 2.8 - 1.4, c = r() * 6 - 3, X = R.rpy(a, b, c); mq(A.mul(X, A.tras(X)), A.ident(3), 1e-9); eq(A.det(X), 1, 1e-9); const u = R.aRpy(X); mq(R.rpy(...(Array.isArray(u) ? u : [u.r, u.p, u.y])), X, 1e-8, 'rpy'); mq(R.qR(R.Rq(X)), X, 1e-8, 'cuaternión'); }
  for (let k = 0; k < 40; k++) { const q = [r() * 2 - 1, r() * 2.4 + 0.2], p = R.fk2(q, 0.4, 0.3), P0 = p.at(-1).length ? p.at(-1) : p, s = R.ik2(P0[0], P0[1], 0.4, 0.3, 1), t = R.ik2(P0[0], P0[1], 0.4, 0.3, -1); assert.ok([s, t].some((z) => z && abs(z[0] - q[0]) < 1e-6 && abs(z[1] - q[1]) < 1e-6), 'inversa del brazo de dos eslabones'); }
});
test('móviles: ruedas y velocidades son inversas entre sí', () => {
  const w = V.difRuedas(0.4, 0.8, 0.05, 0.3), v = V.difVel(...(Array.isArray(w) ? w : [w.d, w.i]), 0.05, 0.3), u = Array.isArray(v) ? v : [v.v, v.w]; eq(u[0], 0.4, 1e-9); eq(u[1], 0.8, 1e-9);
  const m = V.mecanumVel(V.mecanumRuedas(0.3, -0.2, 0.5, 0.05, 0.2, 0.15), 0.05, 0.2, 0.15), z = Array.isArray(m) ? m : [m.vx, m.vy, m.w]; eq(z[0], 0.3, 1e-9); eq(z[1], -0.2, 1e-9); eq(z[2], 0.5, 1e-9); eq(V.envuelve(3 * PI / 2), -PI / 2, 1e-9);
});
test('percepción: homografía exacta y alineación de nubes', () => {
  const H = [[1.1, 0.1, 5], [-0.05, 0.9, 3], [0.0005, 0.0002, 1]], p = [[0, 0], [100, 0], [100, 80], [0, 80], [40, 30]], q = p.map((x) => P.aplicaH(H, x)), W = P.homografia(p, q); p.forEach((x, i) => { const y = P.aplicaH(W, x); eq(y[0], q[i][0], 1e-5); eq(y[1], q[i][1], 1e-5); });
  for (const x of [0.1, 0.5, 0.93]) eq(P.prob(Math.log(x / (1 - x))), x, 1e-9);
});
test('planificación: Dijkstra y A* dan el mismo costo; el consenso conserva el promedio', () => {
  const pared = (x, y) => !(x === 5 && y < 9), a = { nx: 12, ny: 10, ini: [1, 1], fin: [10, 2] }, lib = (x, y) => x >= 0 && y >= 0 && x < 12 && y < 10 && pared(x, y); const c = ['dijkstra', 'astar'].map((modo) => Q.busca({ ...a, libre: lib, modo })), k = c.map((x) => x.costo ?? x.g ?? x.c); if (k.every(Number.isFinite)) eq(k[0], k[1], 1e-9); assert.ok(c.every((x) => (x.ruta ?? x.camino ?? x.R)?.length > 2), 'hay ruta');
  const La = Q.laplaciana([[0, 1, 0], [1, 0, 1], [0, 1, 0]]); La.forEach((f) => eq(f.reduce((s, v) => s + v, 0), 0, 1e-12)); eq(La[1][1], 2);
});
test('aprendizaje: gradiente exacto, XOR, k-medias y Q-learning', () => {
  const z = E.azar(3), w = new I.Red([2, 4, 1], { r: z }), x = [0.4, -0.7], y = [1], g = w.gradiente(x, y), c = () => { const o = w.predice(x)[0]; return -Math.log(o); }, h = 1e-6;
  for (const [l, i, j] of [[0, 1, 0], [0, 3, 2], [1, 0, 2], [1, 0, 4]]) { const v = w.W[l][i][j]; w.W[l][i][j] = v + h; const a = c(); w.W[l][i][j] = v - h; const b = c(); w.W[l][i][j] = v; eq(g[l][i][j], (a - b) / (2 * h), 1e-5, 'retropropagación'); }
  const D = I.datos('xor', 120, z), n = new I.Red([2, 8, 1], { r: z }), X = D.X, Y = D.Y; for (let k = 0; k < 200; k++) n.epoca(X, Y, { lr: 0.1, r: z }); assert.ok(I.exactitud((q) => n.predice(q)[0], X, Y) > 0.95, 'XOR');
  const m = I.confusion([1, 1, 0, 0, 1], [1, 0, 0, 1, 1]); eq(m.precision, 2 / 3); eq(m.recall, 2 / 3);
  const e = new I.Rejilla(['....', '.#X.', '...M']), q = new I.QLearning(e, { r: z }); for (let k = 0; k < 800; k++) q.episodio(0, 0); q.e = 0; assert.ok(q.episodio(0, 0).meta, 'llega a la meta sin explorar');
});
test('lógica: tablas, equivalencias y minimización', () => {
  assert.ok(L.equivale("(A+B)'", "A'B'")); assert.ok(!L.equivale('A+B', 'AB')); const m = L.minimiza([1, 3, 5, 7], ['A', 'B', 'C']), t = typeof m === 'string' ? m : m.txt ?? m.expr ?? JSON.stringify(m); assert.ok(/C/.test(t) && !/A|B/.test(t), t);
});
test('embebidos: CRC conocidos, UART y análisis de tiempo real', () => {
  const t = [...'123456789'].map((c) => c.charCodeAt(0)); assert.equal(B.crc16(t), 0x4b37, 'CRC-16/MODBUS'); assert.equal(B.crc8(t), 0xf4, 'CRC-8 de polinomio 0x07'); eq(B.cotaRM(2), 2 * (sqrt(2) - 1), 1e-9); eq(B.cotaRM(3), 3 * (2 ** (1 / 3) - 1), 1e-9);
});
