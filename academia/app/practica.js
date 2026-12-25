// Componentes de práctica: ejercicios con números nuevos, ronda conceptual y diagnóstico de fallas.
import { esc, linea, rico, $, $$ } from './ctx.js';
import { evalua, dado, rellena, baraja } from '../nucleo/evaluador.js';
import { NIVELES } from '../nucleo/dominio.js';
let n = 0;
// Ejercicio paramétrico. al(res) recibe { ok, visto }: visto indica que se miró el procedimiento de estos números.
export function ejercicio(host, ej, { hecho = 0, titulo = NIVELES[ej.n], al = () => {}, unico = false } = {}) {
  const id = 'e' + ++n; let d, visto, int, pist, listo;
  const nuevo = () => { d = ej.g(dado()); visto = false; int = 0; pist = 0; listo = false; pinta(); };
  const pinta = () => {
    host.innerHTML = `<p class="niv${hecho ? ' ok' : ''}">${esc(titulo)}${hecho ? ' · resuelto' : ''}</p><div class="cuerpo">${rico(rellena(typeof ej.x === 'function' ? ej.x(d) : ej.x, d))}</div>
<div class="campos">${ej.p.map(([k, t, u, o]) => `<div data-c="${k}"><label for="${id}-${k}">${linea(t)}</label>${Array.isArray(o) ? `<select id="${id}-${k}" data-k="${k}"><option value="">Elige…</option>${o.map(([v, w]) => `<option value="${esc(v)}">${esc(w)}</option>`).join('')}</select>` : `<div class="conu"><input class="num" id="${id}-${k}" data-k="${k}" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false">${u ? `<span>${linea(u)}</span>` : ''}</div>`}<small></small></div>`).join('')}</div>
<div class="acc"><button type="button" class="pri" data-e="ver">Comprobar</button>${ej.h?.length ? '<button type="button" class="sec" data-e="pista">Pedir una pista</button>' : ''}<button type="button" class="sec" data-e="proc">Ver el procedimiento</button>${unico ? '' : '<button type="button" class="sec" data-e="otro">Otros números</button>'}</div><ol class="pistas" hidden></ol><div class="sal" aria-live="polite"></div>`;
  };
  const proc = () => { const s = ej.s(d); return `<div class="res"><p><b>Procedimiento con estos números</b></p>${rico(rellena(ej.y, d, s))}</div>`; };
  const alPulsar = (ev) => {
    const b = ev.target.closest('[data-e]')?.dataset.e; if (!b) return; const sal = $('.sal', host);
    if (b === 'otro') return nuevo();
    if (b === 'pista') { const o = $('.pistas', host); o.hidden = false; o.insertAdjacentHTML('beforeend', `<li>${linea(rellena(ej.h[pist], d))}</li>`); if (++pist >= ej.h.length) ev.target.closest('button').disabled = true; return; }
    if (b === 'proc') { visto = !listo; sal.innerHTML = proc() + (listo ? '' : '<p class="chico">Ya viste la solución de estos números, así que este intento no cuenta. Pide otros números y resuélvelo tú.</p>'); return; }
    const v = {}; $$('[data-k]', host).forEach((e) => (v[e.dataset.k] = e.value)); const r = evalua(ej, d, v); $$('[data-c]', host).forEach((c) => { const q = r.campos[c.dataset.c]; c.className = q.ok ? 'bien' : 'mal'; $('small', c).innerHTML = q.ok ? '' : linea(q.msg ?? ''); }); if (r.falta) return; int++;
    if (r.ok && !listo) { listo = true; if (!visto) { hecho++; const t = $('.niv', host); t.classList.add('ok'); if (!/resuelto/.test(t.textContent)) t.textContent += ' · resuelto'; } sal.innerHTML = `<div class="res bien"><p><b>Correcto.</b> ${linea(rellena(ej.ok ?? 'Antes de seguir, di en voz alta por qué el resultado tiene ese tamaño.', d, r.s))}</p></div>`; }
    else if (!r.ok) sal.innerHTML = int >= 3 ? '<p class="chico">Llevas varios intentos. Pide una pista o mira el procedimiento y luego inténtalo con otros números.</p>' : ''; al({ ok: r.ok, visto, int });
  };
  host.addEventListener('click', alPulsar); host.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset.k) $('[data-e=ver]', host).click(); }); nuevo();
}
// Ronda conceptual: se contesta todo y luego se corrige. Al repetir, las opciones cambian de orden.
export function ronda(host, P, { al = () => {}, boton = 'Corregir la ronda' } = {}) {
  let orden, sel, corr;
  const nueva = () => { orden = P.map((q) => baraja(q.o.map((_, i) => i))); sel = {}; corr = false; pinta(); };
  const pinta = () => { host.innerHTML = P.map((q, i) => `<div class="preg" data-i="${i}"><p>${linea(q.q)}</p><div class="ops">${orden[i].map((j) => `<button type="button" data-j="${j}" ${corr ? 'disabled' : ''} aria-pressed="${sel[i] === j}" class="${corr ? (j === q.ok ? 'si' : sel[i] === j ? 'no' : '') : ''}">${linea(q.o[j])}</button>`).join('')}</div>${corr ? `<div class="res ${sel[i] === q.ok ? 'bien' : 'mal'}"><p>${linea(sel[i] === q.ok ? q.si : Array.isArray(q.no) ? q.no[sel[i]] ?? q.si : q.no)}</p></div>` : ''}</div>`).join('') + `<div class="acc">${corr ? (P.every((q, i) => sel[i] === q.ok) ? '' : '<button type="button" class="pri" data-n="1">Repetir la ronda</button>') : `<button type="button" class="pri" data-v="1">${boton}</button>`}</div>`; };
  host.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.j) { const pr = b.closest('.preg'); sel[+pr.dataset.i] = +b.dataset.j; $$('button', pr).forEach((x) => x.setAttribute('aria-pressed', x === b)); } else if (b.dataset.v) { const f = P.findIndex((_, i) => sel[i] === undefined); if (f >= 0) { $(`[data-i="${f}"]`, host).scrollIntoView({ block: 'center', behavior: 'smooth' }); return; } corr = true; pinta(); al(P.filter((q, i) => sel[i] === q.ok).length / P.length); } else if (b.dataset.n) { nueva(); host.scrollIntoView({ block: 'start', behavior: 'smooth' }); } });
  nueva();
}
// Diagnóstico: un sistema falla y hay que señalar la causa. L: { t, x, q, l: [líneas o causas], ok, si, no, cod }
export function diagnostico(host, f, { hecho = false, al = () => {} } = {}) {
  let int = 0; host.innerHTML = `${rico(f.x)}<div class="preg"><p>${linea(f.q)}</p><div class="ops">${f.l.map((x, i) => `<button type="button" data-j="${i}">${f.cod ? `<code>${esc(x)}</code>` : linea(x)}</button>`).join('')}</div></div><div class="sal" aria-live="polite">${hecho ? '<p class="chico">Ya encontraste esta falla. Puedes repetirla.</p>' : ''}</div>`;
  host.addEventListener('click', (ev) => { const b = ev.target.closest('[data-j]'); if (!b) return; int++; const bien = +b.dataset.j === f.ok; b.classList.add(bien ? 'si' : 'no'); if (!bien) b.disabled = true; $('.sal', host).innerHTML = `<div class="res ${bien ? 'bien' : 'mal'}"><p>${linea(bien ? f.si : (Array.isArray(f.no) ? f.no[+b.dataset.j] : f.no) ?? 'Esa parte funciona como debe.')}</p></div>`; if (bien) $$('[data-j]', host).forEach((x) => (x.disabled = true)); al({ ok: bien, int }); });
}
