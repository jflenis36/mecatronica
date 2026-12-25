// Texto enriquecido de las lecciones: un subconjunto de Markdown con fórmulas, tablas, código y avisos.
//   ## Título · párrafos · - lista · 1. lista · **negrita** · $fórmula$ · ¦código¦ · [[texto|término]] · [texto](#/ruta)
//   $$ ecuación $$ # de dónde sale        → ecuación destacada con su origen
//   |$m$|masa|kg|                         → tabla de variables; con una segunda línea |-| lleva encabezado
//   !ojo … !uso … !val … !aprox … !abierto … !dato …  → avisos con intención fija
//   :::c … :::                            → bloque de código
export const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const AVISOS = { ojo: 'Cuidado', uso: 'En la práctica', val: 'Cuándo vale', aprox: 'Aproximación de ingeniería', abierto: 'Investigación abierta', dato: 'Dato establecido' };
let tex = (t) => `<code>${esc(t)}</code>`;
// La página entrega KaTeX; las pruebas entregan su propia versión.
// La letra de texto de KaTeX no trae potencias ni griegas: dentro de \text{} se escriben en modo matemático.
const EN_TEXTO = { '²': '$^2$', '³': '$^3$', 'µ': '$\\mu$', 'μ': '$\\mu$', 'σ': '$\\sigma$', 'Ω': '$\\Omega$', '°': '$^\\circ$' };
const enTexto = (t) => t.replace(/\\text\{([^{}]*)\}/g, (_, x) => `\\text{${x.replace(/[²³µμσΩ°]/g, (c) => EN_TEXTO[c])}}`);
export const usaKatex = (katex) => { tex = (t, bloque) => katex.renderToString(enTexto(t.replace(/(\d),(\d)/g, '$1{,}$2').replace(/−/g, '-')), { displayMode: !!bloque, throwOnError: false, output: 'htmlAndMathml', strict: 'ignore', macros: { '·': '\\TextOrMath{$\\cdot$}{\\cdot}' } }); };
export const formula = (t, bloque) => tex(t, bloque);
export function linea(t) {
  const P = []; const g = (h) => '\u0001' + (P.push(h) - 1) + '\u0002';
  t = t.replace(/¦([^¦]+)¦/g, (_, c) => g(`<code>${esc(c)}</code>`)).replace(/\$([^$]+)\$/g, (_, f) => g(tex(f)));
  t = esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => `<button type="button" class="ter" data-ter="${b || a}">${a}</button>`).replace(/\[([^\]]+)\]\((#\/[^)\s]+|https:\/\/[^)\s]+)\)/g, (_, a, u) => `<a href="${u}"${u[0] === '#' ? '' : ' target="_blank" rel="noopener"'}>${a}</a>`);
  return t.replace(/\u0001(\d+)\u0002/g, (_, i) => P[+i]);
}
const PAL = { c: /\b(int|float|double|char|void|if|else|for|while|do|return|struct|class|public|private|const|static|volatile|unsigned|uint8_t|uint16_t|uint32_t|int16_t|int32_t|bool|true|false|new|delete|template|typename|auto|virtual|override|switch|case|break|continue|enum|typedef|sizeof|nullptr|NULL|namespace|using|constexpr|extern)\b/g, py: /\b(def|return|import|from|as|class|if|elif|else|for|while|in|not|and|or|with|lambda|None|True|False|self|yield|try|except|raise|assert|pass|break|continue|async|await)\b/g, sh: /\b(sudo|cd|ls|source|export|ros2|colcon|chmod|grep|git|apt|systemctl|echo)\b/g, vhdl: /\b(module|input|output|reg|wire|always|posedge|negedge|begin|end|endmodule|if|else|case|endcase|assign|parameter|logic|entity|is|port|architecture|signal|process|rising_edge|then)\b/g };
export function codigo(t, len = '') { const re = PAL[{ cpp: 'c', ino: 'c', python: 'py', bash: 'sh', verilog: 'vhdl', v: 'vhdl' }[len] ?? len], com = { py: '#', sh: '#', python: '#', bash: '#' }[len] ?? '//'; return `<pre class="cod" tabindex="0" data-len="${len}"><code>${t.split('\n').map((l) => { const i = l.indexOf(com), a = i < 0 ? l : l.slice(0, i), b = i < 0 ? '' : l.slice(i), h = esc(a); return (re ? h.replace(re, '<b>$&</b>') : h) + (b ? `<i>${esc(b)}</i>` : ''); }).join('\n')}</code></pre>`; }
const celdas = (l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => linea(c.trim()));
export function rico(txt) {
  const L = txt.replace(/\r/g, '').split('\n'), S = []; let i = 0;
  while (i < L.length) {
    const l = L[i], t = l.trim(); if (!t) { i++; continue; }
    let m;
    if ((m = t.match(/^:::(\w*)$/))) { const b = []; i++; while (i < L.length && L[i].trim() !== ':::') b.push(L[i++]); i++; const s = Math.min(...b.filter((x) => x.trim()).map((x) => x.match(/^ */)[0].length)); S.push(codigo(b.map((x) => x.slice(s)).join('\n'), m[1])); }
    else if ((m = t.match(/^(#{2,3}) (.+)/))) { S.push(`<h${m[1].length + 1}>${linea(m[2])}</h${m[1].length + 1}>`); i++; }
    else if (t.startsWith('$$')) { let b = t.slice(2); while (!b.includes('$$') && i + 1 < L.length) b += '\n' + L[++i]; i++; const k = b.indexOf('$$'), nota = b.slice(k + 2).trim().replace(/^# ?/, ''); S.push(`<div class="ecu"><div class="ecu-f">${tex(b.slice(0, k).trim(), true)}</div>${nota ? `<p class="ecu-n">${linea(nota)}</p>` : ''}</div>`); }
    else if (t[0] === '|') { const f = []; while (i < L.length && L[i].trim()[0] === '|') f.push(L[i++]); const cab = f[1] && /^\|\s*-/.test(f[1].trim()); S.push(cab ? `<div class="scroll"><table><thead><tr>${celdas(f[0]).map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${f.slice(2).map((r) => `<tr>${celdas(r).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<dl class="vars">${f.map((r) => { const [a, b, c] = celdas(r); return `<div><dt>${a}</dt><dd>${b ?? ''}${c ? ` <span>${c}</span>` : ''}</dd></div>`; }).join('')}</dl>`); }
    else if ((m = t.match(/^!(\w+) (.+)/)) && AVISOS[m[1]]) { const b = [m[2]]; i++; while (i < L.length && L[i].trim() && !/^([!|#$]|:::|- |\d+\. )/.test(L[i].trim())) b.push(L[i++].trim()); S.push(`<p class="nota ${m[1]}"><b>${AVISOS[m[1]]}.</b> ${linea(b.join(' '))}</p>`); }
    else if (/^(- |\d+\. )/.test(t)) { const ord = !t.startsWith('- '), it = []; while (i < L.length && L[i].trim() && !/^(\$\$|\||#{2,3} |:::|!(ojo|uso|val|aprox|abierto|dato) )/.test(L[i].trim())) { const q = L[i].trim(); if (/^(- |\d+\. )/.test(q)) it.push(q.replace(/^(- |\d+\. )/, '')); else it[it.length - 1] += ' ' + q; i++; } S.push(`<${ord ? 'ol' : 'ul'}>${it.map((x) => `<li>${linea(x)}</li>`).join('')}</${ord ? 'ol' : 'ul'}>`); }
    else { const b = []; while (i < L.length && L[i].trim() && !/^(\$\$|\||#{2,3} |:::|- |\d+\. |!(ojo|uso|val|aprox|abierto|dato) )/.test(L[i].trim())) b.push(L[i++].trim()); if (b.length) S.push(`<p>${linea(b.join(' '))}</p>`); else { S.push(`<p>${linea(t)}</p>`); i++; } }
  }
  return S.join('');
}
// Texto plano para buscar y para lectores: quita marcas y deja las palabras.
export const plano = (t) => t.replace(/:::\w*[\s\S]*?:::/g, ' ').replace(/\$\$[\s\S]*?\$\$/g, ' ').replace(/\$[^$]*\$/g, ' ').replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, '$1').replace(/[*¦#|]/g, ' ').replace(/!(ojo|uso|val|aprox|abierto|dato) /g, '').replace(/\s+/g, ' ').trim();
export const sinTildes = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// Trocea una teoría en apartados por sus títulos de segundo nivel.
export const apartados = (t) => { const P = t.trim().split(/^## /m), r = []; if (P[0].trim()) r.push({ t: 'Introducción', x: P[0] }); for (const p of P.slice(1)) { const k = p.indexOf('\n'); r.push({ t: p.slice(0, k < 0 ? undefined : k).trim(), x: k < 0 ? '' : p.slice(k + 1) }); } return r; };
