// Ejecuta cada laboratorio sin pantalla: parámetros al azar, avance del tiempo, dibujo simulado y lecturas finitas.
import test from 'node:test';
import assert from 'node:assert/strict';
import katex from './apoyo/katex.js';
import { LABS } from '../academia/labs/indice.js';
import { valores, esNum, esOp } from '../academia/visor/laboratorio.js';
import { azar } from '../academia/mates/estadistica.js';
const sano = (d, a) => { if (typeof a === 'number') assert.ok(Number.isFinite(a), `${d}: número inválido`); else if (typeof a === 'string') assert.ok(!/NaN|undefined|Infinity/.test(a), `${d}: «${a}»`); else if (Array.isArray(a)) for (const x of a) sano(d, x); };
const grupo = () => { const v = () => ({ x: 0, y: 0, z: 0, set() {}, setScalar() {}, copy() {} }); return { position: v(), rotation: v(), scale: v(), quaternion: v(), matrix: { set() {} }, visible: true, material: {}, children: [], userData: {}, add() {} }; };
const espia = (d, extra = {}) => new Proxy(extra, { get: (o, k) => (k in o ? o[k] : (...a) => { sano(`${d}.${String(k)}`, a.filter((x) => typeof x !== 'function')); return grupo(); }) });
// Las piezas del visor, con sus firmas: un argumento en otro orden es un error de dibujo.
const MAT = /^(alu|acero|pulido|cobre|laton|goma|petroleo|papel|verde|rojo|ambar|cian|beige|apagado|b\d)$/, tri = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite), num = Number.isFinite;
const FIRMA = { caja: [tri, (v) => v === undefined || tri(v)], cil: [num, num, (v) => v === undefined || tri(v), (v) => v === undefined || /^[xyz]$/.test(v)], bola: [num, (v) => v === undefined || tri(v)], domo: [num, (v) => v === undefined || tri(v)], aro: [num, num, (v) => v === undefined || tri(v)], placa: [Array.isArray, num, (v) => v === undefined || tri(v)] };
function pizarra(d) { const pz = new Proxy({}, { get: (_, k) => (p, m, ...a) => { if (k === 'grupo') return grupo(); assert.ok(FIRMA[k], `${d}: pieza ${String(k)}`); assert.match(m, MAT, `${d}: material ${m}`); FIRMA[k].forEach((f, i) => assert.ok(f(a[i]), `${d}: pz.${k} argumento ${i + 3}: ${JSON.stringify(a[i])}`)); return grupo(); } }); return espia(d + ' K', { C: new Proxy({}, { get: () => 1 }), pz, objeto: (k, p, f) => { sano(d + ' objeto', p); f?.(grupo(), pz); return grupo(); }, malla: (k, u, v, f) => { for (const q of [0, 0.3, 1]) sano(d + ' malla', f(q, 1 - q)); }, celdas: (k, n, m, f) => sano(d + ' celdas', f(0, 0)) }); }
const lienzo = (d) => { let r = [0, 0, 1, 1]; return espia(d + ' g', { ctx: espia(d + ' ctx'), s: 40, W: 800, H: 480, C: new Proxy({}, { get: () => '#000' }), px: (x) => x * 40, py: (y) => -y * 40, get reg() { return r; }, vista: (a, b, c, e) => { sano(d + ' vista', [a, b, c, e]); assert.ok(c > a && e > b, `${d}: vista vacía`); r = [a, b, c, e]; } }); };
for (const m of LABS.values()) test(`laboratorio ${m.id}`, async () => {
  const L = await m.carga(), r = azar(11); assert.equal(L.id, m.id); assert.ok(['2d', '3d'].includes(L.tipo)); assert.ok(L.tipo === '3d' ? L.dib : L.pinta); assert.ok(m.t && m.d);
  for (const [k, q] of Object.entries(L.p)) { if (esNum(q)) { assert.ok(q[5] >= q[2] && q[5] <= q[3], `${k}: valor inicial fuera de rango`); assert.ok(q[4] > 0); } else if (esOp(q)) assert.ok(q[2] in q[1], `${k}: opción inicial desconocida`); else assert.equal(typeof q[1], 'boolean'); }
  const casos = [valores(L)]; for (const [k, q] of Object.entries(L.p)) if (esOp(q)) for (const o in q[1]) casos.push(valores(L, { [k]: o })); else if (!esNum(q)) casos.push(valores(L, { [k]: !q[1] })); else casos.push(valores(L, { [k]: q[2] }), valores(L, { [k]: q[3] }));
  for (let i = 0; i < 10; i++) casos.push(Object.fromEntries(Object.entries(L.p).map(([k, q]) => [k, esNum(q) ? Number((q[2] + q[4] * Math.round((r() * (q[3] - q[2])) / q[4])).toFixed(8)) : esOp(q) ? Object.keys(q[1])[Math.floor(r() * Object.keys(q[1]).length)] : r() > 0.5])));
  for (const p of casos) {
    const d = `${m.id} ${JSON.stringify(p)}`, c = L.calc ? L.calc(p) : {}, s = L.ini ? L.ini(p, c) : {}; if (L.ini) s.t ??= 0; const K = pizarra(d), g = lienzo(d);
    const mira = () => { L.dib ? L.dib(K, s, p, c) : L.pinta(g, s, p, c); for (const [n, v, , e] of L.lee?.(s, p, c) ?? []) { if (v !== Infinity) sano(`${d} ${n}`, v); // ∞ es una lectura legítima
      assert.ok(n, d); void e; } for (const G of L.graf?.(s, p, c) ?? []) { assert.ok(G.t && G.s.length, d); for (const S of G.s) assert.ok(S[0].every((q) => q.length >= 2 && !Number.isNaN(q[0]) && !Number.isNaN(q[1])), `${d}: gráfica ${G.t}`); } for (const q of L.tiempo ?? []) for (const y of q.y) sano(`${d} serie ${y[0]}`, y[1](s, p, c)); for (const x of L.eq?.(s, p, c) ?? []) katex.renderToString(x, { throwOnError: true, strict: 'ignore' }); L.retos?.forEach((q) => assert.equal(typeof q.ok(s, p, c, { movio: false, t: s.t }), 'boolean', `${d}: reto «${q.t}»`)); };
    mira(); if (L.ini) for (let k = 0; k < 3; k++) { for (let i = 0; i < Math.min(L.max ?? 400, 40); i++) { if (L.fin?.(s, p, c)) break; L.paso(s, p, L.h ?? 0.01, c); s.t += L.h ?? 0.01; } mira(); }
    if (L.toca) for (const q of ['baja', 'mueve', 'sube']) { L.toca([0.6, 0.4], q, s, p, c, g); const c2 = L.calc ? L.calc(p) : c; L.pinta(g, s, p, c2); }
  }
});
