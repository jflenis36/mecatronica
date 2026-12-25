// Arranque de la academia: rutas, búsqueda, glosario emergente, tema y avisos. Las vistas viven en vistas/.
import { A, $, $$, esc, linea, aplicaPref, vaciaAvisos, aviso } from './ctx.js';
import { pendientes } from '../nucleo/dominio.js';
const V = { '': ['inicio', 'Academia de mecatrónica'], curriculo: ['curriculo', 'Currículo'], etapa: ['curriculo', 'Etapa'], mapa: ['mapa', 'Mapa de prerrequisitos'], leccion: ['leccion', 'Lección'], laboratorios: ['laboratorios', 'Laboratorios'], lab: ['laboratorios', 'Laboratorio'], proyectos: ['proyectos', 'Proyectos'], proyecto: ['proyectos', 'Proyecto'], repaso: ['repaso', 'Repaso'], biblioteca: ['biblioteca', 'Biblioteca'], cuaderno: ['cuaderno', 'Cuaderno'], buscar: ['buscar', 'Buscar'] };
const MENU = { etapa: 'curriculo', mapa: 'curriculo', leccion: 'curriculo', lab: 'laboratorios', proyecto: 'proyectos' };
const raiz = $('#principal'); let limpia = null, turno = 0, actual = '';
export const partes = () => { const [r, q = ''] = location.hash.replace(/^#\/?/, '').split('?'); return { p: r.split('/').map(decodeURIComponent), q: new URLSearchParams(q) }; };
async function ruta() {
  const { p, q } = partes(), [v, tit] = V[p[0]] ?? V[''], yo = ++turno, base = p.slice(0, 2).join('/');
  // Un cambio de apartado dentro de la misma lección no la vuelve a cargar.
  if (p[0] === 'leccion' && base === actual && p[2]) { document.getElementById('s-' + p[2])?.scrollIntoView(); return; }
  limpia?.(); limpia = null; actual = base; raiz.innerHTML = '<p class="espera">Cargando…</p>';
  $$('#menu a').forEach((a) => { const k = a.getAttribute('href').slice(2); (MENU[p[0]] ?? p[0]) === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  try { const m = await import(`./vistas/${v}.js`); if (yo !== turno) return; raiz.replaceChildren(); document.title = tit; limpia = await m.default(raiz, p, q) ?? null; if (yo !== turno) { limpia?.(); return; } window.scrollTo(0, 0); if (p[2]) document.getElementById('s-' + p[2])?.scrollIntoView(); }
  catch (e) { console.error(e); if (yo === turno) raiz.innerHTML = `<div class="banda"><h1>No pude abrir esta página</h1><p>${navigator.onLine === false ? 'Parece que no hay conexión.' : 'Puede ser un fallo de red. Recarga la página; tu progreso está guardado.'}</p><p class="chico">${esc(e.message)}</p><p><a href="#/">Volver al inicio</a></p></div>`; }
  insignia();
}
function insignia() { const n = pendientes(A.d).length, b = $('#n-rep'); b.hidden = !n; b.textContent = n || ''; }
A.oyentes.add(() => { insignia(); vaciaAvisos(); });
addEventListener('hashchange', ruta);
$('#busca').addEventListener('submit', (e) => { e.preventDefault(); const t = $('#q').value.trim(); if (t) location.hash = '#/buscar?q=' + encodeURIComponent(t); });
// Glosario: cualquier término marcado abre su ficha.
document.addEventListener('click', async (e) => {
  const b = e.target.closest('.ter'); if (!b) return; const { GLOSARIO } = await import('../contenido/glosario.js'), g = GLOSARIO[b.dataset.ter]; if (!g) return aviso('Ese término todavía no tiene ficha.');
  const d = $('#termino'); d.innerHTML = `<h2 id="termino-t">${esc(g.t)}</h2>${g.d ? `<svg viewBox="0 0 220 100" fill="none" aria-hidden="true">${g.d}</svg>` : ''}<p>${linea(g.s)}</p>${g.a ? `<p><b>En el taller.</b> ${esc(g.a)}</p>` : ''}${g.l ? `<p><a href="#/leccion/${g.l}">Ver la lección</a></p>` : ''}<div class="acc"><button type="button" class="pri" autofocus>Cerrar</button></div>`; d.showModal();
});
$('#termino').addEventListener('click', (e) => { if (e.target === $('#termino') || e.target.closest('button,a')) $('#termino').close(); });
const mide = () => document.documentElement.style.setProperty('--barra', `${$('#barra').offsetHeight}px`); new ResizeObserver(mide).observe($('#barra')); mide();
aplicaPref(); vaciaAvisos(); ruta();
