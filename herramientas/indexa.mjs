// Genera los archivos derivados del contenido: índice de búsqueda, formulario y glosario del libro 3D.
// Uso: npm run indexa. Las pruebas avisan si quedaron desactualizados.
import { writeFileSync } from 'node:fs';
import { TODAS } from '../academia/contenido/curriculo.js';
import { apartados, plano, sinTildes } from '../academia/nucleo/texto.js';
import { MODULOS } from '../manual/cartuchos/indice.js';
import { GLOSARIO } from '../manual/motor/glosario.js';
const RAIZ = new URL('../academia/contenido/', import.meta.url);
export async function indice() {
  const I = {};
  for (const l of TODAS) {
    let c; try { c = await l.carga(); } catch (e) { if (e.code === 'ERR_MODULE_NOT_FOUND') continue; throw e; }
    const ap = apartados(c.teoria).map((a) => a.t), vistas = new Set(sinTildes(l.t + ' ' + l.cubre.join(' ') + ' ' + ap.join(' ')).split(/[^a-z0-9]+/));
    // Palabras propias del texto (cinco letras o más) que no estén ya en los títulos.
    const pal = [...new Set(sinTildes(plano([c.idea, c.teoria, c.uso].join(' '))).split(/[^a-z0-9]+/).filter((w) => w.length > 4 && !vistas.has(w)))].sort().join(' ');
    I[l.id] = { ap, ...(c.form ? { form: c.form } : {}), ...(c.lab ? { lab: c.lab[0] } : {}), pal };
  }
  return I;
}
export async function glosarioLibro() { const G = {}; for (const m of MODULOS) for (const k of m.caps) { const c = (await k.carga()).default; for (const [t, g] of Object.entries(c.glosario ?? {})) if (!GLOSARIO[t] && !G[t]) G[t] = g; } return G; }
export const textoIndice = (I) => `// Archivo generado por herramientas/indexa.mjs. No editar a mano.\nexport const INDICE = {\n${Object.entries(I).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')}\n};\n`;
export const textoGlosario = (G) => `// Archivo generado por herramientas/indexa.mjs a partir de los cartuchos del libro 3D. No editar a mano.\nexport const DEL_LIBRO = {\n${Object.entries(G).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')}\n};\n`;
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const I = await indice(), G = await glosarioLibro(); writeFileSync(new URL('indice.js', RAIZ), textoIndice(I)); writeFileSync(new URL('glosario-libro.js', RAIZ), textoGlosario(G));
  console.log(`${Object.keys(I).length} de ${TODAS.length} lecciones indexadas, ${Object.keys(G).length} términos del libro`);
}
