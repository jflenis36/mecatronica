// Física pura del módulo 1. Sin gráficos: todo en SI y ángulos en grados.
export const G = 9.81;
export const rad = (g) => (g * Math.PI) / 180;
export const deg = (r) => (r * 180) / Math.PI;

// x e y forman el plano horizontal; z es la altura.
export function vector(F, azimut, elevacion = 0) {
  const h = F * Math.cos(rad(elevacion));
  return { x: h * Math.cos(rad(azimut)), y: h * Math.sin(rad(azimut)), z: F * Math.sin(rad(elevacion)) };
}
export const suma = (...v) => v.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }));
export const norma = (v) => Math.hypot(v.x, v.y, v.z);

// Carga colgada de dos cables; a y b se miden desde la horizontal.
export function tensiones(m, a, b) {
  const W = m * G, s = Math.sin(rad(a + b));
  return { W, T1: (W * Math.cos(rad(b))) / s, T2: (W * Math.cos(rad(a))) / s };
}

// Momento neto alrededor del pivote. Positivo: gana el lado derecho.
export const momento = (m1, d1, m2, d2) => G * (m2 * d2 - m1 * d1);

export function centroMasa(partes) {
  const m = partes.reduce((s, p) => s + p.m, 0);
  return {
    m,
    x: partes.reduce((s, p) => s + p.m * p.x, 0) / m,
    h: partes.reduce((s, p) => s + p.m * p.h, 0) / m,
  };
}

// La vertical del centro de masa corta la base en "apoyo". Vuelca si sale de ±b/2.
export function estabilidad(cm, base, inclinacion) {
  const apoyo = cm.x + cm.h * Math.tan(rad(inclinacion));
  return {
    apoyo,
    margen: base / 2 - Math.abs(apoyo),
    lado: Math.sign(apoyo),
    critico: deg(Math.atan((base / 2 - cm.x) / cm.h)),
  };
}

// Bloque en plano inclinado. v > 0 significa que ya baja deslizando.
export function friccion(m, ang, us, uk, v = 0) {
  const W = m * G, N = W * Math.cos(rad(ang)), P = W * Math.sin(rad(ang));
  const max = us * N;
  if (v <= 0 && P <= max + 1e-9) return { W, N, P, max, f: P, a: 0, desliza: false };
  const f = uk * N;
  return { W, N, P, max, f, a: (P - f) / m, desliza: true };
}
