import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Tu reloj repite cada día la misma hora equivocada: cinco minutos tarde. No está roto: está **descalibrado**, y una vez que lo sabes, te sirve. Un robot recién armado es ese reloj. Vuelve siempre al mismo lugar, pero ese lugar no es el que dicen sus ecuaciones.

Calibrar es descubrir esos cinco minutos.`,
teoria: R`
## De dónde salen los errores
| Fuente | Tamaño típico | ¿Se calibra? |
|-|-|-|
| Cero de los encoders | 0,1–2° | sí; lo más importante |
| Largo de los eslabones | 0,1–1 mm | sí |
| Ejes no paralelos | 0,01–0,1° | sí |
| Flexión por peso | 0,1–2 mm | sí, con modelo |
| Temperatura | 12–23 µm/m/°C | en parte |
| Juego del reductor | 0,02–0,1° | no del todo |

## El método
$$ \mathbf x_{medido}=f(\mathbf q,\mathbf p_{real}),\qquad\mathbf p_{real}=\mathbf p_{nom}+\delta\mathbf p $$
Para errores pequeños se linealiza:
$$ \underbrace{\mathbf x_{med}-f(\mathbf q,\mathbf p_{nom})}_{\Delta\mathbf x}=J_p(\mathbf q)\,\delta\mathbf p $$ # J_p: cuánto cambia la mano por cada parámetro. Jacobiano, otra vez.
Con muchas posturas se apila y se resuelve por mínimos cuadrados:
$$ \delta\mathbf p=(J_p^TJ_p)^{-1}J_p^T\Delta\mathbf x $$ # Se repite 2–4 veces hasta que no cambie.

## Elegir posturas
Deben hacer visibles todos los parámetros. Si las columnas de $J_p$ son parecidas, dos errores se confunden (largo del brazo y posición de la base, por ejemplo). Se elige el conjunto que hace pequeño $\kappa(J_p)$. Más variedad vale más que más cantidad.
Regla: ecuaciones ≥ 3–5 veces los parámetros.

## No todo se puede identificar
Mover el cero del eje 1 equivale a girar el mundo: solo se distingue si el instrumento está fijo. Los parámetros redundantes se quitan o se fijan.

## Comprobar con honradez
Usa **otras** posturas para validar. Si el error baja en las usadas y no en las nuevas, sobreajustaste.
$$ \text{esperado: }\ \sigma_{residuo}\approx\sigma_{medida} $$ # Si queda mucho más, falta física en el modelo (flexión, juego).

## Con qué medir
Láser tracker (10 µm, carísimo), brazo de medición, palpador contra una esfera de posición conocida, plano rígido, o una cámara con patrón de ajedrez (0,1–0,5 mm).
**Calibración cerrada:** tocar varias veces el **mismo** punto con distintas posturas. No hace falta saber dónde está: basta saber que es el mismo.

## Mano–ojo
Una cámara montada en la mano. ¿Dónde está respecto a la brida? Con dos movimientos $A$ (robot) y $B$ (cámara):
$$ AX=XB $$ # X: transformación buscada. Hacen falta al menos dos giros con ejes no paralelos (Tsai y Lenz, 1989).
Usa 15–20 posturas con giros amplios, de 30° o más.

## La herramienta
**Punto central (TCP):** se toca una punta fija con cuatro orientaciones o más; el punto que no se mueve es el TCP.

