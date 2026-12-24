// Repaso espaciado: una pregunta conceptual y un ejercicio nuevo por lección vencida.
import { A, $, esc, enlaceLec, fecha } from '../ctx.js';
import { LEC } from '../../contenido/curriculo.js';
import { pendientes, repasa, INTERVALOS } from '../../nucleo/dominio.js';
import { ejercicio, ronda } from '../practica.js';
export default function (raiz) {
  const cola = pendientes(A.d).filter((id) => LEC.has(id)); let vivo = true;
  const prox = Object.entries(A.d.repaso).filter(([id, r]) => LEC.has(id) && r.sig > Date.now()).sort((a, b) => a[1].sig - b[1].sig).slice(0, 12);
  const agenda = () => `<section class="banda gris"><h2>Próximos repasos</h2>${prox.length ? `<ul class="lista">${prox.map(([id, r]) => `<li class="fila-l">${enlaceLec(id)}<span class="est">${fecha(r.sig)}</span></li>`).join('')}</ul>` : `<p>Cuando domines una lección aparecerá aquí con su fecha. Los repasos se van alejando: ${INTERVALOS.join(', ')} días.</p>`}</section>`;
  const sigue = async () => {
    if (!vivo) return; const id = cola.shift();
    if (!id) { raiz.innerHTML = `<section class="banda"><h1>Repaso</h1><p style="margin-top:12px">Hoy no queda nada por repasar.</p><div class="acc"><a class="bot" href="#/">Volver al inicio</a></div></section>${agenda()}`; return; }
    const l = LEC.get(id), c = await l.carga(); if (!vivo) return; const q = c.preg[Math.floor(Math.random() * c.preg.length)], k = Math.floor(Math.random() * c.ej.length); let a = null, b = null;
    raiz.innerHTML = `<section class="banda"><p class="miga">Repaso${cola.length ? `, quedan ${cola.length} después de esta` : ''}</p><h1>${esc(l.t)}</h1><p style="margin-top:10px">Sin mirar la lección. Responde la pregunta y resuelve el ejercicio al primer intento.</p><div id="r1"></div><h2 style="margin-top:26px">Ejercicio</h2><div id="r2"></div><div id="fin" aria-live="polite"></div></section>`;
    const fin = () => { if (a === null || b === null) return; const bien = a && b, r = repasa(A.d, id, bien); A.anota('repaso', id, bien ? 1 : 0); A.guarda(); $('#fin').innerHTML = `<div class="res ${bien ? 'bien' : 'mal'}" style="margin-top:20px"><p>${bien ? `La lección sigue firme. El próximo repaso es en ${INTERVALOS[r.n]} días.` : `Algo se aflojó. Vuelve a ${enlaceLec(id)}; mañana la repasamos otra vez.`}</p><div class="acc"><button type="button" class="pri" id="sig">${cola.length ? 'Siguiente lección' : 'Terminar'}</button></div></div>`; $('#sig').onclick = () => { sigue(); scrollTo(0, 0); }; };
    ronda($('#r1'), [q], { boton: 'Corregir', al: (v) => { a ??= v === 1; fin(); } }); ejercicio($('#r2'), c.ej[k], { unico: true, al: ({ ok, visto, int }) => { if (b !== null) return; if (ok) b = !visto && int <= 2; else if (int >= 2) b = false; if (b !== null) fin(); } });
    $('#r2').addEventListener('click', (e) => { if (e.target.closest('[data-e=proc]') && b === null) { b = false; fin(); } });
  };
  sigue(); return () => { vivo = false; };
}
