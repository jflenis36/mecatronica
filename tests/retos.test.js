// Cada desafío de laboratorio se puede cumplir: se repite una solución conocida y se comprueba que no venga resuelto de entrada.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LABS } from '../academia/labs/indice.js';
import { valores } from '../academia/visor/laboratorio.js';
const SOL = JSON.parse(readFileSync(new URL('./apoyo/soluciones.json', import.meta.url)));
// Corre el laboratorio como lo hace el visor: calcula, avanza, reinicia si cambia la geometría y pregunta si el desafío se cumplió.
function corre(L, p0, cambios, T, i) {
  const p = { ...p0 }, cam = [...(cambios ?? [])]; let c = L.calc?.(p), s = L.ini?.(p, c) ?? {}; s.t = 0; let clave = L.rehace?.(p);
  const listo = () => { L.lee?.(s, p, c); L.graf?.(s, p, c); return !!L.retos[i].ok(s, p, c, { movio: true, t: s.t }); };
  for (let k = 0, n = L.paso ? Math.ceil(T / L.h) : 0; k < n; k++) {
    while (cam.length && s.t >= cam[0][0]) { Object.assign(p, cam.shift()[1]); c = L.calc?.(p); const q = L.rehace?.(p); if (q !== clave) { clave = q; s = L.ini(p, c); s.t = 0; } }
    L.paso(s, p, L.h, c); s.t += L.h; if (k % 25 === 0 && !cam.length && listo()) return true; if (L.fin?.(s, p, c)) break;
  }
  return listo();
}
for (const m of LABS.values()) test(`desafíos de ${m.id}`, async () => {
  const L = await m.carga(); assert.ok(L.retos?.length >= 1, 'sin desafíos'); const d = valores(L);
  for (let i = 0; i < L.retos.length; i++) { const v = SOL[m.id]?.[i]; assert.ok(v, `sin solución conocida: ${L.retos[i].t}`); assert.ok(corre(L, { ...d, ...v.p }, v.c, v.T, i), `la solución conocida ya no cumple: ${L.retos[i].t}`); }
});
