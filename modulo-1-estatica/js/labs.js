// Los cinco laboratorios: parámetros por contexto, escena 3D, lecturas, retos y misión.
import * as F from './fisica.js';
import { THREE, COLOR as C, bloque, cilindro, esfera, rueda, grupo, persona, cable } from './escena.js';

const { rad, G } = F;
const nf = (v, d) => v.toLocaleString('es', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false });
export const num = (v, d) => { const a = Math.abs(v); d ??= a >= 100 ? 0 : a >= 10 ? 1 : 2; if (a < 0.5 * 10 ** -d) v = 0; return nf(v, d); };
export const newtons = (v) => (Math.abs(v) >= 1000 ? num(v / 1000) + ' kN' : num(v) + ' N');
const nm = (v) => (Math.abs(v) >= 1000 ? num(v / 1000) + ' kN·m' : num(v) + ' N·m');
const a3 = (v) => [v.x, v.z, -v.y];
const entre = (a, b, paso) => +(a + Math.round((Math.random() * (b - a)) / paso) * paso).toFixed(4);

// ================= 1. Vectores =================
const vectores = {
  id: 'vectores', nombre: 'Vectores',
  controles: [['F1', 'Fuerza F₁'], ['a1', 'Dirección de F₁', '°'], ['F2', 'Fuerza F₂'], ['a2', 'Dirección de F₂', '°'], ['el', 'Elevación', '°']],
  ver: [['comp', 'Componentes'], ['equi', 'Fuerza equilibrante']],
  rangos: {
    vida: { u: 'N', k: 1, F1: [50, 400, 10, 250], a1: [0, 360, 1, 30], F2: [50, 400, 10, 300], a2: [0, 360, 1, 120], el: [0, 50, 1, 0] },
    proyecto: { u: 'N', k: 1, F1: [5, 60, 1, 40], a1: [0, 360, 1, 40], F2: [5, 60, 1, 30], a2: [0, 360, 1, 160], el: [-65, -20, 1, -45] },
    industria: { u: 'kN', k: 1000, F1: [100, 800, 10, 500], a1: [0, 360, 1, 25], F2: [100, 800, 10, 500], a2: [0, 360, 1, 335] },
  },
  vista: { mira: [0, 0.9, 0], desde: [3.5, 9.5, 10.5] },
  calc(p, r) {
    const e1 = r.el && r.el[0] < 0 ? p.el : 0, e2 = p.el ?? 0;
    const v1 = F.vector(p.F1 * r.k, p.a1, e1), v2 = F.vector(p.F2 * r.k, p.a2, e2), R = F.suma(v1, v2);
    return { v1, v2, R, e1, e2, N: F.norma(R), ang: (F.deg(Math.atan2(R.y, R.x)) + 360) % 360 };
  },
  montar(S, ctx, r) {
    const g = S.raiz, h = { vida: 1.1, proyecto: 3, industria: 1 }[ctx], o = [0, h, 0];
    let pers = [];
    if (ctx === 'vida') {
      bloque(g, C.madera, [1.3, 1, 1.3], [0, 0.5, 0]); bloque(g, 0xb97f49, [1.4, 0.12, 0.2], [0, 0.98, 0]);
      pers = [persona(g, C.a), persona(g, C.b)].map((q) => ({ q, col: cilindro(g, C.metal, 0.45, 1) }));
    } else if (ctx === 'proyecto') {
      cilindro(g, C.metal, 0.07, 3, [0, 1.5, 0]); cilindro(g, C.oscuro, 0.5, 0.12, [0, 0.06, 0]);
      const y = grupo(g, [0, 3.3, 0]); cilindro(y, C.claro, 0.03, 0.7); for (const q of [-0.1, 0.1, 0.3]) bloque(y, C.claro, [0.9 - q, 0.04, 0.04], [0, q, 0]);
      pers = [C.a, C.b].map((c) => ({ q: bloque(g, c, [0.35, 0.22, 0.35]) }));
    } else {
      const casco = grupo(g); const f = new THREE.Shape(); f.moveTo(-1.7, -0.6); f.lineTo(0.7, -0.6); f.quadraticCurveTo(1.5, -0.45, 1.9, 0); f.quadraticCurveTo(1.5, 0.45, 0.7, 0.6); f.lineTo(-1.7, 0.6); f.closePath();
      const geo = new THREE.ExtrudeGeometry(f, { depth: 0.7, bevelEnabled: false }); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: C.rojo, roughness: 0.6 })); m.rotation.x = -Math.PI / 2; m.castShadow = true; casco.add(m);
      bloque(casco, C.claro, [0.6, 0.7, 0.9], [-1.2, 1.05, 0]); for (const x of [-0.5, 0.1, 0.7]) bloque(casco, x > 0 ? C.a : C.c, [0.5, 0.35, 0.8], [x, 0.87, 0]);
      casco.position.x = -1.7;
      pers = [C.a, C.b].map((c) => { const q = grupo(g); bloque(q, C.oscuro, [0.9, 0.35, 0.45], [0, 0.17, 0]); bloque(q, c, [0.35, 0.4, 0.32], [0.1, 0.52, 0]); return { q }; });
    }
    const cs = [cable(g), cable(g)], f1 = S.flecha(C.a), f2 = S.flecha(C.b), fr = S.flecha(C.r), fe = S.flecha(C.c), comp = [0, 1, 2].map(() => S.flecha(C.c));
    const par = [cable(g, C.b, 0.015), cable(g, C.a, 0.015)], ejes = [['x', [5.6, 0.1, 0]], ['y', [0, 0.1, -5.2]]].map(([t, q]) => { const e = S.etiqueta(); e.texto(t); e.pos.set(...q); return e; });
    bloque(g, C.c, [10.6, 0.02, 0.03], [0, 0.01, 0]); bloque(g, C.c, [0.03, 0.02, 9.8], [0, 0.01, 0]);
    return {
      act(p, o2) {
        const c = vectores.calc(p, r), esc = 2.9 / (r.F1[1] * r.k), pt = (v, s = esc) => { const q = a3(v); return q.map((n, i) => n * s + o[i]); };
        [[c.v1, p.a1, c.e1], [c.v2, p.a2, c.e2]].forEach(([, a, e], i) => {
          let L = 4.3; if (e < 0) L = h / Math.sin(rad(-e)); if (ctx === 'industria') L = 4.6;
          const q = pt(F.vector(1, a, e), L), w = pers[i];
          cs[i].poner(o, q);
          if (ctx === 'vida') { const y = Math.max(0, q[1] - 1.1); w.q.position.set(q[0], y, q[2]); w.col.visible = y > 0.02; w.col.scale.y = Math.max(y, 0.02); w.col.position.set(q[0], y / 2, q[2]); }
          else if (ctx === 'proyecto') w.q.position.set(q[0], 0.11, q[2]);
          else { w.q.position.set(q[0], 0, q[2]); w.q.rotation.y = rad(a); }
        });
        const n = o2.oculto, l = (s, v) => (n ? s : `${s} ${newtons(v)}`);
        f1.poner(o, a3(c.v1), p.F1 * r.k * esc, l('F₁', p.F1 * r.k)); f2.poner(o, a3(c.v2), p.F2 * r.k * esc, l('F₂', p.F2 * r.k));
        const R = n ? 0 : c.N * esc; fr.poner(o, a3(c.R), R, l('R', c.N)); fe.poner(o, a3(c.R).map((x) => -x), o2.equi ? R : 0, 'Equilibrante');
        par.forEach((q) => (q.m.visible = !n)); par[0].poner(pt(c.v1), pt(c.R)); par[1].poner(pt(c.v2), pt(c.R));
        const e = a3(c.R); comp.forEach((q, i) => { const d = [0, 0, 0]; d[i] = e[i]; q.poner(o, d, o2.comp && !n ? Math.abs(e[i]) * esc : 0, ['Rx', 'Rz', 'Ry'][i]); });
      },
    };
  },
  lecturas(p, r) {
    const c = vectores.calc(p, r), l = [['Resultante R', newtons(c.N), c.N < 0.03 * p.F1 * r.k ? 'ok' : ''], ['Dirección en planta', c.N < 1e-6 ? 'sin dirección' : num(c.ang, 0) + '°'], ['Rx', newtons(c.R.x)], ['Ry', newtons(c.R.y)]];
    if (r.el) l.push(['Rz (vertical)', newtons(c.R.z)]); return l;
  },
  reto(r) {
    const p = { F1: entre(r.F1[0], r.F1[1], r.F1[2]), a1: entre(0, 80, 5), F2: entre(r.F2[0], r.F2[1], r.F2[2]), a2: entre(100, 200, 5) }; if (r.el) p.el = r.el[0] < 0 ? -45 : 0;
    const v = vectores.calc(p, r).N / r.k;
    return { p, texto: `F₁ = ${p.F1} ${r.u} a ${p.a1}° y F₂ = ${p.F2} ${r.u} a ${p.a2}°${p.el ? `, ambas con elevación de ${p.el}°` : ''}. ¿Cuánto mide la resultante?`, v, u: r.u, tol: 0.02,
      trampas: [[p.F1 + p.F2, 'Sumaste las magnitudes como si ambas fuerzas apuntaran al mismo lado. ¿Qué parte de cada una se cancela?'], ...(p.el ? [[Math.hypot(...['x', 'y'].map((k) => vectores.calc(p, r).R[k])) / r.k, 'Resolviste solo la planta. Los tensores también tiran hacia abajo: falta un eje.']] : [])],
      pistas: ['Descompón cada fuerza en sus ejes antes de sumar nada.', 'Suma por separado todas las componentes de cada eje. ¿Alguna es negativa?', 'Con las sumas por eje, ¿qué teorema te da la magnitud?'] };
  },
  mision: { texto: 'Deja F₁ entre 40° y 50°. Mueve solo F₂ para que la resultante horizontal apunte justo hacia +x (±1°).', ok: (p, r) => { const c = vectores.calc(p, r); return p.a1 >= 40 && p.a1 <= 50 && c.N > 0 && Math.min(c.ang, 360 - c.ang) <= 1; } },
};

