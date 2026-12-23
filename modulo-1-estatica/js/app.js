// Interfaz: pestañas, controles, preguntas, retos y progreso guardado en este navegador.
import { LABS, num } from './labs.js';
import { CONTENIDO } from './contenido.js';
import { crearEscena } from './escena.js';
import { crearPizarra } from './pizarra.js';
import { LECCIONES } from './lecciones.js';

const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const CTX = [['vida', 'Vida real'], ['proyecto', 'Proyecto personal'], ['industria', 'Industria']];
const TABS = [['aprende', 'Aprende'], ['explora', 'Explora'], ['preguntas', 'Preguntas'], ['reto', 'Retos'], ['explica', 'Explica']];
const tabs = () => TABS.filter(([k]) => !lab.solo || !['explora', 'reto'].includes(k));
const LLAVE = 'mecatronica-m1';

// ---- Progreso ----
let prog = {};
try { prog = JSON.parse(localStorage.getItem(LLAVE)) || {}; } catch { /* sin almacenamiento */ }
const guarda = () => { try { localStorage.setItem(LLAVE, JSON.stringify(prog)); } catch { /* sigue sin guardar */ } };
const pr = (id) => (prog[id] ??= { preg: {}, fallos: 0, retos: 0, mision: false, texto: '' });
const listas = (id) => Object.values(pr(id).preg).filter(Boolean).length + (pr(id).retos > 0) + !!pr(id).mision;

// ---- Estado ----
let lab, ctx = 'vida', tab = 'aprende', p, ver = {}, reto = null, inst = null, lectAnt = '';
const r = () => lab.rangos[ctx];
const cont = () => CONTENIDO[lab.id];
const activos = () => lab.controles.filter(([k]) => r()[k]);

let S = null;
try { S = crearEscena($('#escena'), $('#etiquetas')); $('#carga').hidden = true; S.tema(); } catch (e) { console.error(e); $('#carga').textContent = 'Este navegador no pudo abrir la vista 3D. Los controles, los cálculos y las preguntas sí funcionan.'; }

// ---- Lección animada ----
let lec = null; // { i, t, anda, K, lab }
const pasos = () => LECCIONES[lab.id].pasos;
function irPaso(i) {
  const primera = !lec, antes = lec, d = pasos()[i]?.[2] ?? {}; lec = { i, t: 0, anda: i < pasos().length };
  const e = pr(lab.id); e.paso = i; if (i >= pasos().length) e.leida = true; guarda();
  $('#aviso').hidden = true; if (i >= pasos().length) { if (primera && S) { S.limpiar(); inst = null; S.sucio = true; } return; }
  if (S) {
    S.limpiar(); inst = null;
    if (d.lab) { ctx = d.lab.ctx; inst = lab.montar(S, ctx, r()); } else lec.K = crearPizarra(S);
    const v = d.v || lab.vista; primera || !antes ? S.vista(v) : S.volar(v);
  }
  cuadro();
}
function cuadro() {
  const d = pasos()[lec.i]?.[2]; if (!d || !S) return;
  if (d.lab) {
    const q = Object.fromEntries(activos().map(([k]) => { const v = d.lab.p[k] ?? r()[k][3]; return [k, Array.isArray(v) ? v[0] + (v[1] - v[0]) * lec.t : v]; }));
    inst.act(q, { ...d.lab.ver, oculto: false });
  } else lec.K.cuadro(d.dib, lec.t);
  S.sucio = true; const m = $('#tiempo'); if (m && document.activeElement !== m) m.value = lec.t;
}
function repetir() { lec.t = 0; lec.anda = true; inst?.reponer?.(); cuadro(); }
function pasoA(i) { irPaso(Math.max(0, Math.min(pasos().length, i))); $('#cuerpo').scrollTop = 0; pinta(); $('#sig, #practica')?.focus({ preventScroll: true }); }

