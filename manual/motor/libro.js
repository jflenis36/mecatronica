// BookEngine: navegación, páginas, solapas, glosario, progreso y evaluador. El contenido llega en cartuchos.
import { crearTaller } from './taller.js';
import { crearPizarra } from './pizarra.js';
import { GLOSARIO } from './glosario.js';
import { MODULOS, LABORATORIO } from '../cartuchos/indice.js';

const $ = (s) => document.querySelector(s), app = $('#app'), hoja = $('#hoja');
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const COLORES = ['#d35400', '#c89b3c', '#1f9d55', '#00a8ff', '#8e5bb5', '#e0322b', '#2f7f86', '#5b6b7a'];
let glosario = GLOSARIO;
// [[término]] o [[texto|término]] abre el glosario; **texto** va en negrita.
const rico = (t) => esc(t).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => `<button type="button" class="ter" data-ter="${b || a}">${a}</button>`).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

// ---- Progreso, solo en este navegador ----
const LLAVE = 'manual-mecatronica-v1'; let prog = {};
try { prog = JSON.parse(localStorage.getItem(LLAVE)) || {}; } catch { /* solo en memoria */ }
const guarda = () => { try { localStorage.setItem(LLAVE, JSON.stringify(prog)); } catch { /* solo en memoria */ } };
const pc = (id) => { const c = ((prog.caps ??= {})[id] ??= {}); c.temas ??= {}; c.preg ??= {}; c.retos ??= {}; c.paso ??= {}; return c; };
const cartuchos = {};
const avanceCap = (id) => { const c = prog.caps?.[id], k = prog.total?.[id]; if (!c || !k) return 0; const n = (o) => Object.values(o || {}).filter(Boolean).length; return Math.min(1, (n(c.temas) + n(c.preg) + n(c.retos)) / k); };
const avanceMod = (m) => m.caps.reduce((s, c) => s + (c.id ? avanceCap(c.id) : 0), 0) / m.caps.length;
const pct = (x) => Math.floor(x * 100 + 1e-6);
async function cargar(id) { if (cartuchos[id]) return cartuchos[id]; const cap = MODULOS.flatMap((m) => m.caps).find((c) => c.id === id && c.carga); if (!cap) return null; const c = (await cap.carga()).default; cartuchos[id] = c; glosario = { ...glosario, ...c.glosario }; (prog.total ??= {})[id] = c.temas.length + c.preguntas.length + c.retos.length; return c; }

// ---- Taller ----
let S = null, K = null;
try { S = crearTaller($('#vista'), $('#etiquetas')); $('#carga').hidden = true; } catch (e) { console.error(e); $('#carga small').textContent = 'Este navegador no pudo abrir la vista 3D. El texto, los ejercicios y la evaluación sí funcionan.'; app.classList.add('sin3d'); }
const PORTADA = { mira: [0, 0.4, 0.5], desde: [0.6, 17, 11.5], ancho: 0.78 }, ABIERTO = { mira: [0, 0.4, 0], desde: [0, 14, 13], ancho: 1.25 };
S?.vista(PORTADA);
document.fonts?.load('700 90px "Cormorant Garamond"').then(() => S?.pintaPortada()).catch(() => {});

// ---- Estado de navegación ----
let ruta = { v: 'portada' }, cap = null, esce = null; // esce: { dib(K, t), t, dur, anda, espera, auto }
let turno = 0;
const aHash = (r) => (r.v === 'tema' ? `${r.cap}-${r.tema}` : r.v === 'banco' ? `${r.cap}-banco` : r.v === 'modulo' ? `modulo-${r.n}` : r.v === 'indice' ? 'indice' : '');
function deHash(h) { if (h === 'indice') return { v: 'indice' }; let m = h.match(/^modulo-(\d+)$/); if (m && MODULOS[m[1] - 1]) return { v: 'modulo', n: +m[1] }; m = h.match(/^(m\d+c\d+)-([\w]+)$/); return m ? (m[2] === 'banco' ? { v: 'banco', cap: m[1] } : { v: 'tema', cap: m[1], tema: m[2] }) : null; }
const orden = (r) => (r.v === 'indice' ? 0 : r.v === 'modulo' ? r.n * 100 : r.v === 'tema' ? 100 * +r.cap[1] + 1 + (cap?.temas.findIndex((t) => t.id === r.tema) ?? 0) : r.v === 'banco' ? 100 * +r.cap[1] + 90 : -1);