// ================= 2. Equilibrio con cables =================
const cables = {
  id: 'cables', nombre: 'Cables',
  controles: [['m', 'Masa colgada'], ['a', 'Ángulo del cable 1', '°'], ['b', 'Ángulo del cable 2', '°']],
  ver: [['comp', 'Componentes'], ['dcl', 'Solo el diagrama de cuerpo libre']],
  rangos: {
    vida: { u: 'kg', k: 1, lim: 250, m: [1, 30, 1, 12], a: [5, 80, 1, 30], b: [5, 80, 1, 50] },
    proyecto: { u: 'kg', k: 1, lim: 40, m: [0.5, 5, 0.1, 2], a: [5, 80, 1, 40], b: [5, 80, 1, 40] },
    industria: { u: 't', k: 1000, lim: 80000, m: [1, 10, 0.5, 6], a: [5, 80, 1, 60], b: [5, 80, 1, 45] },
  },
  vista: { mira: [0, 2.6, 0], desde: [2.5, 4.2, 12.5] },
  calc: (p, r) => { const t = F.tensiones(p.m * r.k, p.a, p.b); return { ...t, roto: Math.max(t.T1, t.T2) > r.lim }; },
  montar(S, ctx, r) {
    const g = S.raiz, A = 5, deco = grupo(g), lados = [grupo(deco), grupo(deco)];
    lados.forEach((q) => {
      if (ctx === 'industria') { bloque(q, C.oscuro, [0.8, 0.35, 0.7], [0, A + 0.18, 0]); cilindro(q, C.metal, 0.12, 0.3, [0, A - 0.05, 0]); }
      else { cilindro(q, ctx === 'vida' ? C.madera : C.metal, 0.1, A + 0.15, [0, (A + 0.15) / 2, 0]); cilindro(q, C.oscuro, 0.45, 0.1, [0, 0.05, 0]); esfera(q, C.claro, 0.13, [0, A, 0]); }
    });
    if (ctx === 'industria') { bloque(deco, C.a, [8.6, 0.5, 0.5], [0, A + 0.6, 0]); for (const x of [-4.1, 4.1]) bloque(deco, C.metal, [0.35, A + 0.4, 0.5], [x, (A + 0.4) / 2, -0.01]); }
    const carga = grupo(g), cuerpo = grupo(carga); let alto = 0.5;
    if (ctx === 'vida') { cilindro(cuerpo, C.oscuro, 0.02, 0.4, [0, -0.2, 0]); cilindro(cuerpo, C.claro, 0.55, 0.5, [0, -0.6, 0], 0.18); esfera(cuerpo, C.a, 0.2, [0, -0.85, 0]); alto = 1.05; }
    else if (ctx === 'proyecto') { bloque(cuerpo, C.oscuro, [0.9, 0.12, 0.5], [0, -0.1, 0]); bloque(cuerpo, C.goma, [0.6, 0.42, 0.42], [0, -0.4, 0]); const l = cilindro(cuerpo, C.c, 0.16, 0.3, [0, -0.4, 0.3]); l.rotation.x = Math.PI / 2; alto = 0.65; }
    else { cilindro(cuerpo, C.metal, 0.05, 0.4, [0, -0.2, 0]); bloque(cuerpo, C.b, [1.9, 0.75, 0.9], [0, -0.78, 0]); for (let i = -4; i < 5; i++) bloque(cuerpo, 0xd9503e, [0.06, 0.75, 0.96], [i * 0.21, -0.78, 0]); alto = 1.2; }
    esfera(carga, C.r, 0.11);
    const c1 = cable(g), c2 = cable(g), f1 = S.flecha(C.a), f2 = S.flecha(C.b), fw = S.flecha(C.r), comp = [0, 1, 2, 3].map((i) => S.flecha(C.c));
    let pend = null, cae = false, geoAct;
    const pinta = (cb, u) => cb.m.material.color.lerpColors(new THREE.Color(C.claro), new THREE.Color(0xff3b2f), Math.min(1, u) ** 2);
    return {
      act(p, o) {
        const c = cables.calc(p, r), ta = Math.tan(rad(p.a)), tb = Math.tan(rad(p.b)), k = (ta * tb) / (ta + tb), L = Math.min(6.4, 2.6 / k), d = L * k, xa = -L / 2, xb = L / 2, n = [xa + d / ta, A - d, 0];
        geoAct = { n, xa, xb }; const s = 1.9 / (r.m[1] * r.k * G), roto = c.roto && !o.oculto;
        lados[0].position.x = xa; lados[1].position.x = xb; deco.visible = cuerpo.visible = !o.dcl;
        const quita = () => [f1, f2, fw, ...comp].forEach((q) => q.quitar());
        if (roto) {
          quita(); c1.m.visible = c2.m.visible = true; const uno = c.T1 >= c.T2, piv = uno ? xb : xa, sobre = uno ? c1 : c2;
          sobre.m.visible = false; pinta(uno ? c2 : c1, 0.4);
          if (!cae) pend = { piv, l: Math.hypot(n[0] - piv, d), t: Math.atan2(n[0] - piv, d), w: 0, viva: uno ? c2 : c1 };
          cae = true; return;
        }
        cae = false; pend = null; carga.position.set(...n); carga.rotation.z = 0; const va = !o.dcl; c1.m.visible = c2.m.visible = va;
        c1.poner([xa, A, 0], n); c2.poner([xb, A, 0], n); pinta(c1, o.oculto ? 0 : c.T1 / r.lim); pinta(c2, o.oculto ? 0 : c.T2 / r.lim);
        const v1 = [-Math.cos(rad(p.a)), Math.sin(rad(p.a)), 0], v2 = [Math.cos(rad(p.b)), Math.sin(rad(p.b)), 0], t = (q, v) => (o.oculto ? q : `${q} ${newtons(v)}`), of = [n[0], n[1], 0.15];
        f1.poner(of, v1, o.oculto ? 1.2 : Math.min(c.T1 * s, 5), t('T₁', c.T1)); f2.poner(of, v2, o.oculto ? 1.2 : Math.min(c.T2 * s, 5), t('T₂', c.T2)); fw.poner(o.dcl ? of : [n[0], n[1] - alto * 0.5, 0.6], [0, -1, 0], c.W * s, t('W', c.W));
        const cp = o.comp && !o.oculto; [[c.T1, v1], [c.T2, v2]].forEach(([T, v], i) => { comp[i * 2].poner(of, [v[0], 0, 0], cp ? Math.abs(T * v[0] * s) : 0, `T${'₁₂'[i]}x`); comp[i * 2 + 1].poner([of[0] + (i ? 0.14 : -0.14), of[1], 0.15], [0, 1, 0], cp ? T * v[1] * s : 0, `T${'₁₂'[i]}y`); });
      },
      tick(dt) {
        if (!pend) return false;
        for (let i = 0; i < 4; i++) { pend.w += (-(G / pend.l) * Math.sin(pend.t) - 0.5 * pend.w) * (dt / 4) * 1.6; pend.t += pend.w * (dt / 4) * 1.6; }
        const x = pend.piv + pend.l * Math.sin(pend.t), y0 = A - pend.l * Math.cos(pend.t), y = Math.max(alto + 0.02, y0);
        carga.position.set(x, y, 0.75); pend.viva.poner([pend.piv, A, 0], [x, y, 0.75]);
        if (y0 < y) pend.w *= 0.9; if (Math.abs(pend.w) < 0.003 && Math.abs(Math.sin(pend.t)) < 0.01) pend = null; return true;
      },
    };
  },
  lecturas(p, r) { const c = cables.calc(p, r), e = (t) => (t > r.lim ? 'mal' : t > 0.8 * r.lim ? 'ojo' : 'ok'); return [['Peso W', newtons(c.W)], ['Límite de cada cable', newtons(r.lim)], ['Tensión T₁', newtons(c.T1), e(c.T1)], ['Tensión T₂', newtons(c.T2), e(c.T2)]]; },
  aviso: (p, r) => (cables.calc(p, r).roto ? 'Se rompió el cable más tensado. Abre los ángulos o baja la masa.' : ''),
  reto(r) {
    let p, c; do { p = { m: entre(r.m[0], r.m[1], r.m[2]), a: entre(15, 75, 5), b: entre(15, 75, 5) }; c = cables.calc(p, r); } while (p.a === p.b || c.roto);
    const u = r.k > 1 ? 'kN' : 'N', q = r.k > 1 ? 1000 : 1;
    return { p, texto: `Cuelgan ${num(p.m, p.m % 1 ? 1 : 0)} ${r.u}. El cable 1 está a ${p.a}° y el cable 2 a ${p.b}° de la horizontal. ¿Cuánto vale T₁?`, v: c.T1 / q, u, tol: 0.02,
      trampas: [[c.W / 2 / q, 'Repartiste el peso por mitades. Eso solo vale para la componente vertical y con ángulos iguales.'], [c.T2 / q, 'Ese valor es el del otro cable. ¿Qué ángulo pertenece a cada tensión?'], [p.m * r.k / q, 'Usaste la masa como si fuera una fuerza.']],
      pistas: ['Dibuja el nudo aislado: ¿cuántas fuerzas lo tocan?', 'En horizontal solo aparecen T₁ y T₂. Escribe esa ecuación y despeja T₂.', 'Lleva ese T₂ a la suma vertical. Queda una sola incógnita.'] };
  },
  mision: { texto: 'Cuelga la masa máxima del control sin romper ningún cable, con al menos un cable a 45° o menos.', ok: (p, r) => p.m >= r.m[1] && Math.min(p.a, p.b) <= 45 && !cables.calc(p, r).roto },
};

