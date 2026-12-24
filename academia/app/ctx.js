// Estado compartido de la interfaz: almacén, preferencias y ayudas para pintar.
import { Almacen, LLAVE } from '../nucleo/almacen.js';
import { estado, ESTADOS, nivel, actualiza } from '../nucleo/dominio.js';
import { usaKatex, esc, linea, rico } from '../nucleo/texto.js';
import { LEC } from '../contenido/curriculo.js';
usaKatex(window.katex);
let st = null; try { st = window.localStorage; st.getItem('x'); } catch { st = null; }
export const A = new Almacen(st);
export { esc, linea, rico };
export const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
export const temaHost = document.documentElement.dataset.theme ?? null;
export const oscuro = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
export function aplicaPref() { const p = A.d.pref, r = document.documentElement; if (p.tema === 'claro') r.dataset.theme = 'light'; else if (p.tema === 'oscuro') r.dataset.theme = 'dark'; else if (temaHost) r.dataset.theme = temaHost; else delete r.dataset.theme; r.style.setProperty('--letra', p.letra ?? 1); }
export const prog = (id) => (A.d.lec[id] ??= {});
export const est = (id) => estado(A.d.lec[id], A.d.repaso[id]);
export const estTxt = (id) => { const e = est(id); return `<span class="est ${e}">${ESTADOS[e]}${e === 'curso' ? ` · ${Math.round(nivel(A.d.lec[id], A.d.lec[id].n) * 100)} %` : ''}</span>`; };
export const dominada = (id) => ['dominado', 'firme', 'repasar'].includes(est(id));
// Forma de una lección: qué evidencias exige. Se guarda con el progreso para calcular el avance sin cargarla.
export const forma = (c) => ({ ej: c.ej.map((e) => e.n), claves: c.explica.claves.length, falla: !!c.falla });
export function guarda(id, tipo, extra) { if (id) { const p = prog(id); p.ini ??= Date.now(); p.ult = Date.now(); if (tipo) A.anota(tipo, id, extra); const n = p.n && actualiza(A.d, id, p.n); if (n) { A.anota('dominio', id); aviso(`Lección dominada: ${LEC.get(id)?.t}. Mañana te propondré un repaso corto para que no se borre.`, 'bien'); } A.guarda(); return n; } A.guarda(); return false; }
export function aviso(t, clase = '') { const d = document.createElement('p'); d.className = clase; d.append(t); const b = document.createElement('button'); b.type = 'button'; b.className = 'sec'; b.textContent = 'Entendido'; b.onclick = () => d.remove(); d.append(b); const c = $('#avisos'); while (c.children.length > 1) c.firstChild.remove(); c.append(d); }
export function vaciaAvisos() { while (A.avisos.length) aviso(A.avisos.shift()); }
export const fecha = (t) => new Date(t).toLocaleDateString('es', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
export const barra = (v, t) => `<span class="prog"><i style="--v:${Math.round(v * 100)}%"></i>${t}</span>`;
export const enlaceLec = (id) => { const l = LEC.get(id); return l ? `<a href="#/leccion/${id}">${esc(l.t)}</a>` : esc(id); };
window.addEventListener('storage', (e) => { if (e.key === LLAVE) A.refresca(); });
