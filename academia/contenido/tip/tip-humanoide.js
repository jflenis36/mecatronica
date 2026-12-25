import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Párate en un pie sobre la punta y alguien te empuja. Primero mueves el **tobillo**. Si no basta, doblas la **cadera** y agitas los brazos. Si tampoco, das un **paso**. Lo haces en ese orden, siempre, sin pensarlo.

Un humanoide usa exactamente esas tres estrategias, y una sola ecuación de péndulo dice cuándo pasar de una a otra.`,
teoria: R`
## El modelo que lo cambió todo
Todo el cuerpo se reduce a una masa a altura constante $h$ sobre una pata sin peso: **péndulo invertido lineal** (LIPM, Kajita, 2001):
$$ \ddot x=\omega_0^2\,(x-p),\qquad\omega_0=\sqrt{g/h} $$ # x: centro de masa. p: punto de presión (ZMP), que controlas con el tobillo.
La masa **huye** de donde presionas. Para ir adelante, presiona atrás. Para $h=0{,}9$ m, $\omega_0=3{,}3$ rad/s: un error se duplica en 0,21 s.

## El punto de captura
Mezcla posición y velocidad en un solo número:
$$ \xi=x+\frac{\dot x}{\omega_0},\qquad\dot\xi=\omega_0(\xi-p) $$ # Pratt, 2006. Es la parte inestable del sistema (DCM).
**Si pisas exactamente en $\xi$, te detienes.** De ahí la decisión:
|ξ dentro del pie|tobillo: mueve $p$ un poco más allá de ξ|
|ξ poco afuera|cadera y brazos: el momento angular ayuda un instante|
|ξ lejos|hay que dar un paso, y rápido|
Tras un tiempo $t$ con presión fija: $\xi(t)=p+(\xi_0-p)e^{\omega_0t}$. Cada décima de segundo cuenta.

## Caminar con el péndulo
Órbita con energía conservada:
$$ E=\tfrac12\dot x^2-\tfrac{\omega_0^2}2(x-p)^2 $$ # E > 0: pasa por encima del pie. E < 0: se devuelve.
En marcha periódica con paso $L$ y tiempo $T$, la velocidad al cambiar de pie es
$$ \dot x_0=\frac{L\,\omega_0}2\coth\frac{\omega_0T}2 $$
**Vista previa.** Para generar la marcha se planifican los pies, se dibuja el ZMP deseado y se calcula el movimiento del cuerpo mirando 1–2 s hacia adelante. El cuerpo empieza a moverse **antes** que el pie.

## Fases
Apoyo doble (~20 %) y simple (~80 %). La pierna libre va casi estirada, con el tobillo arriba para no tropezar.

## Todo el cuerpo a la vez
30 o más articulaciones. Cada milisegundo se resuelve una optimización: cumplir la dinámica, mantener fuerzas en el cono de fricción y el ZMP dentro del pie, seguir el centro de masa, la mano, la postura… con prioridades.
!aprox El LIPM supone altura constante, sin momento angular y sin masa en las piernas. Falla al correr, saltar o subir escalones grandes.

## Cuerpo real
- Piernas: 6 libertades cada una (3 cadera, 1 rodilla, 2 tobillo).
- Par de rodilla: 2–4 N·m por kg del robot.
- Sensores: IMU en el torso, fuerza en los pies, encoders dobles.
- Caer es parte de la vida: detectar que ya no hay remedio y **caer bien**.

