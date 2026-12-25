// Motor educativo: almacén local, migraciones, respaldos, dominio, repaso, evaluador y buscador.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Almacen, LLAVE, RESPALDO, DANADO, LIBRO_V1, VERSION, vacio, normaliza, fusiona } from '../academia/nucleo/almacen.js';
import { evidencias, nivel, estado, actualiza, repasa, pendientes, INTERVALOS, DIA } from '../academia/nucleo/dominio.js';
import { numero, fmt, evalua, dado, pista, rellena, baraja } from '../academia/nucleo/evaluador.js';
import { busca } from '../academia/nucleo/buscador.js';
import { apartados, plano, sinTildes, rico } from '../academia/nucleo/texto.js';
// Un localStorage de mentira con límite de espacio y fallos a pedido.
const caja = (ini = {}, max = Infinity) => { const m = new Map(Object.entries(ini)); return { m, getItem: (k) => m.get(k) ?? null, removeItem: (k) => m.delete(k), setItem(k, v) { let t = v.length; for (const [q, w] of m) if (q !== k) t += w.length; if (t > max) throw new Error('QuotaExceededError'); m.set(k, v); } }; };
const largo = 'palabra '.repeat(60), N = { ej: [1, 2, 3], claves: 4, falla: true };

test('almacén: guarda y vuelve a leer', () => {
  const s = caja(), a = new Almacen(s); a.d.lec['mat-vectores'] = { quiz: { mejor: 1 } }; a.d.pref.tema = 'oscuro'; assert.ok(a.guarda()); const b = new Almacen(s); assert.equal(b.d.lec['mat-vectores'].quiz.mejor, 1); assert.equal(b.d.pref.tema, 'oscuro'); assert.equal(b.d.v, VERSION); assert.equal(b.avisos.length, 0);
});
test('almacén: trae el progreso del manual anterior sin borrarlo', () => {
  const v1 = JSON.stringify({ caps: { m1c1: { temas: { 0: true }, preg: { 0: 1 }, retos: {} } }, total: 5, ultima: 'm1c1' }), s = caja({ [LIBRO_V1]: v1 }), a = new Almacen(s);
  assert.deepEqual(a.d.libro.caps.m1c1.temas, { 0: true }); assert.equal(s.getItem(LIBRO_V1), v1, 'la llave vieja queda intacta'); a.d.libro.caps.m1c1.temas[1] = true; a.guarda(); assert.deepEqual(new Almacen(s).d.libro.caps.m1c1.temas, { 0: true, 1: true });
});
test('almacén: datos dañados recuperan la copia buena y conservan el original', () => {
  const buena = vacio(); buena.notas.x = 'hola'; const s = caja({ [LLAVE]: '{"v":2,"lec":', [RESPALDO]: JSON.stringify(buena) }), a = new Almacen(s); assert.equal(a.d.notas.x, 'hola'); assert.equal(s.getItem(DANADO), '{"v":2,"lec":'); assert.match(a.avisos[0], /dañado/);
  const b = new Almacen(caja({ [LLAVE]: 'basura' })); assert.deepEqual(b.d.lec, {}); assert.match(b.avisos[0], /no había copia/);
});
test('almacén: campos con forma equivocada no rompen la carga', () => {
  for (const roto of [{ lec: [], hist: {}, pref: 3 }, { lec: { a: 5, b: { quiz: { mejor: 1 } } }, hist: [1, [1, 'x', 'y']], libro: { caps: 7 } }]) { const d = normaliza({ v: 2, ...roto }); assert.ok(d.pref.tema); assert.ok(Array.isArray(d.hist)); assert.equal(typeof d.libro.caps, 'object'); assert.equal(d.lec.a, undefined); }
  for (const malo of [null, 3, [], {}, { v: 'x' }]) assert.throws(() => normaliza(malo), /no contiene/); assert.throws(() => normaliza({ v: 99 }), /más nueva/);
});
test('almacén: una versión más nueva se respeta y no se sobrescribe', () => { const t = JSON.stringify({ v: 99, lec: {} }), s = caja({ [LLAVE]: t }), a = new Almacen(s); assert.equal(a.guarda(), false); assert.equal(s.getItem(LLAVE), t); assert.match(a.avisos[0], /más nueva/); });
test('almacén: sin espacio recorta el historial y, si no basta, avisa sin perder lo que hay en memoria', () => {
  const s = caja({}, 9000), a = new Almacen(s); for (let i = 0; i < 400; i++) a.anota('ejercicio', 'mat-vectores', i); assert.ok(a.guarda(), 'cabe tras recortar'); assert.equal(a.d.hist.length, 60);
  a.d.notas.larga = 'x'.repeat(9000); assert.equal(a.guarda(), false); assert.match(a.avisos.at(-1), /Exporta/); assert.equal(a.d.notas.larga.length, 9000); assert.ok(s.getItem(LLAVE), 'la última copia buena sigue guardada');
});
test('almacén: sin localStorage funciona en memoria', () => { for (const s of [null, { getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); }, removeItem() {} }]) { const a = new Almacen(s); a.d.notas.x = '1'; assert.equal(a.guarda(), false); assert.equal(a.d.notas.x, '1'); } });
test('respaldo: exportar e importar conserva todo; fusionar conserva lo mejor de ambos', () => {
  const a = new Almacen(caja()); a.d.lec.u = { quiz: { mejor: 1 }, ej: { 0: { ok: 1, int: 2 } }, expl: { txt: 'corta' } }; a.d.labs.pid = { retos: { 0: true }, t: 1 }; a.d.proy.movil = { hitos: { 0: true }, notas: {} }; a.anota('quiz', 'u'); const txt = a.exporta();
  const b = new Almacen(caja()); b.importa(txt, 'reemplaza'); for (const k of ['lec', 'labs', 'proy', 'hist', 'notas']) assert.deepEqual(b.d[k], a.d[k], k);
  const c = new Almacen(caja()); c.d.lec.u = { quiz: { mejor: 0.5 }, ej: { 1: { ok: 1 } }, expl: { txt: 'una explicación más larga' } }; c.d.labs.pid = { retos: { 1: true }, t: 2 }; c.d.pref.tema = 'claro'; c.importa(txt);
  assert.equal(c.d.lec.u.quiz.mejor, 1); assert.ok(c.d.lec.u.ej[0].ok && c.d.lec.u.ej[1].ok); assert.match(c.d.lec.u.expl.txt, /larga/); assert.deepEqual(c.d.labs.pid.retos, { 0: true, 1: true }); assert.equal(c.d.pref.tema, 'claro', 'las preferencias propias mandan'); assert.ok(c.d.proy.movil.hitos[0]);
  assert.throws(() => c.importa('no es json'), /JSON/); assert.throws(() => c.importa('{"a":1}'), /no contiene/); assert.equal(c.d.lec.u.quiz.mejor, 1, 'un archivo malo no toca nada'); const z = fusiona(a.d, a.d); assert.deepEqual(z.lec, a.d.lec); assert.equal(z.hist.length, a.d.hist.length);
});
test('respaldo: acepta el progreso del manual anterior', () => { const a = new Almacen(caja()); a.importa(JSON.stringify({ caps: { m2c1: { temas: { 0: true } } }, total: 1 })); assert.ok(a.d.libro.caps.m2c1.temas[0]); });
test('borrar deja una copia de seguridad', () => { const s = caja(), a = new Almacen(s); a.d.notas.x = 'importante'; a.borra(); assert.deepEqual(a.d.notas, {}); assert.match(s.getItem(RESPALDO), /importante/); });

