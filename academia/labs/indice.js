// Catálogo de laboratorios. Añadir uno: crear labs/<id>.js y escribir aquí una línea [id, título, qué se explora].
const C = {
  'Matemáticas': [
    ['funcion', 'Derivada e integral de una función', 'Acerca la secante a la tangente y rellena el área con rectángulos.'],
    ['vectores', 'Vectores en el espacio', 'Suma, proyección y producto cruz de dos vectores que puedes girar.'],
    ['matriz', 'Matriz como transformación', 'Mueve los cuatro números y mira cómo se deforma el plano.'],
    ['superficie', 'Gradiente y optimización', 'Suelta un punto en una superficie y compara métodos para bajar al mínimo.'],
    ['edo', 'Solución numérica de ecuaciones diferenciales', 'Campo de direcciones y error de Euler, Heun y Runge-Kutta.'],
    ['fourier', 'Series de Fourier', 'Arma una onda sumando senos y observa su espectro.'],
    ['calor', 'Difusión del calor', 'Una ecuación en derivadas parciales que avanza frente a ti.'],
    ['azar', 'Incertidumbre y Monte Carlo', 'Cómo se propaga el error de tus medidas al resultado.'],
    ['complejo', 'Plano complejo y fasores', 'Multiplicar es girar y estirar.'],
    ['campo', 'Campos vectoriales', 'Divergencia, rotacional, flujo y circulación.'],
  ],
};
export const LABS = new Map(), AREAS = Object.keys(C);
for (const [area, L] of Object.entries(C)) for (const [id, t, d] of L) LABS.set(id, { id, t, d, area, carga: () => import(`./${id}.js`).then((m) => m.default) });
