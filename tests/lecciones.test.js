// Revisa cada lección escrita: estructura completa, fórmulas legibles, ejercicios resolubles con números al azar,
// respuestas erróneas rechazadas, enlaces, glosario, bibliografía y laboratorio existentes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import katex from './apoyo/katex.js';
import { TODAS, LEC } from '../academia/contenido/curriculo.js';
import { LIBROS } from '../academia/contenido/bibliografia.js';
import { GLOSARIO } from '../academia/contenido/glosario.js';
import { LABS } from '../academia/labs/indice.js';
import { rico, linea, apartados, usaKatex } from '../academia/nucleo/texto.js';
import { dado, evalua, rellena, fmt } from '../academia/nucleo/evaluador.js';
usaKatex({ renderToString: (t, o) => { try { return katex.renderToString(t, { ...o, throwOnError: true }); } catch (e) { throw new Error(`KaTeX «${t}»: ${e.message}`); } } });
const mira = (id, t) => { assert.ok(typeof t === 'string' && t.length, `${id}: texto vacío`); const roto = t.match(/.{0,50}(NaN|(?<!address,)undefined(?! reference)|⟦|\[object|\{\{).{0,30}/s)?.[0]; assert.ok(!roto, `${id}: ${roto}`); const h = /\n|^\$\$|^\|/.test(t) ? rico(t) : linea(t); assert.ok(!/\$|¦|\*\*/.test(h.replace(/<annotation[\s\S]*?<\/annotation>/g, '').replace(/<pre[\s\S]*?<\/pre>/g, '').replace(/<code>[\s\S]*?<\/code>/g, '')), `${id}: marca sin cerrar en «${t.slice(0, 80)}»`); for (const [, k] of h.matchAll(/data-ter="([^"]+)"/g)) assert.ok(GLOSARIO[k], `${id}: falta «${k}» en el glosario`); for (const [, r, k] of h.matchAll(/href="#\/(leccion|lab|proyecto)\/([\w-]+)/g)) assert.ok(r === 'leccion' ? LEC.has(k) : r === 'lab' ? LABS.has(k) : true, `${id}: enlace roto ${r}/${k}`); };
for (const l of TODAS) {
  if (!existsSync(new URL(`../academia/contenido/${l.materia.id}/${l.id}.js`, import.meta.url))) { if (process.env.PARCIAL) continue; test(`lección ${l.id}`, () => assert.fail('la lección está en el currículo y no tiene archivo')); continue; }
  test(`lección ${l.id}`, async () => {
    const c = await l.carga(), id = l.id; mira(id, c.idea); mira(id, c.teoria); mira(id, c.uso); mira(id, c.explica.q); c.explica.claves.forEach((k) => mira(id, k)); assert.ok(c.explica.claves.length >= 3, 'claves');
    const ap = apartados(c.teoria); assert.ok(ap.length >= 3, `solo ${ap.length} apartados`); assert.ok(c.teoria.length >= 2200, `teoría corta: ${c.teoria.length}`); for (const a of ap) assert.ok(a.t && a.x.trim().length > 60, `apartado vacío: ${a.t}`);
    assert.ok((c.form ?? []).length >= 2, 'formulario'); for (const [t, n] of c.form) { mira(id, `$${t}$`); assert.ok(n); }
    for (const e of [c.ejemplo].flat()) { mira(id, e.t); const r = e.c(e.d); for (const [k, v] of Object.entries(r)) if (typeof v === 'number') assert.ok(Number.isFinite(v), `ejemplo ${k}`); mira(id, rellena(e.x, e.d, r)); }
    if (c.lab) { const L = LABS.get(c.lab[0]); assert.ok(L, `laboratorio ${c.lab[0]}`); const D = await L.carga(); for (const [k, v] of Object.entries(c.lab[1] ?? {})) { const q = D.p[k]; assert.ok(q, `parámetro ${k}`); if (typeof q[1] === 'string') assert.ok(v >= q[2] && v <= q[3], `parámetro ${k} fuera de rango`); else if (typeof q[1] === 'object') assert.ok(v in q[1], `opción ${v}`); } c.lab[2]?.forEach((x) => mira(id, x)); assert.ok(c.lab[2]?.length >= 2, 'guía del laboratorio'); }
    assert.ok(c.ref.length >= 1); for (const [k, d] of c.ref) { assert.ok(LIBROS[k], `referencia ${k}`); if (d) mira(id, d); }
    for (const n of [1, 2, 3]) assert.ok(c.ej.some((e) => e.n === n), `sin ejercicio de nivel ${n}`);
    c.ej.forEach((e, i) => { const q = `${id} ej${i + 1}`; let util = (e.m ?? []).map(() => 0); assert.ok(e.h?.length >= 1, `${q}: pistas`);
      for (let k = 1; k <= 30; k++) {
        const d = e.g(dado(k * 7919)), s = e.s(d); if (k < 4) { mira(q, rellena(typeof e.x === 'function' ? e.x(d) : e.x, d)); mira(q, rellena(e.y, d, s)); e.h.forEach((x) => mira(q, rellena(x, d))); if (e.ok) mira(q, rellena(e.ok, d, s)); }
        for (const [c1, t, , o] of e.p) { if (k === 1) mira(q, t); if (Array.isArray(o)) assert.ok(o.every(([v]) => typeof v === 'string') && o.some(([v]) => v === s[c1]), `${q}: opción ${c1}=${s[c1]}`); else assert.ok(Number.isFinite(s[c1]), `${q}: ${c1}=${s[c1]} con ${JSON.stringify(d)}`); }
        const txt = Object.fromEntries(e.p.map(([c1, , , o]) => [c1, Array.isArray(o) ? s[c1] : fmt(s[c1])])), R = evalua(e, d, txt); assert.ok(R.ok, `${q}: rechaza su propia respuesta ${JSON.stringify([d, txt, R.campos])}`);
        const malo = Object.fromEntries(e.p.map(([c1, , , o]) => [c1, Array.isArray(o) ? o.find(([v]) => v !== s[c1])[0] : fmt(s[c1] ? s[c1] * 1.37 : 5)])); assert.ok(!evalua(e, d, malo).ok, `${q}: acepta un valor falso`);
        (e.m ?? []).forEach(([f, x], j) => { if (k === 1) mira(q, x); const w = f(d, s); for (const [c1, v] of Object.entries(w)) { const P = e.p.find((z) => z[0] === c1); assert.ok(P, `${q}: error típico de campo ${c1}`); if (typeof v === 'number') { if (Number.isFinite(v) && Math.abs(v - s[c1]) > Math.max((P[3] ?? 0.02) * Math.abs(s[c1]), e.piso?.[c1] ?? 0)) util[j]++; } else if (v !== s[c1]) util[j]++; } });
      }
      util.forEach((u, j) => assert.ok(u >= 10, `${q}: el error típico ${j + 1} casi nunca se distingue de la respuesta`)); });
    if (c.falla) { const f = c.falla; mira(id, f.x); mira(id, f.q); mira(id, f.si); assert.ok(f.l.length >= 3 && f.ok >= 0 && f.ok < f.l.length, 'diagnóstico'); if (!f.cod) f.l.forEach((x) => mira(id, x)); [f.no].flat().forEach((x) => x && mira(id, x)); }
    assert.ok(c.preg.length >= 3); for (const p of c.preg) { assert.equal(p.o.length, 4, p.q); assert.equal(new Set(p.o).size, 4); assert.ok(p.ok >= 0 && p.ok < 4); mira(id, p.q); p.o.forEach((x) => mira(id, x)); mira(id, p.si); [p.no].flat().forEach((x) => x && mira(id, x)); }
  });
}
