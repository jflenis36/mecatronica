import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
En una cocina profesional nadie grita órdenes al oído de una persona concreta. Se deja la comanda en la **barra**: quien cocina la toma, quien sirve recoge el plato. Si cambian de cocinero, la barra sigue igual.

ROS 2 es esa barra para los programas de un robot. Cada programa publica lo que sabe y escucha lo que necesita, sin saber quién está al otro lado.`,
teoria: R`
## Las palabras
|**Nodo**|un proceso con una responsabilidad: leer el LiDAR, mover motores|
|**Tópico**|un canal con nombre y tipo: ¦/scan¦, ¦/cmd_vel¦|
|**Mensaje**|los datos, con estructura fija: ¦sensor_msgs/LaserScan¦|
|**Publicador / suscriptor**|quien deja y quien recoge. Muchos a muchos|
|**Parámetro**|un ajuste que se cambia sin recompilar|
ROS 2 no es un sistema operativo: son bibliotecas y herramientas sobre Linux. Usa versiones de **soporte largo**: Jazzy (2024–2029) y Lyrical (2026–2031).

## Un nodo completo
:::python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import LaserScan
from geometry_msgs.msg import Twist

class Freno(Node):
    def __init__(self):
        super().__init__("freno")
        self.dmin = self.declare_parameter("distancia_min", 0.5).value
        self.pub = self.create_publisher(Twist, "cmd_vel", 10)
        self.create_subscription(LaserScan, "scan", self.al_llegar, 10)

    def al_llegar(self, m):
        cerca = min(r for r in m.ranges if m.range_min < r < m.range_max)
        orden = Twist()
        orden.linear.x = 0.3 if cerca > self.dmin else 0.0
        self.pub.publish(orden)

rclpy.init()
rclpy.spin(Freno())
:::
Hay un error a propósito: si ningún rayo es válido, ¦min()¦ falla. ¿Qué debería hacer el robot en ese caso?

## Quién ejecuta qué
¦spin¦ entrega el control a un **ejecutor**, que llama a tus funciones una por una. Una función lenta **bloquea** a las demás. Solución: hacerla corta, o usar varios hilos y **grupos de retrollamada**.

## Calidad de servicio (QoS)
| Ajuste | Opciones | Para |
|-|-|-|
| Fiabilidad | reliable / best effort | órdenes / sensores rápidos |
| Durabilidad | volatile / transient local | datos en curso / mapa: el que llega tarde lo recibe |
| Historia | keep last N | casi siempre N pequeño |
!ojo Publicador *best effort* y suscriptor *reliable* **no se conectan**, y no hay error visible. Es el tropiezo más común de todos.

## Mirar por dentro
:::bash
ros2 node list
ros2 topic list -t
ros2 topic hz /scan          # frecuencia real
ros2 topic info /scan -v     # quién publica, quién escucha y con qué QoS
ros2 topic echo /cmd_vel --once
ros2 bag record /scan /tf    # grabar para repetir mañana
:::