async function ir(r) {
  const yo = ++turno; cierraNota(); if (r.cap) { try { cap = await cargar(r.cap); } catch (e) { console.error(e); cap = null; } if (yo !== turno) return; if (!cap || (r.v === 'tema' && !cap.temas.some((t) => t.id === r.tema))) r = { v: 'indice' }; }
  const antes = ruta, o1 = orden(antes); ruta = r; const o2 = orden(r), h = aHash(r); if (location.hash.slice(1) !== h) { propio = h; location.hash = h; }
  if (r.v === 'tema') { const t = tema(); r.paso = r.paso ?? Math.min(pc(cap.id).paso[t.id] ?? 0, t.pasos.length - 1); prog.ultima = { cap: cap.id, tema: t.id }; }
  if (r.v === 'banco') prog.ultima = { cap: cap.id, banco: 1 }; guarda();
  if (S) { esce = null; if (K) await S.surgir(false); if (yo !== turno) return; S.limpiar(); K = null; }
  if (r.v === 'portada') { app.dataset.modo = 'portada'; $('#consola').innerHTML = ''; S?.volar(PORTADA, 1.9); await S?.cerrar(); if (yo === turno) inicio(); return; }
  $('#inicio').hidden = true;
  if (S) { S.imprimir(r.v === 'tema' ? tema().n : r.v === 'banco' ? 'Banco' : '', r.v === 'indice' ? 'Índice maestro' : r.v === 'modulo' ? `Módulo ${r.n}` : cap.titulo); if (!S.abierto) { S.volar(ABIERTO, 2.4); await S.abrir(); } else { if (r.v !== 'tema' && r.v !== 'banco') S.volar(ABIERTO, 0.9); if (app.dataset.modo !== 'portada') pagina(o2 < o1); await S.hojear(Math.max(1, Math.min(5, Math.ceil(Math.abs(o2 - o1) / 40))), o2 < o1); } if (yo !== turno) return; }
  if (app.dataset.modo === 'portada') { app.dataset.modo = 'libro'; } pagina(o2 < o1); app.dataset.modo = r.v === 'banco' ? 'banco' : 'libro';
  if (r.v === 'tema') montaPaso(true); else if (r.v === 'banco') montaReto(true); else if (S) { S.vista(ABIERTO); }
}
let propio = null;
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h === propio) { propio = null; return; } propio = null; const r = deHash(h); if (r) ir(r); });
const tema = () => cap.temas.find((t) => t.id === ruta.tema);
const paso = () => tema().pasos[ruta.paso];

// ---- Escena del paso ----
async function monta(vista, dib, dur, surge) { if (!S) { esce = { dib, t: 0, dur, anda: false }; return; } S.limpiar(); K = crearPizarra(S); esce = { dib, t: 0, dur, anda: true, espera: 0 }; pinta3d(); surge ? S.volar(vista, 1.3) : S.volar(vista, 1); if (surge) await S.surgir(true); }
function pinta3d() { if (K && esce) K.cuadro((k) => esce.dib(k, esce.t)); const m = $('#tiempo'); if (m && document.activeElement !== m && esce) m.value = esce.t; }
function montaPaso(surge) { const p = paso(), t = tema(), c = pc(cap.id); c.paso[t.id] = ruta.paso; if (ruta.paso === t.pasos.length - 1) c.temas[t.id] = true; guarda(); monta(p.cam, p.dib, 5.5, surge); botonPlay(); }
const lectura = () => Math.max(6, (paso().x.join(' ').split(/\s+/).length + paso().eq.length * 9) / 3);
let recorrido = false;
function botonPlay() { const b = $('#play'); if (!b) return; const act = esce?.anda || (recorrido && esce?.espera > 0); b.textContent = act ? 'Pausa' : 'Reproducir'; b.setAttribute('aria-pressed', !!act); }
function cambiaPaso(d) {
  const t = tema(), i = ruta.paso + d, j = cap.temas.indexOf(t);
  if (i >= 0 && i < t.pasos.length) { ruta.paso = i; cierraNota(); pagina(d < 0, true); montaPaso(false); return; }
  if (i < 0) { if (j === 0) return ir({ v: 'modulo', n: cap.modulo }); const a = cap.temas[j - 1]; return ir({ v: 'tema', cap: cap.id, tema: a.id, paso: a.pasos.length - 1 }); }
  if (j === cap.temas.length - 1) { recorrido = false; return ir({ v: 'banco', cap: cap.id }); } return ir({ v: 'tema', cap: cap.id, tema: cap.temas[j + 1].id, paso: 0 });
}

