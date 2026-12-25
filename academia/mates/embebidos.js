// Sistemas embebidos: tramas serie, temporizadores, planificación de tiempo real y verificación de datos.
// Las ondas se dan como listas [[bit de tiempo, nivel], …] por canal, con marcas para rotular.
export const uart = (byte, { bits = 8, par = null, stop = 1 } = {}) => { const d = Array.from({ length: bits }, (_, i) => (byte >> i) & 1), u = d.reduce((a, b) => a + b, 0), T = [['inicio', 0], ...d.map((b, i) => ['D' + i, b])]; if (par) T.push(['paridad', par === 'par' ? u % 2 : 1 - (u % 2)]); for (let i = 0; i < stop; i++) T.push(['parada', 1]); return T; };
export const errorBaud = (fclk, baud, sobre = 16) => { const d = Math.max(1, Math.round(fclk / (sobre * baud))), r = fclk / (sobre * d); return { div: d, real: r, err: (r - baud) / baud }; };
export const i2c = (dir, lee, datos, ack = true) => [['S', null], ...[6, 5, 4, 3, 2, 1, 0].map((i) => ['A' + i, (dir >> i) & 1]), [lee ? 'R' : 'W', lee ? 1 : 0], ['ACK', ack ? 0 : 1], ...(ack ? datos.flatMap((b, k) => [...[7, 6, 5, 4, 3, 2, 1, 0].map((i) => ['D' + i, (b >> i) & 1]), ['ACK', lee && k === datos.length - 1 ? 1 : 0]]) : []), ['P', null]];
export const spi = (mosi, miso, { cpol = 0, cpha = 0 } = {}) => ({ cpol, cpha, modo: cpol * 2 + cpha, mosi: [7, 6, 5, 4, 3, 2, 1, 0].map((i) => (mosi >> i) & 1), miso: [7, 6, 5, 4, 3, 2, 1, 0].map((i) => (miso >> i) & 1) });
export const crc8 = (B, poly = 0x07, ini = 0) => B.reduce((c, b) => { c ^= b; for (let i = 0; i < 8; i++) c = c & 0x80 ? ((c << 1) ^ poly) & 0xff : (c << 1) & 0xff; return c; }, ini);
export const crc16 = (B) => B.reduce((c, b) => { c ^= b; for (let i = 0; i < 8; i++) c = c & 1 ? (c >> 1) ^ 0xa001 : c >> 1; return c; }, 0xffff); // Modbus
export const crc15 = (bits) => bits.reduce((c, b) => { const x = b ^ ((c >> 14) & 1); c = (c << 1) & 0x7fff; return x ? c ^ 0x4599 : c; }, 0);
// Trama CAN base: campos, bits con relleno y arbitraje entre identificadores.
export function can(id, datos) { const b = (v, n) => Array.from({ length: n }, (_, i) => (v >> (n - 1 - i)) & 1), C = [['SOF', [0]], ['ID', b(id, 11)], ['RTR', [0]], ['IDE', [0]], ['r0', [0]], ['DLC', b(datos.length, 4)], ...datos.map((d, i) => ['D' + i, b(d, 8)])], pre = C.flatMap((c) => c[1]); C.push(['CRC', b(crc15(pre), 15)]); const S = []; let n = 0, u = -1, rel = 0; for (const [k, B] of C) for (const x of B) { if (x === u) n++; else { u = x; n = 1; } S.push([k, x]); if (n === 5) { u = 1 - x; n = 1; rel++; S.push(['relleno', u]); } } return { campos: C, bits: [...S, ['CRCdel', 1], ['ACK', 0], ['ACKdel', 1], ...Array(7).fill(['EOF', 1])], relleno: rel }; }
export const arbitra = (ids) => { let vivos = ids.map((_, i) => i); const H = []; for (let k = 10; k >= 0; k--) { const b = Math.min(...vivos.map((i) => (ids[i] >> k) & 1)); H.push({ bus: b, vivos: [...vivos] }); vivos = vivos.filter((i) => ((ids[i] >> k) & 1) === b); } return { gana: vivos[0], H }; };
export const pwm = (fclk, psc, arr, ccr) => ({ f: fclk / ((psc + 1) * (arr + 1)), duty: Math.min(1, ccr / (arr + 1)), bits: Math.log2(arr + 1) });
// Planificador expropiativo de prioridad fija o EDF en pasos de 1 ms.
// Tarea: { n, T, C, D, p (menor = más prioritaria), sec: [inicio, fin] del mutex dentro de C }.
export function planifica(tareas, dur, { modo = 'fija', herencia = false } = {}) {
  const J = [], L = []; let mutex = null, fallos = 0; const peor = tareas.map(() => 0);
  for (let t = 0; t < dur; t++) {
    tareas.forEach((k, i) => { const o = k.o ?? 0; if (t >= o && (t - o) % k.T === 0) J.push({ i, r: t, d: t + (k.D ?? k.T), h: 0 }); });
    const usa = (j) => { const s = tareas[j.i].sec; return s && j.h >= s[0] && j.h < s[1]; }, prio = (j) => { if (modo === 'edf') return j.d; let p = tareas[j.i].p; if (herencia && mutex === j) for (const q of J) if (q !== j && usa(q)) p = Math.min(p, tareas[q.i].p); return p; };
    const lis = J.filter((j) => !(usa(j) && mutex && mutex !== j)).sort((a, b) => prio(a) - prio(b) || a.r - b.r), j = lis[0], bloq = J.filter((q) => usa(q) && mutex && mutex !== q).map((q) => q.i);
    if (j) { if (usa(j)) mutex = j; j.h++; if (mutex === j && !usa(j)) mutex = null; if (j.h >= tareas[j.i].C) { J.splice(J.indexOf(j), 1); peor[j.i] = Math.max(peor[j.i], t + 1 - j.r); if (t + 1 > j.d) fallos++; } }
    for (const q of J) if (t + 1 > q.d && !q.f) { q.f = true; fallos++; } L.push({ t, i: j ? j.i : -1, sec: !!(j && mutex === j), bloq });
  } return { L, fallos, peor };
}
export const utilizacion = (T) => T.reduce((s, k) => s + k.C / k.T, 0), cotaRM = (n) => n * (2 ** (1 / n) - 1);
// Tiempo de respuesta exacto con prioridad fija: R = C + B + Σ ⌈R/Tj⌉·Cj.
export const respuestaRT = (T) => T.map((k) => { let R = k.C, a = 0; for (let i = 0; i < 200 && R !== a && R <= 1e5; i++) { a = R; R = k.C + (k.B ?? 0) + T.filter((j) => j.p < k.p).reduce((s, j) => s + Math.ceil(a / j.T) * j.C, 0); } return R; });
