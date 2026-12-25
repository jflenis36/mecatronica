import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Mover el hombro con el codo extendido cuesta más que con el codo recogido. Y si giras rápido el hombro, el antebrazo "se quiere abrir" solo, aunque nadie toque el codo. Un robot sufre lo mismo: cada articulación **empuja a las demás**.

Newton obligaría a perseguir cada fuerza interna. Lagrange propuso otra cosa: escribe dos energías, deriva, y las fuerzas internas nunca aparecen.`,
teoria: R`
## La receta
1. Elige coordenadas $\mathbf q$ (los ángulos).
2. Energía cinética $K$ de cada eslabón: $\tfrac12m_iv_{ci}^2+\tfrac12I_i\omega_i^2$.
3. Energía potencial $P$: $m_igh_{ci}$.
4. $\mathcal L=K-P$ y, para cada coordenada:
$$ \frac{d}{dt}\frac{\partial\mathcal L}{\partial\dot q_i}-\frac{\partial\mathcal L}{\partial q_i}=\tau_i $$ # τ: par del motor menos fricción, más JᵀF si hay contacto.
**Prueba con un péndulo:** $\mathcal L=\tfrac12mL^2\dot\theta^2+mgL\cos\theta$ ⇒ $mL^2\ddot\theta+mgL\sin\theta=\tau$. Correcto y sin dibujar tensiones.

## La forma de todo robot
$$ M(\mathbf q)\,\ddot{\mathbf q}+C(\mathbf q,\dot{\mathbf q})\,\dot{\mathbf q}+\mathbf g(\mathbf q)+\boldsymbol\tau_{fric}=\boldsymbol\tau+J^T\mathbf F_{ext} $$
|$M$|matriz de masa: simétrica, positiva, **cambia con la postura**|
|$C\dot{\mathbf q}$|centrífugas ($\dot q_i^2$) y Coriolis ($\dot q_i\dot q_j$)|
|$\mathbf g$|gravedad: lo único que queda en reposo|
Regla de tamaño: en brazos con mucha reducción, la inercia del rotor ($i^2J_m$) y la fricción dominan, y los acoplamientos casi no se notan. En **accionamiento directo**, mandan.

## Brazo plano de dos eslabones
Con masas $m_1,m_2$, centros a $l_1,l_2$, inercias $I_1,I_2$ y $h=m_2L_1l_2$:
$$ M=\begin{bmatrix}I_1+I_2+m_1l_1^2+m_2(L_1^2+l_2^2)+2h\,c_2&I_2+m_2l_2^2+h\,c_2\\\cdot&I_2+m_2l_2^2\end{bmatrix} $$
$$ C\dot{\mathbf q}=h\,s_2\begin{bmatrix}-2\dot q_1\dot q_2-\dot q_2^2\\\dot q_1^2\end{bmatrix} $$
$$ \mathbf g=g\begin{bmatrix}(m_1l_1+m_2L_1)c_1+m_2l_2c_{12}\\m_2l_2c_{12}\end{bmatrix} $$ # Ángulos desde la horizontal. El término q̇₁² es el que "abre" el codo.

## Tres propiedades que valen oro
1. $\dot M-2C$ es antisimétrica (con la C adecuada): la energía cuadra. Base de casi toda demostración de estabilidad.
2. Es **lineal en los parámetros**: $\boldsymbol\tau=Y(\mathbf q,\dot{\mathbf q},\ddot{\mathbf q})\boldsymbol\pi$. Permite identificar masas con mínimos cuadrados.
3. $M$ siempre es invertible: la simulación nunca se atasca.

## Dos preguntas
|**Dinámica inversa**|dado el movimiento, ¿qué par? → control y dimensionado|
|**Dinámica directa**|dado el par, ¿qué movimiento? $\ddot{\mathbf q}=M^{-1}(\dots)$ → simulación|