// ---- Páginas ----
const barra = (x) => `<span class="barra" role="progressbar" aria-valuenow="${pct(x)}" aria-valuemin="0" aria-valuemax="100" aria-label="Avance"><i style="width:${pct(x)}%"></i></span><b class="pct">${pct(x)}%</b>`;
const solapa = (id, rot, cuerpo) => `<div class="solapa"><button type="button" class="tapa" data-rot="${rot}" aria-expanded="false" aria-controls="s-${id}"><span>${rot}</span></button><div class="bajo" id="s-${id}" inert>${cuerpo}</div></div>`;
const ecuaciones = (l) => `<ol class="ecs">${l.map(([a, b]) => `<li><code>${esc(a)}</code>${b ? `<span>${esc(b)}</span>` : ''}</li>`).join('')}</ol>`;
const PAG = {
  indice: () => `<h2>Índice maestro</h2><p>Treinta días, ocho módulos. Toca uno para pasar las hojas hasta él.</p><ol class="indice">${MODULOS.map((m) => `<li><button type="button" data-mod="${m.n}" style="--t:${COLORES[(m.n - 1) % 8]}"><i class="num">${m.n}</i><span><strong>${m.t}</strong><em>${m.d}</em></span><span class="av">${barra(avanceMod(m))}</span></button></li>`).join('')}</ol><p class="chico">El avance se guarda solo en este navegador. El libro admite módulos nuevos, como cinemática inversa o diseño de PCB.</p><button type="button" class="sec" id="cerrar">Cerrar el libro</button>`,
  modulo() {
    const m = MODULOS[ruta.n - 1];
    return `<p class="miga"><button type="button" data-ir="indice">Índice</button></p><h2>${m.n}. ${m.t}</h2><p>${m.d}</p><p class="av">${barra(avanceMod(m))}</p>${m.caps.map((c, i) => { const k = cartuchos[c.id]; return `<section class="cap"><h3>Capítulo ${i + 1}. ${c.t}</h3>${c.carga ? (k ? `<p>${k.meta}</p><p class="av">${barra(avanceCap(c.id))}</p><ol class="subs">${k.temas.map((t) => `<li><button type="button" data-tema="${t.id}" data-cap="${c.id}"><b>${t.n}</b> ${t.t}<span>${pc(c.id).temas[t.id] ? 'leído' : `${t.pasos.length} pasos`}</span></button></li>`).join('')}<li><button type="button" data-banco="${c.id}"><b>★</b> Banco de Pruebas<span>${Object.values(pc(c.id).retos).filter(Boolean).length}/3 retos</span></button></li></ol>` : '<p>Cargando…</p>') : '<p class="chico">Este capítulo todavía no está escrito.</p>'}</section>`; }).join('')}${m.n === 1 ? `<p class="chico">Mientras se escriben cables, momentos, centro de masa y fricción, puedes estudiarlos en el <a href="${LABORATORIO}" target="_blank" rel="noopener">Laboratorio de estática</a>.</p>` : ''}`;
  },
  tema() {
    const t = tema(), p = paso(), n = t.pasos.length, ult = ruta.paso === n - 1;
    return `<p class="miga"><button type="button" data-mod="${cap.modulo}">Módulo ${cap.modulo}</button><label><span class="oculto">Ir a otro tema</span><select id="saltar">${cap.temas.map((q) => `<option value="${q.id}" ${q === t ? 'selected' : ''}>${q.n} ${q.t}</option>`).join('')}<option value="banco">Banco de Pruebas</option></select></label></p>
<p class="pasos"><span>Paso ${ruta.paso + 1} de ${n}</span>${t.pasos.map((_, i) => `<i class="${i <= ruta.paso ? 'si' : ''}"></i>`).join('')}</p><h2>${p.t}</h2>${p.x.map((x) => `<p>${rico(x)}</p>`).join('')}
<label class="mueve" for="tiempo">${p.mueve || 'Recorre la animación'}<input type="range" id="tiempo" min="0" max="1" step="0.004" value="${esce?.t ?? 0}"></label>${ecuaciones(p.eq)}${p.ojo ? `<p class="aviso"><b>Error típico.</b> ${rico(p.ojo)}</p>` : ''}${p.uso ? `<p class="aviso util"><b>En el taller.</b> ${rico(p.uso)}</p>` : ''}
${ult ? `<section class="piensa"><h3>Piensa antes de mirar</h3><p>${t.solapa.q}</p>${solapa('t', 'Levantar solapa para ver la pista', `<p>${t.solapa.r}</p>`)}</section>` : ''}`;
  },
  banco() {
    const c = pc(cap.id), listas = cap.preguntas.filter((_, i) => c.preg[i]).length, faseB = listas === cap.preguntas.length, r = cap.retos[ruta.reto ?? 0], todo = cap.retos.every((q) => c.retos[q.id]);
    return `<p class="miga"><button type="button" data-mod="${cap.modulo}">Módulo ${cap.modulo}</button><span>Capítulo ${cap.capitulo}</span></p><h2>Banco de Pruebas</h2><section><h3>Fase A. Intuición teórica</h3>${cap.preguntas.map((q, i) => { const s = c.preg[i]; return `<div class="preg" data-p="${i}"><p><b>${i + 1}.</b> ${q.q}</p>${q.o.map((o, j) => `<button type="button" data-op="${j}" ${s ? 'disabled' : ''} class="${s && j === q.ok ? 'si' : ''}">${o}</button>`).join('')}<div class="dev" role="status">${s ? `<p><b class="v">Correcto.</b> ${q.si}</p>` : ''}</div></div>`; }).join('')}</section>
<section id="faseB"><h3>Fase B. Retos de ingeniería</h3>${faseB ? `<div class="niveles">${cap.retos.map((q, i) => `<button type="button" data-reto="${i}" aria-pressed="${q === r}">${q.nivel}${c.retos[q.id] ? '<small>superado</small>' : ''}</button>`).join('')}</div><h4>${r.t}</h4><p>${rico(r.texto(dato(r)))}</p><p><b>${r.pide}</b> Usa g = 9,81 m/s² si hace falta. Se acepta un error de 2 %.</p><div id="hueco"></div>${r.pistas.map((p, i) => solapa('p' + i, `Levantar solapa: pista ${i + 1}`, `<p>${p}</p>`)).join('')}<button type="button" class="sec" id="otros">Cambiar los datos</button>` : `<p>Se abre al responder bien las tres preguntas. Llevas ${listas} de 3.</p>`}</section>
${todo ? `<section><h3>Para aprobar el capítulo</h3><p><b>${cap.feynman}</b> Explícaselo a alguien sin formación técnica, con tus palabras.</p><textarea id="feyn" aria-label="Tu explicación">${esc(c.feyn || '')}</textarea><button type="button" class="pri" id="copiar">Copiar para mi mentor</button><p id="copiado" role="status" class="chico">Pégala en el hilo del curso. El capítulo se aprueba allí.</p></section>` : ''}`;
  },
};
function pagina(atras, mismo) {
  hoja.innerHTML = PAG[ruta.v]?.() ?? ''; hoja.scrollTop = 0; hoja.classList.remove('va', 'vuelve'); if (!mismo) { void hoja.offsetWidth; hoja.classList.add(atras ? 'vuelve' : 'va'); }
  $('#pestanas').innerHTML = `<button type="button" data-ir="indice" aria-label="Índice maestro" aria-current="${ruta.v === 'indice'}" style="--t:#1b2a4a">≡</button>${MODULOS.map((m) => { const act = ruta.n === m.n || (ruta.cap && cap?.modulo === m.n); return `<button type="button" data-mod="${m.n}" aria-label="Módulo ${m.n}: ${m.t}" aria-current="${!!act}" style="--t:${COLORES[(m.n - 1) % 8]}">${m.n}</button>`; }).join('')}`;
  const pie = $('#pie'); pie.hidden = ruta.v !== 'tema';
  if (ruta.v === 'tema') { const t = tema(), fin = ruta.paso === t.pasos.length - 1, j = cap.temas.indexOf(t); pie.innerHTML = `<button type="button" id="ant">Anterior</button><button type="button" id="play">Pausa</button><button type="button" id="sig" class="pri">${fin ? (j === cap.temas.length - 1 ? 'Ir al banco' : 'Otro tema') : 'Siguiente'}</button>`; }
  if (ruta.v === 'banco') consola(); else $('#consola').innerHTML = '';
  if (ruta.v === 'modulo') { const faltan = MODULOS[ruta.n - 1].caps.filter((c) => c.carga && !cartuchos[c.id]); if (faltan.length) Promise.all(faltan.map((c) => cargar(c.id))).then(() => ruta.v === 'modulo' && pagina(false, true)).catch(() => { hoja.querySelector('.cap p').textContent = 'No se pudo cargar el capítulo. Revisa tu conexión y vuelve a abrir el módulo.'; }); }
}

