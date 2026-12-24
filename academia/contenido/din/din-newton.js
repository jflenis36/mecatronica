const R = String.raw;
export default {
idea: R`
Imagina una fila de personas sosteniendo una escalera. El de la punta dice cuánto le pesa; el siguiente suma lo suyo y lo pasa; así hasta el primero, que siente el total. Nadie necesitó la ecuación completa de la escalera: bastó **pasar el mensaje**.

Así calcula un robot sus pares en microsegundos, con cualquier número de ejes.`,
teoria: R`
## Por qué otro método
Lagrange da fórmulas para **entender**; expandidas para seis ejes son miles de términos. Newton–Euler recursivo (Luh, Walker y Paul, 1980) calcula lo mismo con un costo que crece en **línea recta**: unas 130 multiplicaciones por eje.
| Método | Costo |
|-|-|
| Lagrange directo | $O(n^4)$ |
| Newton–Euler inverso (RNEA) | $O(n)$ |
| Masa compuesta (CRBA), para $M$ | $O(n^2)$ |
| Cuerpo articulado (ABA), dinámica directa | $O(n)$ |

## Ida: de la base a la mano, velocidades
Para articulaciones giratorias, en vectores:
$$ \boldsymbol\omega_i=\boldsymbol\omega_{i-1}+\dot q_i\hat{\mathbf z}_i,\qquad\boldsymbol\alpha_i=\boldsymbol\alpha_{i-1}+\ddot q_i\hat{\mathbf z}_i+\boldsymbol\omega_{i-1}\times\dot q_i\hat{\mathbf z}_i $$
$$ \mathbf a_{ci}=\mathbf a_{i}+\boldsymbol\alpha_i\times\mathbf r_i+\boldsymbol\omega_i\times(\boldsymbol\omega_i\times\mathbf r_i) $$ # Arranque, tangencial y centrípeta. r_i: del eje al centro de masa.
**Truco:** arranca con $\mathbf a_0=-\mathbf g$ (como si la base acelerara hacia arriba). La gravedad queda incluida sin escribirla nunca más. Es el principio de equivalencia trabajando para ti.

## Vuelta: de la mano a la base, fuerzas
$$ \mathbf f_i=\mathbf f_{i+1}+m_i\mathbf a_{ci} $$
$$ \mathbf n_i=\mathbf n_{i+1}+\mathbf r_i\times m_i\mathbf a_{ci}+\mathbf p_{i+1}\times\mathbf f_{i+1}+I_i\boldsymbol\alpha_i+\boldsymbol\omega_i\times I_i\boldsymbol\omega_i $$
$$ \tau_i=\hat{\mathbf z}_i\cdot\mathbf n_i $$ # Solo la componente sobre el eje la hace el motor; el resto lo aguantan los rodamientos.
Si la mano toca algo, se empieza con $\mathbf f_{n+1}$ y $\mathbf n_{n+1}$ distintos de cero.

## Un regalo: las reacciones
A diferencia de Lagrange, aquí salen **todas** las fuerzas de cada unión: justo lo que hace falta para elegir rodamientos, tornillos y calcular la resistencia de los eslabones.

## Sacar los demás términos del mismo código
|$\mathbf g(\mathbf q)$|llama a RNEA con $\dot{\mathbf q}=\ddot{\mathbf q}=0$|
|$C\dot{\mathbf q}+\mathbf g$|con $\ddot{\mathbf q}=0$|
|columna $j$ de $M$|sin gravedad, $\dot{\mathbf q}=0$, $\ddot{\mathbf q}=\mathbf e_j$|
Luego $\ddot{\mathbf q}=M^{-1}(\boldsymbol\tau-\mathbf h)$: una simulación completa con una sola función.

## El tensor de inercia
Se mide respecto al centro de masa y a ejes del eslabón. Para trasladarlo: $I'=I+m(\lVert\mathbf d\rVert^2\mathbf 1-\mathbf d\mathbf d^T)$. CAD lo entrega: revisa **unidades** y ejes, y que los momentos cumplan la desigualdad triangular $I_x+I_y\ge I_z$; si no, el objeto no puede existir.

## Usar bibliotecas
Pinocchio, RBDL, Drake y MuJoCo implementan esto con notación espacial de seis dimensiones. Escríbelo una vez para entenderlo; luego usa las suyas y valida con tu brazo de dos ejes.`,
form: [[R`a_c=a+\alpha\times r+\omega\times(\omega\times r)`, 'Aceleración del centro de masa'], [R`f_i=f_{i+1}+m_ia_{ci}`, 'Fuerzas hacia la base'], [R`\tau_i=\hat z_i\cdot n_i`, 'Par del motor'], [R`a_0=-g`, 'Truco de la gravedad']],
ejemplo: { t: 'Las dos pasadas en un brazo plano', d: { m1: 4, m2: 2.5, L1: 0.4, l1: 0.2, l2: 0.18, I1: 0.06, I2: 0.03, w1: 2, w2: 3, a1: 5, a2: 5, q: 60 }, c: ({ m1, m2, L1, l1, l2, I1, I2, w1, w2, a1, a2, q }) => { const D = Math.PI / 180, g = 9.81, u = [Math.cos(q * D), Math.sin(q * D)], W = w1 + w2, A = a1 + a2, c1 = [-w1 * w1 * l1, a1 * l1 + g], e = [-w1 * w1 * L1, a1 * L1 + g], c2 = [e[0] - W * W * l2 * u[0] - A * l2 * u[1], e[1] - W * W * l2 * u[1] + A * l2 * u[0]], f2 = [m2 * c2[0], m2 * c2[1]], n2 = l2 * (u[0] * f2[1] - u[1] * f2[0]) + I2 * A, f1 = [f2[0] + m1 * c1[0], f2[1] + m1 * c1[1]], n1 = n2 + l1 * m1 * c1[1] + L1 * f2[1] + I1 * a1; return { W, A, c1x: c1[0], c1y: c1[1], ex: e[0], ey: e[1], cx: c2[0], cy: c2[1], fx: f2[0], fy: f2[1], n2, gx: f1[0], gy: f1[1], n1, R: Math.hypot(...f1), R2: Math.hypot(...f2), st: (m1 + m2) * g }; }, x: R`
**El mismo brazo de la lección anterior,** para comparar: postura (0°, {{q}}°), velocidades (2, 3), aceleraciones (5, 5).
**Ida.** La base "acelera" 9,81 m/s² hacia arriba.
- Eslabón 1: $\omega_1=2$, $\alpha_1=5$. Centro: ({{c1x:2}}, {{c1y:2}}) m/s². Codo: ({{ex:2}}, {{ey:2}}).
- Eslabón 2: $\omega_2={{W}}$, $\alpha_2={{A}}$. Centro: ({{cx:2}}, {{cy:2}}) m/s².
**Vuelta.**
- $\mathbf f_2=m_2\mathbf a_{c2}=({{fx:1}},\ {{fy:1}})$ N. Par en el codo: **{{n2:2}} N·m**.
- $\mathbf f_1=\mathbf f_2+m_1\mathbf a_{c1}=({{gx:1}},\ {{gy:1}})$ N. Par en el hombro: **{{n1:1}} N·m**.
**Comprobación.** Son los mismos pares que dio Lagrange. Dos caminos independientes, un resultado: así se valida un programa.
**Lo que Lagrange no dijo.** La unión del hombro soporta {{R:0}} N, y la del codo, {{R2:0}} N. En reposo el hombro vería {{st:0}} N. Con eso se eligen los rodamientos.
**Interpretación.** Cuatro sumas de vectores por eslabón. Con treinta articulaciones (un humanoide) sigue siendo cosa de microsegundos.` },
lab: ['dinamica', { ct: 'par', f: 0.8, kp: 100, kd: 16, mc: 1, em: 0, g: '9.81', tm: 100 }, ['El par calculado que ves sale de este algoritmo en cada paso.', 'Sube la frecuencia: ¿qué término crece con el cuadrado?', 'Quita la gravedad y compara los pares.']],
ej: [
{ n: 1, g: (r) => ({ w: r.e(1, 12), a: r.e(-20, 20), l: r.e(10, 60, 5), m: r.e(1, 8) }), x: 'Un eslabón horizontal gira con ω = {{w}} rad/s y α = {{a}} rad/s². Su centro de masa ({{m}} kg) está a {{l}} cm del eje fijo. Con el truco de la gravedad, ¿qué aceleraciones radial (hacia afuera positiva) y vertical tiene? ¿Qué fuerza vertical soporta la unión?', p: [['x', 'Radial', 'm/s²'], ['y', 'Vertical', 'm/s²'], ['F', 'Fuerza', 'N']], piso: { y: 0.1, F: 0.3 }, s: ({ w, a, l, m }) => { const y = (a * l) / 100 + 9.81; return { x: (-w * w * l) / 100, y, F: m * y }; }, h: ['Radial: $-\\omega^2r$.', 'Vertical: $\\alpha r+g$.'], y: R`{{x:2}} y {{y:2}} m/s²; {{F:1}} N.`, m: [[({ a, l, m }) => ({ y: (a * l) / 100, F: (m * a * l) / 100 }), 'Falta la gravedad: la base "acelera" hacia arriba con g.']] },
{ n: 2, g: (r) => ({ m: r.e(1, 6), l: r.e(10, 30, 5), L: r.e(20, 50, 5), M: r.e(1, 8), k: r.e(10, 25, 5), P: r.e(0, 5) }), x: 'Brazo horizontal en reposo: primer eslabón de {{L}} cm y {{M}} kg con centro a {{k}} cm; segundo de {{m}} kg con centro a {{l}} cm del codo, y una carga de {{P}} kg a {{L}} cm del codo. Haz la pasada de vuelta: ¿fuerza y par en el codo?, ¿par en el hombro?', p: [['f2', 'Fuerza en el codo', 'N'], ['n2', 'Par en el codo', 'N·m'], ['n1', 'Par en el hombro', 'N·m']], s: ({ m, l, L, M, k, P }) => { const g = 9.81, f2 = (m + P) * g, n2 = (g * (m * l + P * L)) / 100; return { f2, n2, n1: n2 + (L / 100) * f2 + (g * M * k) / 100 }; }, h: ['De la punta a la base.', '$n_1=n_2+L_1f_2+m_1gk$.'], y: R`{{f2:1}} N; {{n2:2}} N·m; {{n1:2}} N·m.`, m: [[({ m, l, L, M, k, P }) => ({ n1: (9.81 * (m * l + P * L + M * k)) / 100 }), 'Falta el momento de la fuerza del codo: $L_1f_2$.']] },
{ n: 3, g: (r) => ({ a: r.e(1, 9), b: r.e(1, 9), c: r.e(1, 20), m: r.e(1, 10), d: r.e(5, 40, 5) }), x: 'a) Un CAD informa $I_x={{a}}$, $I_y={{b}}$, $I_z={{c}}$ (×10⁻³ kg·m²) respecto al centro de masa. ¿Es físicamente posible? b) ¿Cuánto vale $I_z$ respecto a un eje paralelo a {{d}} cm, si la pieza pesa {{m}} kg?', p: [['s', '¿Posible?', '', [['s', 'Sí'], ['n', 'No']]], ['I', '$I_z$', '×10⁻³ kg·m²']], s: ({ a, b, c, m, d }) => ({ s: a + b >= c && a + c >= b && b + c >= a ? 's' : 'n', I: c + (m * d * d) / 10 }), h: ['Cada momento no puede superar la suma de los otros dos.', '$I+md^2$.'], y: R`$I_z'={{I:1}}\times10^{-3}$ kg·m².`, m: [[({ c, m, d }) => ({ I: c + (m * d) / 100 }), 'La distancia va al cuadrado (y en metros).']] },
],
falla: { t: 'una simulación que se vuelve loca con una pieza nueva', x: 'Un robot simulado funciona. Se agrega una pinza cuya inercia se copió del CAD en g·mm² sin convertir. La simulación explota al primer paso.', q: '¿Cuál es el error y su prueba rápida?', l: ['La gravedad; quitarla', 'Las unidades: comparar con la inercia de una caja del mismo tamaño y masa, $m(a^2+b^2)/12$', 'El color', 'El número de articulaciones'], ok: 1, si: '1 g·mm² son 10⁻⁹ kg·m². Estimar el orden de magnitud toma diez segundos.', no: ['Funcionaba con gravedad.', '', 'No importa.', 'No cambió.'] },
preg: [
{ q: 'En la pasada de vuelta se empieza por…', o: ['la base', 'la mano', 'el eslabón más pesado', 'cualquiera'], ok: 1, si: 'Es lo único cuya carga exterior se conoce.', no: '¿Qué fuerza conoces de entrada?' },
{ q: 'Para obtener solo la gravedad con RNEA…', o: ['se deriva', 'se llama con velocidades y aceleraciones cero', 'no se puede', 'se usa M'], ok: 1, si: 'La base "acelerada" hace el resto.', no: '¿Qué queda cuando nada se mueve?' },
{ q: 'La ventaja de Newton–Euler para el diseño mecánico es que…', o: ['es más exacto', 'da las fuerzas de reacción en cada unión', 'no necesita masas', 'evita unidades'], ok: 1, si: 'Lagrange las elimina.', no: '¿Qué necesitas para elegir un rodamiento?' },
],
explica: { q: 'Explica con la fila de personas y la escalera cómo se calculan los pares sin escribir una ecuación gigante.', claves: ['Cada tramo solo habla con sus vecinos.', 'Primero, de la base a la punta, se dice cómo se mueve cada uno.', 'Después, de la punta a la base, cuánto carga cada uno.', 'Cada motor recibe la suma de lo que viene más su parte.'] },
uso: R`
- **Control a 1 kHz** con muchos ejes.
- **Humanoides y cuadrúpedos.**
- **Elegir rodamientos** con cargas reales.
- **Videojuegos y animación** con física.`,
ref: [['craig', 'Dinámica por Newton–Euler iterativo'], ['lynch', 'Dinámica de cadenas abiertas'], ['siciliano', 'Formulación recursiva']],
};