test('dominio: ninguna evidencia sola alcanza y abrir la lección no cuenta', () => {
  const d = vacio(), id = 'mat-vectores', p = (d.lec[id] = { ini: 1, leido: { 0: 1, 1: 1 } }); assert.equal(nivel(p, N), 0); assert.equal(estado(p), 'curso');
  const pasos = [() => (p.quiz = { mejor: 1 }), () => (p.ej = { 0: { ok: 1 }, 1: { ok: 1 }, 2: { ok: 1 } }), () => (p.falla = { ok: 1 })]; for (const f of pasos) { f(); assert.equal(actualiza(d, id, N), false); } p.expl = { txt: 'corta', claves: [0, 1, 2, 3] }; assert.equal(actualiza(d, id, N), false, 'explicación demasiado corta'); p.expl = { txt: largo, claves: [0, 1] }; assert.equal(actualiza(d, id, N), false, 'faltan ideas clave');
  p.expl = { txt: largo, claves: [0, 1, 2, 3] }; assert.equal(actualiza(d, id, N, 1000), true); assert.equal(estado(p, d.repaso[id], 1000), 'dominado'); assert.equal(nivel(p, N), 1); assert.equal(actualiza(d, id, N), false, 'solo se celebra una vez'); assert.equal(evidencias(p, N).every((e) => e.ok), true);
});
test('repaso: se aleja si pasa, vuelve a empezar si falla', () => {
  const d = vacio(); d.lec.x = { dom: 1 }; d.repaso.x = { n: 0, sig: 0 }; let t = 0; for (let k = 1; k < 8; k++) { const r = repasa(d, 'x', true, t); assert.equal(r.sig - t, INTERVALOS[Math.min(k, INTERVALOS.length - 1)] * DIA); t = r.sig; } assert.equal(estado(d.lec.x, d.repaso.x, 0), 'firme'); assert.deepEqual(pendientes(d, t - 1), []); assert.deepEqual(pendientes(d, t), ['x']); const r = repasa(d, 'x', false, t); assert.equal(r.n, 0); assert.equal(r.sig - t, DIA); assert.equal(r.fallos, 1);
});

