// Taller 3D: mesa, lámpara, libro físico, cámara, flechas y etiquetas. No sabe nada del contenido.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export { THREE };

export const C = { cian: 0x00a8ff, azul: 0x0062c4, ambar: 0xff7f00, alu: 0xb8c2cc, acero: 0x2f3640, cobre: 0xd35400, laton: 0xc89b3c, petroleo: 0x1b2a4a, papel: 0xf7f3e8, verde: 0x1f9d55, rojo: 0xe0322b, tinta: 0x2a2118 };
export const suave = (t) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };

// ---- Texturas dibujadas ----
function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); pinta(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.x = x; return t; }
const vetas = (n, fondo, tonos, fino) => lienzo(1024, 1024, (x, w, h) => {
  x.fillStyle = fondo; x.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const y = Math.random() * h, a = 4 + Math.random() * 14, f = Math.random() * 6; x.strokeStyle = tonos[i % tonos.length]; x.globalAlpha = 0.05 + Math.random() * 0.22; x.lineWidth = fino ? 0.6 : 0.6 + Math.random() * 3; x.beginPath(); for (let k = 0; k <= w; k += fino ? w : 32) x.lineTo(k, y + (fino ? 0 : Math.sin(k / 170 + f) * a)); x.stroke(); }
});
const cuadricula = (x, w, h) => { x.fillStyle = '#f7f3e8'; x.fillRect(0, 0, w, h); for (let i = 0, p = 0; p <= Math.max(w, h); i++, p = i * 21) { x.strokeStyle = i % 5 ? '#e2dccb' : '#cfc6ae'; x.lineWidth = i % 5 ? 1.6 : 2.4; x.beginPath(); x.moveTo(p, 0); x.lineTo(p, h); x.moveTo(0, p); x.lineTo(w, p); x.stroke(); } };
function engrane(x, cx, cy, r, z, giro = 0) { x.beginPath(); for (let i = 0; i < z * 4; i++) { const a = giro + (i / (z * 4)) * Math.PI * 2, q = i % 4 < 2 ? r : r * 0.84; x.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a)); } x.closePath(); x.moveTo(cx + r * 0.62, cy); x.arc(cx, cy, r * 0.62, 0, 7); x.moveTo(cx + r * 0.2, cy); x.arc(cx, cy, r * 0.2, 0, 7); for (let i = 0; i < 6; i++) { const a = giro + (i / 6) * Math.PI * 2; x.moveTo(cx + r * 0.2 * Math.cos(a), cy + r * 0.2 * Math.sin(a)); x.lineTo(cx + r * 0.62 * Math.cos(a), cy + r * 0.62 * Math.sin(a)); } x.stroke(); }
function portada(x, w, h) {
  x.fillStyle = '#1b2a4a'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { x.fillStyle = i % 2 ? '#22345a' : '#15213c'; x.globalAlpha = 0.35; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } x.globalAlpha = 1;
  x.strokeStyle = x.fillStyle = '#d9ab48'; x.lineWidth = 6; x.strokeRect(48, 48, w - 96, h - 96); x.lineWidth = 2; x.strokeRect(64, 64, w - 128, h - 128);
  x.lineWidth = 5; engrane(x, 400, 860, 190, 24); engrane(x, 665, 742, 98, 12, 0.13); engrane(x, 650, 1030, 80, 10, 0.2);
  x.textAlign = 'center'; const f = (s, p = 600) => (x.font = `${p} ${s}px "Cormorant Garamond", Georgia, serif`);
  f(50); x.fillText('MANUAL DE', w / 2, 190); f(108, 700); x.fillText('INGENIERÍA', w / 2, 300); f(84, 700); x.fillText('MECATRÓNICA', w / 2, 396); f(62); x.fillText('Y ROBÓTICA', w / 2, 476);
  x.fillRect(w / 2 - 90, 530, 180, 4); f(42); x.fillText('Treinta días de taller', w / 2, 1240);
}