function montar() {
  lec = null; if (lab.solo) return;
  p = Object.fromEntries(activos().map(([k]) => [k, r()[k][3]])); reto = null;
  if (S) { S.limpiar(); inst = lab.montar(S, ctx, r()); S.vista(lab.vista); }
  actuar();
}
function actuar() {
  const oculto = !!reto && !reto.ok; inst?.act(p, { ...ver, oculto }); if (S) S.sucio = true;
  const av = oculto ? '' : lab.aviso?.(p, r()) || ''; $('#aviso').textContent = av; $('#aviso').hidden = !av; lecturas(true);
}
function lecturas(forzar) {
  if (!['explora', 'reto'].includes(tab)) return;
  const d = $('#lecturas'); if (d) {
    const h = reto && !reto.ok ? '' : lab.lecturas(p, r(), inst?.est).map(([a, b, c]) => `<div><dt>${a}</dt><dd class="${c || ''}">${b}</dd></div>`).join('');
    if (forzar || h !== lectAnt) d.innerHTML = lectAnt = h;
  }
  if (!reto && !pr(lab.id).mision && lab.mision.ok(p, r(), inst?.est)) { pr(lab.id).mision = true; guarda(); menu(); const m = $('#mision'); if (m) m.innerHTML = MISION_OK; }
}
const MISION_OK = '<b class="ok">Misión cumplida.</b> Ahora explica por qué funcionó.';

// ---- Vistas ----
const menu = () => { $('#labs').innerHTML = LABS.map((l) => `<button type="button" data-lab="${l.id}" aria-current="${l === lab}">${l.nombre}<small>${listas(l.id)}/${l.solo ? 4 : 6}</small></button>`).join(''); };
const pestanas = () => { $('#tabs').innerHTML = tabs().map(([k, n]) => `<button type="button" role="tab" id="tab-${k}" data-tab="${k}" aria-selected="${k === tab}">${n}</button>`).join(''); };
const uni = (k, u) => u ?? (/^F/.test(k) || /^m/.test(k) ? r().u : '');
const valor = (k, u) => { const paso = r()[k][2], d = (String(paso).split('.')[1] || '').length, t = uni(k, u); return num(p[k], d) + (t === '°' ? '°' : t ? ' ' + t : ''); };
const controles = () => `<fieldset ${reto && !reto.ok ? 'disabled' : ''}>${activos().map(([k, n, u]) => { const [a, b, s] = r()[k]; return `<div class="ctl"><label for="c-${k}">${n}</label><output id="o-${k}" for="c-${k}">${valor(k, u)}</output><input type="range" id="c-${k}" data-k="${k}" min="${a}" max="${b}" step="${s}" value="${p[k]}"></div>`; }).join('')}${lab.materiales ? `<div class="chips">${lab.materiales.map(([n], i) => `<button type="button" data-mat="${i}">${n}</button>`).join('')}</div><p class="nota">Coeficientes orientativos: cambian con el acabado, la humedad y la suciedad.</p>` : ''}</fieldset>`;
const interruptores = () => `<div class="chips">${lab.ver.map(([k, n]) => `<button type="button" data-ver="${k}" aria-pressed="${!!ver[k]}">${n}</button>`).join('')}</div>`;
const segmento = () => `<div class="seg">${CTX.map(([k, n]) => `<button type="button" data-ctx="${k}" aria-pressed="${k === ctx}">${n}</button>`).join('')}</div>`;