// ---- Evaluador ----
const est = {}; // por reto: { d, txt, v, r }
const er = (r) => (est[r.id] ??= { d: r.generar(Math.random), txt: {}, r: null });
const dato = (r) => er(r).d, retoAct = () => cap.retos[ruta.reto ?? 0], ancho = matchMedia('(min-width: 900px)');
const faseB = () => cap.preguntas.every((_, i) => pc(cap.id).preg[i]);
function consola() {
  const c = $('#consola'), h = $('#hueco'); c.innerHTML = ''; if (h) h.innerHTML = ''; if (!faseB()) { c.innerHTML = ancho.matches ? '<p class="cerrada">La consola se enciende al completar la Fase A.</p>' : ''; return; }
  const r = retoAct(), s = er(r), lugar = ancho.matches ? c : h;
  lugar.innerHTML = `<form class="tablero" id="tablero" novalidate><div class="campos">${r.campos.map(([k, n, u, op]) => `<label for="v-${k}">${n}${op ? `<select id="v-${k}" data-k="${k}"><option value="">Elige…</option>${op.map(([v, t]) => `<option value="${v}" ${s.txt[k] === v ? 'selected' : ''}>${t}</option>`).join('')}</select>` : `<span class="caja"><input id="v-${k}" data-k="${k}" type="text" autocomplete="off" value="${esc(s.txt[k] ?? '')}"><b>${u}</b></span>`}</label>`).join('')}</div><button class="probar">PROBAR SISTEMA</button><div id="veredicto" role="status">${veredicto(s)}</div></form>`;
}
const veredicto = (s) => (s.r ? (s.r.ok ? `<p class="bien"><b>Sistema aprobado.</b> ${s.r.texto}</p>` : `<p class="mal"><b>Falló: ${esc(s.r.principio)}.</b> ${esc(s.r.texto)}</p>`) : '');
function montaReto(surge) { const r = retoAct(), s = er(r); recorrido = false; monta(r.cam, (k, t) => r.dib(k, t, s.d, s.v ?? null, s.r), 4, surge); if (esce && !s.r) { esce.anda = false; esce.t = 0; } else if (esce) { esce.t = 1; esce.anda = false; pinta3d(); } }
const numero = (t) => { t = String(t ?? '').trim().replace(/\s/g, '').replace('−', '-'); if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); return t && Number.isFinite(+t) ? +t : NaN; };
function probar() {
  const r = retoAct(), s = er(r), v = {}; for (const [k, n, , op] of r.campos) { v[k] = op ? s.txt[k] : numero(s.txt[k]); if (op ? !v[k] : Number.isNaN(v[k])) { $('#veredicto').innerHTML = `<p class="mal"><b>Falta un valor.</b> ${op ? `Elige una opción en «${n}».` : `Escribe un número en «${n}», por ejemplo 125,5.`}</p>`; $('#v-' + k).focus(); return; } }
  s.v = v; s.r = r.evaluar(s.d, v); const c = pc(cap.id); if (s.r.ok) c.retos[r.id] = true; else c.fallos = (c.fallos || 0) + 1; guarda();
  if (K) { S.limpiar(); K = crearPizarra(S); } esce = { dib: (k, t) => r.dib(k, t, s.d, v, s.r), t: 0, dur: 4, anda: !!S }; $('#veredicto').innerHTML = '<p>Probando…</p>'; const yo = turno, fin = () => { if (yo !== turno || retoAct() !== r || !s.r) return; if (s.r.ok) { const y = hoja.scrollTop; pagina(false, true); hoja.scrollTop = y; } else { const q = $('#veredicto'); if (q) q.innerHTML = veredicto(s); } }; esce.alFin = fin; if (!S || S.quieto.matches) { esce.t = 1; esce.anda = false; pinta3d(); fin(); }
}

