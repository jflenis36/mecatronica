// Catálogo de laboratorios y laboratorio a pantalla amplia.
import { A, $, esc, linea, enlaceLec, oscuro } from '../ctx.js';
import { LABS, AREAS } from '../../labs/indice.js';
import { LEC } from '../../contenido/curriculo.js';
import { INDICE } from '../../contenido/indice.js';
export default async function (raiz, [v, id], q) {
  const l = v === 'lab' && LABS.get(id);
  if (!l) { document.title = 'Laboratorios'; raiz.innerHTML = `<section class="banda"><h1>Laboratorios</h1><p style="max-width:44em;margin-top:12px">Cada uno resuelve las ecuaciones de verdad: cambia una variable y observa qué se mueve, qué se rompe y qué se vuelve inestable.</p></section>${AREAS.map((a) => { const L = [...LABS.values()].filter((x) => x.area === a); return L.length ? `<section class="banda" style="padding-block:14px"><h2>${esc(a)}</h2><ul class="lista">${L.map((x) => { const n = Object.values(A.d.labs[x.id]?.retos ?? {}).filter(Boolean).length; return `<li class="fila-l"><span><a href="#/lab/${x.id}" class="tit">${esc(x.t)}</a><br><span class="chico">${esc(x.d)}</span></span><span class="est${n ? ' dominado' : ''}">${n ? `${n} ${n === 1 ? 'desafío logrado' : 'desafíos logrados'}` : A.d.labs[x.id]?.ult ? 'Visitado' : ''}</span></li>`; }).join('')}</ul></section>` : ''; }).join('')}`; return; }
  const L = await l.carga(), de = q.get('de'), usa = Object.entries(INDICE).filter(([, x]) => x.lab === id).map(([k]) => k); document.title = l.t; const c = de && LEC.has(de) ? await LEC.get(de).carga() : null;
  raiz.innerHTML = `<section class="banda" style="padding-bottom:10px"><p class="miga"><a href="#/laboratorios">Laboratorios</a>${de && LEC.has(de) ? ` › volver a ${enlaceLec(de)}` : ''}</p><h1>${esc(l.t)}</h1><p style="max-width:46em;margin:10px 0 0">${linea(l.d)}</p></section><section class="banda lab-amplio" style="padding-top:12px"><div id="lab"></div></section>${usa.length ? `<section class="banda gris"><h2>Lecciones que lo usan</h2><ul class="lista">${usa.map((k) => `<li class="fila-l">${enlaceLec(k)}</li>`).join('')}</ul></section>` : ''}`;
  const { monta } = await import('../../visor/laboratorio.js'), e = (A.d.labs[id] ??= {}); const ini = c?.lab?.[0] === id ? c.lab[1] : {};
  const m = monta($('#lab'), L, { p: ini, guia: c?.lab?.[0] === id ? c.lab[2] : [], oscuro: oscuro(), calidad: A.d.pref.calidad, hechos: e.retos ?? {}, alLograr: (k) => { (e.retos ??= {})[k] = true; A.anota('lab', id, k); A.guarda(); } });
  e.ult = Date.now(); e.n = (e.n ?? 0) + 1; A.guarda(); return () => m.destruye();
}
