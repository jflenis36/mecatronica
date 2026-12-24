// BookEngine: navegación, páginas, solapas, glosario, progreso y evaluador. El contenido llega en cartuchos.
import { crearTaller } from './taller.js';
import { crearPizarra } from './pizarra.js';
import { GLOSARIO } from './glosario.js';
import { portico, trole, pesa } from './piezas.js';
import { MODULOS, LABORATORIO } from '../cartuchos/indice.js';
import { Almacen } from '../../academia/nucleo/almacen.js';

const $ = (s) => document.querySelector(s), app = $('#app'), hoja = $('#hoja');
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const COLORES = ['#d35400', '#c89b3c', '#1f9d55', '#00a8ff', '#8e5bb5', '#e0322b', '#2f7f86', '#5b6b7a'];
let glosario = GLOSARIO;
// [[término]] o [[texto|término]] abre el glosario; **texto** va en negrita.
const rico = (t) => esc(t).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => `<button type="button" class="ter" data-ter="${b || a}">${a}</button>`).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

// ---- Progreso, solo en este navegador. Es el mismo almacén de la academia: respaldo, migración y exportación incluidos ----
let caja = null; try { caja = window.localStorage; caja.getItem('x'); } catch { caja = null; }
const A = new Almacen(caja), prog = A.d.libro;
const guarda = () => { A.refresca(); A.d.libro = prog; A.guarda(); avisa(); }; // la academia puede estar abierta en otra pestaña
const avisa = () => { const t = A.avisos.pop(), n = $('#aviso'); if (!t || !n) return; n.textContent = t; n.hidden = false; setTimeout(() => { n.hidden = true; }, 9000); };
avisa();
const pc = (id) => { const c = ((prog.caps ??= {})[id] ??= {}); c.temas ??= {}; c.preg ??= {}; c.retos ??= {}; c.paso ??= {}; return c; };
const cartuchos = {};
const avanceCap = (id) => { const c = prog.caps?.[id], k = prog.total?.[id]; if (!c || !k) return 0; const n = (o) => Object.values(o || {}).filter(Boolean).length; return Math.min(1, (n(c.temas) + n(c.preg) + n(c.retos)) / k); };
const avanceMod = (m) => m.caps.reduce((s, c) => s + (c.id ? avanceCap(c.id) : 0), 0) / m.caps.length;
const pct = (x) => Math.floor(x * 100 + 1e-6);
// Leer no es dominar: un capítulo queda demostrado con todas las preguntas, todos los retos y una explicación propia.
const LARGO = 120;
function dominio(k) { const c = prog.caps?.[k.id], n = (o) => Object.values(o || {}).filter(Boolean).length; if (!c || !(n(c.temas) + n(c.preg) + n(c.retos))) return 'Sin empezar.'; const f = []; if (n(c.temas) < k.temas.length) f.push(`leer ${k.temas.length - n(c.temas)} temas`); if (n(c.preg) < k.preguntas.length) f.push(`${k.preguntas.length - n(c.preg)} preguntas`); if (n(c.retos) < k.retos.length) f.push(`${k.retos.length - n(c.retos)} retos`); if ((c.feyn ?? '').trim().length < LARGO) f.push('tu explicación'); return f.length ? `Para demostrarlo falta: ${f.join(', ')}.` : 'Demostrado: preguntas, retos y explicación propia.'; }
// Lecciones de la academia que amplían cada capítulo. Si el libro se publica solo, simplemente no aparecen.
let amplia = {}; import('../../academia/contenido/curriculo.js').then(({ TODAS }) => { for (const l of TODAS) for (const c of l.libro ?? []) (amplia[c] ??= []).push(l); if (ruta.v === 'modulo' || ruta.v === 'indice') rehacer(); }).catch(() => {});
const masHondo = (id) => (amplia[id] ? `<p class="chico">Más a fondo en la academia: ${amplia[id].map((l) => `<a href="../#/leccion/${l.id}">${l.t}</a>`).join(', ')}.</p>` : '');
async function cargar(id) { if (cartuchos[id]) return cartuchos[id]; const cap = MODULOS.flatMap((m) => m.caps).find((c) => c.id === id && c.carga); if (!cap) return null; const c = (await cap.carga()).default; cartuchos[id] = c; glosario = { ...glosario, ...c.glosario }; (prog.total ??= {})[id] = c.temas.length + c.preguntas.length + c.retos.length; return c; }

