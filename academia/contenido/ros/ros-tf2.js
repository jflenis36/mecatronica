import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
"La taza está a medio metro, a la derecha." ¿De quién? ¿Tuyo, mío, de la mesa? Entre personas lo adivinamos. En un robot con cámara, brazo, ruedas y mapa, no aclararlo es la forma más rápida de estrellarse.

TF2 es el empleado que lleva la cuenta: sabe dónde está cada cosa **respecto a cada otra y en cada instante**, y responde cualquier combinación que le preguntes.`,
teoria: R`
## Un árbol de marcos
Cada nodo publica solo **su** relación (padre → hijo). TF2 compone el resto:
:::text
map → odom → base_link → laser
                       → brazo_base → ... → pinza → camara
:::
Es un **árbol**: cada marco tiene un solo padre. Si dos nodos publican el mismo hijo, la imagen parpadea entre dos verdades.

## Las tres transformaciones clave (REP 105)
|¦map → odom¦|la publica la **localización**. Puede **saltar** al corregir|
|¦odom → base_link¦|la publica la **odometría**. Continua y suave, pero deriva|
|¦base_link → sensor¦|fija: la geometría del robot|
¿Por qué tan raro? Para tener las dos cosas: un controlador que trabaja en ¦odom¦ nunca ve saltos, y un planificador en ¦map¦ no deriva.
$$ T_{map}^{odom}=T_{map}^{base}\left(T_{odom}^{base}\right)^{-1} $$ # Lo que calcula AMCL: la corrección, no la pose.
Ejes: $x$ adelante, $y$ izquierda, $z$ arriba. Metros y radianes. Cámaras: marco óptico con $z$ hacia adelante.

## El tiempo importa
TF2 guarda unos 10 s de historia e **interpola** (slerp en la rotación). Pregunta siempre por el instante de la **medida**:
:::python
from rclpy.duration import Duration
from rclpy.time import Time
try:
    t = self.buf.lookup_transform("map", msg.header.frame_id,
                                  Time.from_msg(msg.header.stamp),
                                  timeout=Duration(seconds=0.1))
except TransformException as e:
    self.get_logger().warn(str(e)); return
p = tf2_geometry_msgs.do_transform_point(punto, t)
:::
!ojo ¦lookup_transform("map", "camara")¦ lleva datos **de camara a map**: primero el destino, después el origen.
Pedir la última disponible (¦Time()¦) es cómodo e introduce error si el robot se mueve.

## Errores que verás
|*extrapolation into the future*|pides un instante que aún no llega: espera, o relojes desfasados|
|*extrapolation into the past*|el dato es más viejo que la memoria|
|*not part of the same tree*|falta un eslabón: nadie lo publica|
|El láser gira al revés|signo o ejes de una transformación fija|

## Varias máquinas
Los relojes deben coincidir: ¦chrony¦ (NTP) da 1–10 ms; PTP, microsegundos. Con 50 ms de desfase y 1 rad/s, 3° de error en todo.

