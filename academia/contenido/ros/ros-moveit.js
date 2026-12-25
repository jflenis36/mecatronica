import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
"Alcánzame ese vaso." Tu cerebro resuelve en medio segundo: dónde está, cómo llegar sin tumbar la botella, qué postura usar, a qué velocidad. No sientes el esfuerzo porque lleva décadas entrenado.

MoveIt 2 reúne esas piezas para un brazo: cinemática inversa, obstáculos, planificador, tiempos. No las inventa: **son las lecciones que ya estudiaste**, puestas a trabajar juntas.`,
teoria: R`
## La tubería
1. **Escena de planificación:** el robot (URDF) más los obstáculos conocidos y percibidos.
2. **Meta:** pose de la mano, ángulos, o restricciones ("mantén el vaso vertical").
3. **Inversa:** KDL (numérica), TRAC-IK, o analítica con IKFast.
4. **Planificador:** OMPL (RRT-Connect, PRM…), Pilz (PTP, LIN, CIRC), CHOMP, STOMP.
5. **Parametrización temporal:** TOTG o Ruckig asignan velocidad y aceleración al camino.
6. **Ejecución** por ros2_control, vigilada.

## El SRDF: lo que URDF no dice
Grupos (¦brazo¦, ¦pinza¦), posturas con nombre (¦casa¦), y pares de eslabones que **no** hace falta comprobar porque siempre o nunca se tocan. Un asistente lo genera.

## ¿Qué planificador?
|**Pilz LIN / PTP**|movimientos industriales predecibles y repetibles|
|**RRT-Connect**|dos árboles que se buscan; rápido; camino distinto cada vez|
|**RRT*, BIT***|si hay tiempo para mejorar el camino|
|**STOMP / CHOMP**|suavizar, mantener orientación|
!ojo RRT da resultados distintos en cada corrida, a veces con rodeos absurdos. En producción: planes **guardados**, Pilz, o plan aleatorio con límite de longitud y revisión.

## Colisiones: el costo real
90 % del tiempo de planificar se va en "¿choca esta postura?". Primero cajas envolventes, luego formas simples, al final mallas. Regla: formas de colisión simples con 1–2 cm de margen.
**Comprobar el trayecto,** no solo los puntos: si el paso entre comprobaciones es $\delta$, algo más delgado que
$$ s=\delta\,L_{max} $$ # L_max: distancia del eje a la punta. Un paso de 0,05 rad con 0,8 m son 4 cm.
puede colarse entre dos.

## Tomar un objeto
Aproximación (10 cm antes, en línea recta) → agarrar → **pegar** el objeto al robot en la escena → levantar → llevar → soltar → despegar.
Olvidar "pegar" es el error clásico: el planificador cree que la mano va vacía y golpea con la pieza.
**MoveIt Task Constructor** encadena esas etapas y busca combinaciones que funcionen **juntas**: un agarre excelente puede impedir la colocación.

## Tiempo real
**MoveIt Servo:** velocidades de la mano a 100 Hz o más, con freno ante singularidad y colisión. Para teleoperar o seguir visualmente.

## Ejemplo mínimo
:::python
brazo.set_start_state_to_current_state()
brazo.set_goal_state(pose_stamped_msg=meta, pose_link="pinza")
plan = brazo.plan()
if plan:
    robot.execute(plan.trajectory, controllers=[])