// ---- Taller ----
let S = null, K = null;
try { S = crearTaller($('#vista'), $('#etiquetas'), $('#plano')); $('#carga').hidden = true; } catch (e) { console.error(e); $('#carga small').textContent = 'Este navegador no pudo abrir la vista 3D. El texto, los ejercicios y la evaluación sí funcionan.'; app.classList.add('sin3d'); }
const PORTADA = { mira: [0, 0.4, 0.5], desde: [0.6, 17, 11.5], ancho: 0.78 };
const MUESTRA = { mira: [0, 2, 0], desde: [4, 6, 13] };
let foco = 'pagina'; // 'pagina' o 'maqueta': qué mira la cámara
S?.vista(PORTADA);
document.fonts?.load('700 90px "Cormorant Garamond"').then(() => S?.pintaPortada()).catch(() => {});

// ---- Estado de navegación ----
let ruta = { v: 'portada' }, cap = null, esce = null; // esce: { dib(K, t), t, dur, anda, espera, auto }
let turno = 0, cara = 0, caras = 1; // hoja visible y cuántas tiene la página actual
const aHash = (r) => (r.v === 'tema' ? `${r.cap}-${r.tema}` : r.v === 'banco' ? `${r.cap}-banco` : r.v === 'modulo' ? `modulo-${r.n}` : r.v === 'indice' ? 'indice' : '');
function deHash(h) { if (h === 'indice') return { v: 'indice' }; let m = h.match(/^modulo-(\d+)$/); if (m && MODULOS[m[1] - 1]) return { v: 'modulo', n: +m[1] }; m = h.match(/^(m\d+c\d+)-([\w]+)$/); return m ? (m[2] === 'banco' ? { v: 'banco', cap: m[1] } : { v: 'tema', cap: m[1], tema: m[2] }) : null; }
const lugarCap = (id) => { const [, m, c] = id.match(/^m(\d+)c(\d+)$/); return 1000 * m + 20 * c; };
const orden = (r) => (r.v === 'indice' ? 0 : r.v === 'modulo' ? r.n * 1000 : r.v === 'tema' ? lugarCap(r.cap) - 19 + (cap?.temas.findIndex((t) => t.id === r.tema) ?? 0) : r.v === 'banco' ? lugarCap(r.cap) : -1);

async function ir(r) {
  const yo = ++turno; cierraNota(); if (r.cap) { try { cap = await cargar(r.cap); } catch (e) { console.error(e); cap = null; } if (yo !== turno) return; if (!cap || (r.v === 'tema' && !cap.temas.some((t) => t.id === r.tema))) r = { v: 'indice' }; }
  const antes = ruta, o1 = orden(antes); ruta = r; const o2 = orden(r), atras = o2 < o1, h = aHash(r); if (location.hash.slice(1) !== h) { propio = h; location.hash = h; }
  if (r.v === 'tema') { const t = tema(); r.paso = r.paso ?? Math.min(pc(cap.id).paso[t.id] ?? 0, t.pasos.length - 1); prog.ultima = { cap: cap.id, tema: t.id }; } else foco = 'pagina';
  if (r.v === 'banco') prog.ultima = { cap: cap.id, banco: 1 }; guarda(); app.dataset.modo = r.v === 'portada' ? 'portada' : 'libro'; mando();
  if (S) { esce = null; if (K) await S.surgir(false); if (yo !== turno) return; S.limpiar(); K = null; } escAct = '';
  if (r.v === 'portada') { S?.mostrarPagina(false); S?.volar(PORTADA, 1.9); await S?.cerrar(); if (yo === turno) inicio(); return; }
  $('#inicio').hidden = true; const ini = r.fin ? -1 : 0;
  if (S) {
    S.imprimir(r.v === 'tema' ? tema().n : r.v === 'banco' ? 'Banco' : '', '');
    if (!S.abierto) { S.volar(S.lectura, 2.4); await S.abrir(); }
    else { if (foco === 'pagina') S.volar(S.lectura, 0.9); if (atras) pagina(ini); await S.hojear(Math.max(1, Math.min(5, Math.ceil(Math.abs(o2 - o1) / 400))), atras); }
    if (yo !== turno) return; S.mostrarPagina(true);
  }
  pagina(ini);
  if (r.v === 'tema') montaPaso(true); else if (r.v === 'banco') sincroniza(true); else monta(MUESTRA, (k, t) => { const x = -1.8 + 3.6 * t; k.objeto('p', [0, 0, 0], portico()); k.objeto('t', [x, 0, 4], trole); k.cable('c', [x, 0, 3.7], [x, 0, 2.3]); k.objeto('q', [x, 0, 2.4], pesa(1.2)); }, 6, true);
}
let propio = null;
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h === propio) { propio = null; return; } propio = null; const r = deHash(h); if (r) ir(r); });
const tema = () => cap.temas.find((t) => t.id === ruta.tema);
const paso = () => tema().pasos[ruta.paso];