test('evaluador: lee números como los escribe una persona', () => {
  for (const [t, v] of [['125,5', 125.5], ['1.250,5', 1250.5], ['1,250.5', 1250.5], ['1.2e-3', 0.0012], ['3×10^-4', 3e-4], ['3x10-4', 3e-4], ['2·10⁵', 2e5], ['−0,5', -0.5], ['3/4', 0.75], [' 7 ', 7], ['10^3', 1000], ['.5', 0.5]]) assert.equal(numero(t), v, t);
  for (const t of ['', 'hola', '1/0', '2,3,4', '--3', '5 N']) assert.ok(Number.isNaN(numero(t)), t);
});
test('evaluador: tolerancia, unidades y errores reconocidos', () => {
  const ej = { p: [['F', 'Fuerza', 'N'], ['s', 'Sentido', '', [['a', 'A'], ['b', 'B']]]], s: (d) => ({ F: d.m * 9.81, s: 'a' }), m: [[(d) => ({ F: d.m * 9.81 * 0.5 }), 'Te falta la mitad.']], y: '' }, d = { m: 10 };
  assert.ok(evalua(ej, d, { F: '98,1', s: 'a' }).ok); assert.ok(evalua(ej, d, { F: '99', s: 'a' }).ok, 'dentro del 2 %'); assert.ok(!evalua(ej, d, { F: '102', s: 'a' }).ok); assert.ok(!evalua(ej, d, { F: '98,1', s: 'b' }).ok); assert.ok(evalua(ej, d, { F: '98,1' }).falta);
  assert.match(evalua(ej, d, { F: '49,05', s: 'a' }).campos.F.msg, /mitad/); assert.match(evalua(ej, d, { F: '-98,1', s: 'a' }).campos.F.msg, /signo/); assert.match(evalua(ej, d, { F: '98100', s: 'a' }).campos.F.msg, /1000/); assert.equal(pista(1, 5), null);
});
test('evaluador: mismo dado, mismos datos; formato en español', () => {
  const a = dado(7), b = dado(7); for (let i = 0; i < 20; i++) assert.equal(a.e(1, 9), b.e(1, 9)); for (let i = 0; i < 200; i++) { const v = a.e(0.5, 2, 0.1); assert.ok(v >= 0.5 && v <= 2 && Math.abs(v * 10 - Math.round(v * 10)) < 1e-9); }
  assert.equal(fmt(1234.5, 1).replace(/\s/g, ''), '1234,5'); assert.equal(fmt(-0.5, 1), '−0,5'); assert.equal(rellena('{{a:1}} y {{b}}', { a: 2.25, b: 'x' }).replace('2,3', '2,2'), '2,2 y x'); assert.match(rellena('{{z}}', {}), /⟦z⟧/); assert.deepEqual(baraja([1, 2, 3]).sort(), [1, 2, 3]);
});