// La página de lectura es HTML real puesto en el plano de la hoja izquierda. Se dibuja detrás del lienzo 3D,
// que deja un hueco en ese sitio: así las piezas y las hojas que pasan la tapan como en un libro.
export function crearTaller(caja, capa, plano) {
  const render = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  render.setPixelRatio(Math.min(devicePixelRatio, 2)); render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFSoftShadowMap;
  render.toneMapping = THREE.NeutralToneMapping; render.toneMappingExposure = 1; caja.prepend(render.domElement);
  const papel = new CSS3DRenderer(), escPapel = new THREE.Scene(); papel.domElement.id = 'papel'; caja.prepend(papel.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x1a110b); scene.fog = new THREE.Fog(0x1a110b, 44, 95);
  const pm = new THREE.PMREMGenerator(render); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.6;
  const cam = new THREE.PerspectiveCamera(24, 1, 0.5, 200), orb = new OrbitControls(cam, caja);
  Object.assign(orb, { maxPolarAngle: 1.5, minDistance: 2, maxDistance: 90, zoomToCursor: true, enableDamping: false });
  // Tocar un botón o un campo no debe girar la cámara.
  caja.addEventListener('pointerdown', (ev) => { if (ev.target.closest('button,input,select,textarea,a,label,#mando')) ev.stopImmediatePropagation(); }, true);
  const foco = new THREE.SpotLight(0xffeedd, 1050, 70, 0.62, 0.55, 2); foco.position.set(-9, 19, -5); foco.target.position.set(0, 0, 0); foco.castShadow = true; foco.shadow.mapSize.set(2048, 2048); foco.shadow.bias = -0.0004; foco.shadow.normalBias = 0.03; foco.shadow.camera.near = 6; foco.shadow.camera.far = 45;
  const relleno = new THREE.DirectionalLight(0xffeedd, 0.75); relleno.position.set(6, 8, 12);
  scene.add(foco, foco.target, relleno);

  // ---- Materiales y piezas ----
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

  // ---- Mesa y herramientas ----
  const madera = vetas(420, '#3b2a1e', ['#1f140c', '#5a402c', '#2a1c12']); madera.wrapS = madera.wrapT = THREE.RepeatWrapping; madera.repeat.set(3, 3);
  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), new THREE.MeshStandardMaterial({ map: madera, roughness: 0.55, color: 0xffffff })); mesa.rotation.x = -Math.PI / 2; mesa.receiveShadow = true; scene.add(mesa);
  const utiles = pz.grupo(scene);
  { const t = lienzo(2048, 128, (x, w, h) => { x.fillStyle = '#cfd5da'; x.fillRect(0, 0, w, h); x.fillStyle = '#1c2126'; x.font = '600 30px monospace'; for (let i = 0; i <= 200; i++) { const p = 24 + i * 10; x.fillRect(p, 0, 2, i % 10 ? (i % 5 ? 24 : 36) : 52); if (i % 10 === 0) x.fillText(i / 10, p + 5, 84); } });
    const r = pz.caja(utiles, 'pulido', [13, 0.07, 0.9], [0.5, 0.04, 6.6]); r.material = [M.pulido, M.pulido, new THREE.MeshStandardMaterial({ map: t, metalness: 0.45, roughness: 0.4 }), M.pulido, M.pulido, M.pulido]; r.rotation.y = 0.03; }
  { const g = pz.grupo(utiles, [9.3, 0.12, 0.6]); g.rotation.y = 1.42; const a = 'pulido'; pz.caja(g, a, [8, 0.12, 0.5]); const mord = (x, s, m) => { const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(0, 2); f.lineTo(s * 0.12, 2); f.lineTo(s * 0.62, 0.5); f.lineTo(s * 0.62, 0); f.closePath(); const q = pon(g, new THREE.ExtrudeGeometry(f, { depth: 0.16, bevelEnabled: false }), m, [x, 0.08, 0.2]); q.rotation.x = Math.PI / 2; }; mord(-3.4, -1, a); mord(-2.4, 1, 'acero'); pz.caja(g, 'acero', [1.7, 0.2, 0.74], [-1.6, 0.03, 0]); pz.caja(g, a, [1.2, 0.03, 0.2], [-1.6, 0.145, 0.18]); pz.cil(g, 'laton', 0.14, 0.24, [-1.1, 0.12, -0.42]); }
  { const g = pz.grupo(utiles, [-11, 0, -7]); pz.cil(g, 'acero', 1.5, 0.3, [0, 0.15, 0]); const barra = (A, B, r = 0.1) => { const a = new THREE.Vector3(...A), b = new THREE.Vector3(...B), q = pz.cil(g, 'laton', r, a.distanceTo(b)); q.position.copy(a).lerp(b, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); }; barra([0, 0.3, 0], [-1.6, 6, -0.6]); barra([-1.6, 6, -0.6], [2.4, 9.6, 1.2]); pz.bola(g, 'acero', 0.26, [-1.6, 6, -0.6]); const h = pz.grupo(g, [2.7, 9.4, 1.4]); h.rotation.set(0.35, 0, 0.5); pz.cil(h, 'petroleo', 1.35, 1.5, [0, -0.5, 0], 'y', 0.35).material = new THREE.MeshStandardMaterial({ color: C.petroleo, roughness: 0.4, side: THREE.DoubleSide }); const b = pz.bola(h, 'papel', 0.5, [0, -0.95, 0]); b.material = new THREE.MeshBasicMaterial({ color: 0xfff1d6 }); b.castShadow = false; h.children[0].castShadow = false; }

  // ---- Libro ----
  const W = 6.6, D = 9, libro = pz.grupo(scene, [-W / 2, 0, 0]), hP = 0.45, SUP = 0.12 + hP;
  const canto = lienzo(64, 256, (x, w, h) => { x.fillStyle = '#efe8d6'; x.fillRect(0, 0, w, h); x.fillStyle = '#cfc5ab'; for (let i = 0; i < h; i += 5) x.fillRect(0, i, w, 1.4); });
  const mCanto = new THREE.MeshStandardMaterial({ map: canto, roughness: 1 });
  const nuevaHoja = () => lienzo(832, 1134, cuadricula), tIzq = nuevaHoja(), tDer = nuevaHoja(), tVuelta = nuevaHoja();
  const mHoja = (t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, envMapIntensity: 0.4 });
  const mIzq = mHoja(tIzq), mDer = mHoja(tDer);
  pz.caja(libro, 'petroleo', [W, 0.12, D], [W / 2, 0.06, 0]);
  const bDer = pz.caja(libro, 'papel', [W - 0.25, hP, D - 0.35], [(W - 0.25) / 2, 0.12 + hP / 2, 0]); bDer.material = [mCanto, mCanto, mDer, M.papel, mCanto, mCanto];
  const pivM = pz.grupo(libro, [0, SUP, 0]), mazo = pz.caja(pivM, 'papel', [W - 0.25, hP, D - 0.35], [(W - 0.25) / 2, hP / 2, 0]);
  { const uv = mazo.geometry.attributes.uv, i0 = 12; for (let i = i0; i < i0 + 4; i++) uv.setXY(i, 1 - uv.getX(i), 1 - uv.getY(i)); uv.needsUpdate = true; mazo.material = [mCanto, mCanto, mHoja(nuevaHoja()), mIzq, mCanto, mCanto]; }
  const HX = W - 0.25, HZ = D - 0.35, hoja3 = new CSS3DObject(plano), hueco = new THREE.Mesh(new THREE.PlaneGeometry(HX, HZ), new THREE.MeshBasicMaterial({ color: 0, opacity: 0, transparent: true, blending: THREE.NoBlending, toneMapped: false }));
  for (const q of [hoja3, hueco]) { q.position.set(-HX / 2, SUP + 0.004, 0); q.rotation.x = -Math.PI / 2; q.visible = false; } escPapel.add(hoja3); scene.add(hueco);
  const pivT = pz.grupo(libro, [0, 1.08, 0]), mPort = new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.12, color: 0xffffff });
  const tapa = pz.caja(pivT, 'petroleo', [W, 0.12, D], [W / 2, 0, 0]); tapa.material = [M.petroleo, M.petroleo, mPort, M.petroleo, M.petroleo, M.petroleo];
  const lomo = pz.caja(libro, 'petroleo', [0.12, 1.08, D], [-0.05, 0.57, 0]);
  const PEST = ['#d35400', '#c89b3c', '#1f9d55', '#00a8ff', '#8e5bb5', '#e0322b', '#2f7f86', '#5b6b7a'];
  PEST.forEach((c, i) => pz.caja(libro, new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }), [0.42, 0.035, 0.82], [W - 0.12, 0.3, -3.5 + i]));
  const pintaPortada = () => { mPort.map?.dispose(); mPort.map = lienzo(1024, 1396, portada); mPort.needsUpdate = true; api.sucio = true; };
  // Hojas que se curvan al pasar.
  const N = 20, hojas = Array.from({ length: 5 }, () => { const g = new THREE.PlaneGeometry(W - 0.3, D - 0.4, N, 1), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tVuelta, side: THREE.DoubleSide, roughness: 0.95 })); m.castShadow = true; m.visible = false; libro.add(m); return m; });
  function curva(m, k) { const p = m.geometry.attributes.position, A = k * Math.PI, c = Math.sin(k * Math.PI), ds = (W - 0.3) / N; let x = 0, y = SUP + 0.02; for (let i = 0; i <= N; i++) { for (const f of [0, 1]) p.setXYZ(f * (N + 1) + i, x, y, (f ? 1 : -1) * (D - 0.4) / 2); const a = A + c * 0.95 * (0.5 - i / N) * (k < 0.5 ? 1 : 1); x += Math.cos(a) * ds; y = Math.max(SUP + 0.01, y + Math.sin(a) * ds); } p.needsUpdate = true; m.geometry.computeVertexNormals(); }

  // ---- Tiempo ----
  const quieto = matchMedia('(prefers-reduced-motion: reduce)'); let tareas = [];
  const anima = (dur, fn) => new Promise((ok) => { if (quieto.matches) { fn(1); api.sucio = true; ok(); } else tareas.push({ t: 0, dur, fn, ok }); });
  // La maqueta vive en la página derecha, a escala.
  const ESC = 0.64, CX = HX / 2, CZ = 0.8; let giro = 0, echada = 0;
  // Al inclinarse, la maqueta se eleva lo justo para que su parte trasera no se hunda en el papel.
  const posar = (g) => { const a = (echada * Math.PI) / 2; g.rotation.set(-a, giro, 0); g.position.y = SUP + 0.02 + (echada < 1 ? 0.7 * ESC * Math.sin(a) : 0); };
  const nuevaRaiz = () => { const g = pz.grupo(scene, [CX, SUP + 0.02, CZ]); g.scale.setScalar(ESC); posar(g); return g; };
  let raiz = nuevaRaiz(), etiquetas = [], vista = null, vuelo = null; const v3 = new THREE.Vector3();
  // Las vistas de los cartuchos se midieron con un lente de 36°. Este, más largo, deforma menos el texto.
  const LENTE = Math.tan(Math.PI / 10) / Math.tan(Math.PI / 15);
  const encuadrar = () => { if (!vista) return; const v = typeof vista === 'function' ? vista() : vista, k = LENTE * Math.max(1, (v.ancho ?? 1.3) / cam.aspect); orb.target.set(...v.mira); cam.position.set(...v.desde).sub(orb.target).multiplyScalar(v.exacta ? 1 : k).add(orb.target); orb.update(); };
  const estrecho = () => caja.clientWidth < 700 && caja.clientHeight > caja.clientWidth;
  // Acerca la cámara hasta que los puntos dados llenen la pantalla, dejando los márgenes en píxeles.
  function ajusta(dir, pts, [iz, de, ar, ab]) {
    const w = caja.clientWidth || 1, h = caja.clientHeight || 1, q = new THREE.PerspectiveCamera(cam.fov, w / h, 0.1, 200), T = new THREE.Vector3(), d = new THREE.Vector3(...dir).normalize(), der = new THREE.Vector3(), arr = new THREE.Vector3(), tan = Math.tan((cam.fov * Math.PI) / 360); let L = 20;
    pts.forEach((p) => T.add(p)); T.divideScalar(pts.length);
    const x0 = -1 + (2 * iz) / w, x1 = 1 - (2 * de) / w, y0 = -1 + (2 * ab) / h, y1 = 1 - (2 * ar) / h;
    for (let i = 0; i < 24; i++) { q.position.copy(T).addScaledVector(d, L); q.lookAt(T); q.updateMatrixWorld(); const P = pts.map((p) => p.clone().project(q)), X = P.map((p) => p.x), Y = P.map((p) => p.y), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), e = Math.max(...Y); der.setFromMatrixColumn(q.matrixWorld, 0); arr.setFromMatrixColumn(q.matrixWorld, 1); T.addScaledVector(der, ((a + b - x0 - x1) / 2) * tan * L * q.aspect).addScaledVector(arr, ((c + e - y0 - y1) / 2) * tan * L); L *= Math.max((b - a) / (x1 - x0), (e - c) / (y1 - y0)); }
    return { mira: T.toArray(), desde: T.clone().addScaledVector(d, L).toArray(), exacta: true };
  }
  const P3 = (x, y, z) => new THREE.Vector3(x, y, z), esq = (x) => [P3(x, SUP, -HZ / 2), P3(x, SUP, HZ / 2)];
  const lectura = () => (estrecho() ? ajusta([0, 1, 0.12], [...esq(-HX), ...esq(0)], [5, 5, 8, 66]) : ajusta([0, 0.87, 0.5], [...esq(-HX), ...esq(HX), P3(HX * 0.75, SUP + 2.2, -1.5)], [12, 12, 8, 14]));
  const maqueta = (v) => { const f = ([x, y, z]) => [CX + x * ESC, SUP + (y - 1.1) * ESC, CZ + z * ESC]; return { ...v, mira: f(v.mira), desde: f(v.desde) }; };
  const LUGARES = [[0, 0], [0, -1], [0, 1], [1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1], [0, -2], [0, 2], [2, 0], [-2, 0]];
  const mFl = {};
  const api = {
    sucio: true, abierto: false, pz, quieto, get raiz() { return raiz; }, anima, dom: caja, estrecho, lectura, maqueta, tieneVista: () => !!vista,
    // En la vista de lectura la cámara no se mueve: la maqueta gira sobre la hoja hasta mostrar el lado que pide el paso.
    // Con "plana", un dibujo vertical se acuesta en la página como una lámina impresa.
    girar(v, dur = 0.7) { let a = 0; const e0 = echada, e1 = +(v?.plana ?? 0); if (v && e1 < 0.5) { const x = v.desde[0] - v.mira[0], z = v.desde[2] - v.mira[2]; a = -Math.atan2(x, z); if (Math.abs(a) < 0.25 || v.desde[1] - v.mira[1] > Math.hypot(x, z)) a = 0; } const de = giro; const pon_ = (t) => { giro = de + (a - de) * suave(t); echada = e0 + (e1 - e0) * suave(t); posar(raiz); }; if (dur && (de !== a || e0 !== e1)) anima(dur, pon_); else pon_(1); api.sucio = true; },
    mostrarPagina(ver) { hoja3.visible = hueco.visible = ver; api.sucio = true; },
    // Tamaño de la página en píxeles de lectura: el texto queda cerca de su tamaño real en pantalla.
    medirPagina() { const v = lectura(), w = caja.clientWidth, h = caja.clientHeight, q = new THREE.PerspectiveCamera(cam.fov, w / h || 1, 0.1, 200); q.position.set(...v.desde); q.lookAt(...v.mira); q.updateMatrixWorld(); const px = ((P3(0, SUP, 0).project(q).x - P3(-HX, SUP, 0).project(q).x) / 2) * w, a = Math.round(Math.min(560, Math.max(376, px))); hoja3.scale.setScalar(HX / (a * 2)); api.sucio = true; return { ancho: a, alto: Math.round((a * HZ) / HX) }; },
    vista(v) { vista = v; vuelo = null; encuadrar(); api.sucio = true; }, centrar() { vuelo = null; encuadrar(); },
    volar(v, dur = 1.2) { if (quieto.matches || !vista) return api.vista(v); const p = cam.position.clone(), m = orb.target.clone(); vista = v; encuadrar(); vuelo = { t: 0, dur, p, m, P: cam.position.clone(), M: orb.target.clone() }; cam.position.copy(p); orb.target.copy(m); },
    limpiar() { raiz.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); scene.remove(raiz); raiz = nuevaRaiz(); capa.replaceChildren(); etiquetas = []; api.sucio = true; },
    etiqueta(clase = '') { const el = document.createElement('span'); el.className = clase; capa.append(el); const e = { el, pos: new THREE.Vector3(), texto(t) { if (el.textContent !== t) el.textContent = t; el.hidden = !t; } }; etiquetas.push(e); return e; },
    flecha(color) {
      const m = (mFl[color] ??= new THREE.MeshBasicMaterial({ color, toneMapped: false })), g = pz.grupo(raiz), palo = pon(g, new THREE.CylinderGeometry(0.065, 0.065, 1, 14), m), punta = pon(g, new THREE.ConeGeometry(0.18, 0.42, 22), m), et = api.etiqueta(), d = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
      palo.receiveShadow = punta.receiveShadow = false; et.el.style.setProperty('--c', '#' + new THREE.Color(color).getHexString());
      return { poner(o, dir, largo, texto) { const ver = largo > 0.05; g.visible = ver; et.texto(ver ? texto : ''); if (!ver) return; d.set(...dir).normalize(); g.position.set(...o); g.quaternion.setFromUnitVectors(Y, d); const cab = Math.min(0.42, largo * 0.5); palo.scale.set(1, largo - cab, 1); palo.position.y = (largo - cab) / 2; punta.scale.setScalar(cab / 0.42); punta.position.y = largo - cab / 2; et.pos.set(...o).addScaledVector(d, largo + 0.3); }, quitar() { g.visible = false; et.texto(''); } };
    },
    pintaPortada,
    imprimir(num, titulo) { for (const [t, izq] of [[tIzq, 1], [tDer, 0]]) { const x = t.x; cuadricula(x, 832, 1134); const s = x.createLinearGradient(izq ? 832 : 0, 0, izq ? 700 : 132, 0); s.addColorStop(0, '#8d7b5a88'); s.addColorStop(1, '#8d7b5a00'); x.fillStyle = s; x.fillRect(0, 0, 832, 1134); x.fillStyle = '#1b2a4a'; x.textAlign = izq ? 'left' : 'right'; x.font = '600 40px "Cormorant Garamond", Georgia, serif'; x.fillText(izq ? titulo : num, izq ? 48 : 784, 66); x.fillStyle = '#c89b3c'; x.fillRect(48, 86, 736, 3); t.needsUpdate = true; } api.sucio = true; },
    async abrir() { if (api.abierto) return; api.abierto = true; await anima(2.3, (t) => { const a = suave(t / 0.75), b = suave((t - 0.22) / 0.78); pivT.rotation.z = a * Math.PI; pivT.position.y = 1.08 + (0.06 - 1.08) * a; pivM.rotation.z = b * Math.PI; lomo.scale.y = 1 - 0.86 * a; lomo.position.y = 0.57 - 0.49 * a; libro.position.x = (-W / 2) * (1 - b); }); },
    async cerrar() { if (!api.abierto) return; await anima(1.9, (q) => { const t = 1 - q, a = suave(t / 0.75), b = suave((t - 0.22) / 0.78); pivT.rotation.z = a * Math.PI; pivT.position.y = 1.08 - 1.02 * a; pivM.rotation.z = b * Math.PI; lomo.scale.y = 1 - 0.86 * a; lomo.position.y = 0.57 - 0.49 * a; libro.position.x = (-W / 2) * (1 - b); }); api.abierto = false; },
    async hojear(n = 1, atras = false) { if (!api.abierto) return; n = Math.min(5, n); const dur = 0.85 + (n - 1) * 0.16; await anima(dur, (t) => hojas.forEach((h, i) => { const k = Math.min(1, Math.max(0, (t * dur - i * 0.16) / 0.85)); h.visible = i < n && k > 0 && k < 1; if (h.visible) curva(h, suave(atras ? 1 - k : k)); })); hojas.forEach((h) => (h.visible = false)); },
    // Una sola hoja que cae (o se levanta) sobre la página izquierda. La derecha no se toca.
    async pasarHoja(atras) { const h = hojas[0]; await anima(0.5, (t) => { const k = 0.5 + 0.5 * suave(atras ? 1 - t : t); h.visible = t < 1; if (h.visible) curva(h, k); }); h.visible = false; api.sucio = true; },
    async surgir(sale) { const de = raiz; await anima(0.4, (t) => de.scale.setScalar(ESC * Math.max(0.001, sale ? suave(t) : 1 - suave(t)))); },
    toca(ev) { const r = render.domElement.getBoundingClientRect(), rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, 1 - ((ev.clientY - r.top) / r.height) * 2), cam); return rc.intersectObject(libro, true).length > 0; },
    cuadro(dt) {
      let mov = false;
      if (tareas.length) { mov = true; for (const q of [...tareas]) { q.t = Math.min(1, q.t + dt / q.dur); q.fn(q.t); if (q.t === 1) { tareas.splice(tareas.indexOf(q), 1); q.ok(); } } }
      if (vuelo) { mov = true; vuelo.t = Math.min(1, vuelo.t + dt / vuelo.dur); const k = suave(vuelo.t); cam.position.lerpVectors(vuelo.p, vuelo.P, k); orb.target.lerpVectors(vuelo.m, vuelo.M, k); orb.update(); if (vuelo.t === 1) vuelo = null; }
      if (mov || api.sucio) { api.sucio = false; dibujar(); }
    },
  };
  const tam = new THREE.Vector2();
  function dibujar() {
    const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return; render.getSize(tam);
    if (tam.x !== w || tam.y !== h) { render.setSize(w, h); papel.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); if (!vuelo) encuadrar(); api.alCambiarTamano?.(); }
    raiz.visible = !(vista === lectura && !vuelo && estrecho()); render.render(scene, cam); papel.render(escPapel, cam); const usados = [], ver = raiz.scale.x > ESC * 0.95;
    // En la vista de lectura las etiquetas no deben invadir la página izquierda.
    const gx = hoja3.visible && vista === lectura ? ((v3.set(0, SUP, 1.5).project(cam).x + 1) / 2) * w : 0;
    for (const e of etiquetas) {
      if (e.el.hidden) continue; raiz.localToWorld(v3.copy(e.pos)).project(cam); const fuera = Math.abs(v3.x) > 1.12 || Math.abs(v3.y) > 1.12 || v3.z > 1; e.el.style.opacity = ver && !fuera ? 1 : 0; if (fuera) continue;
      const mw = e.el.offsetWidth / 2 + 5, x0 = ((v3.x + 1) / 2) * w, y0 = ((1 - v3.y) / 2) * h; let x, y;
      for (const [dx, dy] of LUGARES) { x = Math.min(w - mw, Math.max(gx + mw, x0 + dx * (mw + 14))); y = Math.min(h - (x + mw > w - 150 ? 64 : 16), Math.max(16, y0 + dy * 26)); if (!usados.some((u) => Math.abs(u.x - x) < u.mw + mw - 4 && Math.abs(u.y - y) < 25)) break; }
      usados.push({ x, y, mw }); e.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
    }
  }
  orb.addEventListener('change', () => (api.sucio = true)); orb.addEventListener('start', () => (vuelo = null));
  const ro = new ResizeObserver(() => (api.sucio = true)); ro.observe(caja);
  pintaPortada(); api.imprimir('', '');
  return api;
}
