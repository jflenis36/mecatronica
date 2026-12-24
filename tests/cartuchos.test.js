// Revisa todos los cartuchos: términos del glosario, escenas sin números inválidos y retos con solución.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MODULOS } from '../manual/cartuchos/indice.js';
import { GLOSARIO } from '../manual/motor/glosario.js';

const caps = await Promise.all(MODULOS.flatMap((m) => m.caps).filter((c) => c.carga).map(async (c) => ({ id: c.id, cap: (await c.carga()).default })));
const vec = () => ({ x: 0, y: 0, z: 0, set() {}, setScalar() {} }), grupo = () => ({ position: vec(), rotation: vec(), scale: vec(), visible: true, castShadow: true, material: {}, children: [] });
function sano(donde, args) { for (const a of args) { if (typeof a === 'number') assert.ok(Number.isFinite(a), `${donde}: número inválido`); else if (Array.isArray(a)) sano(donde, a); else if (typeof a === 'string') assert.ok(!/NaN|undefined|Infinity/.test(a), `${donde}: texto «${a}»`); } }
function pizarraFalsa(donde) {
  const pz = new Proxy({}, { get: (_, k) => (...a) => { sano(`${donde} pz.${String(k)}`, a); return grupo(); } });
  return new Proxy({ C: new Proxy({}, { get: () => 1 }), pz }, { get: (o, k) => o[k] ?? ((...a) => { sano(`${donde} ${String(k)}`, a.filter((x) => typeof x !== 'function')); if (k === 'objeto') a[2]?.(grupo(), pz); if (k === 'celdas') for (const [i, j] of [[0, 0], [a[1] - 1, a[2] - 1]]) sano(`${donde} celdas`, a[3](i, j)); if (k === 'malla') for (const [u, v] of [[0, 0], [0.3, 0.6], [1, 1]]) sano(`${donde} malla`, a[3](u, v)); return grupo(); }) });
}
const T = [0, 0.05, 0.13, 0.27, 0.41, 0.5, 0.66, 0.74, 0.86, 0.95, 1];

for (const { id, cap } of caps) {
  test(`${id}: contenido completo y glosario`, () => {
    const g = { ...GLOSARIO, ...cap.glosario }, textos = cap.temas.flatMap((t) => t.pasos.flatMap((p) => [...p.x, p.ojo ?? '', p.uso ?? ''])).join(' ');
    for (const [, a, b] of textos.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) assert.ok(g[b || a], `falta «${b || a}»`);
    assert.equal(cap.id, id); assert.equal(cap.preguntas.length, 3); assert.equal(cap.retos.length, 3); assert.ok(cap.feynman);
    for (const t of cap.temas) { assert.ok(t.solapa.q && t.solapa.r); for (const p of t.pasos) assert.ok(p.x.length && p.eq.length && p.cam, p.t); }
    for (const q of cap.preguntas) assert.ok(q.o[q.ok] && cap.temas.some((t) => t.id === q.tema));
  });
  test(`${id}: las escenas no producen números inválidos`, () => { for (const t of cap.temas) for (const p of t.pasos) for (const s of T) p.dib(pizarraFalsa(`${t.n} ${p.t}`), s); cap.preguntas.forEach((q, i) => { assert.ok(q.esc?.cam, `pregunta ${i + 1} sin escena`); for (const s of T) for (const ok of [false, true]) q.esc.dib(pizarraFalsa(`pregunta ${i + 1}`), s, ok); }); });
  for (const r of cap.retos) test(`${id}: reto «${r.t}»`, () => {
    for (let i = 0; i < 300; i++) {
      const d = r.generar(Math.random); sano(r.t, [r.texto(d)]); r.dib(pizarraFalsa(r.t), 0, d, null, null); if (!r.resolver) continue;
      const v = r.resolver(d), ok = r.evaluar(d, v); assert.ok(ok.ok, `${JSON.stringify(d)} ${JSON.stringify(v)} → ${ok.principio}`);
      for (const [k, , , op] of r.campos) for (const m of op ? op.map((o) => o[0]) : [v[k] * 0.7, v[k] * 1.3, -v[k], 0]) { const w = { ...v, [k]: m }, q = r.evaluar(d, w); if (!op && Math.abs(v[k]) > 1e-9) assert.ok(!q.ok, `${r.t}: acepta ${k} = ${m}`); assert.ok(q.texto); if (!q.ok) assert.ok(q.principio && q.tipo); if (i < 25) for (const s of T) r.dib(pizarraFalsa(`${r.t} ${q.tipo ?? 'ok'}`), s, d, w, q); }
    }
  });
}