// ================= 3. Momentos =================
const momentos = {
  id: 'momentos', nombre: 'Momentos',
  controles: [['m1', 'Masa izquierda'], ['d1', 'Distancia izquierda', 'm'], ['m2', 'Masa derecha'], ['d2', 'Distancia derecha', 'm']],
  ver: [['comp', 'Brazos de palanca']],
  rangos: {
    vida: { u: 'kg', k: 1, e: 1.6, m1: [10, 100, 1, 70], d1: [0.4, 2.5, 0.05, 1], m2: [10, 100, 1, 35], d2: [0.4, 2.5, 0.05, 1.5] },
    proyecto: { u: 'kg', k: 1, e: 10, m1: [0.1, 3, 0.05, 1], d1: [0.04, 0.2, 0.005, 0.1], m2: [0.05, 1, 0.05, 0.4], d2: [0.05, 0.4, 0.005, 0.3] },
    industria: { u: 't', k: 1000, e: 0.1, m1: [2, 20, 0.5, 12], d1: [5, 15, 0.5, 12], m2: [0.5, 10, 0.5, 3], d2: [5, 50, 0.5, 30] },
  },
  vista: { mira: [0, 1.9, 0], desde: [2.5, 4.5, 12.5] },
  calc: (p, r) => { const i = G * p.m1 * r.k * p.d1, d = G * p.m2 * r.k * p.d2; return { i, d, M: d - i, eq: Math.abs(d - i) < 0.01 * Math.max(d, i) }; },
  montar(S, ctx, r) {
    const g = S.raiz, H = { vida: 1, proyecto: 1.8, industria: 4 }[ctx], e = r.e, brazo = grupo(g, [0, H, 0]), b1 = r.d1[1] * e, b2 = r.d2[1] * e;
    if (ctx === 'vida') { const t = cilindro(g, C.metal, 0.55, H, [0, H / 2, 0], 0.08); t.scale.z = 1.2; bloque(brazo, C.madera, [b1 + b2 + 0.6, 0.12, 0.6], [0, 0.06, 0]); }
    else if (ctx === 'proyecto') { bloque(g, C.oscuro, [1.5, 0.25, 1.2], [0, 0.12, 0]); bloque(g, C.metal, [0.6, H, 0.5], [0, H / 2, -0.35]); const s = cilindro(g, C.b, 0.34, 0.5, [0, H, 0]); s.rotation.x = Math.PI / 2; bloque(brazo, C.claro, [b1 + b2 + 0.3, 0.2, 0.22], [(b2 - b1) / 2, 0, 0.2]); }
    else { for (const x of [-0.25, 0.25]) for (const z of [-0.25, 0.25]) cilindro(g, C.a, 0.05, H, [x, H / 2, z]); for (let y = 0.3; y < H; y += 0.5) bloque(g, C.a, [0.55, 0.06, 0.55], [0, y, 0]); bloque(g, C.metal, [1.7, 0.3, 1.7], [0, 0.15, 0]); bloque(brazo, C.a, [b1 + b2 + 0.4, 0.14, 0.4], [(b2 - b1) / 2, 0.08, 0]); bloque(brazo, C.a, [b1 + b2 - 0.4, 0.06, 0.1], [(b2 - b1) / 2, 0.42, 0]); for (let x = -b1 + 0.3; x < b2; x += 0.45) { const q = bloque(brazo, C.a, [0.05, 0.4, 0.05], [x, 0.25, 0]); q.rotation.z = 0.5; } bloque(brazo, C.claro, [0.5, 0.55, 0.5], [0.1, -0.25, 0.35]); }
    const w1 = grupo(brazo), w2 = grupo(brazo); let z1 = 0, z2 = 0;
    if (ctx === 'vida') { persona(w1, C.a, [0, 0.02, 0]); persona(w2, C.b, [0, 0.02, 0]); }
    else if (ctx === 'proyecto') { bloque(w1, C.a, [0.5, 0.6, 0.5], [0, 0, 0.2]); bloque(w2, C.metal, [0.12, 0.5, 0.12], [0, -0.3, 0.2]); esfera(w2, C.b, 0.3, [0, -0.7, 0.2]); }
    else { bloque(w1, C.metal, [0.6, 0.9, 0.7], [0, -0.35, 0]); cilindro(w2, C.oscuro, 0.02, 1.6, [0, -0.8, 0]); bloque(w2, C.b, [0.7, 0.5, 0.6], [0, -1.8, 0]); }
    const f1 = S.flecha(C.a), f2 = S.flecha(C.b), dim = [cable(g, C.a, 0.025), cable(g, C.b, 0.025)], et = [S.etiqueta(), S.etiqueta()];
    const arcoG = grupo(g, [0, H, 0.75]), arcoMat = new THREE.MeshBasicMaterial({ color: C.r }); let arco = null, ult = '';
    const em = S.etiqueta(); let th = 0, meta = 0, P, O;
    const pinta = () => {
      brazo.rotation.z = th; const p = P, o = O, c = momentos.calc(p, r), s = 1.6 / Math.max(r.m1[1], r.m2[1]);
      const pos = (x) => [x * Math.cos(th), H + x * Math.sin(th), 0.55], a = pos(-p.d1 * e), b = pos(p.d2 * e), t = (n, v) => (o.oculto ? n : `${n} ${newtons(v)}`);
      f1.poner(a, [0, -1, 0], Math.max(0.25, p.m1 * s), t('W₁', p.m1 * r.k * G)); f2.poner(b, [0, -1, 0], Math.max(0.25, p.m2 * s), t('W₂', p.m2 * r.k * G));
      [a, b].forEach((q, i) => { dim[i].m.visible = !!o.comp; const y = H + (ctx === 'industria' ? 0.95 : 0.3); dim[i].poner([0, y, 0.6], [q[0], y, 0.6]); et[i].texto(o.comp ? `${num(i ? p.d2 : p.d1)} m` : ''); et[i].pos.set(q[0] / 2, y + 0.25, 0.6); });
      const mag = Math.abs(c.M) / Math.max(c.i, c.d), clave = o.oculto || c.eq ? '' : (c.M > 0 ? 'h' : 'a') + mag.toFixed(2);
      if (clave !== ult) { ult = clave; if (arco) { arco.traverse((q) => q.geometry?.dispose()); arcoG.remove(arco); arco = null; } if (clave) { const l = 0.6 + mag * 2.6; arco = new THREE.Group(); arco.add(new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.055, 10, 40, l), arcoMat)); const pt = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.36, 18), arcoMat); pt.position.set(0.85 * Math.cos(l), 0.85 * Math.sin(l), 0); pt.rotation.z = l; arco.add(pt); if (c.M > 0) arco.rotation.y = Math.PI; arcoG.add(arco); } }
      em.pos.set(0, H + 1.45, 0.75); em.texto(o.oculto ? '' : c.eq ? 'M ≈ 0' : `M ${nm(Math.abs(c.M))}`);
    };
    return {
      act(p, o) { P = p; O = o; w1.position.x = -p.d1 * e; w2.position.x = p.d2 * e; const v1 = Math.cbrt(p.m1 / r.m1[1]), v2 = Math.cbrt(p.m2 / r.m2[1]); w1.scale.setScalar(0.45 + 0.6 * v1); w2.scale.setScalar(0.45 + 0.6 * v2); const c = momentos.calc(p, r), tope = ctx === 'vida' ? 0.19 : ctx === 'industria' ? 0.07 : 0.22; meta = o.oculto || c.eq ? 0 : -Math.sign(c.M) * tope; pinta(); },
      tick(dt) { if (Math.abs(meta - th) < 5e-4) { if (th !== meta) { th = meta; pinta(); return true; } return false; } th += (meta - th) * Math.min(1, dt * 4); pinta(); return true; },
    };
  },
  lecturas(p, r) { const c = momentos.calc(p, r); return [['Momento izquierdo', nm(c.i)], ['Momento derecho', nm(c.d)], ['Momento neto', nm(Math.abs(c.M)), c.eq ? 'ok' : 'ojo'], ['Gana', c.eq ? 'nadie: equilibrio' : c.M > 0 ? 'la derecha' : 'la izquierda']]; },
  reto(r) {
    let p, v; do { p = { m1: entre(...r.m1), d1: entre(...r.d1), m2: entre(...r.m2), d2: r.d2[3] }; p.d2 = r.d2[0]; v = (p.m1 * p.d1) / p.m2; } while (v < r.d2[0] * 1.3 || v > r.d2[1] || Math.abs(v - p.d1) < 0.1 * v);
    return { p, texto: `A la izquierda hay ${num(p.m1)} ${r.u} a ${num(p.d1, 3)} m del pivote. ¿A qué distancia deben ir ${num(p.m2)} ${r.u} a la derecha para equilibrar?`, v, u: 'm', tol: 0.02, alAcertar: { d2: v },
      trampas: [[p.d1, 'Igualaste las distancias. Eso solo funciona si las masas también son iguales.'], [(p.m2 * p.d1) / p.m1, 'Invertiste la relación: la masa menor, ¿va más cerca o más lejos?']],
      pistas: ['¿Qué producto mide la capacidad de girar de cada lado?', 'En equilibrio, esos dos productos son iguales. ¿Hace falta conocer g?'] };
  },
  mision: { texto: 'Logra el equilibrio con una masa al menos dos veces mayor que la otra.', ok: (p, r) => { const c = momentos.calc(p, r); return c.eq && Math.max(p.m1 / p.m2, p.m2 / p.m1) >= 2; } },
};

