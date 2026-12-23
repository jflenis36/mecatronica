// Dibujo por pasos para las lecciones. Coordenadas de ingeniería: x derecha, y al fondo, z arriba.
// Cada figura se identifica con una clave: se crea una vez y se oculta si el paso deja de dibujarla.
import { THREE, COLOR as C, cable, grupo } from './escena.js';

export const a3 = ([x, y, z]) => [x, z, -y];
export function crearPizarra(S) {
  const cosas = new Map(); let vivas = new Set();
  const usa = (k, crea) => { vivas.add(k); if (!cosas.has(k)) cosas.set(k, crea()); return cosas.get(k); };
  const K = {
    cuadro(fn, t) { vivas = new Set(); fn(K, t); for (const [k, c] of cosas) if (!vivas.has(k)) c.ocultar(); },
    flecha(k, color, o, v, txt = '') { const c = usa('f' + k, () => { const f = S.flecha(color); return { f, ocultar: () => f.quitar() }; }); c.f.poner(a3(o), a3(v), Math.hypot(...v), txt); },
    linea(k, color, A, B, r = 0.025) { const c = usa('l' + k, () => { const m = cable(S.raiz, color, r); m.m.castShadow = false; m.m.material = new THREE.MeshBasicMaterial({ color }); return { m, ocultar: () => (m.m.visible = false) }; }); c.m.m.visible = Math.hypot(...A.map((a, i) => a - B[i])) > 0.02; c.m.poner(a3(A), a3(B)); },
    texto(k, pos, txt) { const c = usa('t' + k, () => { const e = S.etiqueta(); return { e, ocultar: () => e.texto('') }; }); c.e.pos.set(...a3(pos)); c.e.texto(txt); },
    // Arco de "ang" radianes que va del vector unitario u hacia v.
    arco(k, color, c0, r, ang, u, v) {
      const c = usa('a' + k, () => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color })); S.raiz.add(m); return { m, ocultar: () => (m.visible = false) }; });
      c.m.visible = Math.abs(ang) > 0.02; if (!c.m.visible) return;
      const U = new THREE.Vector3(...a3(u)), W = new THREE.Vector3(...a3(v)).multiplyScalar(Math.sign(ang)), N = U.clone().cross(W);
      c.m.geometry.dispose(); c.m.geometry = new THREE.TorusGeometry(r, 0.03, 8, 40, Math.abs(ang));
      c.m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(U, W, N)); c.m.position.set(...a3(c0));
    },
    objeto(k, pos, crea) { const c = usa('o' + k, () => { const g = grupo(S.raiz); crea(g); return { g, ocultar: () => (g.visible = false) }; }); c.g.visible = true; c.g.position.set(...a3(pos)); return c.g; },
    ejes(conZ = 0, L = 4.6) {
      K.linea('ex', C.c, [-L, 0, 0.02], [L, 0, 0.02], 0.018); K.linea('ey', C.c, [0, -L, 0.02], [0, L, 0.02], 0.018);
      K.texto('ex', [L + 0.3, 0, 0], 'x'); K.texto('ey', [0, L + 0.3, 0], 'y');
      if (conZ > 0.02) { K.linea('ez', C.c, [0, 0, 0], [0, 0, 4 * conZ], 0.018); K.texto('ez', [0, 0, 4 * conZ + 0.3], 'z'); }
    },
  };
  return K;
}
