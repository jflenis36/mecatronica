// Escenario 3D de los laboratorios. Usa la misma pizarra y las mismas piezas que el libro.
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { THREE, crearPiezas, crearFlecha } from '../../manual/motor/piezas3d.js';
import { crearPizarra } from '../../manual/motor/pizarra.js';
const LUG = [[0, 0], [0, -1], [0, 1], [1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1], [0, -2], [0, 2]];
// Un solo contexto gráfico para toda la academia: los iPad limitan cuántos pueden existir a la vez.
let motor = null;
function dameMotor(calidad) {
  if (!motor) { const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping; const pm = new THREE.PMREMGenerator(r); motor = { r, env: pm.fromScene(new RoomEnvironment(), 0.04).texture }; pm.dispose(); r.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); motor.perdido = true; }); r.domElement.addEventListener('webglcontextrestored', () => (motor.perdido = false)); }
  motor.r.setPixelRatio(calidad === 'baja' ? 1 : Math.min(devicePixelRatio, calidad === 'alta' ? 2 : 1.75)); return motor;
}
export function crearEscena(caja, { cam: v = {}, oscuro = false, calidad = 'auto', suelo = true } = {}) {
  const { r: render, env } = dameMotor(calidad), dom = render.domElement; dom.className = 'lienzo3d'; caja.prepend(dom); const capa = document.createElement('div'); capa.className = 'etq'; caja.append(capa);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(oscuro ? 0x1b2029 : 0xf3f5f8); scene.environment = env; scene.environmentIntensity = oscuro ? 0.55 : 0.75;
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 300), orb = new OrbitControls(cam, dom); Object.assign(orb, { maxPolarAngle: 1.56, minDistance: 2, maxDistance: 60, enableDamping: false, screenSpacePanning: true });
  const sol = new THREE.DirectionalLight(0xffffff, 1.9); sol.position.set(-7, 14, 9); sol.castShadow = true; sol.shadow.mapSize.setScalar(calidad === 'baja' ? 512 : 1024); Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03; scene.add(sol, new THREE.HemisphereLight(0xffffff, oscuro ? 0x222833 : 0xcfd5de, 0.5));
  const { pz } = crearPiezas(), propios = [];
  if (suelo) { const g = new THREE.GridHelper(24, 24, oscuro ? 0x55617a : 0x9aa8c4, oscuro ? 0x2d3543 : 0xd3dae6); g.position.y = -0.012; g.material.transparent = true; const p = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: oscuro ? 0.4 : 0.16 })); p.rotation.x = -Math.PI / 2; p.position.y = -0.02; p.receiveShadow = true; scene.add(g, p); propios.push(g, p); }
  let raiz = pz.grupo(scene), etiquetas = [], ajuste = null; const v3 = new THREE.Vector3(), tam = new THREE.Vector2();
  const encuadra = () => { const m = ajuste.mira ?? [0, 1.7, 0], d = ajuste.desde ?? [-4, 5, 13], k = Math.max(1, (ajuste.ancho ?? 1.25) / cam.aspect); orb.target.set(...m); cam.position.set(...d).sub(orb.target).multiplyScalar(k).add(orb.target); orb.update(); };
  const S = {
    sucio: true, pz, get raiz() { return raiz; }, dom,
    etiqueta(clase = '') { const el = document.createElement('span'); el.className = clase; el.hidden = true; capa.append(el); const e = { el, pos: new THREE.Vector3(), texto(t) { t = t ?? ''; if (el.textContent !== t) { el.textContent = t; e.w = 0; } el.hidden = !t; } }; etiquetas.push(e); return e; },
    flecha: (color) => crearFlecha(raiz, pz, S.etiqueta, color),
    vista(n) { ajuste = n; encuadra(); S.sucio = true; }, centra: () => { encuadra(); S.sucio = true; },
    limpiar() { raiz.traverse((o) => o.geometry?.dispose()); scene.remove(raiz); raiz = pz.grupo(scene); capa.replaceChildren(); etiquetas = []; S.sucio = true; },
    pinta() {
      const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h || motor.perdido) return; render.getSize(tam); const a = w / h; if (Math.abs(tam.x - w) > 0.5 || Math.abs(tam.y - h) > 0.5) render.setSize(w, h); if (Math.abs(cam.aspect - a) > 1e-4) { cam.aspect = a; cam.updateProjectionMatrix(); if (!S.tocada) encuadra(); }
      if (!S.sucio) return; S.sucio = false; render.render(scene, cam); const us = [];
      for (const e of etiquetas) { if (e.el.hidden) continue; raiz.localToWorld(v3.copy(e.pos)).project(cam); const f = Math.abs(v3.x) > 1.1 || Math.abs(v3.y) > 1.1 || v3.z > 1; e.el.style.opacity = f ? 0 : 1; if (f) continue; const mw = (e.w ||= e.el.offsetWidth / 2 + 4), x0 = ((v3.x + 1) / 2) * w, y0 = ((1 - v3.y) / 2) * h; let x, y; for (const [dx, dy] of LUG) { x = Math.min(w - mw, Math.max(mw, x0 + dx * (mw + 12))); y = Math.min(h - 14, Math.max(14, y0 + dy * 25)); if (!us.some((u) => Math.abs(u.x - x) < u.mw + mw - 4 && Math.abs(u.y - y) < 24)) break; } us.push({ x, y, mw }); e.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; }
    },
    destruye() { ro.disconnect(); orb.dispose(); S.limpiar(); for (const p of propios) { p.geometry.dispose(); p.material.dispose?.(); } sol.shadow.map?.dispose(); dom.remove(); capa.remove(); },
  };
  orb.addEventListener('change', () => (S.sucio = true)); orb.addEventListener('start', () => (S.tocada = true)); const ro = new ResizeObserver(() => (S.sucio = true)); ro.observe(caja);
  S.K = crearPizarra(S); ajuste = v; cam.aspect = (caja.clientWidth || 4) / (caja.clientHeight || 3); cam.updateProjectionMatrix(); encuadra(); return S;
}
