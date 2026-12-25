// Almacén local versionado: carga, migra, guarda, respalda, exporta e importa el progreso del estudiante.
// No toca la página. Recibe el almacenamiento (localStorage o uno de prueba) para poder comprobarse.
export const VERSION = 2, LLAVE = 'academia-mecatronica', RESPALDO = LLAVE + '-respaldo', DANADO = LLAVE + '-danado', LIBRO_V1 = 'manual-mecatronica-v1';
const HISTORIAL = 500;
export const vacio = () => ({ v: VERSION, creado: new Date().toISOString(), lec: {}, libro: { caps: {}, total: {} }, labs: {}, repaso: {}, proy: {}, notas: {}, hist: [], pref: { tema: 'auto', letra: 1, calidad: 'auto' }, ultima: null });
// Cada migración lleva los datos de la versión n a la n + 1 sin perder campos.
// La versión 1 es la del manual 3D original: { caps, total, ultima } sin número de versión, en su propia llave.
export const MIGRA = {
  1: (d) => { const { v, ...libro } = d; return { ...vacio(), v: 2, libro: { ...libro, importado: true } }; },
};
const esObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
// Acepta datos de cualquier versión conocida y devuelve un estado completo. Lanza un error legible si no son de la academia.
export function normaliza(d) {
  if (esObj(d) && d.v === undefined && esObj(d.caps)) d = { ...d, v: 1 };
  if (!esObj(d) || !Number.isInteger(d.v)) throw new Error('El archivo no contiene un progreso de la academia.');
  if (d.v > VERSION) throw new Error(`El progreso es de una versión más nueva (${d.v}) que esta aplicación (${VERSION}). Actualiza la página.`);
  while (d.v < VERSION) { const m = MIGRA[d.v]; if (!m) throw new Error(`No sé migrar la versión ${d.v}.`); d = m(d); }
  const b = vacio(), r = { ...b, ...d }; for (const k of ['lec', 'labs', 'repaso', 'proy', 'notas', 'libro', 'pref']) r[k] = esObj(d[k]) ? { ...b[k], ...d[k] } : b[k];
  r.hist = Array.isArray(d.hist) ? d.hist.filter((h) => Array.isArray(h) && h.length >= 3).slice(-HISTORIAL) : []; for (const k of ['caps', 'total']) if (!esObj(r.libro[k])) r.libro[k] = {};
  for (const [id, l] of Object.entries(r.lec)) if (!esObj(l)) delete r.lec[id]; return r;
}
export class Almacen {
  constructor(st) { this.st = st; this.avisos = []; this.memoria = !st; this.oyentes = new Set(); this.d = this.carga(); }
  lee(k) { try { return this.st?.getItem(k) ?? null; } catch { this.memoria = true; return null; } }
  carga() {
    const txt = this.lee(LLAVE); let d = null;
    if (txt) { try { d = normaliza(JSON.parse(txt)); } catch (e) { if (/más nueva/.test(e.message)) { this.memoria = true; this.avisos.push(e.message + ' Mientras tanto no se guardará nada, para no dañar tus datos.'); return vacio(); } this.escribe(DANADO, txt); const r = this.lee(RESPALDO); try { d = r ? normaliza(JSON.parse(r)) : null; } catch { d = null; } this.avisos.push(d ? 'El progreso guardado estaba dañado. Recuperé la última copia buena.' : 'El progreso guardado estaba dañado y no había copia buena. Guardé el texto original aparte por si quieres rescatarlo.'); } }
    d ??= vacio(); const v1 = this.lee(LIBRO_V1);
    // Trae el progreso del manual anterior una sola vez. La llave vieja se conserva intacta.
    if (v1 && !d.libro.importado) { try { d = fusiona(d, normaliza(JSON.parse(v1))); } catch { /* el manual anterior no se entiende: se deja donde está */ } d.libro.importado = true; this.d = d; this.guarda(); }
    return d;
  }
  escribe(k, t) { if (!this.st) return false; try { this.st.setItem(k, t); return true; } catch { return false; } }
  // Guarda y conserva la copia anterior. Si no hay espacio, libera el historial antiguo antes de rendirse.
  guarda() {
    this.d.t = Date.now(); if (this.memoria) { this.avisa(); return false; } const ant = this.lee(LLAVE); let t = JSON.stringify(this.d), ok = this.escribe(LLAVE, t);
    if (!ok) { try { this.st.removeItem(RESPALDO); this.st.removeItem(DANADO); } catch { /* sin acceso */ } this.d.hist = this.d.hist.slice(-60); t = JSON.stringify(this.d); ok = this.escribe(LLAVE, t); }
    if (ok && ant && ant !== t && (!this.tResp || Date.now() - this.tResp > 60000)) { this.escribe(RESPALDO, ant); this.tResp = Date.now(); }
    if (!ok && !this.lleno) { this.lleno = true; this.avisos.push('El navegador no dejó guardar tu progreso (espacio lleno o modo privado). Exporta una copia desde el Cuaderno antes de cerrar.'); } if (ok) this.lleno = false; this.avisa(); return ok;
  }
  avisa() { for (const f of this.oyentes) f(this); }
  anota(tipo, id, extra = null) { this.d.hist.push([Date.now(), tipo, id, extra]); if (this.d.hist.length > HISTORIAL) this.d.hist = this.d.hist.slice(-HISTORIAL); }
  exporta() { return JSON.stringify({ app: 'academia-mecatronica', exportado: new Date().toISOString(), datos: this.d }, null, 1); }
  // Importa un respaldo. modo 'fusiona' conserva lo mejor de ambos; 'reemplaza' deja solo el archivo.
  importa(txt, modo = 'fusiona') { let o; try { o = JSON.parse(txt); } catch { throw new Error('El archivo no es un JSON válido.'); } const n = normaliza(esObj(o) && o.datos ? o.datos : o); this.d = modo === 'reemplaza' ? n : fusiona(this.d, n); this.guarda(); return this.d; }
  borra() { this.escribe(RESPALDO, JSON.stringify(this.d)); const p = this.d.pref; this.d = vacio(); this.d.pref = p; this.d.libro.importado = true; this.guarda(); }
  // Lee lo que otra pestaña haya guardado. Vierte los datos en los objetos que ya existen, porque las vistas abiertas
  // guardan referencias a ellos. «salvo» nombra las partes que manda quien llama.
  refresca(salvo = []) { const t = this.lee(LLAVE); if (!t) return; try { const n = normaliza(JSON.parse(t)); if ((n.t ?? 0) <= (this.d.t ?? 0)) return; for (const k in n) if (!salvo.includes(k)) this.d[k] = vierte(this.d[k], n[k]); this.avisa(); } catch { /* se conserva lo que hay en memoria */ } }
}
const vierte = (a, b) => { if (!esObj(a) || !esObj(b)) return b; for (const k in a) if (!(k in b)) delete a[k]; for (const k in b) a[k] = vierte(a[k], b[k]); return a; };
const mejorItem = (a, b) => (!a ? b : !b ? a : { ...a, ...b, ok: Math.max(+a.ok || 0, +b.ok || 0) || a.ok || b.ok || 0, int: Math.max(a.int ?? 0, b.int ?? 0) });
export function fusiona(a, b) {
  const une = (x = {}, y = {}, f) => { const r = { ...x }; for (const k in y) r[k] = k in r ? f(r[k], y[k]) : y[k]; return r; }, ultimo = (x, y) => ((y?.t ?? y?.ult ?? 0) > (x?.t ?? x?.ult ?? 0) ? y : x), texto = (x, y) => (String(y ?? '').length > String(x ?? '').length ? y : x);
  const limpio = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== Infinity && !(esObj(v) && !Object.keys(v).length)));
  const lec = une(a.lec, b.lec, (x, y) => limpio({ ...x, ...y, ini: Math.min(x.ini ?? Infinity, y.ini ?? Infinity), dom: Math.min(x.dom || Infinity, y.dom || Infinity), leido: { ...x.leido, ...y.leido }, ej: une(x.ej, y.ej, mejorItem), quiz: (y.quiz?.mejor ?? 0) > (x.quiz?.mejor ?? 0) ? y.quiz : x.quiz ?? y.quiz, falla: mejorItem(x.falla, y.falla), expl: (y.expl?.txt?.length ?? 0) > (x.expl?.txt?.length ?? 0) ? y.expl : x.expl ?? y.expl }));
  const bool = (x, y) => ({ ...x, ...y }), caps = une(a.libro.caps, b.libro.caps, (x, y) => ({ ...x, ...y, temas: bool(x.temas, y.temas), preg: bool(x.preg, y.preg), retos: bool(x.retos, y.retos), feyn: texto(x.feyn, y.feyn), fallos: Math.max(x.fallos ?? 0, y.fallos ?? 0) }));
  const h = new Map([...a.hist, ...b.hist].map((x) => [x.join('|'), x])); return { ...a, ...b, pref: a.pref, creado: a.creado < b.creado ? a.creado : b.creado, lec, libro: { ...b.libro, ...a.libro, caps, total: { ...b.libro.total, ...a.libro.total } }, notas: une(a.notas, b.notas, texto), labs: une(a.labs, b.labs, (x, y) => ({ ...ultimo(x, y), retos: { ...x.retos, ...y.retos } })), repaso: une(a.repaso, b.repaso, ultimo), proy: une(a.proy, b.proy, (x, y) => ({ ...x, ...y, hitos: { ...x.hitos, ...y.hitos }, notas: { ...x.notas, ...y.notas } })), hist: [...h.values()].sort((x, y) => x[0] - y[0]).slice(-HISTORIAL) };
}