## Herramientas
:::bash
ros2 run tf2_tools view_frames          # dibuja el árbol en un PDF
ros2 run tf2_ros tf2_echo map base_link
ros2 topic echo /tf_static --once
:::`,
form: [[R`T_a^c=T_a^bT_b^c`, 'Composición'], [R`T_{map}^{odom}=T_{map}^{base}(T_{odom}^{base})^{-1}`, 'Corrección de localización'], [R`\delta\theta=\omega\,\Delta t`, 'Error por relojes']],
ejemplo: { t: 'La taza que ve la cámara, en el mapa', d: { mx: 2, my: 1, mt: 90, ox: 3, oy: 0.5, ot: 20, lx: 0.2, ly: 0, lt: 0, px: 1.5, py: 0.4, w: 0.8, dt: 60 }, c: ({ mx, my, mt, ox, oy, ot, lx, ly, lt, px, py, w, dt }) => { const D = Math.PI / 180, c = (A, B) => [A[0] + B[0] * Math.cos(A[2]) - B[1] * Math.sin(A[2]), A[1] + B[0] * Math.sin(A[2]) + B[1] * Math.cos(A[2]), A[2] + B[2]], M = [mx, my, mt * D], O = [ox, oy, ot * D], L = [lx, ly, lt * D], mb = c(M, O), ml = c(mb, L), P = c(ml, [px, py, 0]), Pb = c(L, [px, py, 0]), vi = c([mb[0], mb[1], mb[2] - (w * dt) / 1000], Pb); return { bx: mb[0], by: mb[1], bt: mb[2] / D, lbx: ml[0], lby: ml[1], qx: Pb[0], qy: Pb[1], X: P[0], Y: P[1], er: (w * dt) / 1000 / D, ex: vi[0], ey: vi[1], e: 100 * Math.hypot(vi[0] - P[0], vi[1] - P[1]), R: Math.hypot(Pb[0], Pb[1]) }; }, x: R`
**Datos** (x, y en m y ángulo):
- ¦map → odom¦: ({{mx}}, {{my}}, {{mt}}°), de la localización.
- ¦odom → base¦: ({{ox}}, {{oy}}, {{ot}}°), de las ruedas.
- ¦base → camara¦: ({{lx}}, {{ly}}, {{lt}}°), fija.
- La cámara ve la taza en ({{px}}, {{py}}).
**En la base:** ({{qx:2}}, {{qy:2}}).
**¿Dónde está la base en el mapa?**
$x=2+3\cos90^\circ-0{,}5\operatorname{sen}90^\circ={{bx:2}}$, $y=1+3\operatorname{sen}90^\circ+0{,}5\cos90^\circ={{by:2}}$, ángulo {{bt:0}}°.
**La taza en el mapa:**
$$ X={{bx:2}}+{{qx:1}}\cos110^\circ-{{qy:1}}\operatorname{sen}110^\circ={{X:2}} $$
$$ Y={{by:2}}+{{qx:1}}\operatorname{sen}110^\circ+{{qy:1}}\cos110^\circ={{Y:2}} $$
**¿Y si se usa la transformación de {{dt}} ms antes?** El robot gira a {{w}} rad/s: {{er:1}}° de error. La taza aparece en ({{ex:2}}, {{ey:2}}): {{e:0}} cm corrida. Con la pinza, un fallo seguro.
**Interpretación.** La matemática es la misma de las matrices homogéneas. Lo que TF2 aporta es **disciplina**: quién publica qué, y de qué instante hablamos.` },
lab: ['rotacion', { m: 'rpy', a: 30, b: 40, g: 20, ex: 0, ey: 0, ez: 1, an: 120, int: 'slerp' }, ['Compara slerp y ángulos de Euler al interpolar entre dos orientaciones.', 'Ese slerp es lo que TF2 usa entre dos instantes.', 'Lleva b a 90°: ¿por qué TF2 no usa ángulos de Euler?']],
ej: [
{ n: 1, g: (r) => ({ x: r.e(-5, 5), y: r.e(-5, 5), t: r.e(-150, 180, 30), a: r.e(1, 6) / 2, b: r.e(-4, 4) / 2 }), x: d => `La base está en (${d.x}, ${d.y}) m del mapa, mirando a ${d.t}°. Un sensor ve un objeto en (${f(d.a, 1)}, ${f(d.b, 1)}) m de la base. ¿Dónde está en el mapa?`, p: [['X', '$x$', 'm'], ['Y', '$y$', 'm']], piso: { X: 0.02, Y: 0.02 }, s: ({ x, y, t, a, b }) => { const u = (t * Math.PI) / 180; return { X: x + a * Math.cos(u) - b * Math.sin(u), Y: y + a * Math.sin(u) + b * Math.cos(u) }; }, h: ['Rota y luego suma.'], y: R`({{X:2}}, {{Y:2}}) m.`, m: [[({ x, y, a, b }) => ({ X: x + a, Y: y + b }), 'Falta rotar por la orientación de la base.']] },
{ n: 2, g: (r) => ({ x: r.e(-5, 5), y: r.e(-5, 5), t: r.e(-150, 180, 30), a: r.e(1, 6), b: r.de([-3, -2, -1, 1, 2, 3]) }), x: 'La base está en ({{x}}, {{y}}) m del mapa con {{t}}°. Un punto del mapa está a ({{a}}, {{b}}) m de la base **en ejes del mapa**. ¿Dónde lo ve la base, en sus propios ejes?', p: [['X', 'Adelante', 'm'], ['Y', 'Izquierda', 'm']], piso: { X: 0.02, Y: 0.02 }, s: ({ t, a, b }) => { const u = (t * Math.PI) / 180; return { X: a * Math.cos(u) + b * Math.sin(u), Y: -a * Math.sin(u) + b * Math.cos(u) }; }, h: ['Inversa: $R^T(\\mathbf p-\\mathbf t)$, y la resta ya está hecha.'], y: R`({{X:2}}, {{Y:2}}) m.`, m: [[({ t, a, b }) => { const u = (t * Math.PI) / 180; return { X: a * Math.cos(u) - b * Math.sin(u), Y: a * Math.sin(u) + b * Math.cos(u) }; }, 'Usa la rotación **inversa**: del mapa a la base.']] },
{ n: 3, g: (r) => ({ mx: r.e(-5, 5), my: r.e(-5, 5), mt: r.e(-90, 90, 30), ox: r.e(1, 5), oy: r.e(-3, 3), ot: r.e(-90, 90, 30) }), x: 'La localización estima la base en ({{mx}}, {{my}}) m, {{mt}}° del mapa. La odometría dice ({{ox}}, {{oy}}) m, {{ot}}°. ¿Qué transformación map → odom debe publicarse?', p: [['x', '$x$', 'm'], ['y', '$y$', 'm'], ['t', 'Ángulo', '°', 0.001]], piso: { x: 0.02, y: 0.02, t: 0.5 }, s: ({ mx, my, mt, ox, oy, ot }) => { const u = ((mt - ot) * Math.PI) / 180; return { x: mx - (ox * Math.cos(u) - oy * Math.sin(u)), y: my - (ox * Math.sin(u) + oy * Math.cos(u)), t: mt - ot }; }, h: ['$T_{map}^{odom}=T_{map}^{base}(T_{odom}^{base})^{-1}$.', 'Ángulo: la resta. Luego $\\mathbf t=\\mathbf t_m-R(\\Delta)\\mathbf t_o$.'], y: R`({{x:2}}, {{y:2}}) m, {{t}}°.`, m: [[({ mx, my, ox, oy }) => ({ x: mx - ox, y: my - oy }), 'Las posiciones no se restan directamente si los ejes están girados.']] },
],
falla: { t: 'dos robots en uno', x: 'En RViz el robot salta 20 veces por segundo entre dos posiciones separadas 30 cm. Se acaba de agregar un filtro que fusiona ruedas e IMU.', q: '¿Cuál es la causa?', l: ['RViz está dañado', 'Dos nodos publican odom → base_link: el controlador de ruedas y el filtro', 'La IMU vibra', 'Falta memoria gráfica'], ok: 1, si: 'Un hijo, un padre, **un** publicador. Se desactiva la TF del controlador de ruedas.', no: ['Muestra lo que recibe.', '', 'Daría temblor pequeño, no dos posiciones fijas.', 'No.'] },
preg: [
{ q: 'La transformación que puede dar saltos es…', o: ['odom → base_link', 'map → odom', 'base_link → laser', 'ninguna'], ok: 1, si: 'Ahí vive la corrección.', no: '¿Quién corrige la deriva?' },
{ q: 'Para transformar un barrido se pide la TF del instante…', o: ['actual', 'en que se midió', 'en que arrancó', 'cualquiera'], ok: 1, si: 'El robot ya se movió desde entonces.', no: '¿Dónde estaba el sensor al medir?' },
{ q: 'Un marco en TF2 puede tener…', o: ['varios padres', 'un solo padre', 'ningún hijo', 'ciclos'], ok: 1, si: 'Es un árbol: un único camino entre dos marcos.', no: '¿Qué pasaría si hubiera dos caminos distintos?' },
],
explica: { q: 'Explica por qué "a medio metro a la derecha" no significa nada para un robot si no se dice algo más.', claves: ['Hay que decir respecto a quién.', 'Y en qué momento, porque el robot se mueve.', 'Cada pieza conoce solo a su vecina.', 'Encadenándolas se responde cualquier pregunta.'] },
uso: R`
- **Todo robot con ROS 2.**
- **Calibración mano–ojo:** su resultado se publica como TF fija.
- **Varios robots:** un árbol con espacios de nombres.
- **Grabaciones:** ¦/tf¦ y ¦/tf_static¦ siempre se graban.`,
ref: [['ros2', 'TF2 y convenciones de marcos'], ['craig', 'Transformaciones entre marcos']],
};