// ---- Escena del paso ----
let vistaAct = null, escAct = ''; // vista y clave de lo que hay ahora sobre la página derecha
async function monta(vista, dib, dur, surge) { vistaAct = vista; if (!S) { esce = { dib, t: 0, dur, anda: false }; return; } S.limpiar(); K = crearPizarra(S); S.girar(foco === 'pagina' ? vista : null, 0); esce = { dib, t: 0, dur, anda: true, espera: 0 }; pinta3d(); if (foco === 'maqueta') S.volar(S.maqueta(vista), 1.1); if (surge) await S.surgir(true); }
function pinta3d() { if (K && esce) K.cuadro((k) => esce.dib(k, esce.t)); if (esce) for (const m of document.querySelectorAll('.tiempo')) if (document.activeElement !== m || esce.anda) m.value = esce.t; }
function montaPaso(surge) { const p = paso(), t = tema(), c = pc(cap.id); c.paso[t.id] = ruta.paso; if (ruta.paso === t.pasos.length - 1) c.temas[t.id] = true; guarda(); monta(p.cam, p.dib, 5.5, surge); mando(); botonPlay(); }
// Segundos de lectura por hoja en el recorrido automático. Mirando la maqueta, la pausa es corta.
const lectura = () => (foco === 'maqueta' ? 2.5 : Math.max(5, (paso().x.join(' ').split(/\s+/).length + paso().eq.length * 9) / 3 / caras));
let recorrido = false;
function botonPlay() { const act = esce?.anda || (recorrido && esce?.espera > 0); for (const b of document.querySelectorAll('.play')) { b.textContent = act ? '❚❚ Pausa' : '▶ Play'; b.setAttribute('aria-pressed', !!act); } }
function cambiaPaso(d) {
  const t = tema(), i = ruta.paso + d, j = cap.temas.indexOf(t);
  if (i >= 0 && i < t.pasos.length) { ruta.paso = i; cierraNota(); pasa(d < 0, () => pagina(d < 0 ? -1 : 0)); montaPaso(false); return; }
  if (i < 0) { if (j === 0) return ir({ v: 'modulo', n: cap.modulo }); const a = cap.temas[j - 1]; return ir({ v: 'tema', cap: cap.id, tema: a.id, paso: a.pasos.length - 1, fin: true }); }
  if (j === cap.temas.length - 1) { recorrido = false; return ir({ v: 'banco', cap: cap.id }); } return ir({ v: 'tema', cap: cap.id, tema: cap.temas[j + 1].id, paso: 0 });
}

// Pasa una hoja del lado izquierdo; si ya hay una en el aire, cambia el contenido sin esperar.
let enAire = 0;
async function pasa(atras, cambia) { const yo = ++enAire; if (!S || foco === 'maqueta' || atras) cambia(); if (!S || foco === 'maqueta') return; const t = turno; await S.pasarHoja(atras); if (!atras && yo === enAire && t === turno) cambia(); }
// Siguiente y Anterior recorren primero las hojas del paso y luego los pasos.
function avanza(d) { const n = cara + d; if (n >= 0 && n < caras) { cierraNota(); cara = n; pasa(d < 0, () => muestraCara(n)); } else if (ruta.v === 'tema') cambiaPaso(d); }
// En el banco, cada hoja manda su propia escena: la pregunta que se lee o el reto con sus datos actuales.
function sincroniza(surge = false) {
  if (ruta.v !== 'banco' || !hoja.children[cara]) return; const p = hoja.children[cara].querySelector('.preg');
  if (p || !faseB()) { const i = +(p?.dataset.p ?? cap.preguntas.length - 1), q = cap.preguntas[i], ok = !!pc(cap.id).preg[i], k = `${cap.id} p${i} ${ok}`; if (k === escAct && !surge) return; escAct = k; S?.imprimir(`Pregunta ${i + 1}`, ''); monta(q.esc.cam, (K, t) => q.esc.dib(K, t, ok), 4, surge); }
  else { const r = retoAct(), k = `${cap.id} ${r.id} ${JSON.stringify(er(r).d)}`; if (k === escAct && !surge) return; escAct = k; S?.imprimir(`Reto ${r.nivel.toLowerCase()}`, ''); montaReto(surge); }
  mando();
}
function mirar(que) { foco = que; if (!S) return; const c = vistaAct; S.girar(que === 'pagina' ? c : null); if (que === 'pagina') S.volar(S.lectura, 1); else { S.volar(S.maqueta(c), 1); if (S.estrecho() && ruta.v === 'tema' && esce) { esce.t = 0; esce.anda = true; } } mando(); botonPlay(); }
// Controles flotantes: solo hacen falta cuando la cámara deja la página.
function mando(ver) {
  const m = $('#mando'); if (!S || ruta.v === 'portada') { m.innerHTML = ''; return; } const cerca = foco === 'maqueta', con = ruta.v === 'tema' || ruta.v === 'banco'; m.classList.toggle('cerca', cerca);
  const volver = '<button type="button" data-mira="pagina">Leer página</button><button type="button" id="centrar">Centrar vista</button>';
  if (!cerca) m.innerHTML = `${con ? '<button type="button" data-mira="maqueta">Ver maqueta</button>' : ''}<button type="button" id="centrar">Centrar vista</button>`;
  else if (ruta.v === 'tema') { const p = paso(); m.innerHTML = `<p><b>${p.t}</b> <span>Paso ${ruta.paso + 1} de ${tema().pasos.length}</span></p><code>${esc(p.eq[0][0])}</code><input type="range" class="tiempo" min="0" max="1" step="0.004" value="${esce?.t ?? 0}" aria-label="${p.mueve || 'Recorre la animación'}"><div class="fila">${botones(true)}</div><div class="fila">${volver}</div>`; }
  else m.innerHTML = `<div role="status">${ver ?? ''}</div><div class="fila">${volver}</div>`;
}
function botones(pasos) { const t = tema(), fin = ruta.paso === t.pasos.length - 1 && (pasos || cara === caras - 1), j = cap.temas.indexOf(t), d = pasos ? 'data-paso' : 'data-av'; return `<button type="button" ${d}="-1">Anterior</button><button type="button" class="play">▶ Play</button><button type="button" ${d}="1" class="pri">${fin ? (j === cap.temas.length - 1 ? 'Ir al banco' : 'Otro tema') : 'Siguiente'}</button>`; }

