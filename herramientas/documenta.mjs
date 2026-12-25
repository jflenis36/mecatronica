// Genera docs/curriculo.md y docs/laboratorios.md a partir del código, para que la documentación no describa lo que no existe.
// Uso: npm run indexa. Una prueba avisa si quedaron desactualizados.
import { writeFileSync } from 'node:fs';
import { ETAPAS, TODAS, LEC } from '../academia/contenido/curriculo.js';
import { AREAS, LABS } from '../academia/labs/indice.js';
import { MODULOS } from '../manual/cartuchos/indice.js';
import { PROYECTOS } from '../academia/proyectos/indice.js';
const AVISO = '<!-- Generado por herramientas/documenta.mjs. No editar a mano. -->\n';
const celda = (t) => String(t).replace(/\|/g, '\\|');
export async function docCurriculo() {
  const CAP = new Map(MODULOS.flatMap((m) => m.caps.map((c, i) => [c.id, `${m.n}.${i + 1}`]))), O = [AVISO + '# Currículo\n', `${TODAS.length} lecciones en ${ETAPAS.length} etapas. Cada una tiene teoría con derivaciones, un ejemplo resuelto, ejercicios de tres niveles con números nuevos, diagnóstico de una falla, evaluación conceptual, explicación propia y referencias. «Libro» indica los capítulos del manual 3D que la introducen.\n`];
  for (const e of ETAPAS) {
    O.push(`## ${e.n}. ${e.t}\n`, `${e.d}\n`);
    for (const m of e.materias) {
      O.push(`### ${m.t}\n`, '| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |', '| --- | --- | --- | --- | --- | --- |');
      for (const l of m.lec) { const c = await l.carga(); O.push(`| ${celda(l.t)} | \`${l.id}\` | ${l.pre.map((p) => celda(LEC.get(p).t)).join(', ') || 'ninguno'} | ${celda(l.cubre.join(', ') || l.t)} | ${c.lab ? celda(LABS.get(c.lab[0]).t) : 'sin laboratorio'} | ${l.libro.map((q) => CAP.get(q)).join(', ') || '·'} |`); }
      O.push('');
    }
  }
  return O.join('\n');
}
export async function docLaboratorios() {
  const usa = new Map([...LABS.keys()].map((k) => [k, []])); for (const l of TODAS) { const c = await l.carga(); if (c.lab) usa.get(c.lab[0]).push(l.t); } for (const p of PROYECTOS) for (const k of (await p.carga()).labs) usa.get(k)?.push(`Proyecto: ${p.t}`);
  const L = await Promise.all([...LABS.values()].map(async (q) => ({ ...q, m: await q.carga() }))), n = (t) => L.filter((q) => q.m.tipo === t).length, retos = L.reduce((s, q) => s + (q.m.retos?.length ?? 0), 0);
  const O = [AVISO + '# Laboratorios\n', `${L.length} laboratorios: ${n('3d')} en 3D y ${n('2d')} en 2D, con ${retos} desafíos que se comprueban solos. Cada uno separa el modelo (\`academia/mates/\`), la simulación (\`academia/labs/\`) y el dibujo (\`academia/visor/\`).\n`];
  for (const a of AREAS) { const A = L.filter((q) => q.area === a); if (!A.length) continue; O.push(`## ${a}\n`, '| Laboratorio | Archivo | Vista | Qué se explora | Desafíos | Dónde se usa |', '| --- | --- | --- | --- | --- | --- |'); for (const q of A) O.push(`| ${celda(q.t)} | \`${q.id}\` | ${q.m.tipo.toUpperCase()} | ${celda(q.d)} | ${q.m.retos?.length ?? 0} | ${celda(usa.get(q.id).join(', ') || 'enlazado desde el texto de una lección')} |`); O.push(''); }
  return O.join('\n');
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) { const D = new URL('../docs/', import.meta.url); writeFileSync(new URL('curriculo.md', D), await docCurriculo()); writeFileSync(new URL('laboratorios.md', D), await docLaboratorios()); console.log('docs/curriculo.md y docs/laboratorios.md al día'); }
