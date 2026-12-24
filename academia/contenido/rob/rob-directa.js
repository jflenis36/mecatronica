const R = String.raw;
export default {
idea: R`
Cierra los ojos, dobla el codo y el hombro. Sabes dónde está tu mano sin verla, porque conoces el largo de tus huesos y el ángulo de cada articulación. Tu cerebro acaba de resolver la **cinemática directa**.

Para un robot es la misma cuenta, y tiene una virtud rara en ingeniería: siempre hay solución, y es **una sola**.`,
teoria: R`
## El brazo plano, a mano
Dos eslabones $L_1$, $L_2$ y ángulos $\theta_1$ (desde el eje x) y $\theta_2$ (desde el primer eslabón):
$$ x=L_1\cos\theta_1+L_2\cos(\theta_1+\theta_2),\qquad y=L_1\sin\theta_1+L_2\sin(\theta_1+\theta_2) $$ # Cada eslabón se inclina la **suma** de los ángulos anteriores. Orientación: φ = Σθ.
Con tres dimensiones y seis ejes conviene un método.

## Denavit–Hartenberg
Un marco por eslabón, con $z_i$ sobre el eje de la articulación y $x_i$ sobre la perpendicular común entre ejes. Así bastan **cuatro** números por eslabón en vez de seis:
| Parámetro | Es |
|-|-|
| $\theta_i$ | giro alrededor de $z$ (variable si es giratoria) |
| $d_i$ | avance por $z$ (variable si es deslizante) |
| $a_i$ | distancia entre ejes, por $x$ |
| $\alpha_i$ | ángulo entre ejes, alrededor de $x$ |
$$ A_i=\begin{bmatrix}c\theta&-s\theta\,c\alpha&s\theta\,s\alpha&a\,c\theta\\s\theta&c\theta\,c\alpha&-c\theta\,s\alpha&a\,s\theta\\0&s\alpha&c\alpha&d\\0&0&0&1\end{bmatrix} $$ # Convención estándar. La "modificada" (Craig) ordena distinto: nunca las mezcles.
$$ {}^0T_n=A_1A_2\cdots A_n $$ # Y al final, la herramienta: ⁿT_H.

## Producto de exponenciales
Alternativa moderna: solo hacen falta la pose en cero $M$ y el eje de cada articulación vistos desde la base:
$$ T(\theta)=e^{[\mathcal S_1]\theta_1}\cdots e^{[\mathcal S_n]\theta_n}M $$ # Sin marcos intermedios ni casos raros cuando dos ejes son casi paralelos.
**URDF**, el formato de ROS, usa seis números por articulación ("origin xyz rpy"): menos elegante, más fácil de leer.

## Calcular rápido
Seis multiplicaciones de matrices, unas 200 operaciones: microsegundos. Guarda los resultados intermedios: $\,{}^0T_i$ sirve para el jacobiano, las colisiones y el dibujo.

## Cero mecánico, cero eléctrico
El modelo dice $\theta=0$ con el brazo extendido; el encoder puede decir 137,4°. Hace falta un **offset** y, a veces, un signo. La mitad de los "errores de cinemática" son un signo de un motor.

## Comprobar
1. Postura cero: ¿coincide con el dibujo?
2. Mueve **una** articulación a 90°: ¿predice lo que ves?
3. Mide con cinta tres poses distintas.

## Sensibilidad
$$ \delta x\approx\sum_iR_i\,\delta\theta_i $$ # R_i: distancia de la articulación i a la herramienta. El primer eje es el que más pesa: 0,05° a 1 m son 0,9 mm.`,
form: [[R`x=\sum L_i\cos\left(\sum_{j\le i}\theta_j\right)`, 'Brazo plano'], [R`{}^0T_n=\prod A_i(\theta_i,d_i,a_i,\alpha_i)`, 'Cadena de Denavit–Hartenberg'], [R`T=e^{[S_1]\theta_1}\cdots e^{[S_n]\theta_n}M`, 'Producto de exponenciales']],
ejemplo: { t: 'Un brazo de tres ejes con base giratoria', d: { d1: 300, a2: 250, a3: 200, t1: 40, t2: 60, t3: -45 }, c: ({ d1, a2, a3, t1, t2, t3 }) => { const D = Math.PI / 180, r = a2 * Math.cos(t2 * D) + a3 * Math.cos((t2 + t3) * D), z = d1 + a2 * Math.sin(t2 * D) + a3 * Math.sin((t2 + t3) * D), e = 0.1 * D; return { s: t2 + t3, r, z, x: r * Math.cos(t1 * D), y: r * Math.sin(t1 * D), rm: a2 + a3, e1: r * e, e2: Math.hypot(r, z - d1) * e, e3: a3 * e, et: Math.hypot(r * e, Math.hypot(r, z - d1) * e, a3 * e) }; }, x: R`
**Datos.** Base giratoria con hombro a {{d1}} mm de altura; brazo de {{a2}} y antebrazo de {{a3}} mm. $\theta=({{t1}}^\circ,{{t2}}^\circ,{{t3}}^\circ)$.
**Tabla DH.**
| i | $\theta$ | $d$ | $a$ | $\alpha$ |
|-|-|-|-|-|
| 1 | θ₁ | 300 | 0 | 90° |
| 2 | θ₂ | 0 | 250 | 0 |
| 3 | θ₃ | 0 | 200 | 0 |
**Truco geométrico.** La base solo gira el plano vertical del brazo. Dentro de él es un brazo de dos eslabones:
$$ r=250\cos60^\circ+200\cos({{s}}^\circ)={{r:1}}\ \text{mm} $$
$$ z=300+250\sin60^\circ+200\sin({{s}}^\circ)={{z:1}}\ \text{mm} $$
**Girar.** $x=r\cos40^\circ={{x:1}}$, $y=r\sin40^\circ={{y:1}}$ mm.
**Comprobación.** $r\le{{rm}}$ ✓. Con $\theta_2=\theta_3=0$ daría 450 mm horizontales a 300 de altura: el dibujo.
**Sensibilidad** a 0,1° por eje: {{e1:2}}, {{e2:2}} y {{e3:2}} mm; combinados al azar, {{et:2}} mm.
**Interpretación.** El método de las matrices da exactamente lo mismo. Usa la geometría para entender y las matrices para programar.` },
lab: ['manipulador', { m: 'dir', q1: 40, q2: 60, q3: -45, q4: 0, q5: 0, q6: 0 }, ['Mueve un eje a la vez y predice hacia dónde irá la mano.', '¿Qué eje mueve más la herramienta por grado? ¿Y si recoges el brazo?', 'Lleva todo a cero y compáralo con la tabla DH.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(20, 60, 5), b: r.e(15, 50, 5), p: r.e(-60, 120, 15), q: r.e(-120, 120, 15) }), x: 'Un brazo plano tiene eslabones de {{a}} y {{b}} cm, con θ₁ = {{p}}° y θ₂ = {{q}}°. ¿Dónde está la mano y con qué orientación?', p: [['x', '$x$', 'cm'], ['y', '$y$', 'cm'], ['f2', 'Orientación', '°', 0.005]], piso: { x: 0.2, y: 0.2, f2: 0.3 }, s: ({ a, b, p, q }) => { const D = Math.PI / 180; return { x: a * Math.cos(p * D) + b * Math.cos((p + q) * D), y: a * Math.sin(p * D) + b * Math.sin((p + q) * D), f2: p + q }; }, h: ['El segundo eslabón se inclina θ₁ + θ₂.'], y: R`({{x:2}}, {{y:2}}) cm a {{f2}}°.`, m: [[({ a, b, p, q }) => { const D = Math.PI / 180; return { x: a * Math.cos(p * D) + b * Math.cos(q * D), y: a * Math.sin(p * D) + b * Math.sin(q * D) }; }, 'θ₂ se mide desde el primer eslabón, no desde el suelo.']] },
{ n: 2, g: (r) => ({ d: r.e(20, 50, 5), a: r.e(20, 50, 5), b: r.e(15, 45, 5), p: r.e(-150, 150, 15), q: r.e(15, 90, 15), s: r.e(-90, 0, 15) }), x: 'Brazo con base giratoria: hombro a {{d}} cm, eslabones de {{a}} y {{b}} cm. Ángulos: base {{p}}°, hombro {{q}}°, codo {{s}}° (relativo). ¿Posición de la mano?', p: [['x', '$x$', 'cm'], ['y', '$y$', 'cm'], ['z', '$z$', 'cm']], piso: { x: 0.2, y: 0.2 }, s: ({ d, a, b, p, q, s }) => { const D = Math.PI / 180, r = a * Math.cos(q * D) + b * Math.cos((q + s) * D); return { x: r * Math.cos(p * D), y: r * Math.sin(p * D), z: d + a * Math.sin(q * D) + b * Math.sin((q + s) * D) }; }, h: ['Primero $r$ y $z$ en el plano del brazo.', 'Luego gira $r$ con la base.'], y: R`({{x:2}}, {{y:2}}, {{z:2}}) cm.`, m: [[({ a, b, q, s }) => ({ z: a * Math.sin((q * Math.PI) / 180) + b * Math.sin(((q + s) * Math.PI) / 180) }), 'Falta la altura del hombro.']] },
{ n: 3, g: (r) => ({ a: r.e(1, 10) * 50, t: r.e(-150, 150, 30), l: r.de([90, -90, 180]), d: r.e(0, 6) * 50 }), x: 'Una articulación tiene parámetros DH: θ = {{t}}°, d = {{d}} mm, a = {{a}} mm, α = {{l}}°. ¿Cuál es la última columna de $A$ (x, y, z)? ¿Y el elemento $a_{33}$?', p: [['x', '$x$', 'mm'], ['y', '$y$', 'mm'], ['z', '$z$', 'mm'], ['k', '$a_{33}$', '', 0.01]], piso: { x: 0.5, y: 0.5, z: 0.5, k: 0.01 }, s: ({ a, t, l, d }) => { const T = (t * Math.PI) / 180; return { x: a * Math.cos(T), y: a * Math.sin(T), z: d, k: Math.round(Math.cos((l * Math.PI) / 180)) }; }, h: ['$(a\\cos\\theta,\\ a\\sin\\theta,\\ d)$.', '$a_{33}=\\cos\\alpha$.'], y: R`({{x:1}}, {{y:1}}, {{z:0}}) mm; $a_{33}={{k}}$.`, m: [[({ a, d }) => ({ x: a, y: 0 }), 'El desplazamiento $a$ va sobre el eje x **ya girado**.']] },
],
falla: { t: 'un modelo correcto que apunta al revés', x: 'La cinemática directa de un brazo coincide con el robot al mover el eje 1 y el 3, pero al mover el eje 2 la mano real baja cuando el modelo dice que sube.', q: '¿Qué revisas primero?', l: ['Toda la tabla DH', 'El signo de giro del motor 2 respecto a la convención del modelo', 'El largo del eslabón', 'La multiplicación de matrices'], ok: 1, si: 'Un factor −1 en ese eje. Por eso se prueba **una articulación a la vez**.', no: ['Dos ejes coinciden: está casi bien.', '', 'Daría otra distancia, no otro sentido.', 'Fallaría todo.'] },
preg: [
{ q: 'La cinemática directa de un robot serie…', o: ['puede tener varias soluciones', 'tiene siempre una sola solución', 'a veces no tiene', 'necesita iterar'], ok: 1, si: 'Ángulos dados, mano determinada.', no: 'Si fijas tus articulaciones, ¿puede tu mano estar en dos sitios?' },
{ q: 'DH usa 4 parámetros y no 6 porque…', o: ['ahorra memoria', 'elige los marcos con dos condiciones que eliminan dos', 'los robots son planos', 'aproxima'], ok: 1, si: 'x se pone sobre la perpendicular común.', no: '¿Hay libertad para colocar los marcos?' },
{ q: 'Un error de 0,1° afecta más si está en…', o: ['la muñeca', 'la base con el brazo extendido', 'la pinza', 'cualquiera igual'], ok: 1, si: 'Error = distancia × ángulo.', no: '¿Cuál está más lejos de la herramienta?' },
],
explica: { q: 'Explica cómo sabes dónde está tu mano con los ojos cerrados y cómo lo hace un robot.', claves: ['Conoce el largo de cada segmento.', 'Conoce el ángulo de cada articulación.', 'Va sumando tramo a tramo, cada uno girado por los anteriores.', 'Si un ángulo está mal, todo lo que sigue se corre.'] },
uso: R`
- **Visualizar** un robot en pantalla.
- **Colisiones:** posición de cada eslabón.
- **Enseñar** puntos moviendo a mano.
- **Medir:** un brazo de medición es cinemática directa pura.`,
ref: [['craig', 'Cinemática de manipuladores'], ['spong', 'Convención de Denavit–Hartenberg'], ['lynch', 'Producto de exponenciales']],
};