// ================= 4. Centro de masa y vuelco =================
const vuelco = {
  id: 'vuelco', nombre: 'Centro de masa',
  controles: [['m', 'Masa de la carga'], ['h', 'Altura de la carga', 'm'], ['x', 'Desplazamiento de la carga', 'm'], ['t', 'Inclinación del piso', '°']],
  ver: [['comp', 'Vertical del centro de masa']],
  rangos: {
    vida: { u: 'kg', k: 1, e: 1.9, M: 30, X: 0, H: 0.9, b: 0.4, m: [5, 60, 1, 40], h: [0.2, 1.7, 0.05, 1.4], x: [-0.1, 0.1, 0.01, 0], t: [0, 35, 0.5, 0] },
    proyecto: { u: 'kg', k: 1, e: 9, M: 2, X: 0, H: 0.06, b: 0.2, m: [0.2, 3, 0.1, 1.5], h: [0.05, 0.4, 0.01, 0.3], x: [-0.08, 0.08, 0.005, 0], t: [0, 45, 0.5, 0] },
    industria: { u: 't', k: 1000, e: 1, M: 3000, X: -0.3, H: 0.6, b: 1.6, m: [0.2, 2.5, 0.1, 1.5], h: [0.3, 4, 0.1, 2], x: [1.2, 1.8, 0.05, 1.3], t: [0, 35, 0.5, 0] },
  },
  vista: { mira: [0, 1.7, 0], desde: [4, 4.6, 12] },
  calc(p, r) { const cm = F.centroMasa([{ m: r.M, x: r.X, h: r.H }, { m: p.m * r.k, x: p.x, h: p.h }]); return { cm, ...F.estabilidad(cm, r.b, p.t) }; },
  montar(S, ctx, r) {
    const g = S.raiz, e = r.e, B = (r.b / 2) * e, plat = grupo(g, [0, 0.35, 0]);
    bloque(plat, C.metal, [8, 0.16, 3], [0, -0.08, 0]); cilindro(g, C.oscuro, 0.3, 2.6, [0, 0.12, 0]).rotation.x = Math.PI / 2;
    const huella = bloque(plat, C.c, [2 * B, 0.02, 2.4], [0, 0.012, 0]); huella.material = new THREE.MeshBasicMaterial({ color: C.c });
    const piv = grupo(plat), cu = grupo(piv), carga = grupo(cu);
    if (ctx === 'vida') { for (const x of [-B + 0.04, B - 0.04]) bloque(cu, C.madera, [0.08, 3.5, 1.5], [x, 1.75, 0]); for (const y of [0.1, 0.95, 1.8, 2.65, 3.45]) bloque(cu, C.madera, [2 * B, 0.07, 1.5], [0, y, 0]); [C.a, C.b, C.c, C.rojo, C.claro, C.a].forEach((c, i) => bloque(carga, c, [0.42, 0.4 + (i % 3) * 0.05, 0.16], [0, 0, -0.5 + i * 0.2])); }
    else if (ctx === 'proyecto') { bloque(cu, C.b, [2 * B + 0.1, 0.35, 1.2], [0, 0.6, 0]); for (const x of [-B, B]) for (const z of [-0.72, 0.72]) rueda(cu, 0.36, 0.2, [x, 0.36, z]); cilindro(cu, C.metal, 0.05, 3.3, [0, 2.2, -0.35]); bloque(carga, C.a, [0.7, 0.42, 0.55], [0, 0, 0]); bloque(carga, C.oscuro, [0.72, 0.1, 0.57], [0, 0.1, 0]); }
    else { bloque(cu, C.a, [1.9, 0.7, 1.1], [-0.35, 0.65, 0]); bloque(cu, C.oscuro, [0.5, 0.55, 1.1], [-1.15, 0.95, 0]); for (const x of [-0.55, 0.35]) for (const z of [-0.5, 0.5]) cilindro(cu, C.oscuro, 0.04, 1.2, [x, 1.55, z]); bloque(cu, C.oscuro, [1.05, 0.07, 1.15], [-0.1, 2.15, 0]); for (const x of [-B, B]) for (const z of [-0.6, 0.6]) rueda(cu, 0.3, 0.2, [x, 0.3, z]); for (const z of [-0.3, 0.3]) bloque(cu, C.metal, [0.1, 4.3, 0.1], [0.85, 2.3, z]); bloque(carga, C.madera, [0.75, 0.6, 0.9], [0, 0, 0]); for (const z of [-0.3, 0.3]) bloque(carga, C.metal, [1.1, 0.06, 0.12], [-0.1, -0.33, z]); }
    const fz = 0.95, cg = esfera(cu, C.r, 0.16, [0, 0, fz]); cg.material = new THREE.MeshBasicMaterial({ color: C.r }); const ecg = S.etiqueta(cu); const pl = cable(plat, C.r, 0.03), pie = esfera(plat, C.r, 0.09);
    let cae = null, c, prev = false;
    return {
      act(p, o) {
        c = vuelco.calc(p, r); plat.rotation.z = -rad(p.t); carga.position.set(p.x * e, p.h * e, 0); carga.scale.setScalar(0.7 + 0.45 * Math.cbrt(p.m / r.m[1]));
        const mal = c.margen < 0 && !o.oculto; cg.position.set(c.cm.x * e, c.cm.h * e, fz); cg.visible = !o.oculto; ecg.pos.set(c.cm.x * e, c.cm.h * e + 0.35, fz); ecg.texto(o.oculto ? '' : 'Centro de masa');
        const v = !!o.comp && !o.oculto && !mal; pl.m.visible = pie.visible = v; pl.poner([c.cm.x * e, c.cm.h * e, fz], [c.apoyo * e, 0, fz]); pie.position.set(c.apoyo * e, 0.03, fz);
        huella.material.color.set(mal ? 0xff3b2f : c.margen < 0.2 * r.b / 2 && !o.oculto ? C.a : C.c);
        if (!mal) { cae = null; prev = false; piv.rotation.z = 0; piv.position.x = 0; cu.position.x = 0; } else if (!prev) { prev = true; const s = c.lado; cae = { s, a: 0, w: 0.25 }; piv.position.x = s * B; cu.position.x = -s * B; }
      },
      tick(dt) { if (!cae) return false; cae.w += dt * (1.5 + 7 * Math.sin(cae.a)); cae.a += cae.w * dt; const fin = ctx === 'industria' && cae.s > 0 ? 0.32 : Math.PI / 2; if (cae.a >= fin) { cae.a = fin; piv.rotation.z = -cae.s * fin; cae = null; return true; } piv.rotation.z = -cae.s * cae.a; return true; },
    };
  },
  lecturas(p, r) { const c = vuelco.calc(p, r), cm = (v) => (r.b < 1 ? num(v * 100, 1) + ' cm' : num(v, 2) + ' m'); return [['Altura del centro de masa', cm(c.cm.h)], ['Margen hasta el borde', cm(c.margen), c.margen < 0 ? 'mal' : c.margen < 0.1 * r.b ? 'ojo' : 'ok'], ['Medio ancho de la base', cm(r.b / 2)], ['Estado', c.margen < 0 ? 'vuelca' : 'estable', c.margen < 0 ? 'mal' : 'ok']]; },
  aviso: (p, r) => (vuelco.calc(p, r).margen < 0 ? 'Volcó: la vertical del centro de masa salió de la base. Corrige un control para levantarlo.' : ''),
  reto(r) {
    let p, c; do { p = { m: entre(...r.m), h: entre(...r.h), x: r.x[0] > 0 ? entre(...r.x) : 0, t: 0 }; c = vuelco.calc(p, r); } while (c.margen < 0 || c.critico > r.t[1] - 1 || c.critico < 4);
    const M = r.M / r.k;
    return { p, texto: `Cuerpo: ${num(M)} ${r.u}, centro de masa a ${num(r.H)} m de altura${r.X ? ` y a ${num(r.X)} m del centro de la base (hacia atrás)` : ''}. Carga: ${num(p.m)} ${r.u} a ${num(p.h)} m${p.x ? ` y a ${num(p.x)} m hacia adelante` : ', centrada'}. Base de ${num(r.b)} m. ¿A qué inclinación vuelca hacia ${p.x ? 'adelante' : 'abajo'}?`, v: c.critico, u: '°', tol: 0.03, alAcertar: { t: Math.min(r.t[1], Math.ceil(c.critico * 2) / 2 + 0.5) },
      trampas: [[90 - c.critico, 'Tu triángulo está girado: ese ángulo es el complementario.'], [F.deg(Math.atan(r.b / c.cm.h)), 'Usaste el ancho completo. ¿Desde dónde hasta dónde debe moverse la vertical para salir de la base?']],
      pistas: ['Primero reúne cuerpo y carga en un solo punto: promedio ponderado por masa.', 'En el instante crítico, la vertical de ese punto pasa justo por el borde.', 'Dibuja el triángulo entre el centro de masa, el piso y el borde. ¿Qué función relaciona sus catetos?'] };
  },
  mision: { texto: 'Con la carga en su masa máxima, resiste una inclinación de 15° o más sin volcar.', ok: (p, r) => p.m >= r.m[1] && p.t >= 15 && vuelco.calc(p, r).margen > 0 },
};