!abierto Manipular con destreza mientras camina, generalizar a tareas nuevas y operar horas con una batería siguen siendo problemas abiertos.`,
form: [[R`\ddot x=\omega_0^2(x-p)`, 'Péndulo invertido lineal'], [R`\xi=x+\dot x/\omega_0`, 'Punto de captura'], [R`\xi(t)=p+(\xi_0-p)e^{\omega_0t}`, 'Cómo huye'], [R`E=\frac12\dot x^2-\frac{\omega_0^2}2(x-p)^2`, 'Energía orbital']],
ejemplo: { t: 'Un empujón a un humanoide de 60 kg', d: { h: 0.9, m: 60, J1: 18, J2: 42, pie: 0.13, tr: 0.4, Lm: 0.6 }, c: ({ h, m, J1, J2, pie, tr, Lm }) => { const w = Math.sqrt(9.81 / h), v1 = J1 / m, v2 = J2 / m, x2 = v2 / w, xt = pie + (x2 - pie) * Math.exp(w * tr); return { w, td: Math.LN2 / w, v1, v2, x1: (100 * v1) / w, x2: 100 * x2, a1: -(w * w) * pie, p1: 100 * pie, tm: m * 9.81 * pie, xt: 100 * xt, vm: pie * w, Jm: pie * w * m, ok: xt < Lm ? 'sí' : 'no', x5: 100 * (pie + (x2 - pie) * Math.exp(w * 0.55)) }; }, x: R`
**Datos.** Altura del centro {{h}} m, masa {{m}} kg; del tobillo a la punta del pie, {{pie}} m.
**Ritmo natural.** $\omega_0=\sqrt{9{,}81/0{,}9}={{w:2}}$ rad/s. Un error se duplica cada {{td:2}} s.
**Empujón suave,** {{J1}} N·s: $v={{v1:2}}$ m/s.
$$ \xi=\frac{ {{v1:2}} }{ {{w:2}} }={{x1:0}}\ \text{cm} $$
Dentro del pie ({{p1:0}} cm). **Basta el tobillo**, con un par de hasta {{tm:0}} N·m.
**Límite del tobillo.** $v=0{,}13\,\omega_0={{vm:2}}$ m/s, es decir, {{Jm:0}} N·s.
**Empujón fuerte,** {{J2}} N·s: $v={{v2:2}}$ m/s, $\xi={{x2:0}}$ cm. Fuera del pie: **hay que dar un paso**.
**¿Pisar a 21 cm?** No: mientras la pierna viaja {{tr}} s, ξ huye. Presionando con la punta:
$$ \xi(0{,}4)=0{,}13+(0{,}21-0{,}13)e^{3{,}3\times0{,}4}={{xt:0}}\ \text{cm} $$
Paso posible (máximo {{Lm}} m): {{ok}}. Si la pierna tardara 0,55 s, serían {{x5:0}} cm.
**Interpretación.** La agilidad de la pierna vale más que su fuerza. En equilibrio, el tiempo es el recurso escaso.` },
lab: ['humanoide', { m: 'emp', v0: 0.3, st: 'tob', H: 0.8, pie: 0.24, tr: 0.35, L: 0.4, Ts: 0.6 }, ['Sube el empujón con estrategia de tobillo: ¿en qué velocidad cae?', 'Cambia a paso y busca el nuevo límite.', 'En modo caminar, acorta el tiempo de paso: ¿qué hace la velocidad?']],
ej: [
{ n: 1, g: (r) => ({ h: r.e(5, 12), v: r.e(2, 15) / 10, x: r.e(-5, 5), p: r.e(8, 16) }), x: d => `Un humanoide tiene el centro de masa a ${f(d.h / 10, 1)} m de altura, ${d.x} cm por delante del tobillo, y avanza a ${f(d.v, 1)} m/s. ¿ω₀ y punto de captura? El pie llega ${d.p} cm hacia adelante: ¿alcanza el tobillo?`, p: [['w', '$\\omega_0$', 'rad/s'], ['c', '$\\xi$', 'cm'], ['q', 'Estrategia', '', [['t', 'Tobillo'], ['p', 'Dar un paso']]]], s: ({ h, v, x, p }) => { const w = Math.sqrt(9.81 / (h / 10)), c = x + (100 * v) / w; return { w, c, q: c <= p ? 't' : 'p' }; }, h: ['$\\omega_0=\\sqrt{g/h}$.', '$\\xi=x+\\dot x/\\omega_0$.'], y: R`{{w:2}} rad/s; {{c:1}} cm.`, m: [[({ h, v, x }) => ({ c: x + 100 * v * Math.sqrt(9.81 / (h / 10)) }), 'La velocidad se **divide** entre ω₀.']] },
{ n: 2, g: (r) => ({ h: r.e(6, 11), v: r.e(5, 12) / 10, p: r.e(5, 12), t: r.e(20, 50, 5) }), x: d => `Con el centro sobre el tobillo, altura ${f(d.h / 10, 1)} m y velocidad ${f(d.v, 1)} m/s, el robot presiona con la punta, a ${d.p} cm. ¿Dónde estará el punto de captura cuando el pie aterrice, ${d.t / 100 >= 1 ? '' : 'a los '}${f(d.t / 100, 2)} s?`, p: [['c', '$\\xi$', 'cm', 0.03]], s: ({ h, v, p, t }) => { const w = Math.sqrt(9.81 / (h / 10)), c0 = (100 * v) / w; return { c: p + (c0 - p) * Math.exp((w * t) / 100), c0 }; }, h: ['$\\xi(t)=p+(\\xi_0-p)e^{\\omega_0t}$.'], y: R`ξ₀ = {{c0:1}} cm; al aterrizar, {{c:1}} cm.`, m: [[({ h, v }) => ({ c: (100 * v) / Math.sqrt(9.81 / (h / 10)) }), 'Ese es el punto inicial: mientras das el paso, huye.']] },
{ n: 3, g: (r) => ({ h: r.e(6, 11), L: r.e(20, 60, 5), T: r.e(35, 80, 5) }), x: d => `Marcha periódica con altura ${f(d.h / 10, 1)} m, pasos de ${d.L} cm y ${f(d.T / 100, 2)} s por paso. ¿Velocidad media? ¿Velocidad del centro al cambiar de pie? ¿Y la mínima, al pasar sobre el pie?`, p: [['a', 'Media', 'm/s'], ['b', 'Al cambiar', 'm/s'], ['c', 'Mínima', 'm/s', 0.03]], s: ({ h, L, T }) => { const w = Math.sqrt(9.81 / (h / 10)), l = L / 100, b = ((l * w) / 2) / Math.tanh((w * T) / 200); return { a: (100 * l) / T, b, c: Math.sqrt(b * b - (w * l / 2) ** 2) }; }, h: ['$\\dot x_0=\\tfrac{L\\omega_0}2\\coth\\tfrac{\\omega_0T}2$.', 'La energía orbital se conserva: compara $x=-L/2$ y $x=0$.'], y: R`{{a:2}}; {{b:2}}; {{c:2}} m/s.`, m: [[({ h, L }) => ({ b: ((L / 100) * Math.sqrt(9.81 / (h / 10))) / 2 }), 'Falta la cotangente hiperbólica.']] },
],
falla: { t: 'un humanoide que cae hacia adelante al empezar a caminar', x: 'De pie está estable. Se le ordena el primer paso: levanta el pie de inmediato y cae hacia el lado de la pierna levantada.', q: '¿Qué olvidó el plan?', l: ['Más par en la rodilla', 'Llevar antes el centro de masa sobre el pie de apoyo', 'Pies más pequeños', 'Subir la velocidad'], ok: 1, si: 'Tú también lo haces: antes de levantar un pie, te inclinas. Primero el ZMP debe empujar al centro hacia el otro lado.', no: ['No fue falta de fuerza.', '', 'Lo empeora.', 'Cae antes de avanzar.'] },
preg: [
{ q: 'Para mover el centro de masa hacia adelante, el ZMP debe ir…', o: ['adelante', 'atrás', 'quieto', 'al costado'], ok: 1, si: 'ẍ = ω₀²(x − p): positivo si p queda atrás.', no: 'Mira el signo de la ecuación.' },
{ q: 'Un robot más bajo (h menor) cae…', o: ['más lento', 'más rápido', 'igual', 'no cae'], ok: 1, si: 'ω₀ = √(g/h): un lápiz cae antes que una escoba.', no: '¿Qué es más fácil de equilibrar, un lápiz o una escoba?' },
{ q: 'El punto de captura reúne…', o: ['masa y altura', 'posición y velocidad', 'par y fuerza', 'fricción y peso'], ok: 1, si: 'Y dice dónde pisar para detenerse.', no: 'Lee su definición.' },
],
explica: { q: 'Explica, con un empujón en el autobús, las tres estrategias para no caer.', claves: ['Primero presionas con la punta del pie.', 'Si no basta, doblas la cadera o mueves los brazos.', 'Si tampoco, das un paso.', 'El paso debe ir más lejos cuanto más tardes en darlo.'] },
uso: R`
- **Humanoides industriales** en prueba.
- **Exoesqueletos.**
- **Prevención de caídas** en adultos mayores.
- **Animación por física.**`,
ref: [['kajita', 'Péndulo invertido lineal y control de marcha'], ['tedrake', 'Humanoides y cuerpo completo'], ['spong', 'Sistemas subactuados']],
};