## Fricción
$$ \tau_{fric}=b\,\dot q+\tau_c\operatorname{signo}(\dot q) $$ # Viscosa y de Coulomb. En reductores, suele ser el 20–40 % del par: el término más difícil de modelar.`,
form: [[R`\dfrac{d}{dt}\dfrac{\partial L}{\partial\dot q}-\dfrac{\partial L}{\partial q}=\tau`, 'Euler–Lagrange'], [R`M\ddot q+C\dot q+g=\tau`, 'Dinámica de un robot'], [R`\tau=Y\pi`, 'Lineal en parámetros'], [R`\ddot q=M^{-1}(\tau-C\dot q-g)`, 'Dinámica directa']],
ejemplo: { t: 'Cuánto cuesta cada término en un brazo real', d: { m1: 4, m2: 2.5, L1: 0.4, l1: 0.2, l2: 0.18, I1: 0.06, I2: 0.03, q1: 0, q2: 60, w1: 2, w2: 3, a1: 5, a2: 5 }, c: ({ m1, m2, L1, l1, l2, I1, I2, q1, q2, w1, w2, a1, a2 }) => { const D = Math.PI / 180, c2 = Math.cos(q2 * D), s2 = Math.sin(q2 * D), h = m2 * L1 * l2, M11 = I1 + I2 + m1 * l1 * l1 + m2 * (L1 * L1 + l2 * l2) + 2 * h * c2, M12 = I2 + m2 * l2 * l2 + h * c2, M22 = I2 + m2 * l2 * l2, c1 = Math.cos(q1 * D), c12 = Math.cos((q1 + q2) * D), cm = -h * s2 * (2 * w1 * w2 + w2 * w2), cn = h * s2 * w1 * w1, g1 = 9.81 * ((m1 * l1 + m2 * L1) * c1 + m2 * l2 * c12), g2 = 9.81 * m2 * l2 * c12, i1 = M11 * a1 + M12 * a2, i2 = M12 * a1 + M22 * a2; return { h, M11, M12, M22, i1, i2, cm, cn, g1, g2, t1: i1 + cm + g1, t2: i2 + cn + g2, M0: M11 + 2 * h * (1 - c2), Mp: M11 - 2 * h * (1 + c2), rl: (M11 + 2 * h * (1 - c2)) / (M11 - 2 * h * (1 + c2)) }; }, x: R`
**Datos.** $m_1={{m1}}$, $m_2={{m2}}$ kg; $L_1={{L1}}$, $l_1={{l1}}$, $l_2={{l2}}$ m; $I_1={{I1}}$, $I_2={{I2}}$ kg·m². Postura (0°, {{q2}}°), velocidades ({{w1}}, {{w2}}) rad/s, aceleraciones ({{a1}}, {{a2}}) rad/s².
**Acoplamiento.** $h=m_2L_1l_2={{h:2}}$.
**Masa.**
$$ M=\begin{bmatrix}{{M11:3}}&{{M12:3}}\\{{M12:3}}&{{M22:3}}\end{bmatrix}\ \text{kg·m}^2 $$
**Los pares, término a término (N·m):**
| | Inercia | Centrífuga y Coriolis | Gravedad | Total |
|-|-|-|-|-|
| τ₁ | {{i1:2}} | {{cm:2}} | {{g1:2}} | {{t1:1}} |
| τ₂ | {{i2:2}} | {{cn:2}} | {{g2:2}} | {{t2:2}} |
**Lectura.** La gravedad manda: compensarla ya resuelve la mayor parte. Los términos de velocidad crecen con el **cuadrado**: al triple de rapidez serían 9 veces mayores.
**La inercia cambia.** $M_{11}$ va de {{M0:2}} con el brazo estirado a {{Mp:2}} plegado: {{rl:1}} veces. Un PID con ganancias fijas no puede quedar bien en las dos posturas.
**Interpretación.** Esta tabla dice en qué vale la pena gastar esfuerzo. Aquí: gravedad primero, inercia después, Coriolis solo si va rápido.` },
lab: ['dinamica', { ct: 'pd', f: 0.4, kp: 100, kd: 16, mc: 1, em: 0, g: '9.81', tm: 100 }, ['Mira el error del PD solo: ¿en qué postura es peor?', 'Activa la compensación de gravedad y compara.', 'Pasa a par calculado y mete un error de masa del 30 %.']],
ej: [
{ n: 1, g: (r) => ({ m: r.e(1, 8), L: r.e(20, 80, 5), t: r.e(-60, 60, 10), a: r.e(-10, 10) }), x: 'Una barra puntual de {{m}} kg a {{L}} cm del eje está a {{t}}° de la **horizontal** y debe acelerar a {{a}} rad/s². ¿Qué par de inercia, qué par de gravedad y qué total?', p: [['i', 'Inercia', 'N·m'], ['g2', 'Gravedad', 'N·m'], ['T', 'Total', 'N·m']], piso: { i: 0.02, T: 0.1 }, s: ({ m, L, t, a }) => { const l = L / 100, i = m * l * l * a, g2 = m * 9.81 * l * Math.cos((t * Math.PI) / 180); return { i, g2, T: i + g2 }; }, h: ['$mL^2\\ddot\\theta+mgL\\cos\\theta$.'], y: R`{{i:2}} + {{g2:2}} = {{T:2}} N·m.`, m: [[({ m, L, t }) => ({ g2: m * 9.81 * (L / 100) * Math.sin((t * Math.PI) / 180) }), 'El ángulo es desde la horizontal: el brazo de palanca es el coseno.']] },
{ n: 2, g: (r) => ({ m: r.e(1, 6), L: r.e(2, 6), l: r.e(1, 4), q: r.e(20, 160, 10), w: r.e(1, 8), v: r.e(1, 8) }), x: d => `En un brazo de dos eslabones, $m_2=${d.m}$ kg, $L_1=${f(d.L / 10, 1)}$ m, $l_2=${f(d.l / 10, 1)}$ m, θ₂ = ${d.q}°, con velocidades de ${d.w} y ${d.v} rad/s. ¿Qué par centrífugo aparece en el codo ($h\\,s_2\\dot q_1^2$)? ¿Qué par de velocidad aparece en el hombro?`, p: [['c', 'Codo', 'N·m'], ['b', 'Hombro', 'N·m']], s: ({ m, L, l, q, w, v }) => { const k = ((m * L * l) / 100) * Math.sin((q * Math.PI) / 180); return { c: k * w * w, b: -k * (2 * w * v + v * v) }; }, h: ['$h=m_2L_1l_2$.', 'Hombro: $-h\\,s_2(2\\dot q_1\\dot q_2+\\dot q_2^2)$.'], y: R`{{c:3}} N·m en el codo y {{b:3}} N·m en el hombro.`, m: [[({ m, L, l, q, w, v }) => ({ b: -((m * L * l) / 100) * Math.sin((q * Math.PI) / 180) * v * v }), 'Falta el término de Coriolis, $2\\dot q_1\\dot q_2$.']] },
{ n: 3, g: (r) => ({ a: r.e(10, 30), b: r.e(1, 5), c: r.e(2, 6), t: r.e(5, 30), u: r.e(1, 8) }), x: d => `En reposo y sin gravedad, un brazo tiene $M=\\begin{bmatrix}${f(d.a / 10, 1)}&${f(d.b / 10, 1)}\\\\${f(d.b / 10, 1)}&${f(d.c / 10, 1)}\\end{bmatrix}$ kg·m². Se aplican ${d.t} N·m en el hombro y ${d.u} N·m en el codo. ¿Qué aceleraciones resultan?`, p: [['x', '$\\ddot q_1$', 'rad/s²'], ['y', '$\\ddot q_2$', 'rad/s²']], piso: { x: 0.1, y: 0.3 }, s: ({ a, b, c, t, u }) => { const A = a / 10, B = b / 10, C = c / 10, d = A * C - B * B; return { x: (C * t - B * u) / d, y: (A * u - B * t) / d }; }, h: ['$\\ddot{\\mathbf q}=M^{-1}\\boldsymbol\\tau$.', 'Inversa 2×2.'], y: R`({{x:2}}, {{y:2}}) rad/s². El hombro acelera también al codo, hacia atrás.`, m: [[({ a, c, t, u }) => ({ x: t / (a / 10), y: u / (c / 10) }), 'Así se ignora el acoplamiento $M_{12}$.']] },
],
falla: { t: 'una simulación que gana energía', x: 'La simulación de un doble péndulo sin fricción se mueve cada vez más rápido, hasta explotar. Las ecuaciones se copiaron de un libro.', q: '¿Qué prueba separa las causas?', l: ['Cambiar los colores', 'Vigilar K + P: si crece incluso con pasos muy pequeños, hay un signo mal en C; si mejora al reducir el paso, es el integrador', 'Subir la gravedad', 'Agregar fricción'], ok: 1, si: 'La energía es el mejor detector de errores de una dinámica. Taparlo con fricción esconde el fallo.', no: ['No informa.', '', 'No distingue.', 'Oculta el síntoma.'] },
preg: [
{ q: 'Las fuerzas entre eslabones no aparecen en Lagrange porque…', o: ['son pequeñas', 'no hacen trabajo neto', 'se olvidan', 'son constantes'], ok: 1, si: 'Las uniones ideales no aportan ni quitan energía.', no: '¿Cómo entran en las energías?' },
{ q: 'Con el robot quieto, el par de los motores es…', o: ['cero', 'g(q)', 'M', 'C'], ok: 1, si: 'Solo queda sostener el peso.', no: 'Pon velocidades y aceleraciones en cero.' },
{ q: 'Un brazo con reductores 160:1 se comporta casi desacoplado porque…', o: ['pesa poco', 'la inercia reflejada de los rotores (i²J) domina', 'no tiene gravedad', 'va lento'], ok: 1, si: '160² = 25 600.', no: '¿Cómo se refleja la inercia del motor?' },
],
explica: { q: 'Explica por qué al girar rápido el hombro el antebrazo se abre solo.', claves: ['El antebrazo tiende a seguir derecho.', 'Al girar, es como una piedra en una honda.', 'Nadie empuja el codo: es efecto del movimiento del hombro.', 'El motor del codo debe hacer fuerza solo para mantenerlo quieto.'] },
uso: R`
- **Control por par calculado.**
- **Simuladores.**
- **Dimensionar** motores con la trayectoria real.
- **Lanzar y batear:** aprovechar el acoplamiento.`,
ref: [['spong', 'Dinámica de Euler–Lagrange'], ['siciliano', 'Dinámica de manipuladores y sus propiedades'], ['craig', 'Dinámica de manipuladores']],
};
