import test from 'node:test';
import assert from 'node:assert/strict';
import * as f from '../modulo-1-estatica/js/fisica.js';
const cerca = (a, b, t = 1e-6) => assert.ok(Math.abs(a - b) < t, `${a} ≠ ${b}`);

test('vectores 3-4-5 y opuestos', () => {
  cerca(f.norma(f.suma(f.vector(3, 0), f.vector(4, 90))), 5);
  cerca(f.norma(f.suma(f.vector(7, 30, 20), f.vector(7, 210, -20))), 0);
});
test('los cables equilibran el peso en ambos ejes', () => {
  for (const [a, b] of [[30, 50], [5, 80], [45, 45], [70, 70]]) {
    const { W, T1, T2 } = f.tensiones(12, a, b);
    cerca(T1 * Math.sin(f.rad(a)) + T2 * Math.sin(f.rad(b)), W);
    cerca(T1 * Math.cos(f.rad(a)), T2 * Math.cos(f.rad(b)));
  }
});
test('momento nulo en equilibrio', () => cerca(f.momento(40, 1.5, 30, 2), 0));
test('en el ángulo crítico el margen es cero', () => {
  const cm = f.centroMasa([{ m: 30, x: 0, h: 0.9 }, { m: 60, x: 0.05, h: 1.4 }]);
  cerca(f.estabilidad(cm, 0.4, f.estabilidad(cm, 0.4, 0).critico).margen, 0);
});
test('fricción estática iguala al empuje, no a su máximo', () => {
  const r = f.friccion(10, 10, 0.5, 0.3);
  assert.equal(r.desliza, false); cerca(r.f, r.P); assert.ok(r.f < r.max);
});
test('histéresis: a igual ángulo, quieto no arranca pero en movimiento sigue', () => {
  assert.equal(f.friccion(10, 20, 0.45, 0.3).desliza, false);
  assert.ok(f.friccion(10, 20, 0.45, 0.3, 1).a > 0);
});
test('velocidad constante cuando tan θ = μk', () => cerca(f.friccion(5, f.deg(Math.atan(0.3)), 0.45, 0.3, 1).a, 0));

test('PID del dron: el ejemplo cumple y las ganancias malas fallan por su motivo', async () => {
  const { default: cap } = await import('../manual/cartuchos/modulo7_tema3.js'), r = cap.retos[2];
  for (let i = 0; i < 60; i++) { const d = r.generar(Math.random), v = r.ejemplo(d), ok = r.evaluar(d, v); assert.ok(ok.ok, JSON.stringify(d) + ok.texto); const t = r.malos(d).map((w) => r.evaluar(d, { ...v, ...w })); for (const q of t) assert.ok(!q.ok); assert.equal(r.evaluar(d, { p: -5, i: 1, d: 1 }).tipo, 'cae'); }
});

test('Ladder: solo una combinación de contactos pasa todas las pruebas', async () => {
  const { default: cap } = await import('../manual/cartuchos/modulo8_tema3.js'), r = cap.retos[2], ac = ['a', 'c'];
  for (const p of ['NC', 'NA']) for (const t of ['NC', 'NA']) { const d = { p, t, q: 'una banda' }, s = r.resolver(d); let n = 0; for (const a of ac) for (const b of ac) for (const c of ac) for (const k of ac) if (r.evaluar(d, { s: a, p: b, t: c, k }).ok) n++; assert.equal(n, 1, JSON.stringify(d)); assert.ok(r.evaluar(d, s).ok); }
});