## Cuándo repetir
Tras un choque, un cambio de motor, reductor o herramienta, y como control periódico: una pose de verificación cada turno detecta problemas antes que el cliente.`,
form: [[R`\Delta x=J_p\,\delta p`, 'Modelo de error linealizado'], [R`\delta p=(J_p^TJ_p)^{-1}J_p^T\Delta x`, 'Mínimos cuadrados'], [R`AX=XB`, 'Calibración mano–ojo'], [R`\Delta L=\alpha L\Delta T`, 'Dilatación']],
ejemplo: { t: 'Encontrar el cero de un codo con tres medidas', d: { a: 300, b: 250 }, c: ({ a, b }) => { const D = Math.PI / 180, q = [[0, 90], [45, 60], [30, -60]], eo = 0.8 * D, noise = [[0.05, -0.08], [-0.06, 0.04], [0.03, 0.07]], rows = q.map(([p, s], i) => { const w = (p + s) * D, J = [-b * Math.sin(w), b * Math.cos(w)], n = [a * Math.cos(p * D) + b * Math.cos(w), a * Math.sin(p * D) + b * Math.sin(w)], r = [a * Math.cos(p * D) + b * Math.cos(w + eo) + noise[i][0], a * Math.sin(p * D) + b * Math.sin(w + eo) + noise[i][1]]; return { J, d: [r[0] - n[0], r[1] - n[1]] }; }), jj = rows.reduce((t, r) => t + r.J[0] ** 2 + r.J[1] ** 2, 0), jd = rows.reduce((t, r) => t + r.J[0] * r.d[0] + r.J[1] * r.d[1], 0), e = jd / jj, res = Math.sqrt(rows.reduce((t, r) => t + (r.d[0] - r.J[0] * e) ** 2 + (r.d[1] - r.J[1] * e) ** 2, 0) / 5), o = {}; rows.forEach((r, i) => { o[`x${i}`] = r.d[0]; o[`y${i}`] = r.d[1]; o[`u${i}`] = r.J[0]; o[`v${i}`] = r.J[1]; }); return { ...o, jj: jj / 1000, jd, e: e / D, res, mx: b * eo, se: res / Math.sqrt(jj) / D }; }, x: R`
**Situación.** Brazo plano de {{a}} y {{b}} mm. Se sospecha que el cero del codo está corrido un ángulo $\delta$. Se miden tres posturas con palpador:
| Postura | Error medido (mm) | Sensibilidad $\partial(x,y)/\partial\theta_2$ (mm/rad) |
|-|-|-|
| (0°, 90°) | ({{x0:2}}, {{y0:2}}) | ({{u0:0}}, {{v0:0}}) |
| (45°, 60°) | ({{x1:2}}, {{y1:2}}) | ({{u1:0}}, {{v1:0}}) |
| (30°, −60°) | ({{x2:2}}, {{y2:2}}) | ({{u2:0}}, {{v2:0}}) |
**Mínimos cuadrados** con una sola incógnita:
$$ \delta=\frac{\sum J\,\Delta x}{\sum J^2}=\frac{ {{jd:0}} }{ {{jj:1}}\times10^3 }\ \text{rad}={{e:2}}^\circ $$
**Residuos.** {{res:2}} mm: del tamaño del ruido del palpador. El modelo de **un** error explica todo.
**Incertidumbre.** ±{{se:3}}°.
**Efecto.** Antes fallaba hasta {{mx:1}} mm; ahora, menos de 0,1.
**Interpretación.** Los errores parecían distintos en cada postura, y todos venían de un solo número. Buscar **la causa común** es la esencia de calibrar.` },
lab: ['calibra', { e1: 4, e2: -3, o1: 0.8, o2: -1.2, n: 12, sg: 0.2, ex: 'am', cal: false, s: 1 }, ['Mira los errores antes de calibrar: ¿tienen un patrón?', 'Calibra con posturas concentradas y luego con posturas amplias. Compara.', 'Sube el ruido: ¿cuántas medidas necesitas para el mismo resultado?']],
ej: [
{ n: 1, g: (r) => ({ e: r.e(1, 20) / 10, L: r.e(200, 900, 50), T: r.e(5, 25, 5) }), x: d => `El cero de una articulación está corrido ${f(d.e, 1)}°. ¿Cuántos mm falla la mano a ${d.L} mm? Un eslabón de aluminio (23 µm/m/°C) de ${d.L} mm se calienta ${d.T} °C: ¿cuánto crece?`, p: [['m', 'Fallo', 'mm'], ['c', 'Dilatación', 'mm']], s: ({ e, L, T }) => ({ m: (L * e * Math.PI) / 180, c: (23e-6 * L * T) }), h: ['$L\\,\\delta$ en radianes.', '$\\alpha L\\Delta T$.'], y: R`{{m:2}} mm y {{c:3}} mm. El cero pesa mucho más.`, m: [[({ e, L }) => ({ m: L * e }), 'El ángulo va en radianes.']] },
{ n: 2, g: (r) => ({ a: r.e(1, 9), b: r.e(1, 9), c: r.e(1, 9), k: r.e(2, 12) / 10, n1: r.e(-2, 2) / 10, n2: r.e(-2, 2) / 10, n3: r.e(-2, 2) / 10 }), x: d => `Un parámetro $p$ afecta la medida con sensibilidades ${d.a}, ${d.b} y ${d.c} mm/unidad en tres posturas. Los errores medidos son ${f(d.a * d.k + d.n1, 2)}, ${f(d.b * d.k + d.n2, 2)} y ${f(d.c * d.k + d.n3, 2)} mm. ¿Qué corrección de $p$ da mínimos cuadrados?`, p: [['q', '$\\delta p$', '', 0.015]], piso: { q: 0.005 }, s: ({ a, b, c, k, n1, n2, n3 }) => ({ q: (a * (a * k + n1) + b * (b * k + n2) + c * (c * k + n3)) / (a * a + b * b + c * c) }), h: ['$\\delta p=\\sum J\\Delta/\\sum J^2$.'], y: R`{{q:4}}.`, m: [[({ a, b, c, k, n1, n2, n3 }) => ({ q: ((a * k + n1) + (b * k + n2) + (c * k + n3)) / (a * a + b * b + c * c) }), 'El numerador es $\\sum J\\Delta$: multiplica cada error por su sensibilidad.']] },
{ n: 3, g: (r) => ({ p: r.e(3, 12), n: r.e(4, 30), s: r.e(2, 20) / 100, q: r.e(1, 40) / 100 }), x: d => `Se calibran ${d.p} parámetros con ${d.n} posturas que dan 3 coordenadas cada una. ¿Cuántas ecuaciones hay por parámetro? ¿Cuántos grados de libertad quedan para los residuos? El instrumento tiene ${f(d.s)} mm de ruido y los residuos dan ${f(d.q)} mm: ¿falta física en el modelo (más del doble)?`, p: [['k', 'Ecuaciones por parámetro', ''], ['g', 'Libertad', '', 0.001], ['r', '¿Falta física?', '', [['s', 'Sí'], ['n', 'No']]]], s: ({ p, n, s, q }) => ({ k: (3 * n) / p, g: 3 * n - p, r: q > 2 * s ? 's' : 'n' }), h: ['$3n/p$ y $3n-p$.'], y: R`{{k:1}} por parámetro; {{g}} grados de libertad.`, m: [[({ p, n }) => ({ k: n / p }), 'Cada postura da tres ecuaciones.']] },
],
falla: { t: 'una calibración que empeoró el robot', x: 'Un equipo calibra 24 parámetros con 10 posturas, todas en una zona de 20×20 cm. Los residuos bajan a 0,02 mm. Al trabajar en el otro lado de la mesa, el error pasa de 1 a 4 mm.', q: '¿Qué hicieron mal?', l: ['Pocos decimales', 'Posturas poco variadas y demasiados parámetros: ajustaron el ruido de una esquina', 'La mesa se movió', 'Usaron mínimos cuadrados'], ok: 1, si: '30 ecuaciones para 24 incógnitas en una sola zona. Posturas por todo el espacio, menos parámetros y validación aparte.', no: ['No es cuestión de redondeo.', '', 'Fallaría también en la zona medida.', 'Es el método correcto.'] },
preg: [
{ q: 'Tocar el mismo agujero con diez posturas distintas permite calibrar porque…', o: ['se conoce su posición', 'todas deben dar el mismo punto, y las diferencias son error', 'promedia el ruido', 'es más rápido'], ok: 1, si: 'No hace falta saber dónde está.', no: '¿Qué debería calcular la cinemática directa en las diez?' },
{ q: 'La calibración mano–ojo necesita…', o: ['solo traslaciones', 'giros con ejes no paralelos', 'una sola foto', 'un láser'], ok: 1, si: 'Con un solo eje queda una dirección sin determinar.', no: '¿Qué parte de X no se ve si solo trasladas?' },
{ q: 'El juego del reductor…', o: ['se calibra igual que el cero', 'no: depende del sentido en que se llegó', 'no afecta', 'solo es ruido'], ok: 1, si: 'Llegar siempre desde el mismo lado ayuda.', no: '¿Es el mismo error al ir y al volver?' },
],
explica: { q: 'Explica con el reloj atrasado la diferencia entre estar descompuesto y estar descalibrado.', claves: ['Si el error es siempre el mismo, se puede corregir.', 'Basta compararlo unas cuantas veces con algo confiable.', 'Se busca la causa común, no se corrige caso por caso.', 'Hay que comprobar en situaciones nuevas.'] },
uso: R`
- **Programación fuera de línea:** del CAD a la celda.
- **Visión + robot.**
- **Impresoras delta:** calibran radio y torres con un palpador.
- **Tras un choque:** verificar antes de producir.`,
ref: [['craig', 'Calibración y exactitud'], ['siciliano', 'Calibración cinemática'], ['taylor', 'Mínimos cuadrados']],
};
