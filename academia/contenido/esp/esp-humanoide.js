import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Para no caerte haces cosas que ni notas: empujas con los dedos del pie, mueves las caderas al revés, abres los brazos, y si nada alcanza, **das un paso**. En ese orden, y en menos de medio segundo.

Un humanoide tiene treinta motores y **ninguno** agarrado al suelo. Todo lo que puede hacer es convencer al piso, a través de dos suelas, de que lo empuje hacia donde quiere ir.`,
teoria: R`
## El cuerpo flota
$$ M(q)\ddot q+h(q,\dot q)=S^T\tau+J_c^T\lambda,\qquad S=[\,0\ \ I\,] $$ # Las seis primeras filas (la pelvis) no tienen motor: solo las mueven las fuerzas de contacto λ.
Esas seis filas son Newton y Euler del cuerpo entero:
$$ m\ddot c=\sum f_i+mg,\qquad\dot L=\sum(p_i-c)\times f_i $$ # c: centro de masa. L: momento angular alrededor de él (dinámica centroidal).
Consecuencia: **no existe** torque de rodilla que mueva el centro de masa si el pie no puede empujar.

## Lo que el suelo permite
Cada contacto: $f_z\ge0$, $\lvert f_{xy}\rvert\le\mu f_z$, y el centro de presión **dentro** de la suela. En piso plano, todo se resume en que el ZMP caiga en el polígono de apoyo.

## Tres estrategias, tres límites
Con el péndulo invertido lineal, $\omega_0=\sqrt{g/z_c}$ y el **punto de captura** $\xi=x+\dot x/\omega_0$:
|**Tobillo**|mueve el ZMP; sirve si ξ cae dentro del pie|
|**Cadera y brazos**|gira el cuerpo para ganar un poco más|
|**Paso**|lleva el pie a ξ|
Con cambio de momento angular:
$$ x_{ZMP}=x-\frac{z_c}{g}\ddot x-\frac{\dot L_y}{mg} $$ # Girar el tronco produce fuerza horizontal extra; pero hay que frenarlo después: ayuda poco tiempo.

## La componente que diverge
$$ \dot\xi=\omega_0(\xi-x_{ZMP}) $$ # Solo esta parte es inestable. Controlar ξ basta: el centro de masa la sigue solo.
Error de ξ que crece $e^{\omega_0t}$: con $z_c=0{,}8$ m se duplica cada 0,2 s. Ese es el tiempo que tienes para pensar.
Ley habitual: $x_{ZMP}=\xi+k(\xi-\xi_{ref})$, con $k>0$, recortada al pie.

## Control de cuerpo entero (WBC)
Cada milisegundo, un problema cuadrático:
$$ \min_{\ddot q,\tau,\lambda}\sum w_i\lVert J_i\ddot q+\dot J_i\dot q-\ddot x_i^{ref}\rVert^2\ \text{s.a. dinámica, conos de fricción, }\lvert\tau\rvert\le\tau_{max} $$ # Tareas con pesos o prioridades: pie de apoyo quieto, centro de masa, pie en vuelo, torso, manos.
Encima, un **MPC** centroidal decide pasos y fuerzas a 50–100 Hz.

## Aprendizaje
Hoy muchas marchas robustas salen de refuerzo en simulación masiva con parámetros aleatorios, imitando movimiento humano. Lo clásico sigue dando los límites físicos, las observaciones y la forma de entender los fallos.
!abierto Manipular con fuerza mientras se camina, caer sin romperse y levantarse siempre, y garantizar seguridad junto a personas.

