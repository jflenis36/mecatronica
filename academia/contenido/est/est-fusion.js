import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un ciego y un sordo cruzan una calle juntos. Uno oye los autos, el otro los ve. Separados corren peligro; juntos, cruzan. No porque alguno sea excelente, sino porque **sus fallas son distintas**.

Fusionar sensores es juntar ciegos con sordos. Dos ciegos juntos ayudan muy poco.`,
teoria: R`
## Lo que importa: errores complementarios
| Sensor | Bueno en | Malo en |
|-|-|-|
| Giroscopio | rápido, suave | deriva con el tiempo |
| Acelerómetro | inclinación a la larga | vibración y movimiento |
| Encoders | avance corto | resbalones, rumbo |
| GPS | sin deriva | lento (1–10 Hz), ±2 m, no en interiores |
| Cámara | rico en detalle | oscuridad, movimiento rápido |
| LiDAR | geometría exacta | vidrio, pasillos |
Regla: junta un sensor **rápido que deriva** con uno **lento que no deriva**.

## El filtro complementario
$$ \theta\leftarrow\alpha(\theta+\omega T)+(1-\alpha)\,\theta_{acel},\qquad\alpha=\frac{\tau}{\tau+T} $$ # Paso alto al giroscopio, paso bajo al acelerómetro: juntos suman 1 en toda frecuencia.
Un sesgo $\beta$ del giroscopio deja un error fijo $\beta\tau$. Con τ grande, menos vibración y más sesgo. Es un Kalman de ganancia constante.

## Con Kalman: estimar también el sesgo
$$ \mathbf x=\begin{bmatrix}\theta\\\beta\end{bmatrix},\quad F=\begin{bmatrix}1&-T\\0&1\end{bmatrix},\quad H=[1\ \ 0] $$ # El filtro descubre el defecto del giroscopio y lo resta. β no se mide nunca: se deduce.

## Varios sensores, un filtro
Cada sensor aporta su $(\mathbf z,H,R)$ y se corrige **uno por uno**, cuando llega. Con errores independientes es equivalente a hacerlo todo junto:
$$ \frac{1}{\sigma^2}=\sum_i\frac{1}{\sigma_i^2} $$ # Las informaciones se suman. Dos sensores iguales: √2 mejor. Cuatro: 2 veces.
!ojo Si los errores están **correlacionados** (dos cámaras con el mismo sol, dos relojes del mismo cristal), la mejora es falsa y el filtro se vuelve soberbio.

## Cuatro trabajos que nadie menciona
1. **Tiempo:** cada dato lleva la hora en que se **midió**, no en la que llegó. 50 ms de desfase a 90°/s son 4,5°.
2. **Espacio:** calibrar la transformación entre sensores. Con brazo de palanca $\mathbf r$, el GPS de un vehículo que gira se mueve $\omega r$.
3. **Atípicos:** rechazar por NIS antes de corregir.
4. **Fallo:** ¿qué pasa si uno muere? El filtro debe seguir y **avisar** que ahora sabe menos.

## Acoplamiento
|**Débil**|cada sensor entrega su solución; se mezclan soluciones. Simple, modular|
|**Fuerte**|se mezclan medidas crudas (distancias a satélites, pixeles). Mejor cuando hay pocas|