const VISTAS = {
  aprende() {
    const n = pasos().length, i = lec.i, sig = LABS[LABS.indexOf(lab) + 1];
    const nav = `<div class="nav"><button type="button" id="ant" ${i ? '' : 'disabled'}>Atrás</button><label class="ir">Paso <select id="indice">${[...pasos().map(([t]) => t), 'Glosario'].map((t, j) => `<option value="${j}" ${j === i ? 'selected' : ''}>${j + 1}. ${t}</option>`).join('')}</select></label>${i < n ? '<button type="button" id="sig" class="fuerte">Siguiente</button>' : ''}</div>`;
    if (i >= n) return `${nav}<h2 class="paso">Glosario</h2><dl class="glo">${LECCIONES[lab.id].glosario.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><p>Terminaste la teoría de este tema. Vuelve a cualquier paso cuando quieras.</p><div class="fila"><button type="button" class="fuerte" id="practica" data-tab="${lab.solo ? 'preguntas' : 'explora'}">${lab.solo ? 'Ir a las preguntas' : 'Explorar el laboratorio'}</button>${lab.solo ? `<button type="button" data-lab="${sig.id}">Seguir con ${sig.nombre}</button>` : ''}</div>`;
    const [t, x, d] = pasos()[i];
    return `${nav}<h2 class="paso">${t}</h2><p>${x}</p><label class="mueve" for="tiempo">${d.mueve || 'Mueve la animación'}<input type="range" id="tiempo" min="0" max="1" step="0.005" value="${lec.t}"></label>${d.f ? `<div class="formulas">${d.f.map((f) => `<span>${f}</span>`).join('')}</div>` : ''}${d.c ? `<ol class="cuentas">${d.c.map((f) => `<li>${f}</li>`).join('')}</ol>` : ''}${d.ojo ? `<p class="nt"><b class="mal">Cuidado.</b> ${d.ojo}</p>` : ''}${d.uso ? `<p class="nt"><b class="ok">Para qué sirve.</b> ${d.uso}</p>` : ''}`;
  },
  explora() {
    const c = cont(), [t, d] = c.ctx[ctx];
    return `${segmento()}${controles()}${interruptores()}<dl id="lecturas"></dl><h2>${t}</h2><p>${d}</p><h2>La idea</h2><p>${c.idea}</p><div class="formulas">${c.formulas.map((f) => `<span>${f}</span>`).join('')}</div><p class="prueba"><b>Prueba esto.</b> ${c.prueba}</p>`;
  },
  preguntas() {
    const e = pr(lab.id);
    return cont().preguntas.map(([q, ops, ok, por], i) => { const h = e.preg[i]; return `<div class="preg" data-p="${i}"><p>${q}</p><div class="ops">${ops.map((o, j) => `<button type="button" data-op="${j}" ${h ? 'disabled' : ''} class="${h && j === ok ? 'si' : ''}">${o}</button>`).join('')}</div><p class="res" role="status">${h ? por : ''}</p></div>`; }).join('');
  },
  reto() {
    const e = pr(lab.id);
    const calc = reto
      ? `<p>${reto.texto}</p><form id="f-reto" class="fila"><label for="resp">Tu respuesta</label><input id="resp" inputmode="decimal" autocomplete="off" ${reto.ok ? 'disabled' : ''}><b>${reto.u}</b><button class="fuerte" ${reto.ok ? 'disabled' : ''}>Comprobar</button></form><p class="res" id="r-reto" role="status"></p><div class="chips"><button type="button" id="otro">Otro caso</button><button type="button" id="salir">Volver a explorar</button></div>${reto.ok ? '<dl id="lecturas"></dl>' : ''}`
      : `<p>Recibes un caso al azar con los resultados ocultos. Calcula en papel, con g = 9,81 m/s², y comprueba.</p><button type="button" class="fuerte" id="otro">Dame un caso</button>`;
    return `${segmento()}<h2>Calcula</h2>${calc}<p class="nota">Casos resueltos en este tema: ${e.retos}</p>${reto ? '' : `<h2>Misión</h2><p>${lab.mision.texto}</p><p id="mision" role="status">${e.mision ? MISION_OK : 'Usa estos controles. Se valida sola cuando lo logres.'}</p>${controles()}<dl id="lecturas"></dl>`}`;
  },
  explica() {
    return `<h2>${cont().feynman}</h2><p>Explícaselo a alguien de 12 años, sin fórmulas y con tus palabras.</p><textarea id="texto" aria-label="Tu explicación">${esc(pr(lab.id).texto)}</textarea><button type="button" class="fuerte" id="copiar">Copiar para mi mentor</button><p class="res" id="r-copia" role="status"></p><p class="nota">Copia tu explicación y tus resultados de este tema. Pégalos en el hilo del Módulo 1: el tema se aprueba allí, no aquí. Tu avance se guarda solo en este navegador.</p>`;
  },
};
function pinta() { pestanas(); $('#cuerpo').innerHTML = VISTAS[tab](); lecturas(true); }
function entrar() { if (tab === 'aprende') { reto = null; lec = null; irPaso(Math.min(pr(lab.id).paso || 0, pasos().length)); } else montar(); $('#reponer').textContent = tab === 'aprende' ? 'Repetir' : 'Reponer'; $('#reponer').hidden = !!lab.solo && tab !== 'aprende'; }
function abrir(id) { lab = LABS.find((l) => l.id === id) || LABS[0]; ver = {}; tab = 'aprende'; entrar(); menu(); $('#cuerpo').scrollTop = 0; pinta(); $('#labs [aria-current=true]').scrollIntoView({ inline: 'center', block: 'nearest' }); }

