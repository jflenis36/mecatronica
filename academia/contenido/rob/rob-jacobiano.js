import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Con el brazo doblado, mover un poco el hombro mueve bastante la mano, y puedes llevarla hacia donde quieras. Ahora estíralo del todo e intenta alejar la mano un centímetro más. No puedes: por más que gires, **esa dirección desapareció**.

La tabla que dice cuánto mueve la mano cada articulación se llama jacobiano. Cuando pierde una dirección, el robot está en una singularidad.`,
teoria: R`
## Velocidades
$$ \begin{bmatrix}\mathbf v\\\boldsymbol\omega\end{bmatrix}=J(\mathbf q)\,\dot{\mathbf q} $$ # Una columna por articulación: lo que hace la mano si solo esa gira a 1 rad/s.
**Columna geométrica.** Con $\hat{\mathbf z}_i$ el eje y $\mathbf p_i$ un punto suyo:
$$ J_i=\begin{bmatrix}\hat{\mathbf z}_i\times(\mathbf p-\mathbf p_i)\\\hat{\mathbf z}_i\end{bmatrix}\ \text{(giratoria)},\qquad\begin{bmatrix}\hat{\mathbf z}_i\\\mathbf0\end{bmatrix}\ \text{(deslizante)} $$
Es $\mathbf v=\boldsymbol\omega\times\mathbf r$ y nada más.
**Brazo plano de dos eslabones:**
$$ J=\begin{bmatrix}-L_1s_1-L_2s_{12}&-L_2s_{12}\\L_1c_1+L_2c_{12}&L_2c_{12}\end{bmatrix},\qquad\det J=L_1L_2\sin\theta_2 $$

## Singularidades
Donde $\det J=0$ (o $J$ pierde rango):
|**De borde**|brazo estirado o plegado ($\theta_2=0$ o 180°)|
|**De muñeca**|ejes 4 y 6 alineados: la más traicionera, está dentro del espacio de trabajo|
|**De hombro**|la muñeca pasa sobre el eje de la base|
Ahí se pierde una dirección, y cerca de ahí $\dot{\mathbf q}=J^{-1}\mathbf v$ pide velocidades enormes.

## Medir la distancia al problema
Descomposición en valores singulares, $J=U\Sigma V^T$: una esfera de velocidades articulares se vuelve un **elipsoide** de velocidades de la mano con semiejes $\sigma_i$.
$$ w=\sqrt{\det(JJ^T)}=\prod\sigma_i,\qquad\kappa=\frac{\sigma_{max}}{\sigma_{min}} $$ # Manipulabilidad de Yoshikawa y número de condición. κ = 1: se mueve igual en todas direcciones.

## Fuerzas: la otra cara
Por trabajo virtual, $\boldsymbol\tau^T\dot{\mathbf q}=\mathbf F^T\mathbf v$ para todo movimiento, así que
$$ \boldsymbol\tau=J^T\mathbf F $$ # Pares que equilibran una fuerza en la mano. Sin invertir nada: nunca falla.
Donde el elipsoide de velocidad es **delgado**, el de fuerza es **largo**. Por eso levantas una maleta pesada con el brazo recto: casi singular, casi sin par en el codo.

## Conducir la mano
$$ \dot{\mathbf q}=J^+\left(\mathbf v_d+K\,\mathbf e\right) $$ # Control de velocidad resuelta: sigue una trayectoria cartesiana y corrige la deriva.
Precauciones: limita las velocidades articulares **por igual** (escala todo el vector para no desviarte), amortigua cerca de singularidades, y no mezcles metros con radianes al calcular κ: divide por una longitud característica.