test('buscador: sin tildes, por título antes que por texto', () => {
  const lecciones = [{ id: 'a', t: 'Fricción', cubre: [] }, { id: 'b', t: 'Vigas', cubre: ['Flexión'] }], INDICE = { a: { ap: ['Cuando resbala'], pal: 'rampa' }, b: { ap: [], pal: 'friccion apoyo' } }, B = { lecciones, labs: [{ id: 'l', t: 'Plano inclinado', d: 'Fricción en una rampa' }], proyectos: [], INDICE, GLOSARIO: { 'fricción': { t: 'Fricción', s: 'Fuerza' } } };
  const r = busca('FRICCION', B); assert.deepEqual(r.lec.map((x) => x.l.id), ['a', 'b']); assert.equal(r.labs.length, 1); assert.equal(r.glo.length, 1); assert.equal(busca('zzz', B).lec.length, 0); assert.equal(busca('  ', B).lec.length, 0);
});
test('texto: escapa HTML y arma tablas, avisos y código', () => {
  const h = rico('## Uno\n<script>alert(1)</script> **b**\n\n|a|b|\n|-|-|\n|1|2|\n\n!ojo cuidado\n\n:::c\nint x; // hola\n:::'); assert.ok(!h.includes('<script>')); assert.match(h, /<table>/); assert.match(h, /nota ojo/); assert.match(h, /<pre class="cod"/); assert.deepEqual(apartados('## A\nx\n## B\ny').map((a) => a.t), ['A', 'B']); assert.equal(plano('**hola** [[mundo|x]]'), 'hola mundo'); assert.equal(sinTildes('Ángulo'), 'angulo');
});

test('el libro 3D y la academia comparten un solo almacén sin pisarse', () => {
  const s = caja(), academia = new Almacen(s), libro = new Almacen(s), prog = libro.d.libro;
  academia.d.lec['mat-algebra'] = { quiz: { mejor: 1 } }; academia.d.t = 1; academia.guarda(); // la academia guarda mientras el libro está abierto
  prog.caps.m1c1 = { temas: { unidades: true } }; prog.total.m1c1 = 14; libro.d.t = 0; libro.refresca(['libro']); libro.guarda();
  const d = new Almacen(s).d; assert.ok(d.lec['mat-algebra'], 'el libro no borra lo de la academia'); assert.equal(d.libro.total.m1c1, 14); assert.ok(d.libro.caps.m1c1.temas.unidades);
});

test('texto: el párrafo que sigue a una lista no se pega a su último punto', () => {
  assert.equal(rico('- uno\n- dos\n  sigue dos\nPárrafo.'), '<ul><li>uno</li><li>dos sigue dos</li></ul><p>Párrafo.</p>');
});

test('refrescar desde otra pestaña no deja huérfana la lección abierta', () => {
  const s = caja(), a = new Almacen(s), b = new Almacen(s); a.d.lec['fis-newton'] = { ini: 1 }; a.d.t = 1; a.guarda(); b.refresca(); const p = a.d.lec['fis-newton'];
  b.d.notas['fis-newton'] = 'desde la otra pestaña'; a.d.t = 0; b.guarda(); a.refresca(); assert.equal(a.d.notas['fis-newton'], 'desde la otra pestaña');
  p.quiz = { mejor: 1, n: 1 }; a.guarda(); assert.equal(new Almacen(s).d.lec['fis-newton'].quiz.mejor, 1, 'lo que hace la vista abierta se guarda');
});