// ---- Páginas ----
const barra = (x) => `<span class="barra" role="progressbar" aria-valuenow="${pct(x)}" aria-valuemin="0" aria-valuemax="100" aria-label="Avance"><i style="width:${pct(x)}%"></i></span><b class="pct">${pct(x)}%</b>`;
const solapa = (id, rot, cuerpo) => `<div class="solapa"><button type="button" class="tapa" data-rot="${rot}" aria-expanded="false" aria-controls="s-${id}"><span>${rot}</span></button><div class="bajo" id="s-${id}" inert>${cuerpo}</div></div>`;
const ecuaciones = (l) => `<ol class="ecs">${l.map(([a, b]) => `<li><code>${esc(a)}</code>${b ? `<span>${esc(b)}</span>` : ''}</li>`).join('')}</ol>`;
const PAG = {
  indice: () => `<h2>Índice maestro</h2><p>Treinta días, ocho módulos. Toca uno para pasar las hojas hasta él.</p><ol class="indice">${MODULOS.map((m) => `<li><button type="button" data-mod="${m.n}" style="--t:${COLORES[(m.n - 1) % 8]}"><i class="num">${m.n}</i><span><strong>${m.t}</strong><em>${m.d}</em></span><span class="av">${barra(avanceMod(m))}</span></button></li>`).join('')}</ol><p class="chico">El avance se guarda solo en este navegador, junto con el de la <a href="../">academia</a>, donde cada capítulo sigue con lecciones, laboratorios y proyectos.</p><button type="button" class="sec" id="cerrar">Cerrar el libro</button>`,
  modulo() {
    const m = MODULOS[ruta.n - 1];
    return `<div class="cab"><p class="miga"><button type="button" data-ir="indice">Índice</button></p></div><h2>${m.n}. ${m.t}</h2><p>${m.d}</p><p class="av">${barra(avanceMod(m))}</p>${m.caps.map((c, i) => { const k = cartuchos[c.id]; return `<section class="cap"><h3>Capítulo ${i + 1}. ${c.t}</h3>${c.carga ? (k ? `<p>${k.meta}</p><p class="av">${barra(avanceCap(c.id))}</p><p class="chico">${dominio(k)}</p><ol class="subs">${k.temas.map((t) => `<li><button type="button" data-tema="${t.id}" data-cap="${c.id}"><b>${t.n}</b> ${t.t}<span>${pc(c.id).temas[t.id] ? 'leído' : `${t.pasos.length} pasos`}</span></button></li>`).join('')}<li><button type="button" data-banco="${c.id}"><b>★</b> Banco de Pruebas<span>${Object.values(pc(c.id).retos).filter(Boolean).length}/3 retos</span></button></li></ol>${masHondo(c.id)}` : fallidos.has(c.id) ? '<p>No se pudo cargar el capítulo. Revisa tu conexión y recarga la página.</p>' : '<p>Cargando…</p>') : '<p class="chico">Este capítulo todavía no está escrito.</p>'}</section>`; }).join('')}${m.n === 1 ? `<p class="chico">Para practicar más con parámetros libres, abre el <a href="${LABORATORIO}" target="_blank" rel="noopener">Laboratorio de estática</a>.</p>` : ''}`;
  },
  tema() {
    const t = tema(), p = paso(), n = t.pasos.length, ult = ruta.paso === n - 1;
    return `<div class="cab"><p class="miga"><button type="button" data-mod="${cap.modulo}">Módulo ${cap.modulo}</button><label><span class="oculto">Ir a otro tema</span><select id="saltar">${cap.temas.map((q) => `<option value="${q.id}" ${q === t ? 'selected' : ''}>${q.n} ${q.t}</option>`).join('')}<option value="banco">Banco de Pruebas</option></select></label></p>
<p class="pasos"><span>Paso ${ruta.paso + 1} de ${n}</span>${t.pasos.map((_, i) => `<i class="${i <= ruta.paso ? 'si' : ''}"></i>`).join('')}<span class="hojas"></span></p></div><h2>${p.t}</h2>${p.x.map((x) => `<p>${rico(x)}</p>`).join('')}
${ecuaciones(p.eq)}${p.ojo ? `<p class="aviso"><b>Error típico.</b> ${rico(p.ojo)}</p>` : ''}${p.uso ? `<p class="aviso util"><b>En el taller.</b> ${rico(p.uso)}</p>` : ''}
${ult ? `<section class="piensa"><h3>Piensa antes de mirar</h3><p>${t.solapa.q}</p>${solapa('t', 'Levantar solapa para ver la pista', `<p>${t.solapa.r}</p>`)}</section>` : ''}`;
  },
  banco() {
    const c = pc(cap.id), listas = cap.preguntas.filter((_, i) => c.preg[i]).length, faseB = listas === cap.preguntas.length, r = cap.retos[ruta.reto ?? 0], todo = cap.retos.every((q) => c.retos[q.id]);
    return `<div class="cab"><p class="miga"><button type="button" data-mod="${cap.modulo}">Módulo ${cap.modulo}</button><span>Capítulo ${cap.capitulo} · <b>Banco de Pruebas</b></span></p></div><section>${cap.preguntas.map((q, i) => { const s = c.preg[i]; return `<div class="preg salto" data-p="${i}"><h3>Fase A. Pregunta ${i + 1} de ${cap.preguntas.length}</h3><p>${q.q}</p>${q.o.map((o, j) => `<button type="button" data-op="${j}" ${s || errores[cap.id + i]?.has(j) ? 'disabled' : ''} class="${s && j === q.ok ? 'si' : errores[cap.id + i]?.has(j) ? 'no' : ''}">${o}</button>`).join('')}<div class="dev" role="status">${s ? `<p><b class="v">Correcto.</b> ${q.si}</p>` : errores[cap.id + i] ? `<p><b class="r">No es eso.</b> ${q.no}</p><button type="button" class="sec" data-tema="${q.tema}" data-cap="${cap.id}">Repasar ${cap.temas.find((t) => t.id === q.tema).t}</button>` : ''}</div></div>`; }).join('')}</section>
<section id="faseB" class="salto"><h3>Fase B. Retos de ingeniería</h3>${faseB ? `<div class="niveles">${cap.retos.map((q, i) => `<button type="button" data-reto="${i}" aria-pressed="${q === r}">${q.nivel}${c.retos[q.id] ? '<small>superado</small>' : ''}</button>`).join('')}</div><h4>${r.t}</h4><p>${rico(r.texto(dato(r)))}</p><p><b>${r.pide}</b> ${/\bkg\b/.test(r.texto(dato(r))) ? 'Usa g = 9,81 m/s². ' : ''}Se acepta un error de 2 %.</p>${tablero(r)}${r.pistas.map((p, i) => solapa('p' + i, `Levantar solapa: pista ${i + 1}`, `<p>${p}</p>`)).join('')}<button type="button" class="sec" id="otros">Cambiar los datos</button>` : `<p>Se abre al responder bien las tres preguntas. Llevas ${listas} de 3.</p>`}</section>
${todo ? `<section><h3>Para aprobar el capítulo</h3><p><b>${cap.feynman}</b> Explícaselo a alguien sin formación técnica, con tus palabras.</p><textarea id="feyn" aria-label="Tu explicación">${esc(c.feyn || '')}</textarea><button type="button" class="pri" id="copiar">Copiar para mi mentor</button><p id="copiado" role="status" class="chico">Pégala en el hilo del curso. El capítulo se aprueba allí.</p>${masHondo(cap.id)}</section>` : ''}`;
  },
};
// Reparte el contenido en hojas que caben en la página izquierda. Las listas y secciones se pueden partir; lo demás pasa entero.
const PARTE = new Set(['SECTION', 'OL', 'FORM']), TIT = /^H[2-4]$/;
function repartir(html) {
  const m = $('#medir'), cont = m.querySelector('.hoja'); m.querySelector('.cabeza').innerHTML = ''; cont.innerHTML = ''; const src = document.createElement('div'); src.innerHTML = html; const cab = src.querySelector('.cab'); if (cab) { cab.remove(); m.querySelector('.cabeza').append(cab.cloneNode(true)); }
  const tope = cont.clientHeight - parseFloat(getComputedStyle(cont).paddingTop) - parseFloat(getComputedStyle(cont).paddingBottom) - 4, lista = []; let act;
  const nueva = () => { act = document.createElement('div'); act.className = 'cara'; cont.replaceChildren(act); lista.push(act); }; nueva();
  const lugar = (cadena) => cadena.reduce((d, c) => { let u = d.lastElementChild; if (!u || u.de !== c) { u = c.cloneNode(false); u.de = c; d.append(u); } return u; }, act), poda = () => act.querySelectorAll('section:empty,ol:empty,form:empty').forEach((x) => x.remove());
  // Un párrafo largo se corta entre frases para llenar la hoja, sin partir negritas ni botones.
  const parteP = (n, cadena) => { const f = n.innerHTML.split(/(?<=[.?:;])\s+/), a = n.cloneNode(false), d = lugar(cadena); let ok = 0; d.append(a); for (let i = 1; i < f.length; i++) { const t = f.slice(0, i).join(' '); if ((t.match(/<(b|button)\b/g) || []).length !== (t.match(/<\/(b|button)>/g) || []).length) continue; a.innerHTML = t; if (act.offsetHeight > tope) break; ok = i; } if (!ok) { a.remove(); return n; } a.innerHTML = f.slice(0, ok).join(' '); const r = n.cloneNode(false); r.innerHTML = f.slice(ok).join(' '); return r; };
  const mete = (n, cadena) => {
    if (n.classList.contains('salto') && act.querySelector('p,button')) nueva(); // empieza en hoja propia
    lugar(cadena).append(n); if (act.offsetHeight <= tope) return; n.remove();
    if (PARTE.has(n.tagName)) { for (const h of [...n.children]) mete(h, [...cadena, n]); return; }
    if (n.tagName === 'P' && !n.className) n = parteP(n, cadena);
    const u = lugar(cadena).lastElementChild, lleva = u && TIT.test(u.tagName) ? u : null; lleva?.remove(); poda(); if (act.childElementCount) nueva(); const d = lugar(cadena); if (lleva) d.append(lleva); d.append(n);
    if (act.offsetHeight > tope && n.tagName === 'DIV' && !/solapa|tablero/.test(n.className)) { n.remove(); for (const h of [...n.children]) mete(h, [...cadena, n]); }
  };
  for (const n of [...src.children]) mete(n, []); return { cab: cab?.outerHTML ?? '', lista };
}
function muestraCara(n) {
  cara = Math.max(0, Math.min(caras - 1, n)); [...hoja.children].forEach((c, i) => (c.hidden = i !== cara)); const h = $('#cabeza .hojas'); if (h) h.textContent = caras > 1 ? `Hoja ${cara + 1} de ${caras}` : '';
  const pie = $('#pie'); pie.innerHTML = ruta.v === 'tema' ? `<label class="mueve">${paso().mueve || 'Recorre la animación'}<input type="range" class="tiempo" min="0" max="1" step="0.004" value="${esce?.t ?? 0}"></label><div class="fila">${botones()}</div>` : caras > 1 ? `<div class="fila"><button type="button" data-av="-1" ${cara ? '' : 'disabled'}>Anterior</button><span>Hoja ${cara + 1} de ${caras}</span><button type="button" data-av="1" class="pri" ${cara < caras - 1 ? '' : 'disabled'}>Siguiente</button></div>` : ''; botonPlay(); sincroniza();
}
const caraDe = (sel) => Math.max(0, [...hoja.children].findIndex((c) => c.querySelector(sel)));
// n: número de hoja, -1 para la última, o un selector que debe quedar a la vista.
function pagina(n = cara) {
  if (!PAG[ruta.v]) return; medir(); $('#medir').dataset.pie = ruta.v === 'tema' ? 2 : 1; const { cab, lista } = repartir(PAG[ruta.v]()); $('#cabeza').innerHTML = cab; hoja.replaceChildren(...lista); caras = lista.length; muestraCara(typeof n === 'string' ? caraDe(n) : n < 0 ? caras - 1 : n);
  $('#pestanas').innerHTML = `<button type="button" data-ir="indice" aria-label="Índice maestro" aria-current="${ruta.v === 'indice'}" style="--t:#1b2a4a">≡</button>${MODULOS.map((m) => { const act = ruta.n === m.n || (ruta.cap && cap?.modulo === m.n); return `<button type="button" data-mod="${m.n}" aria-label="Módulo ${m.n}: ${m.t}" aria-current="${!!act}" style="--t:${COLORES[(m.n - 1) % 8]}">${m.n}</button>`; }).join('')}`;
  if (ruta.v === 'modulo') { const faltan = MODULOS[ruta.n - 1].caps.filter((c) => c.carga && !cartuchos[c.id] && !fallidos.has(c.id)); if (faltan.length) Promise.all(faltan.map((c) => cargar(c.id).catch(() => fallidos.add(c.id)))).then(() => ruta.v === 'modulo' && pagina()); }
}
const fallidos = new Set(), errores = {};
function medir() { const t = S ? S.medirPagina() : { ancho: Math.min(innerWidth, 560), alto: innerHeight }; app.style.setProperty('--pw', `${t.ancho}px`); app.style.setProperty('--ph', `${t.alto}px`); app.classList.toggle('chica', t.ancho < 440); return t; }
let pend = false; const escribiendo = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && document.activeElement.type !== 'range';
const rehacer = () => { if (escribiendo()) { pend = true; return; } pend = false; if (ruta.v !== 'portada') pagina(); };
if (S) S.alCambiarTamano = () => queueMicrotask(rehacer);
document.fonts?.ready.then(rehacer);
document.addEventListener('focusout', () => setTimeout(() => { scrollTo(0, 0); if (pend) rehacer(); }, 60));