## Derivada del jacobiano
Para aceleraciones: $\ddot{\mathbf x}=J\ddot{\mathbf q}+\dot J\dot{\mathbf q}$. El segundo término es el que se olvida.`,
form: [[R`\dot x=J\dot q`, 'Velocidades'], [R`\tau=J^TF`, 'Fuerzas'], [R`\det J=L_1L_2\sin\theta_2`, 'Brazo de dos eslabones'], [R`w=\sqrt{\det JJ^T}`, 'Manipulabilidad']],
ejemplo: { t: 'El mismo brazo, dos posturas', d: { a: 0.4, b: 0.3, p: 30, q: 90, q2: 8, v: 0.2, F: 50 }, c: ({ a, b, p, q, q2, v, F }) => { const D = Math.PI / 180, J = (A, B) => { const x = A * D, y = (A + B) * D; return [[-a * Math.sin(x) - b * Math.sin(y), -b * Math.sin(y)], [a * Math.cos(x) + b * Math.cos(y), b * Math.cos(y)]]; }, inv = (M, u, w) => { const d = M[0][0] * M[1][1] - M[0][1] * M[1][0]; return [(M[1][1] * u - M[0][1] * w) / d, (-M[1][0] * u + M[0][0] * w) / d]; }, M = J(p, q), N = J(p, q2), al = (p + q2 / 2) * D, r = inv(M, v, 0), s = inv(N, v * Math.cos(al), v * Math.sin(al)); return { j11: M[0][0], j12: M[0][1], j21: M[1][0], j22: M[1][1], det: a * b * Math.sin(q * D), d2: a * b * Math.sin(q2 * D), r1: r[0], r2: r[1], s1: s[0], s2: s[1], n2: (Math.abs(s[1]) * 30) / Math.PI, t1: M[1][0] * F, t2: M[1][1] * F }; }, x: R`
**Datos.** Eslabones de {{a}} y {{b}} m. Se quiere mover la mano a {{v}} m/s.
**Postura A:** $\theta=({{p}}^\circ,{{q}}^\circ)$.
$$ J=\begin{bmatrix}{{j11:3}}&{{j12:3}}\\{{j21:3}}&{{j22:3}}\end{bmatrix},\qquad\det J={{det:3}} $$
Para ir en $+x$: $\dot\theta=J^{-1}\mathbf v=({{r1:2}},\ {{r2:2}})$ rad/s. Cómodo.
**Postura B:** codo casi estirado, $\theta_2={{q2}}^\circ$: $\det J={{d2:4}}$, siete veces menor.
Para **alejar** la mano a la misma velocidad: $\dot\theta=({{s1:2}},\ {{s2:2}})$ rad/s. El codo tendría que girar a {{n2:0}} rpm. Con 0° sería infinito.
**Fuerza.** En la postura A la mano sostiene {{F}} N de peso, es decir, empuja hacia arriba: $\tau=J^T\mathbf F=({{t1:1}},\ {{t2:1}})$ N·m. El negativo no es un error: el antebrazo está inclinado hacia atrás, el peso lo empuja en sentido positivo y el motor del codo debe frenarlo.
**Interpretación.** El determinante avisó antes que el motor. Un planificador lo vigila y elige otra ruta, otro codo o menos velocidad.` },
lab: ['manipulador', { m: 'dir', q1: 20, q2: 70, q3: -50, q4: 10, q5: 50, q6: 0 }, ['Mira el elipsoide de velocidad mientras estiras el codo.', 'Lleva q5 a cero: ¿qué número se dispara?', 'Busca la postura con el elipsoide más redondo.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(2, 6), b: r.e(2, 5), q: r.e(5, 175, 5), p: r.e(0, 90, 10) }), x: d => `Eslabones de ${f(d.a / 10, 1)} y ${f(d.b / 10, 1)} m, θ₁ = ${d.p}°, θ₂ = ${d.q}°. ¿Cuánto vale det J? ¿Qué porcentaje es de su valor máximo?`, p: [['D', 'det J', 'm²'], ['k', 'Del máximo', '%']], s: ({ a, b, q }) => ({ D: ((a * b) / 100) * Math.sin((q * Math.PI) / 180), k: 100 * Math.sin((q * Math.PI) / 180) }), h: ['$L_1L_2\\sin\\theta_2$: θ₁ no influye.'], y: R`{{D:4}} m²; {{k:0}} %.`, m: [[({ a, b, q, p }) => ({ D: ((a * b) / 100) * Math.sin(((q + p) * Math.PI) / 180) }), 'Solo depende del codo.']] },
{ n: 2, g: (r) => ({ a: r.e(2, 6), b: r.e(2, 5), p: r.e(0, 80, 10), q: r.e(20, 150, 10), F: r.e(10, 100, 10) }), x: d => `El mismo tipo de brazo (${f(d.a / 10, 1)} y ${f(d.b / 10, 1)} m, θ₁ = ${d.p}°, θ₂ = ${d.q}°) debe empujar hacia arriba con ${d.F} N. ¿Qué par necesita cada articulación?`, p: [['t1', '$\\tau_1$', 'N·m'], ['t2', '$\\tau_2$', 'N·m']], piso: { t1: 0.15, t2: 0.15 }, s: ({ a, b, p, q, F }) => { const D = Math.PI / 180, x2 = (b / 10) * Math.cos((p + q) * D); return { t1: ((a / 10) * Math.cos(p * D) + x2) * F, t2: x2 * F }; }, h: ['$\\boldsymbol\\tau=J^T\\mathbf F$: usa la fila de $y$.', 'Es fuerza por brazo horizontal.'], y: R`{{t1:2}} y {{t2:2}} N·m.`, m: [[({ a, b, p, q, F }) => { const D = Math.PI / 180; return { t2: (b / 10) * Math.cos(q * D) * F }; }, 'El segundo eslabón se inclina θ₁ + θ₂.']] },
{ n: 3, g: (r) => ({ a: r.e(2, 6), b: r.e(2, 5), p: r.e(0, 60, 10), q: r.e(20, 140, 10), u: r.e(-30, 30, 5), w: r.e(-30, 30, 5) }), x: d => `Con ${f(d.a / 10, 1)} y ${f(d.b / 10, 1)} m, θ = (${d.p}°, ${d.q}°), se quiere mover la mano a (${f(d.u / 100)}, ${f(d.w / 100)}) m/s. ¿Qué velocidades articulares hacen falta?`, p: [['x', '$\\dot\\theta_1$', 'rad/s'], ['y', '$\\dot\\theta_2$', 'rad/s']], piso: { x: 0.02, y: 0.03 }, s: ({ a, b, p, q, u, w }) => { const D = Math.PI / 180, A = a / 10, B = b / 10, s1 = Math.sin(p * D), c1 = Math.cos(p * D), s2 = Math.sin((p + q) * D), c2 = Math.cos((p + q) * D), d = A * B * Math.sin(q * D), U = u / 100, W = w / 100; return { x: (B * c2 * U + B * s2 * W) / d, y: (-(A * c1 + B * c2) * U - (A * s1 + B * s2) * W) / d }; }, h: ['Escribe $J$ y resuelve el sistema 2×2.', 'det = $L_1L_2\\sin\\theta_2$.'], y: R`({{x:3}}, {{y:3}}) rad/s.`, m: [[({ a, b, p, q, u, w }) => { const D = Math.PI / 180, A = a / 10, B = b / 10; return { x: (-A * Math.sin(p * D) - B * Math.sin((p + q) * D)) * u / 100 + (A * Math.cos(p * D) + B * Math.cos((p + q) * D)) * w / 100 }; }, 'Eso es $J^T\\mathbf v$; para velocidades se usa la inversa.']] },
],
falla: { t: 'un robot soldador que acelera de golpe', x: 'Un brazo recorre una costura recta a 10 mm/s. En un punto intermedio la muñeca da media vuelta en una fracción de segundo y el controlador se detiene con "exceso de velocidad en eje 4".', q: '¿Qué pasó?', l: ['El motor 4 está mal', 'La trayectoria cruza cerca de una singularidad de muñeca (eje 5 ≈ 0)', 'La costura es curva', 'Sobra corriente'], ok: 1, si: 'Inclina la antorcha unos grados, mueve la pieza o usa el giro libre alrededor del alambre.', no: ['Funciona en el resto.', '', 'Es recta.', 'No produce media vuelta.'] },
preg: [
{ q: 'La i-ésima columna del jacobiano es…', o: ['la posición de la articulación i', 'la velocidad de la mano cuando solo se mueve la articulación i', 'el par i', 'el ángulo i'], ok: 1, si: 'Así se construye.', no: 'Pon todas las velocidades en cero menos una.' },
{ q: 'Un brazo casi estirado, para sostener peso colgando en la dirección del brazo…', o: ['necesita mucho par', 'necesita poco par', 'no puede', 'da igual'], ok: 1, si: 'Donde se mueve mal, aguanta bien.', no: '¿Cómo cargas dos bolsas del mercado?' },
{ q: 'En una singularidad…', o: ['el robot se rompe', 'se pierde una dirección instantánea de movimiento', 'no hay solución directa', 'los motores se apagan'], ok: 1, si: 'La directa sigue existiendo; la velocidad en esa dirección, no.', no: '¿Qué pasa con el rango de J?' },
],
explica: { q: 'Explica qué es una singularidad estirando tu propio brazo.', claves: ['Con el brazo doblado puedes mover la mano hacia cualquier lado.', 'Estirado, no puedes alejarla más: perdiste esa dirección.', 'Cerca de ahí, un movimiento pequeño de la mano exige un giro enorme del codo.', 'A cambio, en esa postura se sostiene peso casi sin esfuerzo.'] },
uso: R`
- **Teleoperación:** la palanca manda velocidad de la mano.
- **Estimar fuerza** de contacto con la corriente de los motores.
- **Diseñar** el largo de los eslabones.
- **Patas:** elegir la postura de menor par.`,
ref: [['spong', 'Jacobiano y singularidades'], ['lynch', 'Cinemática de velocidades y estática'], ['siciliano', 'Elipsoides de manipulabilidad']],
};