## Observabilidad
Ningún filtro inventa información. Con IMU en reposo, el acelerómetro da alabeo y cabeceo, **jamás el rumbo**: girar sobre la vertical no cambia la gravedad.`,
form: [[R`\theta\leftarrow\alpha(\theta+\omega T)+(1-\alpha)\theta_a`, 'Complementario'], [R`e_\infty=\beta\tau`, 'Error por sesgo'], [R`1/\sigma^2=\sum1/\sigma_i^2`, 'Suma de información'], [R`F=\begin{bmatrix}1&-T\\0&1\end{bmatrix}`, 'Kalman con sesgo']],
ejemplo: { t: 'Tres sensores para saber la distancia recorrida', d: { s1: 5, s2: 3, s3: 10, x1: 102, x2: 98, x3: 120, tau: 0.5, T: 0.005, b: 0.8, sa: 4 }, c: ({ s1, s2, s3, x1, x2, x3, tau, T, b, sa }) => { const I = 1 / s1 ** 2 + 1 / s2 ** 2 + 1 / s3 ** 2, I2 = 1 / s1 ** 2 + 1 / s2 ** 2, x12 = (x1 / s1 ** 2 + x2 / s2 ** 2) / I2, al = tau / (tau + T); return { w1: 1 / s1 ** 2, w2: 1 / s2 ** 2, w3: 1 / s3 ** 2, x12, s12: 1 / Math.sqrt(I2), nis: (x3 - x12) ** 2 / (s3 ** 2 + 1 / I2), x: (x1 / s1 ** 2 + x2 / s2 ** 2 + x3 / s3 ** 2) / I, s: 1 / Math.sqrt(I), av: (x1 + x2 + x3) / 3, al, e: b * tau, ru: sa * Math.sqrt((1 - al) / (1 + al)), g60: b * 60 }; }, x: R`
**Tres estimaciones** de una distancia, en cm:
| Sensor | Valor | σ | Peso $1/\sigma^2$ |
|-|-|-|-|
| Ruedas | {{x1}} | {{s1}} | {{w1:3}} |
| Láser | {{x2}} | {{s2}} | {{w2:3}} |
| Ultrasonido | {{x3}} | {{s3}} | {{w3:3}} |
**Las dos primeras:** {{x12:1}} ± {{s12:2}} cm.
**¿Entra el ultrasonido?** $NIS=\dfrac{(120-{{x12:1}})^2}{10^2+{{s12:1}}^2}={{nis:2}}$. Menor que 6,6: raro, pero creíble.
**Las tres:** {{x:1}} ± {{s:2}} cm. El promedio simple daría {{av:1}}: el peor sensor habría pesado igual que el mejor.
**Inclinación con IMU.** Giroscopio con sesgo {{b}} °/s, acelerómetro con ±{{sa}}° de vibración, a 200 Hz.
- Solo giroscopio: en un minuto, {{g60:0}}° de error.
- Complementario con τ = {{tau}} s: $\alpha={{al:3}}$; vibración reducida a ±{{ru:2}}°; error fijo $\beta\tau={{e:1}}°$.
**Interpretación.** Ninguno servía solo. Juntos, medio grado. La mejora no vino de comprar mejores sensores: vino de elegir **fallas que no coinciden**.` },
lab: ['imu', {}, ['Mira por separado giroscopio y acelerómetro: ¿cómo falla cada uno?', 'Ajusta τ para equilibrar vibración y sesgo.', 'Sube el sesgo y calcula el error fijo antes de verlo.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(80, 120), s: r.e(1, 9), k: r.e(-10, 10), t: r.e(1, 9), m: r.e(-10, 10), u: r.e(1, 9) }), x: d => `Tres sensores independientes dan ${d.a} ± ${d.s}, ${d.a + d.k} ± ${d.t} y ${d.a + d.m} ± ${d.u}. ¿Cuál es la mejor estimación y su desviación?`, p: [['x', 'Estimación', '', 0.005], ['q', 'Desviación', '']], s: ({ a, s, k, t, m, u }) => { const A = 1 / s / s, B = 1 / t / t, C = 1 / u / u, I = A + B + C; return { x: a + (B * k + C * m) / I, q: 1 / Math.sqrt(I) }; }, h: ['Pesos $1/\\sigma^2$.'], y: R`{{x:2}} ± {{q:2}}.`, m: [[({ a, k, m }) => ({ x: a + (k + m) / 3 }), 'Así un sensor malo pesa como uno bueno.']] },
{ n: 2, g: (r) => ({ t: r.e(2, 40) / 10, T: r.de([2, 5, 10]), b: r.e(1, 30) / 10, s: r.e(1, 10) }), x: d => `Filtro complementario con τ = ${f(d.t, 1)} s y periodo ${d.T} ms. Sesgo del giroscopio ${f(d.b, 1)} °/s; ruido del acelerómetro ±${d.s}°. ¿α?, ¿error fijo?, ¿ruido que queda?`, p: [['a', 'α', '', 0.001], ['e', 'Error fijo', '°'], ['n', 'Ruido', '°']], s: ({ t, T, b, s }) => { const a = t / (t + T / 1000); return { a, e: b * t, n: s * Math.sqrt((1 - a) / (1 + a)) }; }, h: ['$\\alpha=\\tau/(\\tau+T)$.', '$\\beta\\tau$.', '$\\sigma\\sqrt{(1-\\alpha)/(1+\\alpha)}$.'], y: R`{{a:4}}; {{e:2}}°; {{n:3}}°.`, m: [[({ T, b }) => ({ e: (b * T) / 1000 }), 'Ese es el error de **un** paso; se acumula hasta $\\beta\\tau$.']] },
{ n: 3, g: (r) => ({ w: r.e(20, 180, 10), d: r.e(10, 200, 10), R: r.e(1, 10), l: r.e(5, 25, 5) / 10, v: r.e(1, 15) }), x: d => `a) Un robot gira a ${d.w}°/s y la cámara llega ${d.d} ms tarde. ¿Qué error de ángulo aparece, y cuánto desplaza un objeto a ${d.R} m? b) La antena GPS está a ${f(d.l, 1)} m del centro de giro: ¿qué velocidad falsa mide?`, p: [['a', 'Ángulo', '°'], ['x', 'Desplazamiento', 'm'], ['q', 'Velocidad falsa', 'm/s']], s: ({ w, d, R, l }) => { const a = (w * d) / 1000; return { a, x: (R * a * Math.PI) / 180, q: (w * Math.PI * l) / 180 }; }, h: ['$\\omega\\,\\Delta t$.', '$R\\,\\delta$ y $\\omega r$ en radianes.'], y: R`{{a:1}}°; {{x:2}} m; {{q:2}} m/s.`, m: [[({ w, l }) => ({ q: w * l }), 'Los grados por segundo hay que pasarlos a rad/s.']] },
],
falla: { t: 'agregar un sensor empeoró todo', x: 'Un robot navega bien con ruedas y LiDAR. Se agrega un magnetómetro para el rumbo. Desde entonces se pierde siempre al pasar junto a la estantería metálica.', q: '¿Qué falta en la fusión?', l: ['Más magnetómetros', 'Prueba de coherencia (NIS) que descarte la medida cuando el campo está distorsionado, y una R honesta', 'Quitar el LiDAR', 'Más velocidad'], ok: 1, si: 'Un sensor con R mentirosa es peor que ninguno. También ayuda comprobar que la magnitud del campo sea la normal.', no: ['Todos verían el mismo campo falso.', '', 'Era lo que funcionaba.', 'No.'] },
preg: [
{ q: 'Dos sensores iguales e independientes reducen el error a…', o: ['la mitad', '1/√2', 'un cuarto', 'igual'], ok: 1, si: 'Se suman informaciones.', no: '1/σ² + 1/σ² = ?' },
{ q: 'Con acelerómetro y giroscopio, lo que no se puede corregir es…', o: ['alabeo', 'cabeceo', 'rumbo', 'ninguno'], ok: 2, si: 'La gravedad no cambia al girar sobre la vertical.', no: '¿Qué ve el acelerómetro si giras en una silla?' },
{ q: 'El sello de tiempo correcto de un dato es…', o: ['cuando se procesa', 'cuando se midió', 'cuando llega por la red', 'da igual'], ok: 1, si: 'Un dato viejo tratado como nuevo es un dato falso.', no: '¿Dónde estaba el robot cuando se tomó la foto?' },
],
explica: { q: 'Explica por qué un ciego y un sordo cruzan mejor que dos ciegos.', claves: ['Cada uno percibe lo que el otro no.', 'Sus errores no coinciden.', 'Dos iguales se equivocan a la vez.', 'Al elegir sensores se buscan fallas distintas.'] },
uso: R`
- **Teléfonos:** 9 ejes para orientar el mapa.
- **Autos autónomos.**
- **Drones:** GPS + IMU + barómetro.
- **Relojes deportivos.**`,
ref: [['barfoot', 'Estimación del estado con varios sensores'], ['thrun', 'Fusión probabilística'], ['fraden', 'Características de sensores']],
};
