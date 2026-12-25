// Estructura de la academia: prerrequisitos sin ciclos, índice al día, enlaces vivos y proyectos completos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import katex from './apoyo/katex.js';
import { TODAS } from '../academia/contenido/curriculo.js';
import { LABS } from '../academia/labs/indice.js';
import { PROYECTOS } from '../academia/proyectos/indice.js';
import { GLOSARIO } from '../academia/contenido/glosario.js';
import { NUEVOS } from '../academia/contenido/terminos.js';
import { LIBROS } from '../academia/contenido/bibliografia.js';
import { MODULOS } from '../manual/cartuchos/indice.js';
import { rico, usaKatex } from '../academia/nucleo/texto.js';
import { indice, glosarioLibro, textoIndice, textoGlosario } from '../herramientas/indexa.mjs';
import { docCurriculo, docLaboratorios } from '../herramientas/documenta.mjs';
const LEC = new Map(TODAS.map((l) => [l.id, l])), RAIZ = new URL('../academia/contenido/', import.meta.url); usaKatex(katex);
const CAPS = new Set(MODULOS.flatMap((m) => m.caps.map((c) => c.id)));

test('cada lección existe, es única y sus prerrequisitos van antes', () => {
  assert.equal(LEC.size, TODAS.length, 'ids repetidos'); const visto = new Set();
  for (const l of TODAS) { assert.ok(existsSync(new URL(`${l.id.split('-')[0]}/${l.id}.js`, RAIZ)), `falta el archivo de ${l.id}`); for (const p of l.pre) { assert.ok(LEC.has(p), `${l.id}: prerrequisito desconocido ${p}`); assert.ok(visto.has(p), `${l.id} pide ${p}, que aparece después`); } visto.add(l.id); }
});
test('cada lección parte de algo: solo unas pocas no tienen prerrequisitos', () => { const r = TODAS.filter((l) => !l.pre.length).map((l) => l.id); assert.ok(r.length <= 12, `raíces: ${r.join(' ')}`); });
test('cada laboratorio pertenece al menos a una lección o a un proyecto', async () => { const u = new Set(); for (const l of TODAS) { const c = await l.carga(); if (c.lab) u.add(c.lab[0]); for (const m of (c.teoria + c.uso).matchAll(/#\/lab\/(\w+)/g)) u.add(m[1]); } for (const p of PROYECTOS) for (const k of (await p.carga()).labs) u.add(k); const s = [...LABS.keys()].filter((k) => !u.has(k)); assert.deepEqual(s, [], 'laboratorios sueltos'); });
test('el índice de búsqueda y el glosario del libro están al día (npm run indexa)', async () => { assert.equal(readFileSync(new URL('indice.js', RAIZ), 'utf8'), textoIndice(await indice())); assert.equal(readFileSync(new URL('glosario-libro.js', RAIZ), 'utf8'), textoGlosario(await glosarioLibro())); });
test('los términos nuevos apuntan a lecciones reales y no repiten definiciones', () => { for (const [k, g] of Object.entries(NUEVOS)) { assert.ok(g.t && g.s?.length > 30, k); assert.ok(LEC.has(g.l), `${k}: lección ${g.l}`); assert.equal(GLOSARIO[k], g); } });
test('los enlaces internos de lecciones y proyectos llevan a algún sitio', async () => {
  const rev = (t, de) => { for (const m of t.matchAll(/\]\((#\/[^)\s]+|https:\/\/[^)\s]+|manual\/[^)\s]+)\)/g)) { const [, a, b, c] = m[1].split('/'); if (m[1].startsWith('https')) continue; if (b === 'leccion' || a === 'leccion') assert.ok(LEC.has(b === 'leccion' ? c : b), `${de}: ${m[1]}`); else if (a === 'lab') assert.ok(LABS.has(b), `${de}: ${m[1]}`); else if (a === 'proyecto') assert.ok(PROYECTOS.some((p) => p.id === b), `${de}: ${m[1]}`); } };
  for (const l of TODAS) { const c = await l.carga(); rev([c.idea, c.teoria, c.uso, c.ejemplo.x].join('\n'), l.id); for (const m of l.libro ?? []) assert.ok(CAPS.has(m), `${l.id}: capítulo ${m}`); } for (const p of PROYECTOS) for (const f of (await p.carga()).fases) rev(f.x, p.id);
});
test('las referencias tienen autor, título y, si hay enlace, https', () => { for (const [k, b] of Object.entries(LIBROS)) { assert.ok(b.a && b.t && b.n, k); if (b.u) assert.match(b.u, /^https?:\/\//, k); } });
for (const p of PROYECTOS) test(`proyecto ${p.id}`, async () => {
  const c = await p.carga(); for (const q of p.pre) assert.ok(LEC.has(q), q); for (const q of c.labs) assert.ok(LABS.has(q), q); assert.equal(c.fases.reduce((s, f) => s + f.h.length, 0), p.hitos, 'número de entregables'); const T = c.fases.map((f) => f.t).join(' | ');
  for (const q of ['Objetivo', 'Diseño', 'Modelado', 'Componentes y materiales', 'Diagramas', 'Código', 'Construcción', 'Pruebas', 'Diagnóstico', 'Resultados y documentación']) assert.ok(T.includes(q), `falta la fase ${q}`);
  for (const f of c.fases) { const h = rico(f.x); assert.ok(!/katex-error|undefined|\$\$/.test(h), f.t); assert.ok(!/\*\*/.test(h.replace(/<pre[\s\S]*?<\/pre>/g, '')), `${f.t}: negrita sin cerrar`); assert.ok(f.x.length > 300, `${f.t}: vacía`); } assert.match(JSON.stringify(c), /simulad|Simulad/); assert.match(c.fases.find((f) => f.t === 'Código').x, /TÚ/, 'el código deja decisiones al estudiante');
});
test('docs/curriculo.md y docs/laboratorios.md están al día (npm run indexa)', async () => { const D = new URL('../docs/', import.meta.url); assert.equal(readFileSync(new URL('curriculo.md', D), 'utf8'), await docCurriculo()); assert.equal(readFileSync(new URL('laboratorios.md', D), 'utf8'), await docLaboratorios()); });