// ================= 5. Fricción =================
const friccion = {
  id: 'friccion', nombre: 'Fricción',
  controles: [['t', 'Inclinación', '°'], ['m', 'Masa'], ['us', 'Coeficiente estático μs', ''], ['uk', 'Coeficiente cinético μk', '']],
  ver: [['comp', 'Componentes del peso']],
  materiales: [['Madera con madera', 0.45, 0.3], ['Acero seco', 0.6, 0.4], ['Acero lubricado', 0.15, 0.1], ['Goma con concreto', 0.9, 0.7], ['Teflón con acero', 0.04, 0.04]],
  rangos: Object.fromEntries([['vida', [5, 80, 1, 30], 1, 'kg'], ['proyecto', [0.05, 1, 0.05, 0.3], 0.1, 'kg'], ['industria', [5, 60, 1, 25], 1.5, 'kg']].map(([c, m, e, u]) => [c, { u, k: 1, e, m, t: [0, 45, 0.5, 15], us: [0.04, 1, 0.01, 0.45], uk: [0.04, 1, 0.01, 0.3] }])),
  vista: { mira: [0, 1.7, 0], desde: [2.5, 4.8, 12.5] },
  calc: (p, r, v = 0) => F.friccion(p.m, p.t, p.us, p.uk, v),
  montar(S, ctx, r) {
    const g = S.raiz, L = 8, ramp = grupo(g, [3.7, 0.25, 0]), px = { vida: C.madera, proyecto: C.claro, industria: C.metal }[ctx];
    bloque(ramp, px, [L, 0.16, 2], [-L / 2, -0.08, 0]); bloque(ramp, C.b, [0.14, 0.45, 2], [0.07, 0.1, 0]);
    if (ctx !== 'vida') for (const z of [-1.03, 1.03]) bloque(ramp, ctx === 'industria' ? C.a : C.c, [L, 0.35, 0.08], [-L / 2, 0.02, z]);
    const patas = [-0.75, 0.75].map((z) => ({ m: cilindro(g, C.oscuro, 0.07, 1), z }));
    const b = grupo(ramp); let al = 0.8;
    if (ctx === 'vida') { bloque(b, C.a, [1.1, 0.8, 1], [0, 0.4, 0]); bloque(b, C.claro, [1.12, 0.82, 0.16], [0, 0.4, 0]); }
    else if (ctx === 'proyecto') { al = 0.6; bloque(b, C.b, [1, 0.25, 0.9], [0, 0.125, 0]); cilindro(b, C.b, 0.32, 0.4, [0, 0.42, 0]); cilindro(b, C.oscuro, 0.14, 0.42, [0, 0.43, 0]); }
    else { bloque(b, C.madera, [1.3, 0.8, 1.1], [0, 0.4, 0]); bloque(b, C.claro, [0.5, 0.02, 0.4], [0.2, 0.81, 0.2]); bloque(b, 0xb97f49, [1.31, 0.81, 0.1], [0, 0.4, 0]); }
    const fw = S.flecha(C.r, b), fn = S.flecha(C.c, b), ff = S.flecha(C.b, b), c1 = S.flecha(C.a, b), c2 = S.flecha(C.a, b);
    const I = -L + 1.1, FIN = -0.72; let s = I, v = 0, P, O, frenado = false;
    const est = { get v() { return v * r.e; }, get llego() { return frenado; }, get mueve() { return v > 0; } };
    const pinta = () => {
      const c = friccion.calc(P, r, v), k = 2 / (r.m[1] * G), q = 0.35 + 0.65 * (P.m / r.m[1]), esc = (q * r.m[1]) / P.m * k, t = rad(P.t), z = 0.65, o = [0, al / 2, z];
      b.position.x = s; const n = O.oculto, l = (a, x) => (n ? a : `${a} ${newtons(x)}`);
      fw.poner(o, [Math.sin(t), -Math.cos(t), 0], c.W * esc, l('W', c.W)); fn.poner([0, al, z], [0, 1, 0], c.N * esc, l('N', c.N));
      ff.poner([-0.5, 0.06, z], [-1, 0, 0], n ? 0.9 : frenado ? 0 : c.f * esc, l(c.desliza ? 'f cinética' : 'f estática', c.f));
      c1.poner(o, [1, 0, 0], O.comp && !n ? c.P * esc : 0, 'W·sen θ'); c2.poner([0.12, al / 2, z], [0, -1, 0], O.comp && !n ? c.N * esc : 0, 'W·cos θ');
    };
    return {
      est,
      reponer() { s = I; v = 0; frenado = false; if (P) pinta(); },
      act(p, o) { P = p; O = o; ramp.rotation.z = -rad(p.t); const c = Math.cos(rad(p.t)), q = Math.sin(rad(p.t)); for (const w of patas) { const h = Math.max(0.05, 0.25 + (L - 0.5) * q - 0.16); w.m.scale.y = h; w.m.position.set(3.7 - (L - 0.5) * c, h / 2, w.z); } pinta(); },
      tick(dt) {
        if (O.oculto || frenado) return false; const c = friccion.calc(P, r, v); if (!c.desliza) return false;
        v += (c.a / r.e) * dt; if (v <= 0) { v = 0; pinta(); return true; } s += v * dt; if (s >= FIN) { s = FIN; v = 0; frenado = true; } pinta(); return true;
      },
    };
  },
  lecturas(p, r, est) { const c = friccion.calc(p, r, est?.v ?? 0); return [['Normal N', newtons(c.N)], ['Empuje cuesta abajo', newtons(c.P)], ['Fricción actual', est?.llego ? 'tope alcanzado' : newtons(c.f), c.desliza ? 'ojo' : 'ok'], ['Fricción estática máxima', newtons(c.max)], ['Aceleración', est?.llego ? 'tope alcanzado' : num(c.a) + ' m/s²'], ['Velocidad', num(est?.v ?? 0) + ' m/s']]; },
  reto(r) {
    let p, c; do { p = { t: entre(8, 35, 1), m: entre(...r.m), us: entre(0.3, 0.9, 0.05), uk: 0 }; p.uk = +(p.us - 0.1).toFixed(2); c = friccion.calc(p, r); } while (c.desliza || c.f > 0.85 * c.max);
    return { p, texto: `Bloque de ${num(p.m)} ${r.u} en reposo a ${p.t}°, con μs = ${num(p.us)} y μk = ${num(p.uk)}. ¿Cuánta fuerza de fricción actúa ahora sobre él?`, v: c.f, u: 'N', tol: 0.02,
      trampas: [[c.max, 'Calculaste la fricción máxima disponible. ¿El bloque la está necesitando toda?'], [p.uk * c.N, 'Usaste μk, pero el bloque no se mueve.'], [c.W, 'Ese es el peso completo. ¿Qué parte empuja a lo largo de la rampa?']],
      pistas: ['El bloque está quieto: ¿cuánto suman las fuerzas a lo largo de la rampa?', 'Descompón el peso en paralelo y perpendicular. ¿Cuál de las dos equilibra la fricción?'] };
  },
  mision: { texto: 'Arranca el bloque y ajusta la rampa para que siga bajando a velocidad casi constante, con |a| menor que 0,1 m/s².', ok: (p, r, est) => est?.mueve && Math.abs(friccion.calc(p, r, est.v).a) < 0.1 },
};

// Tema previo: solo lección, preguntas y explicación.
const bases = { id: 'bases', nombre: 'Bases', solo: true, controles: [], ver: [], rangos: { vida: {}, proyecto: {}, industria: {} } };

export const LABS = [bases, vectores, cables, momentos, vuelco, friccion];
