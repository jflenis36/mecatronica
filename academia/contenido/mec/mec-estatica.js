import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Una grúa torre no se cae, un puente no se dobla, una estantería cargada sigue recta. Parece que no pasa nada, pero por dentro hay toneladas empujando y tirando en un empate perfecto. La estática es el arte de **seguir la fuerza**: desde donde entra hasta donde llega al piso, sin perder ni un newton.

En el libro ya equilibraste vigas y buscaste centros de masa. Aquí lo llevamos a tres dimensiones, a estructuras completas y a una pregunta nueva: ¿alcanzan las ecuaciones?`,
teoria: R`
## Seis ecuaciones, ni una más
$$ \sum\mathbf F=0,\qquad\sum\mathbf M_O=0 $$ # Tres de fuerza y tres de momento en el espacio; en el plano quedan tres.
Cada apoyo quita movimientos y a cambio pone reacciones: uno por cada grado de libertad que bloquea.
| Apoyo (plano) | Bloquea | Reacciones |
|-|-|-|
| Rodillo | 1 traslación | 1 |
| Pasador | 2 traslaciones | 2 |
| Empotramiento | todo | 2 fuerzas y 1 momento |
Si las reacciones son 3 y están bien puestas, el problema es [[isostático]]. Con más es **hiperestático**: las ecuaciones no bastan y decide la rigidez. Con menos, es un mecanismo.
!ojo Tres reacciones que se cortan en un mismo punto no impiden el giro alrededor de él. Contar no alcanza: el determinante del sistema debe ser distinto de cero.

## El orden de trabajo
1. Aísla el cuerpo y dibuja **solo** lo que actúa sobre él.
2. Toma momentos donde se corten más incógnitas: desaparecen de la ecuación.
3. Verifica con una ecuación que no usaste.
En 3D: $\mathbf M_O=\mathbf r\times\mathbf F$, y el momento respecto a un eje $\hat{\mathbf u}$ es $\hat{\mathbf u}\cdot(\mathbf r\times\mathbf F)$.

## Armaduras
Barras unidas por pasadores y cargadas solo en los nudos trabajan **solo** a tracción o compresión. Ganan rigidez a cambio de casi nada de peso.
- **Nudos:** $\sum F_x=\sum F_y=0$ en cada uno. Empieza donde haya dos incógnitas.
- **Secciones:** corta tres barras y toma momentos donde se crucen dos de ellas. Sale la tercera directamente.
$$ m+r=2n $$ # m barras, r reacciones, n nudos. Condición necesaria para que sea isostática en el plano.
Escrito para todos los nudos es un sistema $\mathbf A\mathbf f=\mathbf b$: así lo resuelve un programa.

## Fuerzas internas en una viga
Corta la viga e impón equilibrio en un trozo. Aparecen cortante $V$ y [[momento flector]] $M$:
$$ \frac{dV}{dx}=-w,\qquad\frac{dM}{dx}=V $$ # Equilibrio de un trocito dx. Donde V cruza cero, M es máximo.
El cortante baja lo que valga la carga y el momento acumula el área del cortante. Con eso los diagramas se dibujan sin ecuaciones.

## Trabajo virtual
Imagina un desplazamiento diminuto compatible con los apoyos. En equilibrio, el trabajo total de las fuerzas es cero: $\sum\mathbf F_i\cdot\delta\mathbf r_i=0$. No aparecen las reacciones, y es la vía corta para mecanismos: en una tijera elevadora, $F\,\delta x=W\,\delta y$. La misma idea dará la dinámica de robots y los elementos finitos.`,
form: [[R`\sum\mathbf F=0,\ \sum\mathbf M=0`, 'Equilibrio'], [R`m+r=2n`, 'Armadura isostática'], [R`dV/dx=-w,\ dM/dx=V`, 'Diagramas'], [R`\sum\mathbf F\cdot\delta\mathbf r=0`, 'Trabajo virtual']],
ejemplo: { t: 'La base de un brazo robótico, en tres dimensiones', d: { m: 12, x: 0.35, y: 0.25, z: 0.5, Fx: 80, R: 0.09 }, c: ({ m, x, y, z, Fx, R }) => { const W = m * 9.81, Mx = -y * W, My = x * W + z * Fx, Mz = -y * Fx, M = Math.hypot(Mx, My); return { W, Mx, My, Mz, M, T: (2 * M) / (4 * R), c: W / 4, n: (2 * M) / (4 * R) - W / 4, S: Math.hypot(Fx / 4, Math.abs(Mz) / (4 * R)), s: Math.abs(Mz) / (4 * R) }; }, x: R`
**Datos.** En la punta del brazo, en $\mathbf r=({{x}},\,{{y}},\,{{z}})$ m desde el centro de la base, cuelgan {{m}} kg y además se empuja con {{Fx}} N en $+x$. La base tiene 4 tornillos en un círculo de radio {{R}} m.
**Incógnitas.** Las reacciones y la tracción del tornillo más cargado.

