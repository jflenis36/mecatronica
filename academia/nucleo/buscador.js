// Búsqueda de conceptos sin tildes ni mayúsculas. Puntúa título, temas, apartados y palabras del texto.
import { sinTildes } from './texto.js';
const puntua = (W, campos) => {
  let s = 0;
  for (const w of W) {
    let m = 0;
    for (const [t, p] of campos) { const i = t.indexOf(w); if (i >= 0) m = Math.max(m, i === 0 || !/[a-z]/.test(t[i - 1]) ? p : p / 3); }
    if (!m) return 0; s += m;
  }
  return s;
};
const orden = (L, n) => L.filter((x) => x.p > 0).sort((a, b) => b.p - a.p).slice(0, n);
// lecciones: [{ id, t, cubre }], labs y proyectos: [{ t, d }], INDICE: { id: { ap, pal } }, GLOSARIO: { clave: { t, s } }
export function busca(q, { lecciones, labs, proyectos, INDICE, GLOSARIO }) {
  const W = sinTildes(q).split(/[^a-z0-9+]+/).filter((w) => w.length > 1 || /\d/.test(w)); if (!W.length) return { lec: [], labs: [], glo: [], pro: [] };
  const dos = (l) => ({ l, p: puntua(W, [[sinTildes(l.t), 10], [sinTildes(l.d), 4]]) });
  return {
    lec: orden(lecciones.map((l) => { const i = INDICE[l.id] ?? { ap: [], pal: '' }, a = i.ap.map(sinTildes); return { l, p: puntua(W, [[sinTildes(l.t), 10], [sinTildes(l.cubre.join(' ')), 9], [a.join(' ; '), 5], [i.pal, 1.5]]), ap: i.ap.find((_, k) => W.some((w) => a[k].includes(w))) }; }), 25),
    labs: orden(labs.map(dos), 10), pro: orden(proyectos.map(dos), 6),
    glo: orden(Object.entries(GLOSARIO).map(([k, g]) => ({ k, g, p: puntua(W, [[sinTildes(g.t), 10], [sinTildes(k), 9], [sinTildes(g.s), 2]]) })), 12),
  };
}