// ---- Acciones ----
// Se descartan los casos donde un razonamiento equivocado daría casi el valor correcto.
const ambiguo = (q) => q.trampas.some(([x]) => Math.abs(x - q.v) < 0.08 * Math.abs(q.v));
function nuevoReto() { do reto = lab.reto(r()); while (ambiguo(reto)); reto.fallos = 0; p = { ...p, ...reto.p }; inst?.reponer?.(); actuar(); pinta(); }
function comprobar(ev) {
  ev.preventDefault(); const t = $('#resp').value.trim().replace(/\s/g, '').replace(',', '.'), v = Number(t), out = $('#r-reto');
  if (!t || !Number.isFinite(v)) { out.textContent = 'Escribe un número, por ejemplo 12,5.'; return; }
  const cerca = (x) => Math.abs(v - x) <= Math.max(reto.tol * Math.abs(x), 1e-6);
  if (cerca(reto.v)) { reto.ok = true; pr(lab.id).retos++; guarda(); if (reto.alAcertar) Object.assign(p, reto.alAcertar); inst?.reponer?.(); actuar(); menu(); pinta(); $('#resp').value = t.replace('.', ','); $('#r-reto').innerHTML = '<b class="ok">Correcto.</b> La escena ya muestra los resultados: comprueba que coinciden con tu diagrama.'; return; }
  const tr = reto.trampas.find(([x]) => cerca(x)); pr(lab.id).fallos++; guarda();
  out.innerHTML = `<b class="mal">Todavía no.</b> ${tr ? tr[1] : reto.pistas[Math.min(reto.fallos++, reto.pistas.length - 1)]}`;
}
function responder(b) {
  const d = b.closest('.preg'), i = +d.dataset.p, [, , ok, por, pista] = cont().preguntas[i], res = d.querySelector('.res');
  if (+b.dataset.op === ok) { pr(lab.id).preg[i] = true; guarda(); menu(); b.classList.add('si'); d.querySelectorAll('button').forEach((x) => (x.disabled = true)); res.textContent = por; }
  else { b.classList.add('no'); b.disabled = true; pr(lab.id).fallos++; guarda(); res.innerHTML = `<b class="mal">No.</b> ${pista}`; }
}
async function copiar() {
  const e = pr(lab.id), t = `Módulo 1 · ${lab.nombre}\nLección: ${e.leida ? 'completa' : 'en curso'}. Preguntas: ${Object.values(e.preg).filter(Boolean).length}/4. Casos calculados: ${e.retos}. Misión: ${e.mision ? 'cumplida' : 'pendiente'}. Intentos fallidos: ${e.fallos}.\n\n${cont().feynman}\n${e.texto || '(sin explicación todavía)'}`;
  try { await navigator.clipboard.writeText(t); $('#r-copia').textContent = 'Copiado. Pégalo en el hilo.'; } catch { $('#texto').select(); $('#r-copia').textContent = 'No pude copiar. El texto quedó seleccionado: cópialo a mano.'; }
}
function salir() { reto = null; inst?.reponer?.(); actuar(); pinta(); }