**Fuerza.** $\mathbf F=({{Fx}},\,0,\,-{{W:1}})$ N.
**Momento.** $\mathbf M=\mathbf r\times\mathbf F$:
$$ \mathbf M=({{Mx:1}},\ {{My:1}},\ {{Mz:1}})\ \text{N·m} $$
**Vuelco.** $\sqrt{M_x^2+M_y^2}={{M:1}}$ N·m. Repartido entre 4 tornillos en círculo, el peor recibe $\dfrac{2M}{4R}={{T:0}}$ N, menos el peso que ayuda, {{c:0}} N: {{n:0}} N de tracción.
**Corte.** La fuerza {{Fx}} N y el giro $M_z$ dan, en el peor caso, algo más de {{S:0}} N por tornillo.
**Interpretación.** El peso del brazo no carga los tornillos: lo hace su **distancia**. Agrandar el círculo de tornillos es más eficaz que poner tornillos más gruesos. Falta el efecto dinámico al frenar, que puede duplicar $M$.` },
lab: ['armadura', { t: 'warren', L: 3, H: 0.6, P: 500, d: 20 }, ['Las barras de arriba trabajan a compresión y las de abajo a tracción. ¿Por qué?', 'Duplica la altura de la armadura y mira cuánto bajan las fuerzas de los cordones.', 'Busca la barra más peligrosa. ¿Es la de mayor fuerza o la que puede pandearse?']],
ej: [
{ n: 1, g: (r) => ({ L: r.e(1, 4, 0.5), k: r.e(0.2, 0.8, 0.1), P: r.e(200, 2000, 100), w: r.e(50, 300, 50) }), x: d => `Una viga de ${f(d.L)} m apoyada en sus extremos lleva ${d.P} N a ${f(d.k * d.L, 2)} m del apoyo A y ${d.w} N/m repartidos en todo su largo. Halla las dos reacciones.`, p: [['A', '$R_A$', 'N'], ['B', '$R_B$', 'N']], s: ({ L, k, P, w }) => ({ A: P * (1 - k) + (w * L) / 2, B: P * k + (w * L) / 2 }), h: ['Momentos alrededor de A para hallar $R_B$.', 'La carga repartida equivale a $wL$ en el centro.'], y: R`$R_B=P\frac aL+\frac{wL}2={{B:1}}$ N y $R_A={{A:1}}$ N. Suma: $P+wL$.`, m: [[(d, s) => ({ A: s.B, B: s.A }), 'Están intercambiadas: carga más el apoyo más cercano.']] },
{ n: 2, g: (r) => ({ L: r.e(1, 4, 0.5), h: r.e(0.4, 2, 0.2), P: r.e(500, 5000, 500) }), x: 'Una armadura triangular tiene base {{L}} m, altura {{h}} m y una carga de {{P}} N en la punta superior, al centro. ¿Qué fuerza lleva cada barra inclinada y cuánta la base (en valor absoluto)? ¿La base está a tracción o a compresión?', p: [['c', 'Inclinada', 'N'], ['t', 'Base', 'N'], ['e', 'La base está a…', '', [['t', 'tracción'], ['c', 'compresión']]]], s: ({ L, h, P }) => { const l = Math.hypot(L / 2, h); return { c: (P / 2) * (l / h), t: (P / 2) * (L / 2 / h), e: 't', l }; }, h: ['En el nudo del apoyo solo hay dos barras y la reacción $P/2$.'], y: R`$\sin\theta=h/l$ con $l={{l:3}}$ m. Inclinada: $\frac{P/2}{\sin\theta}={{c:0}}$ N, a compresión. Base: $\frac{P/2}{\tan\theta}={{t:0}}$ N, a tracción. Mientras más chata, más fuerza.`, m: [[({ P }) => ({ c: P / 2 }), 'Esa es la reacción vertical. La barra está inclinada y lleva más.']] },
{ n: 3, g: (r) => ({ L: r.e(1, 4, 0.5), k: r.de([0.25, 0.5, 0.75]), w: r.e(200, 1500, 100) }), x: d => `Una viga de ${f(d.L)} m apoyada en los extremos lleva ${d.w} N/m solo en su tramo inicial de ${f(d.k * d.L, 3)} m, desde A. ¿A qué distancia de A es máximo el momento flector y cuánto vale?`, p: [['x', '$x$', 'm'], ['M', '$M_{max}$', 'N·m']], s: ({ L, k, w }) => { const a = k * L, A = (w * a * (L - a / 2)) / L; return { x: A / w, M: (A * A) / (2 * w), A }; }, h: ['Halla $R_A$ con momentos en B.', 'El máximo está donde $V=R_A-wx=0$.'], y: R`$R_A={{A:1}}$ N. $V=0$ en $x=R_A/w={{x:3}}$ m y $M=\frac{R_A^2}{2w}={{M:1}}$ N·m.`, m: [[({ L }) => ({ x: L / 2 }), 'El centro solo es el máximo cuando la carga es simétrica.']] },
],
falla: { t: 'una mesa de cuatro patas que cojea', x: 'Una bancada rígida se apoya en cuatro tornillos niveladores. El peso total es de 800 N, pero una balanza bajo cada tornillo marca 390, 15, 385 y 10 N.', q: '¿Qué explica las lecturas?', l: ['Las balanzas están mal', 'El centro de masa está fuera de la mesa', 'Cuatro apoyos son hiperestáticos: el reparto depende de la altura exacta de cada uno, no solo del equilibrio', 'La bancada pesa menos de lo que dicen'], ok: 2, si: 'Tres apoyos fijan un plano; el cuarto llega un poco corto y casi no carga. Por eso los trípodes nunca cojean y las máquinas de precisión usan tres apoyos.', no: ['Suman 800 N: miden bien.', 'Si estuviera fuera, se volcaría.', '', 'La suma da exactamente 800 N.'] },
preg: [
{ q: 'Una armadura plana tiene 6 nudos, 9 barras y 3 reacciones. ¿Cómo es?', o: ['Un mecanismo', 'Isostática', 'Hiperestática', 'Imposible de construir'], ok: 1, si: '$9+3=12=2\\cdot6$.', no: 'Compara $m+r$ con $2n$.' },
{ q: '¿Dónde está el momento flector máximo de una viga?', o: ['Siempre en el centro', 'Donde el cortante cruza por cero o en un empotramiento', 'Donde el cortante es máximo', 'En los apoyos simples'], ok: 1, si: 'Porque $dM/dx=V$.', no: 'El momento es la acumulación del cortante. Una curva tiene su máximo donde su derivada es cero.' },
{ q: '¿Por qué conviene tomar momentos en el punto donde se cruzan dos incógnitas?', o: ['Porque ahí está el centro de masa', 'Porque su brazo es cero y salen de la ecuación', 'Porque es más exacto', 'Porque allí no hay momento'], ok: 1, si: 'Queda una ecuación con una sola incógnita.', no: 'El equilibrio vale en cualquier punto; se elige el que simplifica.' },
],
explica: { q: 'Explica cómo sabes qué fuerza hace cada tornillo o apoyo de un objeto quieto, sin medirla.', claves: ['Se separa el objeto y se dibujan solo las fuerzas que actúan sobre él.', 'Las fuerzas deben empatar en cada dirección.', 'También deben empatar los giros alrededor de cualquier punto.', 'Si hay más apoyos que ecuaciones, además hay que saber qué tan rígido es todo.'] },
uso: R`
- **Bases de robots:** el momento de vuelco fija los tornillos y el tamaño de la base.
- **Bastidores:** las armaduras dan rigidez con poco peso.
- **Tres puntos de apoyo:** para sensores y espejos que no deben deformarse.
- **Trabajo virtual:** da el par de cada articulación con $\boldsymbol\tau=\mathbf J^T\mathbf F$, como verás en robótica.`,
ref: [['hibbeler', 'Equilibrio en 3D, armaduras, fuerzas internas y trabajo virtual'], ['beer', 'Vigas y diagramas de cortante y momento']],
};
