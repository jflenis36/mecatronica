// API de dibujo para los cartuchos. Coordenadas de ingeniería: x derecha, y al fondo, z arriba; z = 0 es la página.
// Cada figura lleva una clave. Se crea una vez, se actualiza en cada instante y se oculta si el paso deja de pedirla.
import { THREE, C } from './taller.js';
export const a3 = ([x, y, z]) => [x, z, -y];
export function crearPizarra(S) {
  const cosas = new Map(), pz = S.pz; let vivas = new Set(); const Y = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3();
  const usa = (k, crea) => { vivas.add(k); if (!cosas.has(k)) cosas.set(k, crea()); return cosas.get(k); };
  const K = {
    C, pz,
    cuadro(fn) { vivas = new Set(); fn(K); for (const [k, c] of cosas) if (!vivas.has(k)) c.ocultar(); S.sucio = true; },
    flecha(k, color, o, v, txt = '') { const c = usa('f' + k + color, () => { const f = S.flecha(color); return { f, ocultar: () => f.quitar() }; }); c.f.poner(a3(o), a3(v), Math.hypot(...v), txt); },
    linea(k, color, P, Q, r = 0.025) { const c = usa('l' + k, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10), new THREE.MeshBasicMaterial({ toneMapped: false })); S.raiz.add(m); return { m, ocultar: () => (m.visible = false) }; }); A.set(...a3(P)); B.set(...a3(Q)); const L = A.distanceTo(B); c.m.visible = L > 0.02; if (!c.m.visible) return; c.m.material.color.set(color); c.m.position.copy(A).lerp(B, 0.5); c.m.scale.set(r, L, r); c.m.quaternion.setFromUnitVectors(Y, B.sub(A).normalize()); },
    // Cable de acero: brilla en rojo según la carga (0 a 1).
    cable(k, P, Q, carga = 0, r = 0.04) { K.linea(k, new THREE.Color(0x59636d).lerp(new THREE.Color(C.rojo), Math.min(1, Math.max(0, carga))), P, Q, r); },
    texto(k, pos, txt, clase = '') { const c = usa('t' + k, () => { const e = S.etiqueta(clase); return { e, ocultar: () => e.texto('') }; }); c.e.el.className = clase; c.e.pos.set(...a3(pos)); c.e.texto(txt); },
    arco(k, color, c0, r, ang, u, v) { const c = usa('a' + k, () => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color, toneMapped: false })); S.raiz.add(m); return { m, ocultar: () => (m.visible = false) }; }); c.m.visible = Math.abs(ang) > 0.02; if (!c.m.visible) return; const U = new THREE.Vector3(...a3(u)), V = new THREE.Vector3(...a3(v)).multiplyScalar(Math.sign(ang)), N = U.clone().cross(V); c.m.geometry.dispose(); c.m.geometry = new THREE.TorusGeometry(r, 0.03, 8, 40, Math.abs(ang)); c.m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(U, V, N)); c.m.position.set(...a3(c0)); },
    // Paralelogramo translúcido generado por u y v.
    area(k, color, o, u, v, op = 0.35) { const c = usa('p' + k, () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); m.frustumCulled = false; S.raiz.add(m); return { m, ocultar: () => (m.visible = false) }; }); c.m.visible = true; c.m.material.opacity = op; const s = (...q) => o.map((x, i) => x + q.reduce((a, w) => a + w[i], 0)), p = c.m.geometry.attributes.position; [s(), s(u), s(u, v), s(v)].forEach((q, i) => p.setXYZ(i, ...a3(q))); p.needsUpdate = true; },
    objeto(k, pos, crea) { const c = usa('o' + k, () => { const g = pz.grupo(S.raiz); crea(g, pz); return { g, ocultar: () => (g.visible = false) }; }); c.g.visible = true; c.g.position.set(...a3(pos)); return c.g; },
    ejes(conZ = 0, L = 4, n = ['x', 'y', 'z']) { K.linea('ex', C.acero, [-L, 0, 0.02], [L, 0, 0.02], 0.018); K.linea('ey', C.acero, [0, -L, 0.02], [0, L, 0.02], 0.018); K.texto('ex', [L + 0.3, 0, 0], n[0], 'eje'); K.texto('ey', [0, L + 0.3, 0], n[1], 'eje'); if (conZ > 0.02) { K.linea('ez', C.alu, [0, 0, 0], [0, 0, 4 * conZ], 0.018); K.texto('ez', [0, 0, 4 * conZ + 0.3], n[2], 'eje'); } },
  };
  return K;
}