:::
Comprueba siempre el resultado. "No hay plan" es una respuesta legítima.`,
form: [[R`s=\delta\,L_{max}`, 'Hueco entre comprobaciones'], [R`P=1-(1-p)^n`, 'Éxito con n intentos'], [R`T\ge\max(\Delta q_i/v_i)`, 'Duración mínima']],
ejemplo: { t: '¿Por qué tarda tanto en planificar?', d: { n: 6, L: 0.8, dl: 0.05, dq: 2.4, tm: 1.8, tp: 0.12, ar: 900, p: 0.7, v: 1.57, d5: 2 }, c: ({ n, L, dl, dq, tm, tp, ar, p, v, d5 }) => { const k = Math.ceil(dq / dl); return { s: dl * L * 100, k, tt: k * tm, tt2: k * tp, A: (ar * tm) / 1000, B: (ar * tp) / 1000, p3: 100 * (1 - (1 - p) ** 3), d5n: d5 / 100 / L, k2: Math.ceil(dq / (d5 / 100 / L)), T: dq / v, nps: 0.3 / 0.005, len: 8.1, r: 8.1 / 3 }; }, x: R`
**Brazo** de {{n}} ejes y {{L}} m de alcance. Comprobar una postura: {{tm}} ms con las mallas del CAD; {{tp}} ms con cápsulas y cajas.
**Una búsqueda típica** hace unas {{ar}} comprobaciones:
- con mallas: {{A:1}} s; con formas simples: {{B:2}} s. **Quince veces**, sin cambiar de algoritmo.
**¿Y la resolución?** Paso de {{dl}} rad: la punta avanza {{s:0}} cm entre comprobaciones. Un cable o un borde de lámina de 2 cm **puede quedar en medio**.
Para no saltarse nada de {{d5}} cm: $\delta=0{,}02/0{,}8={{d5n:3}}$ rad. Un giro de {{dq}} rad pasa de {{k}} a {{k2}} comprobaciones. Con formas simples es asumible; con mallas, no.
**Éxito.** Si cada intento de RRT-Connect lo logra el 70 % de las veces en el tiempo dado, tres intentos: {{p3:1}} %.
**Calidad.** De los tres planes, uno recorre 3,0 rad y otro {{len}} rad: {{r:1}} veces más. Se planifica varias veces y se queda **el más corto**.
**Duración mínima** por el eje que más gira: $2{,}4/1{,}57={{T:2}}$ s.
**Interpretación.** Antes de cambiar de planificador, simplifica la geometría. Es aburrido y es lo que más rinde.` },
lab: ['rutas', { a: 'rrt', d: true, inf: 0, n: 500, s: 4, v: 12 }, ['Repite RRT con varias semillas: mira cuánto cambia el camino.', 'Compara con RRT* y el mismo número de muestras.', 'Engorda los obstáculos: ¿cuándo deja de haber plan?']],
ej: [
{ n: 1, g: (r) => ({ d: r.e(1, 10), L: r.e(4, 15) / 10, p: r.e(40, 90, 5), n: r.e(2, 5) }), x: d => `Un planificador comprueba choques cada ${f(d.d / 100, 2)} rad en un brazo de ${f(d.L, 1)} m. ¿Qué grosor de obstáculo podría pasar inadvertido? Si cada intento tiene ${d.p} % de éxito, ¿qué probabilidad dan ${d.n} intentos?`, p: [['s', 'Grosor', 'cm'], ['q', 'Éxito', '%']], s: ({ d, L, p, n }) => ({ s: d * L, q: 100 * (1 - (1 - p / 100) ** n) }), h: ['$s=\\delta L$.', '$1-(1-p)^n$.'], y: R`{{s:2}} cm; {{q:2}} %.`, m: [[({ p, n }) => ({ q: 100 * (p / 100) ** n }), 'Basta con que **uno** acierte.']] },
{ n: 2, g: (r) => ({ a: r.e(10, 170, 10), b: r.e(10, 170, 10), c: r.e(10, 170, 10), u: r.e(60, 240, 30), v: r.e(60, 240, 30), w: r.e(60, 360, 30) }), x: 'Un plan pide giros de {{a}}°, {{b}}° y {{c}}° con límites de {{u}}, {{v}} y {{w}} °/s. Ignorando la aceleración, ¿cuál es la duración mínima sincronizada? ¿A qué velocidad irá el **tercer** eje?', p: [['T', 'Duración', 's'], ['q', 'Eje 3', '°/s']], s: ({ a, b, c, u, v, w }) => { const T = Math.max(a / u, b / v, c / w); return { T, q: c / T }; }, h: ['El eje más lento manda.'], y: R`{{T:3}} s; {{q:1}} °/s.`, m: [[({ a, b, c, u, v, w }) => ({ T: a / u + b / v + c / w }), 'Se mueven a la vez, no uno tras otro.']] },
{ n: 3, g: (r) => ({ n: r.e(3, 30), m: r.e(3, 30), t: r.e(5, 40, 5) / 100, e: r.e(100, 2000, 100), g: r.e(3, 12), c: r.e(20, 90, 5) }), x: d => `a) Un robot de ${d.n} formas de colisión en una escena con ${d.m} objetos: ¿cuántos pares robot–objeto se comprueban en cada postura? b) A ${f(d.t, 2)} µs por par y ${d.e} posturas, ¿cuántos ms toma? c) Se prueban ${d.g} agarres candidatos; cada uno permite colocar la pieza el ${d.c} % de las veces: ¿qué probabilidad hay de que al menos uno sirva?`, p: [['P', 'Pares', '', 0.001], ['T', 'Tiempo', 'ms'], ['q', 'Alguno sirve', '%', 0.005]], s: ({ n, m, t, e, g, c }) => ({ P: n * m, T: (n * m * t * e) / 1000, q: 100 * (1 - (1 - c / 100) ** g) }), h: ['Todos contra todos: $n\\times m$.'], y: R`{{P}} pares; {{T:2}} ms; {{q:2}} %.`, m: [[({ n, m, t, e }) => ({ P: n + m, T: ((n + m) * t * e) / 1000 }), 'Cada forma del robot contra **cada** objeto: se multiplica.']] },
],
falla: { t: 'un brazo que esquiva todo… menos con la pieza', x: 'Un brazo toma una barra de 40 cm y, al girar, la golpea contra un poste que el planificador conocía perfectamente. Sin barra, nunca choca.', q: '¿Qué faltó?', l: ['Un planificador mejor', 'Pegar la barra al robot en la escena de planificación tras agarrarla', 'Más velocidad', 'Un poste más corto'], ok: 1, si: 'Para el planificador, la mano iba vacía. Al soltarla hay que despegarla.', no: ['Cualquiera habría fallado igual.', '', 'No.', 'Esconde el problema.'] },
preg: [
{ q: 'Para que un robot de producción haga siempre exactamente el mismo movimiento conviene…', o: ['RRT', 'Pilz (LIN, PTP) o planes guardados', 'subir la velocidad', 'PRM'], ok: 1, si: 'Determinista y predecible para quien está cerca.', no: '¿Qué hace RRT si lo ejecutas dos veces?' },
{ q: 'La mayor parte del tiempo de planificación se va en…', o: ['la inversa', 'comprobar colisiones', 'dibujar', 'enviar mensajes'], ok: 1, si: 'Por eso la geometría simple rinde tanto.', no: '¿Qué se repite miles de veces?' },
{ q: 'Que MoveIt responda "sin plan"…', o: ['es siempre un error de programa', 'es un resultado válido que hay que manejar', 'no ocurre', 'significa que hay choque'], ok: 1, si: 'Otra postura, otro agarre, mover la base, o pedir ayuda.', no: '¿Siempre existe un camino?' },
],
explica: { q: 'Explica todo lo que hay que resolver para "alcánzame ese vaso".', claves: ['Saber dónde está el vaso.', 'Encontrar una postura que llegue.', 'Un camino que no golpee nada, contando el vaso.', 'Darle tiempos suaves y vigilar mientras se mueve.'] },
uso: R`
- **Pick and place, atornillado, soldadura.**
- **Manipuladores móviles.**
- **Teleoperación** con Servo.
- **Tu proyecto de brazo robótico.**`,
ref: [['moveit', 'Planificación, escena y Task Constructor'], ['lavalle', 'Planificación por muestreo'], ['lynch', 'Planificación de movimiento']],
};
