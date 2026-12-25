// Proyectos integradores: fases con entregables, requisitos y registro propio de resultados.
import { A, $, $$, esc, linea, rico, enlaceLec, dominada } from '../ctx.js';
import { PROYECTOS } from '../../proyectos/indice.js';
import { LABS } from '../../labs/indice.js';
export const hechos = (p) => Object.values(A.d.proy[p.id]?.hitos ?? {}).filter(Boolean).length;
export default async function (raiz, [v, id]) {
  const r = v === 'proyecto' && PROYECTOS.find((p) => p.id === id);
  if (!r) {
    document.title = 'Proyectos';
    raiz.innerHTML = `<section class="banda"><h1>Proyectos integradores</h1><p style="max-width:44em;margin-top:12px">Cada proyecto junta varias etapas. Todos se pueden hacer primero en simulación; ninguno te obliga a comprar piezas para avanzar.</p></section>${PROYECTOS.map((p, i) => `<section class="banda" style="padding-block:16px"><div class="fila-l" style="display:block"><h2><a href="#/proyecto/${p.id}">${i + 1}. ${esc(p.t)}</a></h2><p style="max-width:46em;margin:8px 0">${linea(p.d)}</p><p class="chico">${hechos(p)} de ${p.hitos} entregables listos. Requisitos: ${p.pre.map(enlaceLec).join(', ')}.</p></div></section>`).join('')}`;
    return;
  }
  const c = await r.carga(), e = (A.d.proy[id] ??= { hitos: {}, notas: {} }), f = r.pre.filter((q) => !dominada(q)); document.title = r.t; let k = 0;
  raiz.innerHTML = `<section class="banda campo"><p class="miga"><a href="#/proyectos">Proyectos</a></p><h1>${esc(r.t)}</h1><p style="font-size:1.12rem;max-width:44em;margin-top:12px">${linea(r.d)}</p><p id="av"></p></section><section class="banda cuerpo"><div class="dos"><div><h2>Antes de empezar</h2><ul class="lista">${r.pre.map((q) => `<li class="fila-l">${enlaceLec(q)}<span class="est ${dominada(q) ? 'dominado' : ''}">${dominada(q) ? 'Dominada' : 'Pendiente'}</span></li>`).join('')}</ul>${f.length ? '<p class="chico" style="margin-top:10px">Puedes empezar igual, pero vas a sentir esos huecos.</p>' : ''}</div><div><h2>Laboratorios del proyecto</h2><ul class="lista">${c.labs.map((q) => `<li class="fila-l"><a href="#/lab/${q}">${esc(LABS.get(q).t)}</a></li>`).join('')}</ul></div></div></section>
<section class="banda gris"><h2>Fases</h2>${c.fases.map((q, i) => `<div class="fase cuerpo"><h3>${i + 1}. ${linea(q.t)}</h3>${rico(q.x)}<ul class="claves">${q.h.map((x) => { const j = k++; return `<li><label><input type="checkbox" data-h="${j}" ${e.hitos[j] ? 'checked' : ''}><span>${linea(x)}</span></label></li>`; }).join('')}</ul><label class="ui" style="font-weight:600" for="n${i}">Tu registro de esta fase</label><textarea id="n${i}" data-n="${i}" placeholder="Decisiones, medidas, fotos por tomar, lo que salió mal…">${esc(e.notas[i] ?? '')}</textarea></div>`).join('')}</section>`;
  const av = () => ($('#av').textContent = `${hechos(r)} de ${r.hitos} entregables listos.`); av(); let t = 0;
  $$('[data-h]', raiz).forEach((x) => (x.onchange = () => { e.hitos[x.dataset.h] = x.checked; if (x.checked) A.anota('proyecto', r.t); A.guarda(); av(); }));
  $$('[data-n]', raiz).forEach((x) => (x.oninput = () => { e.notas[x.dataset.n] = x.value; clearTimeout(t); t = setTimeout(() => A.guarda(), 500); }));
  return () => { clearTimeout(t); A.guarda(); };
}
