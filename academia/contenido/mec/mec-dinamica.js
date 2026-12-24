const R = String.raw;
export default {
idea: R`
Lanza un martillo girando. Parece un caos, pero hay un punto que dibuja una parábola perfecta: su centro de masa. Todo lo demás solo **gira** a su alrededor. Ese es el secreto de los cuerpos rígidos: un movimiento complicado siempre se parte en dos simples, trasladarse y girar.`,
teoria: R`
## Velocidad de un punto de un cuerpo rígido
$$ \mathbf v_B=\mathbf v_A+\boldsymbol\omega\times\mathbf r_{B/A} $$ # La distancia entre A y B no cambia; B solo puede girar alrededor de A.
$$ \mathbf a_B=\mathbf a_A+\boldsymbol\alpha\times\mathbf r-\omega^2\mathbf r $$ # En el plano. El último término es la aceleración centrípeta.
En cada instante hay un punto con velocidad cero, el **centro instantáneo de rotación**: el cuerpo gira alrededor de él. En una rueda que no patina es el punto que toca el piso, y por eso lo más alto va al doble que el eje.

## Marcos que giran: Coriolis
Si algo se desliza a $v_{rel}$ sobre un cuerpo que gira, aparece
$$ \mathbf a_{Cor}=2\,\boldsymbol\omega\times\mathbf v_{rel} $$ # Una mitad por cambiar de dirección y la otra por pasar a un radio con más velocidad.
Un carro que avanza a 1 m/s sobre un brazo que gira a 3 rad/s siente 6 m/s² de costado. Un robot que ignore ese término se desvía.

## Newton–Euler
$$ \sum\mathbf F=m\,\mathbf a_G,\qquad\sum\mathbf M_G=\mathbf I_G\boldsymbol\alpha+\boldsymbol\omega\times\mathbf I_G\boldsymbol\omega $$ # Seis ecuaciones que describen por completo a un cuerpo rígido.
En el plano queda $\sum M_G=I_G\alpha$. El segundo término en 3D es el **giroscópico**: acopla los ejes incluso sin par externo.

## Tensor de inercia
$$ \mathbf I=\begin{bmatrix}I_{xx}&-I_{xy}&-I_{xz}\\\cdot&I_{yy}&-I_{yz}\\\cdot&\cdot&I_{zz}\end{bmatrix} $$ # Simétrico. Sus vectores propios son los ejes principales.
Girando alrededor de un eje principal, $\mathbf L\parallel\boldsymbol\omega$ y no hay sacudida. Fuera de ellos, el eje debe aportar un par que gira: eso es el **desbalance dinámico**. Para trasladar el eje: $I=I_G+md^2$ (Steiner).
!dato De los tres ejes principales, girar alrededor del intermedio es inestable. Lanza un control remoto girando y verás la voltereta.

## Energía e impulso
$$ K=\tfrac12mv_G^2+\tfrac12\boldsymbol\omega^T\mathbf I_G\boldsymbol\omega,\qquad\int\sum\mathbf M_G\,dt=\Delta\mathbf L_G $$ # Energía cuando importa la posición; impulso cuando importa el tiempo.
**Cómo elegir:** Newton–Euler si piden fuerzas o aceleraciones; energía si dan distancias y velocidades; impulso si hay choques.

## Fuerzas de inercia
D'Alembert pasa $m\mathbf a$ al otro lado como si fuera una fuerza $-m\mathbf a$: la dinámica se vuelve un problema de equilibrio. Es la forma más rápida de saber si un robot se vuelca al frenar: el piso debe pasar por dentro del [[polígono de apoyo]] de la resultante de peso e inercia.`,
form: [[R`\mathbf v_B=\mathbf v_A+\boldsymbol\omega\times\mathbf r`, 'Velocidad de cuerpo rígido'], [R`\sum\mathbf F=m\mathbf a_G,\ \sum M_G=I_G\alpha`, 'Newton–Euler plano'], [R`\mathbf a_{Cor}=2\boldsymbol\omega\times\mathbf v_{rel}`, 'Coriolis'], [R`I=I_G+md^2`, 'Ejes paralelos']],
ejemplo: { t: '¿Se vuelca el robot al frenar?', d: { m: 25, h: 0.45, L: 0.4, xb: 0.22, v: 1.5, mu: 0.7 }, c: ({ m, h, L, xb, v, mu }) => { const d = L - xb, a = (9.81 * d) / h, ap = mu * 9.81, ad = Math.min(a, ap); return { d, a, ap, ad, s: (v * v) / (2 * (0.6 * ad)), a6: 0.6 * ad, N: (m * (9.81 * d - 0.6 * ad * h)) / L, W: m * 9.81, hh: (9.81 * d) / ap }; }, x: R`
**Datos.** Robot de {{m}} kg con el centro de masa a {{h}} m de altura y a {{xb}} m delante del eje trasero. Distancia entre ejes {{L}} m, $\mu={{mu}}$, velocidad {{v}} m/s.
**Incógnitas.** La máxima desaceleración sin volcar y la distancia de frenado segura.

**D'Alembert.** Al frenar actúa $ma$ hacia adelante en el centro de masa. Momentos en el eje delantero, justo cuando la rueda trasera se despega ($N_t=0$):
$$ m\,a\,h=m\,g\,(L-x_G)\;\Rightarrow\;a_{vuelco}=\frac{g\cdot{{d:2}}}{ {{h}} }={{a:2}}\ \text{m/s²} $$
**Agarre.** $a_{max}=\mu g={{ap:2}}$ m/s². Como es mayor, **se vuelca antes de patinar**: peligroso.
**Diseño.** Limitar a 60 %: {{a6:2}} m/s². Distancia: $\dfrac{v^2}{2a}={{s:2}}$ m. En ese frenado la rueda trasera conserva {{N:0}} N de los {{W:0}} N totales.
**Interpretación.** Si el centro de masa bajara de {{hh:2}} m, patinaría antes de volcar, que es una falla más noble. Poner la batería abajo vale más que cualquier control.` },
lab: ['giro', { eje: 'x', w: 5, d: 0.3, m: 2 }, ['Compara los momentos de inercia de los tres ejes en las lecturas y predice cuál será el inestable.', 'Pruébalo con el eje intermedio. ¿Se conservan la energía y el momento angular?', 'Sube la perturbación inicial y mira cada cuánto da la voltereta.']],
ej: [
{ n: 1, g: (r) => ({ v: r.e(0.5, 5, 0.5), D: r.e(100, 700, 50) }), x: 'Una rueda de {{D}} mm avanza a {{v}} m/s sin patinar. ¿A qué velocidad se mueve su punto más alto y con qué velocidad angular gira?', p: [['t', 'Punto alto', 'm/s'], ['w', '$\\omega$', 'rad/s']], s: ({ v, D }) => ({ t: 2 * v, w: (2000 * v) / D }), h: ['El punto de contacto está quieto en ese instante.'], y: R`$\omega=v/R={{w:2}}$ rad/s. Desde el contacto, el punto alto está a $2R$: $2v={{t:1}}$ m/s.`, m: [[({ v }) => ({ t: v }), 'Esa es la velocidad del eje. Súmale $\\omega R$.']] },
{ n: 2, g: (r) => ({ m: r.e(0.5, 5, 0.5), L: r.e(0.3, 1.5, 0.1) }), x: 'Una barra uniforme de {{m}} kg y {{L}} m, articulada en un extremo, se suelta desde la horizontal. ¿Con qué aceleración angular arranca, qué fuerza hace el pivote en ese instante y a qué velocidad angular pasa por la vertical?', p: [['a', '$\\alpha$', 'rad/s²'], ['F', 'Pivote', 'N'], ['w', '$\\omega$', 'rad/s']], s: ({ m, L }) => ({ a: (1.5 * 9.81) / L, F: (m * 9.81) / 4, w: Math.sqrt((3 * 9.81) / L) }), h: ['Momentos en el pivote con $I=mL^2/3$.', 'Fuerza: $mg-F=ma_G$ con $a_G=\\alpha L/2$. Velocidad: energía.'], y: R`$\alpha=\frac{mgL/2}{mL^2/3}={{a:2}}$ rad/s². $F=mg-m\alpha\frac L2=\frac{mg}4={{F:2}}$ N. $\frac12I\omega^2=mg\frac L2$ da $\omega={{w:2}}$ rad/s.`, m: [[({ m }) => ({ F: (m * 9.81) / 2 }), 'Eso sería en reposo. Al caer, el centro acelera hacia abajo y el pivote sostiene menos.']] },
{ n: 3, g: (r) => ({ w: r.e(1, 6, 0.5), v: r.e(0.5, 3, 0.5), R: r.e(0.3, 1.2, 0.1), m: r.e(1, 8) }), x: 'Un carro de {{m}} kg se desliza hacia afuera a {{v}} m/s sobre un brazo que gira a {{w}} rad/s constantes. Cuando está a {{R}} m del eje, halla la fuerza lateral que le hace la guía y el par que debe dar el motor de giro.', p: [['F', 'Lateral', 'N'], ['T', 'Par', 'N·m']], s: ({ w, v, R, m }) => ({ F: 2 * m * w * v, T: 2 * m * w * v * R, c: m * w * w * R }), h: ['Con ω constante, la aceleración lateral es $2\\omega v$.', 'El par es esa fuerza por el radio.'], y: R`$F=2m\omega v={{F:1}}$ N. $\tau=FR={{T:2}}$ N·m, solo por mover el carro. En la dirección del brazo hacen falta además $m\omega^2R={{c:1}}$ N para que no salga disparado.`, m: [[({ w, v, m }) => ({ F: m * w * v }), 'Coriolis lleva un 2: cambia la dirección de $v$ y también la velocidad tangencial.']] },
],
falla: { t: 'un eje balanceado que igual vibra', x: 'Un rotor largo se balanceó sobre cuchillas: no rueda hacia ningún lado. A 3000 rpm, sin embargo, sacude sus dos rodamientos, que se mueven en direcciones opuestas.', q: '¿Qué le ocurre?', l: ['Está desbalanceado estáticamente', 'Tiene desbalance dinámico: las masas se compensan, pero en planos distintos', 'Los rodamientos son pequeños', 'El motor tiene poco par'], ok: 1, si: 'El centro de masa está en el eje, pero el eje de giro no es un eje principal. Hay que balancear en dos planos.', no: ['Las cuchillas demuestran que el centro de masa está centrado.', '', 'Serían víctimas, no causa.', 'La vibración a la frecuencia de giro no depende del par.'] },
preg: [
{ q: '¿Qué punto de un cuerpo lanzado al aire sigue una parábola?', o: ['El extremo más pesado', 'El centro de masa', 'El centro geométrico', 'Ninguno'], ok: 1, si: 'Porque $\\sum\\mathbf F=m\\mathbf a_G$ y la única fuerza es el peso.', no: 'La ecuación de la fuerza total solo habla de un punto.' },
{ q: 'Una escalera resbala apoyada en pared y piso. ¿Dónde está su centro instantáneo?', o: ['En su centro', 'En el punto de contacto con el piso', 'Donde se cruzan las perpendiculares a las velocidades de sus extremos', 'No tiene'], ok: 2, si: 'Un extremo se mueve vertical y el otro horizontal: las perpendiculares se cruzan en la esquina opuesta del rectángulo.', no: 'El centro instantáneo está en la perpendicular a la velocidad de cada punto.' },
{ q: 'Conoces la altura de caída y quieres la velocidad final. ¿Qué método es más directo?', o: ['Newton–Euler', 'Energía', 'Impulso', 'Coriolis'], ok: 1, si: 'Relaciona posición con velocidad sin pasar por el tiempo.', no: 'No piden tiempos ni fuerzas.' },
],
explica: { q: 'Explica cómo se describe el movimiento de un objeto que vuela dando vueltas y por qué un robot alto se vuelca al frenar.', claves: ['Se separa en mover el centro de masa y girar alrededor de él.', 'El centro de masa se mueve como si toda la masa estuviera ahí.', 'Al frenar, la inercia empuja a la altura del centro de masa y el piso frena abajo.', 'Esa pareja de fuerzas lo hace girar; con el centro de masa más bajo, menos.'] },
uso: R`
- **Límites de aceleración de robots móviles** por vuelco y por patinaje.
- **Brazos:** Coriolis y centrífuga se cancelan en el control.
- **Balanceo de rotores** en uno o dos planos.
- **Drones:** Newton–Euler con seis grados de libertad.`,
ref: [['hibbelerdin', 'Cinemática y cinética plana y espacial de cuerpos rígidos'], ['beer', 'Momentos de inercia de masa']],
};