## Ruta para seguir
Kajita (modelo y marcha) → notas de Tedrake (optimización de trayectorias) → implementar un WBC de 3 enlaces en MuJoCo o Drake → un bípedo pequeño.`,
form: [[R`\xi=x+\dot x/\omega_0`, 'Punto de captura'], [R`\dot\xi=\omega_0(\xi-x_{ZMP})`, 'Dinámica divergente'], [R`t_2=\ln2/\omega_0`, 'Tiempo en que se duplica el error'], [R`x_{ZMP}=x-\frac{z_c}{g}\ddot x-\frac{\dot L}{mg}`, 'ZMP con momento angular']],
ejemplo: { t: 'Empujón, tobillo, cadera o paso', d: { z: 0.85, m: 55, I: 25, u: 0.14, J: 8, w: 6, tc: 0.25, k: 3, ts: 0.35 }, c: ({ z, m, I, u, J, w, tc, k, ts }) => { const o = Math.sqrt(9.81 / z), v = I / m, x = v / o, v2 = 45 / m, x2 = v2 / o, vm = u * o, L = (J * w) / tc, e = L / (m * 9.81), ue = u + e * (1 - Math.exp(-o * tc)), x3 = x2, xs = u + (x2 - u) * Math.exp(o * ts); return { o, v, xi: x, v2, xi2: x2, vm, Imax: vm * m, L, e, ue, td: Math.log(2) / o, xs, dv: 1000 * 0.01 * Math.exp(o * 0.5) }; }, x: R`
**Robot.** {{m}} kg, centro de masa a {{z}} m, el pie llega {{u}} m por delante del tobillo.
$$ \omega_0=\sqrt{9{,}81/0{,}85}={{o:2}}\ \text{rad/s},\qquad\text{duplica el error cada }{{td:2}}\ \text{s} $$
**Empujón 1: {{I}} N·s.** Velocidad: {{v:2}} m/s. $\xi={{v:2}}/{{o:2}}={{xi:3}}$ m. Cabe en el pie ({{u}}): **tobillo**.
**Límite del tobillo:** $\dot x_{max}=0{,}14\times{{o:2}}={{vm:2}}$ m/s, un impulso de {{Imax:0}} N·s.
**Empujón 2: 45 N·s.** {{v2:2}} m/s; $\xi={{xi2:3}}$ m. Se sale del pie por 10 cm.
**¿Cadera?** El tronco ($J={{J}}$ kg·m²) acelerado hasta {{w}} rad/s en {{tc}} s: $\dot L={{L:0}}$ N·m. Eso corre el ZMP efectivo:
$$ \frac{\dot L}{mg}=\frac{ {{L:0}} }{55\times9{,}81}={{e:2}}\ \text{m} $$
¡Parece enorme! Pero dura un cuarto de segundo. Descontando eso, captura hasta ξ ≈ {{ue:2}} m: esta vez alcanzaría… si después hay espacio para **frenar** el tronco, que empuja al revés.
**¿Paso?** Reaccionar y llevar el pie toma {{ts}} s. Con el ZMP en la punta, ξ se aleja:
$$ \xi(t)=0{,}14+(0{,}241-0{,}14)\,e^{3{,}40\times0{,}35}={{xs:2}}\ \text{m} $$
Hay que pisar a {{xs:2}} m, **no** a 24 cm. Quien pisa donde estaba ξ al principio, se cae.
**Error de estimación.** 1 cm de error en ξ se vuelve {{dv:0}} mm en medio segundo.
**Interpretación.** El equilibrio es una carrera contra una exponencial. Toda la ingeniería del humanoide compra décimas de segundo.` },
lab: ['humanoide', { m: 'emp', v0: 0.3, st: 'tob', H: 0.85, pie: 0.24, tr: 0.35, L: 0.4, Ts: 0.6 }, ['Encuentra la velocidad exacta en la que el tobillo deja de alcanzar.', 'Cambia a paso: ¿dónde cae el pie respecto al punto de captura?', 'Sube el tiempo de reacción y mira cómo se aleja.']],
ej: [
{ n: 1, g: (r) => ({ z: r.e(50, 110, 5) / 100, v: r.e(1, 12) / 10, p: r.e(8, 18) / 100 }), x: d => `Centro de masa a ${f(d.z, 2)} m, velocidad ${f(d.v, 1)} m/s justo sobre el tobillo; el pie llega ${f(d.p, 2)} m adelante. ¿ω₀? ¿Punto de captura? ¿Basta el tobillo?`, p: [['o', '$\\omega_0$', 'rad/s'], ['x', 'Captura', 'm'], ['q', '¿Basta?', '', [['s', 'Sí'], ['n', 'No: hay que dar un paso']]]], piso: { x: 0.003 }, s: ({ z, v, p }) => { const o = Math.sqrt(9.81 / z); return { o, x: v / o, q: v / o <= p ? 's' : 'n' }; }, h: ['$\\omega_0=\\sqrt{g/z}$; $\\xi=\\dot x/\\omega_0$.'], y: R`{{o:2}} rad/s; ξ = {{x:3}} m.`, m: [[({ z, v }) => ({ x: v * Math.sqrt(9.81 / z) }), 'Se **divide** entre ω₀.']] },
{ n: 2, g: (r) => ({ z: r.e(60, 100, 5) / 100, x: r.e(15, 40) / 100, p: r.e(8, 14) / 100, t: r.e(15, 50, 5) / 100 }), x: d => `El punto de captura está a ${f(d.x, 2)} m y el ZMP, en la punta del pie (${f(d.p, 2)} m), con el centro de masa a ${f(d.z, 2)} m. El paso tarda ${f(d.t, 2)} s. ¿Dónde estará ξ al pisar? ¿En cuánto tiempo se duplica la distancia entre ξ y el ZMP?`, p: [['y1', 'Pisar en', 'm'], ['d2', 'Se duplica en', 's']], s: ({ z, x, p, t }) => { const o = Math.sqrt(9.81 / z); return { y1: p + (x - p) * Math.exp(o * t), d2: Math.log(2) / o }; }, h: ['$\\xi(t)=p+(\\xi_0-p)e^{\\omega_0t}$.'], y: R`A {{y1:3}} m; cada {{d2:3}} s.`, m: [[({ x }) => ({ y1: x }), 'Mientras mueves el pie, ξ sigue escapando.']] },
{ n: 3, g: (r) => ({ m: r.e(30, 80, 5), J: r.e(3, 12), a: r.e(5, 30), z: r.e(60, 100, 5) / 100, w: r.e(3, 9), n: r.e(20, 34, 2) }), x: d => `Humanoide de ${d.m} kg, centro de masa a ${f(d.z, 2)} m. El tronco (J = ${d.J} kg·m²) acelera a ${d.a} rad/s². ¿Cuánto corre el ZMP efectivo? ¿Qué aceleración horizontal extra del centro de masa equivale? Si la velocidad del tronco no debe pasar de ${d.w} rad/s, ¿cuánto tiempo puede sostenerse?`, p: [['e', 'Corrimiento', 'm'], ['a2', 'Aceleración', 'm/s²'], ['t', 'Tiempo', 's']], piso: { e: 0.001 }, s: ({ m, J, a, z, w }) => ({ e: (J * a) / (m * 9.81), a2: (J * a) / (m * z), t: w / a }), h: ['$\\dot L=J\\alpha$; $\\Delta x=\\dot L/(mg)$.', '$\\ddot x=\\Delta x\\,g/z_c$.'], y: R`{{e:3}} m; {{a2:2}} m/s²; solo {{t:2}} s.`, m: [[({ m, J, a, w }) => ({ e: (J * a) / m, t: a / w }), 'Se divide entre el **peso** $mg$; y $t=\\omega/\\alpha$.']] },
],
falla: { t: 'un bípedo que tiembla y cae sin que nadie lo toque', x: 'El control de equilibrio funciona en simulación. En el robot, con 45 ms de retardo total entre medir y actuar, oscila adelante y atrás cada vez más, y cae.', q: '¿Qué límite se violó?', l: ['La fricción', 'El retardo consume el margen: con ω₀ ≈ 3,4 rad/s y ganancia alta, la fase no alcanza', 'El peso', 'La longitud del pie'], ok: 1, si: 'Bajar ganancia, estimar ξ con predicción del retardo y acelerar el lazo interno de torque.', no: ['No resbala: oscila.', '', 'El modelo lo incluye.', 'Estaba dentro del pie al empezar.'] },
preg: [
{ q: 'Las seis primeras ecuaciones de un humanoide no tienen motor. Por eso…', o: ['no se pueden resolver', 'solo el contacto con el entorno mueve el cuerpo entero', 'se ignoran', 'la pelvis no se mueve'], ok: 1, si: 'Es un sistema subactuado.', no: '¿Quién empuja al centro de masa?' },
{ q: 'Mover los brazos para no caer ayuda…', o: ['para siempre', 'un momento: hay que frenarlos después', 'nunca', 'solo en el agua'], ok: 1, si: 'El momento angular no se puede acumular sin fin.', no: '¿Qué pasa cuando el tronco llega al tope?' },
{ q: 'Un centro de masa más alto…', o: ['cae más rápido', 'cae más lento (ω₀ menor), pero exige más torque', 'no cambia nada', 'no cae'], ok: 1, si: 'Como equilibrar una escoba larga.', no: 'ω₀ = √(g/z).' },
],
explica: { q: 'Explica las tres cosas que hace una persona cuando la empujan, de la más suave a la más drástica, y por qué cambia de una a otra.', claves: ['Primero empuja con la planta del pie.', 'Luego dobla la cadera o abre los brazos.', 'Si va a pasarse del pie, da un paso.', 'El paso se da donde **va a estar**, no donde está.'] },
uso: R`
- **Humanoides de trabajo.**
- **Exoesqueletos** y prótesis.
- **Prevención de caídas** en personas mayores.
- **Animación y videojuegos** con física.`,
ref: [['kajita', 'ZMP, péndulo invertido lineal y control'], ['tedrake', 'Bípedos, humanoides y optimización'], ['handbook', 'Robots humanoides']],
};
