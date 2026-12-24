import test from 'node:test';
import assert from 'node:assert/strict';
import cap from '../manual/cartuchos/modulo1_tema1.js';
import { GLOSARIO } from '../manual/motor/glosario.js';
const R = (g) => (g * Math.PI) / 180, [carro, gancho, ancla] = cap.retos;
const casos = (r, f) => { for (let i = 0; i < 400; i++) f(r.generar(Math.random)); };

test('todo término enlazado existe en el glosario', () => {
  const usados = cap.temas.flatMap((t) => t.pasos.flatMap((p) => [...p.x, p.ojo ?? '', p.uso ?? ''])).join(' ').match(/\[\[[^\]]+\]\]/g).map((x) => x.slice(2, -2).split('|').pop());
  for (const k of usados) assert.ok(GLOSARIO[k], `falta «${k}»`);
});
test('cada tema tiene solapa y cada paso, texto y escena', () => {
  for (const t of cap.temas) { assert.ok(t.solapa.q && t.solapa.r); for (const p of t.pasos) assert.ok(p.x.length && p.dib && p.cam && p.eq.length, `${t.n} ${p.t}`); }
});
test('carro: siempre hay ventana válida y cada falla se distingue', () => casos(carro, (d) => {
  const min = (d.FS * d.Rg) / Math.cos(R(d.a)), max = d.lat / Math.sin(R(d.a)), ev = (F, u, l) => carro.evaluar(d, { F, u: u ?? F * Math.cos(R(d.a)), l: l ?? F * Math.sin(R(d.a)) });
  assert.ok(max > min * 1.08); const m = (min + max) / 2;
  assert.equal(ev(m).ok, true); assert.equal(ev(min * 0.5).tipo, 'atasco'); assert.equal(ev(min * 0.9).tipo, 'mitad'); assert.equal(ev(max * 1.1).tipo, 'dobla'); assert.equal(ev(m, 1, 1).tipo, 'alarma');
}));
test('gancho: equilibrante, resultante y selección de cable', () => casos(gancho, (d) => {
  const x = d.F1 * Math.cos(R(d.a1)) + d.F2 * Math.cos(R(d.a2)), y = d.F1 * Math.sin(R(d.a1)) + d.F2 * Math.sin(R(d.a2)), E = Math.hypot(x, y), a = (Math.atan2(-y, -x) * 180 / Math.PI + 360) % 360;
  const c = gancho.cables.findIndex((q) => q[1] >= 5 * E); assert.ok(c >= 0, 'catálogo insuficiente');
  assert.equal(gancho.evaluar(d, { E, a, c: String(c) }).ok, true); assert.equal(gancho.evaluar(d, { E, a: a - 360, c: String(c) }).ok, true);
  assert.match(gancho.evaluar(d, { E, a: (a + 180) % 360, c: '4' }).principio, /Resultante/);
  if (c > 0) assert.equal(gancho.evaluar(d, { E, a, c: String(c - 1) }).tipo, 'rompe'); if (c < 4) assert.equal(gancho.evaluar(d, { E, a, c: '4' }).tipo, 'pesado');
}));
test('ancla: gobierna el menor límite y se revisan los signos', () => casos(ancla, (d) => {
  const l = Math.hypot(...d.r), u = d.r.map((q) => q / l), Tz = d.N / 3 / -u[2], Th = d.V / 3 / Math.hypot(u[0], u[1]), T = Math.min(Tz, Th), ev = (T, s = 1) => ancla.evaluar(d, { T, x: s * T * u[0], y: s * T * u[1], z: s * T * u[2] });
  assert.equal(ev(T).ok, true); assert.match(ev(T, -1).principio, /Sentido/); assert.match(ev(Math.max(Tz, Th)).principio, /gobierna/); assert.equal(ev(T * 3).principio, 'Factor de seguridad'); assert.equal(ev(T * 0.8).tipo, 'flojo');
}));
test('las preguntas tienen una respuesta válida', () => { for (const q of cap.preguntas) assert.ok(q.o[q.ok] && cap.temas.some((t) => t.id === q.tema)); });
