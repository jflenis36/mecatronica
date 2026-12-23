// Escenario 3D compartido: cámara, luces, flechas, etiquetas y piezas básicas.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export { THREE };
export const COLOR = { a: 0xffd23f, b: 0xff6b57, r: 0xffffff, c: 0x7fe3ff, madera: 0xd9a066, metal: 0xc9d1e6, oscuro: 0x1b2350, goma: 0x20243c, claro: 0xf4f6ff, rojo: 0xe8412f };
const LUGARES = [[0, 0], [0, -1], [0, 1], [1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1], [0, -2], [0, 2], [2, 0], [-2, 0], [0, 3]];
const mats = {};
export const mat = (c) => (mats[c] ??= new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0.08 }));

export function crearEscena(caja, capa) {
  const render = new THREE.WebGLRenderer({ antialias: true });
  render.setPixelRatio(Math.min(devicePixelRatio, 2));
  render.shadowMap.enabled = true;
  caja.prepend(render.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
  const orb = new OrbitControls(cam, render.domElement);
  orb.maxPolarAngle = 1.52; orb.minDistance = 5; orb.maxDistance = 34; orb.enablePan = false;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x5468d8, 1.9));
  const sol = new THREE.DirectionalLight(0xffffff, 2.4);
  sol.position.set(5, 11, 7); sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, far: 32 });
  scene.add(sol);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.28 }));
  piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; scene.add(piso);
  const grilla = new THREE.GridHelper(40, 40, 0xffffff, 0xffffff);
  grilla.material.transparent = true; grilla.material.opacity = 0.17; grilla.position.y = 0.004; scene.add(grilla);

  let raiz = new THREE.Group(), etiquetas = [], vista = null, vuelo = null; scene.add(raiz);
  const tam = new THREE.Vector2();
  const encuadrar = () => {
    if (!vista) return;
    const k = Math.max(1, 1.25 / cam.aspect);
    orb.target.set(...vista.mira);
    cam.position.set(...vista.desde).sub(orb.target).multiplyScalar(k).add(orb.target);
    orb.update();
  };
  const api = {
    sucio: true,
    get raiz() { return raiz; },
    vista(v) { vista = v; vuelo = null; encuadrar(); api.sucio = true; },
    centrar() { vuelo = null; encuadrar(); },
    // Mueve la cámara con suavidad hasta otra vista.
    volar(v) { const p = cam.position.clone(), m = orb.target.clone(); vista = v; encuadrar(); vuelo = { t: 0, p, m, P: cam.position.clone(), M: orb.target.clone() }; cam.position.copy(p); orb.target.copy(m); orb.update(); },
    avanzar(dt) { if (!vuelo) return false; vuelo.t = Math.min(1, vuelo.t + dt / 1.1); const k = vuelo.t ** 2 * (3 - 2 * vuelo.t); cam.position.lerpVectors(vuelo.p, vuelo.P, k); orb.target.lerpVectors(vuelo.m, vuelo.M, k); orb.update(); if (vuelo.t === 1) vuelo = null; return true; },
    tema() {
      const c = new THREE.Color(getComputedStyle(caja).backgroundColor);
      scene.background = c; scene.fog = new THREE.Fog(c, 22, 60); api.sucio = true;
    },
    limpiar() {
      raiz.traverse((o) => o.geometry?.dispose());
      scene.remove(raiz); raiz = new THREE.Group(); scene.add(raiz);
      capa.replaceChildren(); etiquetas = [];
    },
    etiqueta(padre = raiz) {
      const el = document.createElement('span'); capa.append(el);
      const e = { el, pos: new THREE.Vector3(), padre, texto(t) { el.textContent = t; el.hidden = !t; } };
      etiquetas.push(e); return e;
    },
    flecha(color, padre = raiz) {
      const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color });
      const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 14), m);
      const punta = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.4, 20), m);
      g.add(palo, punta); padre.add(g);
      const et = api.etiqueta(padre), d = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
      et.el.style.setProperty('--c', '#' + new THREE.Color(color).getHexString());
      return {
        g,
        // dir puede ser cualquier vector; largo manda en la longitud visible.
        poner(o, dir, largo, texto = '') {
          const ver = largo > 0.04; g.visible = ver; et.texto(ver ? texto : ''); if (!ver) return;
          d.set(...dir).normalize(); g.position.set(...o); g.quaternion.setFromUnitVectors(Y, d);
          const cab = Math.min(0.4, largo * 0.5), k = cab / 0.4;
          palo.scale.set(1, largo - cab, 1); palo.position.y = (largo - cab) / 2;
          punta.scale.setScalar(k); punta.position.y = largo - cab / 2;
          et.pos.set(...o).addScaledVector(d, largo + 0.28);
        },
        quitar() { g.visible = false; et.texto(''); },
      };
    },
    dibujar() {
      const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return;
      render.getSize(tam);
      if (tam.x !== w || tam.y !== h) { render.setSize(w, h); cam.aspect = w / h; cam.setViewOffset(w, h, 0, h * 0.07, w, h); /* sube la escena: abajo van los botones */ vuelo = null; encuadrar(); }
      render.render(scene, cam);
      const p = new THREE.Vector3(), usados = [];
      for (const e of etiquetas) {
        if (e.el.hidden) continue;
        e.padre.localToWorld(p.copy(e.pos)).project(cam);
        const mw = e.el.offsetWidth / 2 + 6;
        const x0 = ((p.x + 1) / 2) * w, y0 = ((1 - p.y) / 2) * h;
        // Primer lugar libre alrededor de su punto, sin tapar otra etiqueta ni los botones.
        let x, y;
        for (const [dx, dy] of LUGARES) {
          x = Math.min(w - mw, Math.max(mw, x0 + dx * (mw + 14))); y = Math.min(h - (x + mw > w - 200 ? 72 : 16), Math.max(16, y0 + dy * 25));
          if (!usados.some((u) => Math.abs(u.x - x) < u.mw + mw - 4 && Math.abs(u.y - y) < 24)) break;
        }
        usados.push({ x, y, mw });
        e.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
      }
    },
  };
  orb.addEventListener('change', () => (api.sucio = true));
  orb.addEventListener('start', () => (vuelo = null));
  const ro = new ResizeObserver(() => (api.sucio = true)); ro.observe(caja);
  return api;
}