## Buen diseño
Un nodo, una tarea. Nombres relativos, para poder ponerlos en un espacio (¦/robot1/scan¦). Mensajes estándar siempre que existan. Sello de tiempo del momento de la **medida**.`,
form: [[R`BW=f\times\text{tamaño}`, 'Ancho de banda de un tópico'], [R`U=\sum f_iC_i<1`, 'Ocupación de un ejecutor'], [R`t_{total}=\sum t_i+\text{espera}`, 'Latencia de la cadena']],
ejemplo: { t: '¿Aguanta la red y el ejecutor?', d: { w: 640, h: 480, fc: 30, n: 720, fl: 10, fi: 200, ci: 0.2, cl: 12, cc: 25, red: 54, k: 10 }, c: ({ w, h, fc, n, fl, fi, ci, cl, cc, red, k }) => { const im = (w * h * 3) / 1e6, bi = im * fc * 8, bl = (n * 8 * fl * 8) / 1e6, bm = (320 * fi * 8) / 1e6, u = (fi * ci + fl * cl + fc * cc) / 1000, u2 = (fi * ci + fl * cl) / 1000; return { im, bi, bl, bm, t: bi + bl + bm, p: (100 * bi) / (bi + bl + bm), bc: bi / k, tc: bi / k + bl + bm, ui: (fi * ci) / 10, ul: (fl * cl) / 10, uc: (fc * cc) / 10, u: 100 * u, u2: 100 * u2, es: cc + cl, pi: 1000 / fi, per: Math.floor((cc + cl) / (1000 / fi)) }; }, x: R`
**Sistema.** Cámara {{w}}×{{h}} a {{fc}} Hz; LiDAR de {{n}} puntos (distancia e intensidad) a {{fl}} Hz; IMU a {{fi}} Hz.
**Ancho de banda:**
| Tópico | Mb/s |
|-|-|
| Imagen | {{bi:0}} |
| LiDAR | {{bl:2}} |
| IMU | {{bm:2}} |
El {{p:1}} % es la imagen. Por un WiFi real de unos {{red}} Mb/s **no pasa**. Comprimida {{k}} veces: {{tc:0}} Mb/s. Cabe, pero se come casi la mitad de un canal que otros comparten y que se debilita con la distancia. Conclusión: la imagen se **procesa en el robot** y se envía solo el resultado.
**Un nodo que escucha todo** en un solo hilo. Tiempos por mensaje: IMU {{ci}} ms, LiDAR {{cl}} ms, imagen {{cc}} ms.
Ocupación: {{ui:0}} + {{ul:0}} + {{uc:0}} = {{u:0}} %. Parece que alcanza…
**Pero** mientras procesa una imagen y un barrido seguidos ({{es:0}} ms), llegan {{per}} mensajes de IMU. Con historia de 5, **se pierden**.
**Arreglo.** Separar la visión en otro nodo (otro proceso): el resto queda en {{u2:0}} % y ninguna espera supera {{cl}} ms.
**Interpretación.** El promedio engaña. Lo que rompe un robot es la **peor espera**.` },
lab: ['rosgrafo', { fc: 30, tp: 45, fl: 10, tn: 15, q: 5, rel: 'bes', per: 5, jit: 5, plazo: 150 }, ['Sube el tiempo de percepción por encima del periodo de la cámara: ¿qué hace la cola?', 'Compara una cola de 1 con una de 20: ¿cuál da datos más viejos?', 'Cambia a reliable con 30 % de pérdidas y mira la latencia.']],
ej: [
{ n: 1, g: (r) => ({ n: r.de([360, 720, 1080, 1440]), b: r.de([4, 8]), f: r.e(5, 40, 5) }), x: 'Un LiDAR publica {{n}} puntos de {{b}} bytes a {{f}} Hz. ¿Cuántos Mb/s ocupa? ¿Cuántos MB se graban por minuto?', p: [['m', 'Tasa', 'Mb/s'], ['g2', 'Por minuto', 'MB']], s: ({ n, b, f }) => ({ m: (n * b * f * 8) / 1e6, g2: (n * b * f * 60) / 1e6 }), h: ['Bytes × frecuencia × 8.'], y: R`{{m:3}} Mb/s; {{g2:2}} MB.`, m: [[({ n, b, f }) => ({ m: (n * b * f) / 1e6 }), 'Mb son megabits: falta multiplicar por 8.']] },
{ n: 2, g: (r) => ({ a: r.de([50, 100, 200]), x: r.e(1, 10) / 10, b: r.e(5, 20, 5), y: r.e(5, 30), c: r.e(1, 10), z: r.e(10, 60, 5) }), x: d => `Un nodo de un solo hilo atiende: ${d.a} Hz × ${f(d.x, 1)} ms; ${d.b} Hz × ${d.y} ms; ${d.c} Hz × ${d.z} ms. ¿Qué ocupación tiene? ¿Alcanza a atender todo en promedio? ¿Cuál es la peor espera para el mensaje rápido?`, p: [['u', 'Ocupación', '%'], ['q', '¿Alcanza?', '', [['s', 'Sí'], ['n', 'No']]], ['w', 'Peor espera', 'ms']], s: ({ a, x, b, y, c, z }) => { const u = (a * x + b * y + c * z) / 10; return { u, q: u < 100 ? 's' : 'n', w: y + z }; }, h: ['$\\sum f_iC_i$.', 'Peor caso: los otros dos llegaron justo antes.'], y: R`{{u:1}} %; hasta {{w}} ms.`, m: [[({ y, z }) => ({ w: Math.max(y, z) }), 'Pueden haber llegado los dos seguidos.']] },
{ n: 3, g: (r) => ({ f: r.de([10, 15, 20, 30]), t: r.e(20, 120, 5), q: r.de([1, 2, 5, 10]), b: r.e(5, 30, 5), c: r.e(1, 20) }), x: 'Una cámara a {{f}} Hz alimenta un nodo que tarda {{t}} ms por imagen, con cola de {{q}}. Luego un controlador espera hasta su próximo ciclo (periodo {{b}} ms) y actúa en {{c}} ms. ¿Se satura el nodo de visión? ¿Cuál es la peor latencia de la imagen a la acción si la cola está llena?', p: [['s2', '¿Se satura?', '', [['s', 'Sí'], ['n', 'No']]], ['L', 'Peor latencia', 'ms']], s: ({ f, t, q, b, c }) => ({ s2: t > 1000 / f ? 's' : 'n', L: q * t + t + b + c }), h: ['Compara $t$ con $1000/f$.', 'Espera la cola entera y luego su propio turno.'], y: R`{{L}} ms.`, m: [[({ t, b, c }) => ({ L: t + b + c }), 'Falta esperar a los que están antes en la cola.']] },
],
falla: { t: 'un nodo que no recibe nada y nadie se queja', x: 'El controlador del LiDAR publica bien (¦ros2 topic hz¦ marca 10 Hz). Tu nodo está suscrito al mismo tópico, con el mismo tipo, y la función nunca se ejecuta. No hay errores.', q: '¿Qué se revisa primero?', l: ['Reinstalar ROS', 'La QoS: el sensor publica en best effort y tu suscriptor pide reliable', 'La batería', 'El color del cable'], ok: 1, si: '¦ros2 topic info -v¦ lo muestra. Usa el perfil de sensores en la suscripción.', no: ['No cambia nada.', '', 'Los datos se están publicando.', 'No.'] },
preg: [
{ q: 'Un publicador necesita saber…', o: ['quién escucha', 'solo el nombre y tipo del tópico', 'la IP de todos', 'cuántos nodos hay'], ok: 1, si: 'Por eso las piezas se cambian sin tocar el resto.', no: 'Piensa en la barra de la cocina.' },
{ q: 'Para el mapa, que se publica una vez, conviene durabilidad…', o: ['volatile', 'transient local', 'best effort', 'cualquiera'], ok: 1, si: 'Quien se conecte después también lo recibe.', no: '¿Y si el nodo arranca tarde?' },
{ q: 'Una retrollamada que tarda 2 segundos en un solo hilo…', o: ['no afecta', 'detiene todas las demás', 'se cancela', 'va a otro núcleo'], ok: 1, si: 'El ejecutor atiende de a una.', no: '¿Quién llama a tus funciones?' },
],
explica: { q: 'Explica con la barra de la cocina qué son nodos y tópicos y por qué conviene esa forma de trabajar.', claves: ['Cada quien hace una sola tarea.', 'Se comunican dejando cosas en un lugar con nombre.', 'No necesitan conocerse.', 'Puedes cambiar a una persona sin reorganizar la cocina.'] },
uso: R`
- **Robots móviles y brazos.**
- **Grabar y repetir** datos para depurar.
- **Cambiar un sensor real por uno simulado** sin tocar el resto.
- **Trabajo en equipo:** cada quien su nodo.`,
ref: [['ros2', 'Nodos, tópicos y calidad de servicio'], ['siciliano', 'Arquitecturas de programación de robots']],
};
