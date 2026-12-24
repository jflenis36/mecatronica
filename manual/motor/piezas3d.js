// Materiales, piezas básicas y flechas en 3D. Lo comparten el libro y los laboratorios.
import * as THREE from 'three';
export { THREE };

export const C = { cian: 0x00a8ff, azul: 0x0062c4, ambar: 0xff7f00, alu: 0xb8c2cc, acero: 0x2f3640, cobre: 0xd35400, laton: 0xc89b3c, petroleo: 0x1b2a4a, papel: 0xf7f3e8, verde: 0x1f9d55, rojo: 0xe0322b, tinta: 0x2a2118 };

// ---- Texturas dibujadas ----
export function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); pinta(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.x = x; return t; }
export const vetas = (n, fondo, tonos, fino) => lienzo(1024, 1024, (x, w, h) => {
  x.fillStyle = fondo; x.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const y = Math.random() * h, a = 4 + Math.random() * 14, f = Math.random() * 6; x.strokeStyle = tonos[i % tonos.length]; x.globalAlpha = 0.05 + Math.random() * 0.22; x.lineWidth = fino ? 0.6 : 0.6 + Math.random() * 3; x.beginPath(); for (let k = 0; k <= w; k += fino ? w : 32) x.lineTo(k, y + (fino ? 0 : Math.sin(k / 170 + f) * a)); x.stroke(); }
});

// ---- Materiales y piezas ----
let hechas = null;
export function crearPiezas() {
  if (hechas) return hechas;
  const cepillo = vetas(900, '#ffffff', ['#8f979e', '#dfe5ea'], true);
  const M = {
    alu: new THREE.MeshStandardMaterial({ color: C.alu, metalness: 0.72, roughness: 0.4, map: cepillo }), acero: new THREE.MeshStandardMaterial({ color: C.acero, metalness: 0.7, roughness: 0.42 }),
    pulido: new THREE.MeshStandardMaterial({ color: 0xd8dde2, metalness: 0.9, roughness: 0.2 }), cobre: new THREE.MeshStandardMaterial({ color: C.cobre, metalness: 0.55, roughness: 0.36 }), laton: new THREE.MeshStandardMaterial({ color: C.laton, metalness: 0.7, roughness: 0.32 }),
    goma: new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.85 }), petroleo: new THREE.MeshStandardMaterial({ color: C.petroleo, roughness: 0.7 }), papel: new THREE.MeshStandardMaterial({ color: C.papel, roughness: 0.95 }),
  };
  // Colores de las bandas de las resistencias, del 0 al 9; beige: cuerpo.
  [0x15130f, 0x6b3410, 0xd0201c, 0xf07010, 0xf2c200, 0x1c8a3c, 0x1f4fc4, 0x7b3fb0, 0x8a8f96, 0xf4f4f0].forEach((c, i) => (M['b' + i] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }))); M.beige = new THREE.MeshStandardMaterial({ color: 0xd9b985, roughness: 0.75 }); M.apagado = new THREE.MeshStandardMaterial({ color: 0xa9b3bb, roughness: 0.35 });
  for (const c of ['verde', 'rojo', 'ambar', 'cian']) M[c] = new THREE.MeshStandardMaterial({ color: C[c], emissive: C[c], emissiveIntensity: 0.55, roughness: 0.5 });
  const pon = (p, geo, m, [x, y, z] = [0, 0, 0]) => { const q = new THREE.Mesh(geo, typeof m === 'string' ? M[m] : m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; p.add(q); return q; };
  const pz = {
    M, pon,
    caja: (p, m, [a, b, c], pos) => pon(p, new THREE.BoxGeometry(a, b, c), m, pos),
    cil: (p, m, r, h, pos, eje = 'y', r2 = r) => { const q = pon(p, new THREE.CylinderGeometry(r2, r, h, 32), m, pos); if (eje === 'x') q.rotation.z = Math.PI / 2; if (eje === 'z') q.rotation.x = Math.PI / 2; return q; },
    domo: (p, m, r, pos) => { pon(p, new THREE.CircleGeometry(r, 32), m, pos).rotation.x = Math.PI / 2; return pon(p, new THREE.SphereGeometry(r, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), m, pos); },
    bola: (p, m, r, pos) => pon(p, new THREE.SphereGeometry(r, 28, 18), m, pos),
    aro: (p, m, r, g, pos, arco = Math.PI * 2) => pon(p, new THREE.TorusGeometry(r, g, 10, 36, arco), m, pos),
    // Placa de contorno libre (puntos en x-y), grosor b y agujeros [x, y, radio] o listas de puntos.
    placa: (p, m, pts, b, pos, huecos = []) => { const f = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); for (const h of huecos) { const q = new THREE.Path(); if (typeof h[0] === 'number') q.absarc(h[0], h[1], h[2], 0, Math.PI * 2, true); else q.setFromPoints(h.map(([x, y]) => new THREE.Vector2(x, y))); f.holes.push(q); } const g = new THREE.ExtrudeGeometry(f, { depth: b, bevelEnabled: false, curveSegments: 20 }); g.translate(0, 0, -b / 2); return pon(p, g, m, pos); },
    grupo: (p, pos = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); p.add(g); return g; },
  };
  return (hechas = { M, pon, pz });
}
const mFl = {};
// Flecha con etiqueta. poner(origen, dirección, largo, texto) en coordenadas de Three.js.
export function crearFlecha(raiz, pz, etiqueta, color) {
    const m = (mFl[color] ??= new THREE.MeshBasicMaterial({ color, toneMapped: false })), g = pz.grupo(raiz), palo = pz.pon(g, new THREE.CylinderGeometry(0.065, 0.065, 1, 14), m), punta = pz.pon(g, new THREE.ConeGeometry(0.18, 0.42, 22), m), et = etiqueta(), d = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    palo.receiveShadow = punta.receiveShadow = false; et.el.style.setProperty('--c', '#' + new THREE.Color(color).getHexString());
    return { poner(o, dir, largo, texto) { const ver = largo > 0.05; g.visible = ver; et.texto(ver ? texto : ''); if (!ver) return; d.set(...dir).normalize(); g.position.set(...o); g.quaternion.setFromUnitVectors(Y, d); const cab = Math.min(0.42, largo * 0.5); palo.scale.set(1, largo - cab, 1); palo.position.y = (largo - cab) / 2; punta.scale.setScalar(cab / 0.42); punta.position.y = largo - cab / 2; et.pos.set(...o).addScaledVector(d, largo + 0.3); }, quitar() { g.visible = false; et.texto(''); } };
}