// ---- Piezas ----
const pieza = (geo, c, p, x, y, z) => {
  const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true; p.add(m); return m;
};
export const bloque = (p, c, [w, h, d], [x, y, z] = [0, 0, 0]) => pieza(new THREE.BoxGeometry(w, h, d), c, p, x, y, z);
export const cilindro = (p, c, r, h, [x, y, z] = [0, 0, 0], r2 = r) => pieza(new THREE.CylinderGeometry(r2, r, h, 28), c, p, x, y, z);
export const esfera = (p, c, r, [x, y, z] = [0, 0, 0]) => pieza(new THREE.SphereGeometry(r, 28, 18), c, p, x, y, z);
export const rueda = (p, r, w, pos) => { const m = cilindro(p, COLOR.goma, r, w, pos); m.rotation.x = Math.PI / 2; const c = cilindro(p, COLOR.metal, r * 0.5, w + 0.03, pos); c.rotation.x = Math.PI / 2; return m; };
export const grupo = (p, pos = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); p.add(g); return g; };
export function persona(p, c, pos = [0, 0, 0]) {
  const g = grupo(p, pos);
  pieza(new THREE.CapsuleGeometry(0.2, 0.5, 6, 16), c, g, 0, 0.98, 0);
  for (const z of [-0.11, 0.11]) cilindro(g, COLOR.oscuro, 0.085, 0.6, [0, 0.3, z]);
  esfera(g, 0xf0c39c, 0.19, [0, 1.62, 0]);
  return g;
}
// Cable recto entre dos puntos; se reposiciona sin crear geometría.
export function cable(p, c = COLOR.claro, r = 0.035) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10), new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 }));
  m.castShadow = true; p.add(m);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  return { m, poner(A, B) { a.set(...A); b.set(...B); m.position.copy(a).add(b).multiplyScalar(0.5); const d = b.clone().sub(a); m.scale.set(1, Math.max(d.length(), 1e-3), 1); m.quaternion.setFromUnitVectors(Y, d.normalize()); } };
}
