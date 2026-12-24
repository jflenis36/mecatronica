// Una lección: idea, teoría, ejemplo resuelto, laboratorio al lado, práctica, diagnóstico, evaluación y explicación propia.
import { A, $, $$, esc, linea, rico, prog, guarda, forma, estTxt, enlaceLec, dominada, oscuro, aviso } from '../ctx.js';
import { LEC, abre, TODAS } from '../../contenido/curriculo.js';
import { evidencias, palabras, PALABRAS } from '../../nucleo/dominio.js';
import { rellena } from '../../nucleo/evaluador.js';
import { formula } from '../../nucleo/texto.js';
import { ejercicio, ronda, diagnostico } from '../practica.js';
import { LABS } from '../../labs/indice.js';
import { LIBROS } from '../../contenido/bibliografia.js';
export const cita = ([k, d]) => { const b = LIBROS[k]; return `<li>${esc(b.a)}. <i>${b.u ? `<a href="${b.u}" target="_blank" rel="noopener">${esc(b.t)}</a>` : esc(b.t)}</i>${b.e ? `, ${esc(b.e)}` : ''}.${d ? ` ${linea(d)}` : ''}</li>`; };
export const ejemploHtml = (e) => { const c = e.c(e.d); return rico(rellena(e.x, e.d, c)); };
export default async function (raiz, [, id]) {
  const l = LEC.get(id); if (!l) { raiz.innerHTML = '<div class="banda"><h1>Esa lección no existe</h1><p><a href="#/curriculo">Ver el currículo</a></p></div>'; return; }
  const c = await l.carga(), p = prog(id), f = (p.n = forma(c)), i = TODAS.indexOf(l), ejs = [c.ejemplo].flat(), lab = c.lab && LABS.get(c.lab[0]); document.title = l.t;
  const S = [['idea', 'Idea'], ['teoria', 'Teoría'], ['ejemplo', 'Ejemplo resuelto'], ...(lab ? [['lab', 'Laboratorio']] : []), ['ej', 'Ejercicios'], ...(c.falla ? [['falla', 'Diagnóstico']] : []), ['preg', 'Evaluación'], ['expl', 'Explícalo tú'], ['uso', 'Aplicación'], ['notas', 'Notas']];
  raiz.innerHTML = `<section class="banda campo cab-lec"><p class="miga"><a href="#/etapa/${l.etapa.n}">${esc(l.etapa.t)}</a> › ${esc(l.materia.t)}</p><h1>${esc(l.t)}</h1><div class="meta">${l.pre.length ? `<span>Antes: ${l.pre.map((q) => `${enlaceLec(q)}${dominada(q) ? ' ✓' : ''}`).join(', ')}</span>` : '<span>No necesita nada antes.</span>'}${l.libro.map((k) => `<span><a href="manual/#${k}">Capítulo ${k[1]}.${k[3]} en el libro 3D</a></span>`).join('')}</div><ul class="evid" id="evid"></ul></section>
<nav id="secs" aria-label="Apartados de la lección">${S.map(([k, t]) => `<a href="#/leccion/${id}/${k}" data-s="${k}">${t}</a>`).join('')}</nav>
<div class="lec${lab ? ' con-lab' : ''}"><div class="textos"><section id="s-idea" class="cuerpo idea">${rico(c.idea)}</section><section id="s-teoria" class="cuerpo"><h2>Teoría y derivaciones</h2>${rico(c.teoria).replace(/<h3>/g, '<h3>')}</section>
<section id="s-ejemplo" class="cuerpo"><h2>${ejs.length > 1 ? 'Ejemplos resueltos' : 'Ejemplo resuelto'}</h2>${ejs.map((e) => `<h3>${linea(e.t)}</h3>${ejemploHtml(e)}`).join('')}</section>
${lab ? '<section id="s-lab"><h2 class="lab-h2">Laboratorio</h2><div id="aqui"></div></section>' : ''}
<section id="s-ej"><h2>Ejercicios</h2><p class="chico">Cada intento trae números nuevos. Trabaja en papel, con unidades, y escribe aquí el resultado.</p>${c.ej.map((_, k) => `<div class="ejer" data-ej="${k}"></div>`).join('')}</section>
${c.falla ? `<section id="s-falla"><h2>Diagnóstico: ${linea(c.falla.t)}</h2><div class="cuerpo" id="diag"></div></section>` : ''}
<section id="s-preg"><h2>Evaluación conceptual</h2><p class="chico">Contesta toda la ronda y luego corrige. Para dominar la lección necesitas una ronda completa sin errores.</p><div id="ronda"></div></section>
<section id="s-expl"><h2>Explícalo con tus palabras</h2><p style="max-width:42em">${linea(c.explica.q)}</p><label class="oculto" for="expl">Tu explicación</label><textarea id="expl" placeholder="Como si se lo contaras a alguien sin formación técnica…">${esc(p.expl?.txt ?? '')}</textarea><p class="chico" id="cuenta"></p><div class="acc"><button type="button" class="pri" id="comprueba">Comprobar las ideas clave</button><button type="button" class="sec" id="copia">Copiar para mi mentor</button></div><div id="claves"></div></section>
<section id="s-uso" class="cuerpo"><h2>Aplicación en robots y máquinas reales</h2>${rico(c.uso)}<h3>Dónde profundizar</h3><ul>${c.ref.map(cita).join('')}</ul></section>
<section id="s-notas"><h2>Mis notas</h2><label class="oculto" for="nota">Notas de la lección</label><textarea id="nota" placeholder="Dudas, atajos, dibujos por hacer…">${esc(A.d.notas[id] ?? '')}</textarea></section>
<section><h2>Después de esta lección</h2><ul class="lista">${abre(id).map((x) => `<li class="fila-l">${enlaceLec(x.id)}${estTxt(x.id)}</li>`).join('') || '<li class="fila-l">Esta lección cierra una ruta. Elige otra en el <a href="#/mapa">mapa</a>.</li>'}</ul><div class="acc">${TODAS[i - 1] ? `<a class="sec" href="#/leccion/${TODAS[i - 1].id}">Anterior: ${esc(TODAS[i - 1].t)}</a>` : ''}${TODAS[i + 1] ? `<a class="sec" href="#/leccion/${TODAS[i + 1].id}">Siguiente: ${esc(TODAS[i + 1].t)}</a>` : ''}</div></section></div>${lab ? '<aside class="lateral" aria-label="Laboratorio"><div class="pega" id="lado"></div></aside>' : ''}</div>`;
  const evid = () => { $('#evid').innerHTML = evidencias(p, f).map((e) => `<li class="${e.ok ? 'si' : ''}"><b>${e.t}${e.ok ? ' ✓' : ''}</b>${e.ok ? 'Demostrado' : esc(e.f)}</li>`).join(''); };
  const listo = (tipo, extra) => { if (guarda(id, tipo, extra)) $('#evid').scrollIntoView({ block: 'center', behavior: 'smooth' }); evid(); }; evid();
  if (!p.ini) A.anota('abre', id); A.d.ultima = { id }; guarda(id);
  // ---- Laboratorio: al lado en pantallas anchas, dentro del texto en las demás ----
  let vivo = true, m = null, caja = null; const ancho = matchMedia('(min-width:1080px)'); const coloca = () => { if (!caja) return; (ancho.matches ? $('#lado') : $('#aqui')).append(caja); $('.lab-h2').hidden = ancho.matches; $('#s-lab').style.display = ancho.matches ? 'none' : ''; };
  if (lab) { caja = document.createElement('div'); caja.innerHTML = `<div class="fila-l" style="border:0;padding-top:0"><h3>${esc(lab.t)}</h3><a href="#/lab/${lab.id}?de=${id}">Abrir en grande</a></div><div class="aqui-lab"></div>`; coloca(); ancho.addEventListener('change', coloca);
    const pon = async () => { const L = await lab.carga(); if (!vivo) return; const { monta } = await import('../../visor/laboratorio.js'); if (!vivo) return; const e = (A.d.labs[lab.id] ??= {}); m = monta($('.aqui-lab', caja), L, { p: c.lab[1], guia: c.lab[2], oscuro: oscuro(), calidad: A.d.pref.calidad, compacto: true, hechos: e.retos ?? {}, alLograr: (k) => { (e.retos ??= {})[k] = true; A.anota('lab', lab.id, k); A.guarda(); } }); e.ult = Date.now(); A.guarda(); };
    const io = new IntersectionObserver((E) => { if (E.some((x) => x.isIntersecting)) { io.disconnect(); pon().catch((e) => { console.error(e); $('.aqui-lab', caja).innerHTML = '<p class="aviso">No pude cargar el laboratorio. Recarga la página para intentarlo de nuevo.</p>'; }); } }, { rootMargin: '300px' }); io.observe(caja); }
  // ---- Práctica ----
  $$('[data-ej]', raiz).forEach((h) => { const k = +h.dataset.ej; ejercicio(h, c.ej[k], { hecho: p.ej?.[k]?.ok ?? 0, al: ({ ok, visto }) => { const e = ((p.ej ??= {})[k] ??= { ok: 0, int: 0 }); e.int++; if (ok && !visto) { e.ok++; listo('ejercicio', k); } else guarda(id); } }); });
  if (c.falla) diagnostico($('#diag'), c.falla, { hecho: p.falla?.ok, al: ({ ok, int }) => { p.falla ??= { ok: 0, int: 0 }; p.falla.int = Math.max(p.falla.int, int); if (ok) p.falla.ok = 1; listo(ok ? 'diagnostico' : null); } });
  ronda($('#ronda'), c.preg, { al: (v) => { p.quiz ??= { mejor: 0, n: 0 }; p.quiz.n++; p.quiz.mejor = Math.max(p.quiz.mejor, v); listo('evaluacion', v); } });
  // ---- Explicación propia ----
  const tx = $('#expl'), cu = () => { const n = palabras(tx.value); $('#cuenta').textContent = n < PALABRAS ? `${n} de ${PALABRAS} palabras como mínimo.` : `${n} palabras. Ahora comprueba las ideas clave.`; }; let tmr = 0; cu();
  tx.addEventListener('input', () => { p.expl = { ...(p.expl ?? {}), txt: tx.value, t: Date.now() }; cu(); clearTimeout(tmr); tmr = setTimeout(() => { guarda(id); evid(); }, 500); });
  const claves = () => { $('#claves').innerHTML = `<h3 style="margin-top:20px">¿Tu explicación dice esto?</h3><p class="chico">Marca solo lo que de verdad está en tu texto. Si falta algo, complétalo antes.</p><ul class="claves">${c.explica.claves.map((k, j) => `<li><label><input type="checkbox" data-cl="${j}" ${p.expl?.claves?.includes(j) ? 'checked' : ''}><span>${linea(k)}</span></label></li>`).join('')}</ul>`; };
  if (p.expl?.claves?.length) claves(); $('#comprueba').onclick = () => { if (palabras(tx.value) < PALABRAS) { $('#cuenta').textContent = `Escribe al menos ${PALABRAS} palabras antes de ver las ideas clave. Llevas ${palabras(tx.value)}.`; tx.focus(); return; } claves(); };
  $('#claves').addEventListener('change', () => { p.expl.claves = $$('[data-cl]:checked', raiz).map((x) => +x.dataset.cl); listo('explicacion'); });
  $('#copia').onclick = async () => { const t = `Lección: ${l.t}\n${c.explica.q}\n\n${tx.value || '(sin explicación todavía)'}`; try { await navigator.clipboard.writeText(t); $('#cuenta').textContent = 'Copiado. Pégalo en el chat del curso para que tu mentor lo critique.'; } catch { tx.select(); $('#cuenta').textContent = 'No pude copiar solo. El texto quedó seleccionado: cópialo a mano.'; } };
  let tn = 0; $('#nota').addEventListener('input', (e) => { A.d.notas[id] = e.target.value; clearTimeout(tn); tn = setTimeout(() => A.guarda(), 500); });
  // ---- Apartado visible ----
  const sec = $$('section[id^="s-"]', raiz), io2 = new IntersectionObserver((E) => { for (const e of E) if (e.isIntersecting) { const k = e.target.id.slice(2); $$('#secs a').forEach((a) => (a.dataset.s === k ? (a.setAttribute('aria-current', 'true'), $('#secs').scrollTo({ left: a.offsetLeft - 60 })) : a.removeAttribute('aria-current'))); if (A.d.ultima?.id === id) A.d.ultima.s = k; } }, { rootMargin: '-25% 0px -65% 0px' }); sec.forEach((s) => io2.observe(s));
  return () => { vivo = false; clearTimeout(tmr); clearTimeout(tn); io2.disconnect(); ancho.removeEventListener('change', coloca); m?.destruye(); A.guarda(); };
}
export { formula, aviso };