// ---- Evaluador ----
const est = {}; // por reto: { d, txt, v, r }
const er = (r) => (est[r.id] ??= { d: r.generar(Math.random), txt: {}, r: null });
const dato = (r) => er(r).d, retoAct = () => cap.retos[ruta.reto ?? 0];
const faseB = () => cap.preguntas.every((_, i) => pc(cap.id).preg[i]);
const tablero = (r) => { const s = er(r); return `<div class="tablero"><div class="campos">${r.campos.map(([k, n, u, op]) => `<label for="v-${k}">${n}${op ? `<select id="v-${k}" data-k="${k}"><option value="">Elige…</option>${op.map(([v, t]) => `<option value="${v}" ${s.txt[k] === v ? 'selected' : ''}>${t}</option>`).join('')}</select>` : `<span class="caja"><input id="v-${k}" data-k="${k}" type="text" autocomplete="off" enterkeyhint="done" value="${esc(s.txt[k] ?? '')}"><b>${u}</b></span>`}</label>`).join('')}</div><button type="button" class="probar">PROBAR SISTEMA</button><div id="veredicto" role="status">${veredicto(s)}</div></div>`; };
const veredicto = (s) => (s.r ? (s.r.ok ? `<p class="bien"><b>Sistema aprobado.</b> ${s.r.texto}${cap.retos.every((q) => pc(cap.id).retos[q.id]) ? ' Falta tu explicación, en la última hoja.' : ''}</p>` : `<p class="mal"><b>Falló: ${esc(s.r.principio)}.</b> ${esc(s.r.texto)}</p>`) : '');
function montaReto(surge) { const r = retoAct(), s = er(r); recorrido = false; monta(r.cam, (k, t) => r.dib(k, t, s.d, s.v ?? null, s.r), 4, surge); if (esce && !s.r) { esce.anda = false; esce.t = 0; } else if (esce) { esce.t = 1; esce.anda = false; pinta3d(); } }
const numero = (t) => { t = String(t ?? '').trim().replace(/\s/g, '').replace('−', '-'); if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); return t && Number.isFinite(+t) ? +t : NaN; };
function probar() {
  const r = retoAct(), s = er(r), v = {}; for (const [k, n, , op] of r.campos) { v[k] = op ? s.txt[k] : numero(s.txt[k]); if (op ? !v[k] : Number.isNaN(v[k])) { $('#veredicto').innerHTML = `<p class="mal"><b>Falta un valor.</b> ${op ? `Elige una opción en «${n}».` : `Escribe un número en «${n}», por ejemplo 125,5.`}</p>`; $('#v-' + k).focus({ preventScroll: true }); return; } }
  s.v = v; s.r = r.evaluar(s.d, v); const c = pc(cap.id); if (s.r.ok) c.retos[r.id] = true; else c.fallos = (c.fallos || 0) + 1; guarda();
  if (K) { S.limpiar(); K = crearPizarra(S); } esce = { dib: (k, t) => r.dib(k, t, s.d, v, s.r), t: 0, dur: 4, anda: !!S }; if (S?.estrecho()) mirar('maqueta'); else mando(); $('#veredicto').innerHTML = '<p>Probando…</p>'; const yo = turno, fin = () => { if (yo !== turno || retoAct() !== r || !s.r) return; pagina('#veredicto'); if (foco === 'maqueta') mando(veredicto(s)); }; esce.alFin = fin; if (!S || S.quieto.matches) { esce.t = 1; esce.anda = false; pinta3d(); fin(); }
}