// ---- Glosario ----
let desde = null; const nota = $('#nota');
function abreNota(b) { const g = glosario[b.dataset.ter]; if (!g) return; desde = b; nota.innerHTML = `<button type="button" id="nota-x" aria-label="Cerrar nota">×</button><h3 id="nota-t">${esc(g.t)}</h3><svg viewBox="0 0 220 100" fill="none" aria-hidden="true">${g.d}</svg><p>${esc(g.s)}</p><p class="ana"><b>En el taller.</b> ${esc(g.a)}</p>`; nota.hidden = false; const q = b.getBoundingClientRect(), n = nota.getBoundingClientRect(); nota.style.left = `${Math.max(10, Math.min(innerWidth - n.width - 10, q.left - 20))}px`; nota.style.top = `${q.bottom + n.height + 12 < innerHeight ? q.bottom + 8 : Math.max(10, q.top - n.height - 8)}px`; $('#nota-x').focus({ preventScroll: true }); }
function cierraNota(foco) { if (nota.hidden) return; nota.hidden = true; if (foco) desde?.focus({ preventScroll: true }); }

// ---- Eventos ----
function inicio() { $('#inicio').hidden = false; const u = prog.ultima, b = $('#seguir'); b.hidden = !u; if (u) b.textContent = 'Continuar donde quedé'; }
function responder(b) { const d = b.closest('.preg'), i = +d.dataset.p, q = cap.preguntas[i], c = pc(cap.id); if (+b.dataset.op === q.ok) { c.preg[i] = true; guarda(); const y = hoja.scrollTop; pagina(false, true); hoja.scrollTop = y; if (faseB()) $('#faseB').scrollIntoView({ block: 'start', behavior: S?.quieto.matches ? 'auto' : 'smooth' }); } else { b.classList.add('no'); b.disabled = true; c.fallos = (c.fallos || 0) + 1; guarda(); d.querySelector('.dev').innerHTML = `<p><b class="r">No es eso.</b> ${q.no}</p><button type="button" class="sec" data-tema="${q.tema}" data-cap="${cap.id}">Repasar ${cap.temas.find((t) => t.id === q.tema).t}</button>`; } }
async function copiar() { const c = pc(cap.id), n = (o) => Object.values(o).filter(Boolean).length, t = `Manual · Módulo ${cap.modulo}, capítulo ${cap.capitulo}: ${cap.titulo}\nTemas leídos: ${n(c.temas)}/${cap.temas.length}. Preguntas: ${n(c.preg)}/3. Retos: ${n(c.retos)}/3. Intentos fallidos: ${c.fallos || 0}.\n\n${cap.feynman}\n${c.feyn || '(sin explicación todavía)'}`; try { await navigator.clipboard.writeText(t); $('#copiado').textContent = 'Copiado. Pégalo en el hilo del curso.'; } catch { $('#feyn').select(); $('#copiado').textContent = 'No pude copiar. El texto quedó seleccionado: cópialo a mano.'; } }
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('button'); if (!nota.hidden && !nota.contains(ev.target) && !b?.dataset.ter) cierraNota(); if (!b) return; const d = b.dataset;
  if (d.ter) abreNota(b);
  else if (b.id === 'nota-x') cierraNota(true);
  else if (b.id === 'abrir') ir({ v: 'indice' });
  else if (b.id === 'seguir') { const u = prog.ultima; ir(u.banco ? { v: 'banco', cap: u.cap } : { v: 'tema', cap: u.cap, tema: u.tema }); }
  else if (b.id === 'cerrar') ir({ v: 'portada' });
  else if (b.id === 'centrar') S?.centrar();
  else if (d.ir) ir({ v: d.ir });
  else if (d.mod) ir({ v: 'modulo', n: +d.mod });
  else if (d.tema) ir({ v: 'tema', cap: d.cap, tema: d.tema });
  else if (d.banco) ir({ v: 'banco', cap: d.banco });
  else if (b.id === 'ant') { recorrido = false; cambiaPaso(-1); }
  else if (b.id === 'sig') { recorrido = false; cambiaPaso(1); }
  else if (b.id === 'play') { if (!esce) return; if (esce.anda || (recorrido && esce.espera > 0)) { esce.anda = false; recorrido = false; } else if (esce.t < 1) { esce.anda = true; recorrido = true; } else { recorrido = true; cambiaPaso(1); } botonPlay(); }
  else if (b.classList.contains('tapa')) { const ab = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', ab); b.parentElement.classList.toggle('abierta', ab); b.nextElementSibling.inert = !ab; b.firstElementChild.textContent = ab ? 'Bajar la solapa' : b.dataset.rot; }
  else if (d.op) responder(b);
  else if (d.reto) { ruta.reto = +d.reto; const y = $('#faseB').offsetTop; pagina(false, true); hoja.scrollTop = y - 8; montaReto(true); }
  else if (b.id === 'otros') { const r = retoAct(); delete est[r.id]; const y = hoja.scrollTop; pagina(false, true); hoja.scrollTop = y; montaReto(false); }
  else if (b.id === 'copiar') copiar();
});
document.addEventListener('input', (ev) => { const e = ev.target; if (e.id === 'tiempo') { esce.anda = false; recorrido = false; esce.t = +e.value; pinta3d(); botonPlay(); } else if (e.id === 'feyn') { pc(cap.id).feyn = e.value; guarda(); } else if (e.id === 'saltar') ir(e.value === 'banco' ? { v: 'banco', cap: cap.id } : { v: 'tema', cap: cap.id, tema: e.value }); else if (e.dataset.k) er(retoAct()).txt[e.dataset.k] = e.value; });
document.addEventListener('submit', (ev) => { ev.preventDefault(); if (ev.target.id === 'tablero') { document.activeElement?.blur(); probar(); } });
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') cierraNota(true); if (ruta.v === 'tema' && !/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) { if (ev.key === 'ArrowRight') cambiaPaso(1); if (ev.key === 'ArrowLeft') cambiaPaso(-1); } });
hoja.addEventListener('scroll', () => cierraNota(), { passive: true });
ancho.addEventListener('change', () => ruta.v === 'banco' && consola());
if (S) { let q = null; S.dom.addEventListener('pointerdown', (e) => (q = [e.clientX, e.clientY])); S.dom.addEventListener('pointerup', (e) => { if (q && ruta.v === 'portada' && !$('#inicio').hidden && Math.hypot(e.clientX - q[0], e.clientY - q[1]) < 6 && S.toca(e)) ir({ v: 'indice' }); }); }

// ---- Reloj ----
let antes = performance.now();
function reloj(t) {
  const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
  if (esce?.anda) { esce.t = S.quieto.matches ? 1 : Math.min(1, esce.t + dt / esce.dur); if (esce.t === 1) { esce.anda = false; esce.espera = ruta.v === 'tema' ? lectura() : 0; esce.alFin?.(); botonPlay(); } pinta3d(); }
  else if (recorrido && esce?.espera > 0) { esce.espera -= dt; if (esce.espera <= 0) cambiaPaso(1); }
  S.cuadro(dt); requestAnimationFrame(reloj);
}
if (S) requestAnimationFrame(reloj);
const r0 = deHash(location.hash.slice(1)); r0 ? ir(r0) : inicio();