document.addEventListener('click', (ev) => {
  const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.lab) { if (location.hash === '#' + d.lab) abrir(d.lab); else location.hash = d.lab; }
  else if (d.tab) { const antes = tab; tab = d.tab; if (antes === 'aprende' || tab === 'aprende') { if (antes !== tab) entrar(); } else if (reto && tab !== 'reto') { reto = null; actuar(); } $('#cuerpo').scrollTop = 0; pinta(); $('#tab-' + tab).focus(); }
  else if (d.ctx) { ctx = d.ctx; montar(); pinta(); $(`[data-ctx=${ctx}]`).focus(); }
  else if (d.ver) { ver[d.ver] = !ver[d.ver]; b.setAttribute('aria-pressed', ver[d.ver]); actuar(); }
  else if (d.mat) { [, p.us, p.uk] = lab.materiales[d.mat]; sincroniza(); actuar(); }
  else if (d.op) responder(b);
  else if (b.id === 'sig') pasoA(lec.i + 1);
  else if (b.id === 'ant') pasoA(lec.i - 1);
  else if (b.id === 'otro') nuevoReto();
  else if (b.id === 'salir') salir();
  else if (b.id === 'copiar') copiar();
  else if (b.id === 'centrar') { S?.centrar(); }
  else if (b.id === 'reponer') { if (tab === 'aprende') { if (lec.i < pasos().length) repetir(); return; } if (reto) return; if (inst?.reponer) inst.reponer(); else { p = Object.fromEntries(activos().map(([k]) => [k, r()[k][3]])); sincroniza(); } actuar(); }
});
function sincroniza() { for (const [k, , u] of activos()) { const i = $('#c-' + k); if (i) { i.value = p[k]; $('#o-' + k).textContent = valor(k, u); } } }
document.addEventListener('input', (ev) => {
  const e = ev.target;
  if (e.id === 'tiempo') { lec.anda = false; lec.t = +e.value; cuadro(); return; }
  if (e.id === 'indice') { pasoA(+e.value); $('#indice').focus({ preventScroll: true }); return; }
  if (e.id === 'texto') { pr(lab.id).texto = e.value; guarda(); return; }
  const k = e.dataset.k; if (!k) return; p[k] = +e.value;
  if (k === 'uk' && p.uk > p.us) p.us = p.uk; if (k === 'us' && p.us < p.uk) p.uk = p.us; // μk nunca supera a μs
  sincroniza(); actuar();
});
document.addEventListener('submit', (ev) => ev.target.id === 'f-reto' && comprobar(ev));
addEventListener('hashchange', () => abrir(location.hash.slice(1)));
if (S) {
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', S.tema);
  const mo = new MutationObserver(S.tema); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const quieto = matchMedia('(prefers-reduced-motion: reduce)'); let antes = performance.now();
  const paso = (t) => {
    const dt = Math.min(0.05, (t - antes) / 1000); antes = t; let mov = false;
    // Con movimiento reducido, los cambios de postura saltan al final; solo el deslizamiento conserva su tiempo real.
    if (quieto.matches && inst && !inst.est) { for (let i = 0; i < 400 && inst.tick?.(0.05); i++) mov = true; } else mov = !!inst?.tick?.(dt);
    if (S.avanzar(quieto.matches ? 9 : dt)) mov = true;
    if (lec?.anda) { lec.t = quieto.matches ? 1 : Math.min(1, lec.t + dt / 4.5); if (lec.t === 1) lec.anda = false; cuadro(); mov = true; }
    if (mov) lecturas(); if (mov || S.sucio) { S.sucio = false; S.dibujar(); } requestAnimationFrame(paso);
  };
  abrir(location.hash.slice(1)); requestAnimationFrame(paso);
} else abrir(location.hash.slice(1));