// ---- Glosario ----
let desde = null; const nota = $('#nota');
function abreNota(b) { const g = glosario[b.dataset.ter]; if (!g) return; desde = b; nota.innerHTML = `<button type="button" id="nota-x" aria-label="Cerrar nota">×</button><h3 id="nota-t">${esc(g.t)}</h3><svg viewBox="0 0 220 100" fill="none" aria-hidden="true">${g.d}</svg><p>${esc(g.s)}</p><p class="ana"><b>En el taller.</b> ${esc(g.a)}</p>`; nota.hidden = false; const q = b.getBoundingClientRect(), n = nota.getBoundingClientRect(); nota.style.left = `${Math.max(10, Math.min(innerWidth - n.width - 10, q.left - 20))}px`; nota.style.top = `${q.bottom + n.height + 12 < innerHeight ? q.bottom + 8 : Math.max(10, q.top - n.height - 8)}px`; $('#nota-x').focus({ preventScroll: true }); }
function cierraNota(foco) { if (nota.hidden) return; nota.hidden = true; if (foco) desde?.focus({ preventScroll: true }); }

// ---- Eventos ----
function inicio() { $('#inicio').hidden = false; const u = prog.ultima, b = $('#seguir'); b.hidden = !u; if (u) b.textContent = 'Continuar donde quedé'; }
function responder(b) { const i = +b.closest('.preg').dataset.p, q = cap.preguntas[i], c = pc(cap.id), j = +b.dataset.op; if (j === q.ok) c.preg[i] = true; else { (errores[cap.id + i] ??= new Set()).add(j); c.fallos = (c.fallos || 0) + 1; } guarda(); pagina(`[data-p="${i}"]`); mando(); }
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
  else if (d.av) { recorrido = false; avanza(+d.av); }
  else if (d.paso) { recorrido = false; cambiaPaso(+d.paso); }
  else if (d.mira) mirar(d.mira);
  else if (b.classList.contains('probar')) { document.activeElement?.blur(); probar(); }
  else if (b.classList.contains('play')) { if (!esce) return; if (foco === 'pagina' && S?.estrecho() && !recorrido) { recorrido = true; mirar('maqueta'); return; } if (esce.anda || (recorrido && esce.espera > 0)) { esce.anda = false; recorrido = false; } else if (esce.t < 1) { esce.anda = true; recorrido = true; } else { recorrido = true; cambiaPaso(1); } botonPlay(); }
  else if (b.classList.contains('tapa')) { const ab = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', ab); b.parentElement.classList.toggle('abierta', ab); b.nextElementSibling.inert = !ab; b.firstElementChild.textContent = ab ? 'Bajar la solapa' : b.dataset.rot; }
  else if (d.op) responder(b);
  else if (d.reto) { ruta.reto = +d.reto; pagina('.niveles'); }
  else if (b.id === 'otros') { const r = retoAct(); delete est[r.id]; pagina('.niveles'); }
  else if (b.id === 'copiar') copiar();
});
document.addEventListener('input', (ev) => { const e = ev.target; if (e.classList.contains('tiempo')) { if (!esce) return; esce.anda = false; recorrido = false; esce.t = +e.value; pinta3d(); botonPlay(); } else if (e.id === 'feyn') { pc(cap.id).feyn = e.value; guarda(); } else if (e.id === 'saltar') ir(e.value === 'banco' ? { v: 'banco', cap: cap.id } : { v: 'tema', cap: cap.id, tema: e.value }); else if (e.dataset.k) er(retoAct()).txt[e.dataset.k] = e.value; });
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') cierraNota(true); if (ev.key === 'Enter' && ev.target.dataset?.k) { ev.target.blur(); probar(); } if (ruta.v !== 'portada' && !/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) { if (ev.key === 'ArrowRight') avanza(1); if (ev.key === 'ArrowLeft') avanza(-1); } });
if (S) { let q = null; S.dom.addEventListener('pointerdown', (e) => (q = [e.clientX, e.clientY])); S.dom.addEventListener('pointerup', (e) => { if (q && ruta.v === 'portada' && !$('#inicio').hidden && Math.hypot(e.clientX - q[0], e.clientY - q[1]) < 6 && S.toca(e)) ir({ v: 'indice' }); }); }

// ---- Reloj ----
let antes = performance.now();
function reloj(t) {
  const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
  if (esce?.anda) { esce.t = S.quieto.matches ? 1 : Math.min(1, esce.t + dt / esce.dur); if (esce.t === 1) { esce.anda = false; esce.espera = ruta.v === 'tema' ? lectura() : 0; esce.alFin?.(); botonPlay(); } pinta3d(); }
  else if (recorrido && esce?.espera > 0) { esce.espera -= dt; if (esce.espera <= 0) { if (foco === 'pagina' && cara < caras - 1) { avanza(1); esce.espera = lectura(); } else cambiaPaso(1); } }
  S.cuadro(dt); requestAnimationFrame(reloj);
}
if (S) requestAnimationFrame(reloj);
const r0 = deHash(location.hash.slice(1)); r0 ? ir(r0) : inicio();
