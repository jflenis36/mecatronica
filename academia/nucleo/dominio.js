// Dominio demostrado y repaso espaciado. Todo se deduce de evidencias guardadas, nunca de haber pasado la página.
export const PALABRAS = 60, DIA = 864e5, INTERVALOS = [1, 3, 7, 16, 35, 90];
export const NIVELES = ['', 'Básico', 'Intermedio', 'Avanzado'];
export const palabras = (t) => (t ?? '').trim().split(/\s+/).filter(Boolean).length;
// Evidencias que exige una lección. n describe su contenido: { ej: [niveles], claves: número de ideas, falla: bool }.
export function evidencias(p = {}, n = { ej: [1, 2, 3], claves: 3, falla: true }) {
  const niv = [...new Set(n.ej)].sort(), hechos = niv.filter((k) => n.ej.some((q, i) => q === k && p.ej?.[i]?.ok));
  return [
    { k: 'quiz', t: 'Evaluación conceptual', peso: 25, v: p.quiz?.mejor ?? 0, ok: (p.quiz?.mejor ?? 0) >= 1, f: 'Responde bien toda una ronda.' },
    { k: 'ej', t: 'Ejercicios', peso: 35, v: niv.length ? hechos.length / niv.length : 1, ok: hechos.length === niv.length, f: hechos.length === niv.length ? '' : 'Resuelve uno ' + niv.filter((k) => !hechos.includes(k)).map((k) => NIVELES[k].toLowerCase()).join(', otro ') + '.' },
    ...(n.falla ? [{ k: 'falla', t: 'Diagnóstico', peso: 15, v: p.falla?.ok ? 1 : 0, ok: !!p.falla?.ok, f: 'Encuentra el error del sistema.' }] : []),
    { k: 'expl', t: 'Explicación propia', peso: 25, v: Math.min(1, palabras(p.expl?.txt) / PALABRAS) * 0.5 + 0.5 * Math.min(1, (p.expl?.claves?.length ?? 0) / (n.claves || 1)), ok: palabras(p.expl?.txt) >= PALABRAS && (p.expl?.claves?.length ?? 0) >= n.claves, f: 'Explícalo con tus palabras y comprueba las ideas clave.' },
  ];
}
export function nivel(p, n) { const E = evidencias(p, n), T = E.reduce((s, e) => s + e.peso, 0); return E.reduce((s, e) => s + e.peso * e.v, 0) / T; }
// Estado visible: nuevo, curso, dominado, repasar (dominado con repaso vencido) o firme (dos repasos superados).
export function estado(p, rep, ahora = Date.now()) { if (!p || !Object.keys(p).length) return 'nuevo'; if (!p.dom) return 'curso'; if (rep && rep.sig <= ahora) return 'repasar'; return (rep?.n ?? 0) >= 2 ? 'firme' : 'dominado'; }
export const ESTADOS = { nuevo: 'Sin empezar', curso: 'En curso', dominado: 'Dominado', repasar: 'Toca repasar', firme: 'Dominado y firme' };
// Registra si la lección alcanza el dominio con las evidencias actuales. Devuelve verdadero la primera vez.
export function actualiza(d, id, n, ahora = Date.now()) { const p = d.lec[id]; if (!p) return false; if (evidencias(p, n).every((e) => e.ok) && !p.dom) { p.dom = ahora; d.repaso[id] = { n: 0, sig: ahora + INTERVALOS[0] * DIA, t: ahora }; return true; } return false; }
// Resultado de un repaso: si pasa, el siguiente se aleja; si falla, vuelve a empezar.
export function repasa(d, id, bien, ahora = Date.now()) { const r = (d.repaso[id] ??= { n: 0, sig: ahora, t: ahora }); r.n = bien ? Math.min(INTERVALOS.length - 1, r.n + 1) : 0; r.sig = ahora + INTERVALOS[bien ? r.n : 0] * DIA; r.t = ahora; r.fallos = bien ? r.fallos ?? 0 : (r.fallos ?? 0) + 1; return r; }
export const pendientes = (d, ahora = Date.now()) => Object.entries(d.repaso).filter(([id, r]) => d.lec[id] && r.sig <= ahora).sort((a, b) => a[1].sig - b[1].sig).map(([id]) => id);
