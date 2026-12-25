// Resultados de búsqueda en lecciones, laboratorios, glosario y proyectos.
import { $, esc, linea, estTxt } from '../ctx.js';
import { TODAS } from '../../contenido/curriculo.js';
import { LABS } from '../../labs/indice.js';
import { PROYECTOS } from '../../proyectos/indice.js';
import { busca } from '../../nucleo/buscador.js';
export default async function (raiz, _, q) {
  const t = q.get('q') ?? ''; $('#q').value = t;
  const [{ INDICE }, { GLOSARIO }] = await Promise.all([import('../../contenido/indice.js'), import('../../contenido/glosario.js')]);
  const r = busca(t, { lecciones: TODAS, labs: [...LABS.values()], proyectos: PROYECTOS, INDICE, GLOSARIO }), n = r.lec.length + r.labs.length + r.glo.length + r.pro.length;
  const parte = (tit, L, f) => (L.length ? `<h2 style="margin-top:26px">${tit}</h2><ul class="lista">${L.map(f).join('')}</ul>` : '');
  raiz.innerHTML = `<section class="banda"><h1>${n ? 'Resultados para' : 'Nada para'} «${esc(t)}»</h1>${n ? '' : '<p style="margin-top:12px">Prueba con una sola palabra técnica, por ejemplo «impedancia» o «jacobiano».</p>'}
${parte('Lecciones', r.lec, (x) => `<li class="fila-l"><span><a class="tit" href="#/leccion/${x.l.id}">${esc(x.l.t)}</a><br><span class="chico">${esc(x.l.etapa.t)}${x.ap ? ` · ${linea(x.ap)}` : ''}</span></span>${estTxt(x.l.id)}</li>`)}
${parte('Glosario', r.glo, (x) => `<li class="fila-l" style="display:block"><button type="button" class="ter" data-ter="${esc(x.k)}">${esc(x.g.t)}</button><br><span class="chico">${linea(x.g.s)}</span></li>`)}
${parte('Laboratorios', r.labs, (x) => `<li class="fila-l"><a href="#/lab/${x.l.id}">${esc(x.l.t)}</a><span class="est">${esc(x.l.area)}</span></li>`)}
${parte('Proyectos', r.pro, (x) => `<li class="fila-l"><a href="#/proyecto/${x.l.id}">${esc(x.l.t)}</a></li>`)}</section>`;
}
