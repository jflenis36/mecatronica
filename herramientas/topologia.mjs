// Optimización topológica 2D (SIMP) para un voladizo. Genera manual/cartuchos/datos_topologia.js.
// Uso: node herramientas/topologia.mjs
import { writeFileSync } from 'node:fs';
const nx = 48, ny = 24, nu = 0.3, p = 3, rmin = 1.5, nd = 2 * (nx + 1) * (ny + 1), B = 2 * (ny + 1) + 4;
const k = [1 / 2 - nu / 6, 1 / 8 + nu / 8, -1 / 4 - nu / 12, -1 / 8 + (3 * nu) / 8, -1 / 4 + nu / 12, -1 / 8 - nu / 8, nu / 6, 1 / 8 - (3 * nu) / 8];
const KE = [[0, 1, 2, 3, 4, 5, 6, 7], [1, 0, 7, 6, 5, 4, 3, 2], [2, 7, 0, 5, 6, 3, 4, 1], [3, 6, 5, 0, 7, 2, 1, 4], [4, 5, 6, 7, 0, 1, 2, 3], [5, 4, 3, 2, 1, 0, 7, 6], [6, 3, 4, 1, 2, 7, 0, 5], [7, 2, 1, 4, 3, 6, 5, 0]].map((f) => f.map((i) => k[i] / (1 - nu * nu)));
const gdl = (x, y) => { const a = (ny + 1) * x + y, b = (ny + 1) * (x + 1) + y; return [2 * a, 2 * a + 1, 2 * b, 2 * b + 1, 2 * b + 2, 2 * b + 3, 2 * a + 2, 2 * a + 3]; };
function resuelve(d, F) { // Cholesky en banda; el lado izquierdo está empotrado.
  const A = Array.from({ length: nd }, () => new Float64Array(B)), f = Float64Array.from(F), fijos = 2 * (ny + 1);
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) { const g = gdl(x, y), E = 1e-9 + d[x * ny + y] ** p; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (g[j] <= g[i] && g[j] >= fijos) A[g[i]][g[i] - g[j]] += E * KE[i][j]; }
  for (let i = 0; i < fijos; i++) A[i][0] = 1;
  for (let i = 0; i < nd; i++) for (let j = Math.max(0, i - B + 1); j <= i; j++) { let s = A[i][i - j]; for (let q = Math.max(0, i - B + 1, j - B + 1); q < j; q++) s -= A[i][i - q] * A[j][j - q]; A[i][i - j] = i === j ? Math.sqrt(s) : s / A[j][0]; }
  for (let i = 0; i < nd; i++) { for (let q = Math.max(0, i - B + 1); q < i; q++) f[i] -= A[i][i - q] * f[q]; f[i] /= A[i][0]; }
  for (let i = nd - 1; i >= 0; i--) { for (let q = i + 1; q < Math.min(nd, i + B); q++) f[i] -= A[q][q - i] * f[q]; f[i] /= A[i][0]; }
  return f;
}
function optimiza(vf, cargas, guarda) { // cargas: casos de carga, cada uno [columna, fila, fuerza]
  let d = new Float64Array(nx * ny).fill(vf); const cuadros = [], c0 = [];
  for (let it = 0; it <= Math.max(...guarda); it++) {
    const s = new Float64Array(nx * ny); let c = 0;
    for (const [cx, cy, q] of cargas) { const F = new Float64Array(nd); F[2 * ((ny + 1) * cx + cy) + 1] = q; const u = resuelve(d, F); for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) { const g = gdl(x, y), w = g.map((i) => u[i]); let e = 0; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) e += w[i] * KE[i][j] * w[j]; const r = d[x * ny + y]; c += r ** p * e; s[x * ny + y] += p * r ** (p - 1) * e; } }
    c0.push(c); if (guarda.includes(it)) cuadros.push({ it, c: +(c / c0[0]).toFixed(3), d: [...d].map((v) => Math.round(v * 9)).join('') });
    const f = new Float64Array(nx * ny); // filtro de sensibilidades
    for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) { let a = 0, b = 0; for (let i = Math.max(0, x - 1); i <= Math.min(nx - 1, x + 1); i++) for (let j = Math.max(0, y - 1); j <= Math.min(ny - 1, y + 1); j++) { const w = Math.max(0, rmin - Math.hypot(i - x, j - y)); a += w; b += w * d[i * ny + j] * s[i * ny + j]; } f[x * ny + y] = b / a / Math.max(1e-3, d[x * ny + y]); }
    let l = 0, h = 1e9, n = d; while ((h - l) / (h + l + 1e-12) > 1e-4) { const m = (l + h) / 2; n = d.map((v, i) => Math.max(0.001, v - 0.2, Math.min(1, v + 0.2, v * Math.sqrt(f[i] / m)))); if (n.reduce((a, b) => a + b) > vf * nx * ny) l = m; else h = m; } d = n;
  }
  return cuadros;
}
const g = [0, 4, 10, 20, 70], S = { centro: optimiza(0.4, [[nx, ny / 2, -1]], g), ligero: optimiza(0.25, [[nx, ny / 2, -1]], g), dos: optimiza(0.4, [[nx, 0, -1], [nx, ny, 1]], g) };
for (const [n, v] of Object.entries(S)) { console.log(n, v.map((q) => q.c)); const d = v.at(-1).d; for (let y = 0; y < ny; y += 2) console.log([...Array(nx)].map((_, x) => ' .:-=+*#%@'[+d[x * ny + y]]).join('')); }
writeFileSync(new URL('../manual/cartuchos/datos_topologia.js', import.meta.url), `// Generado por herramientas/topologia.mjs (SIMP, ${nx} × ${ny} elementos, p = ${p}). Densidad 0 a 9 por columnas; c: flexibilidad relativa.\nexport const NX = ${nx}, NY = ${ny};\nexport const TOPO = ${JSON.stringify(S)};\n`);
