import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Dos personas hablan por radio en una tormenta. "¿Me copias?" "…pite, no te…" Hablar es fácil; hablar cuando los mensajes se pierden, llegan tarde, llegan dos veces o en desorden es un oficio.

En cuanto tu robot tiene dos procesadores, un teléfono que lo controla o un compañero, entras en ese oficio.`,
teoria: R`
## Las falacias de la red
La red **no** es fiable, **no** tiene latencia cero, **no** tiene ancho de banda infinito, y **no** es segura. Todo programa que las suponga funcionará en tu escritorio y fallará en la feria.

## Protocolos
| | Entrega | Uso |
|-|-|-|
| UDP | puede perder, desordenar, duplicar | video, sensores, control |
| TCP | en orden y completo, **esperando** | archivos, configuración |
| MQTT | por un intermediario, con niveles 0/1/2 | telemetría, domótica |
| WebSocket | flujo en el navegador | paneles web |
**TCP no sirve para controlar:** si se pierde un paquete, detiene todo hasta recuperar un dato que ya es viejo.

## DDS, por debajo de ROS 2
Descubre a los demás solo, sin servidor central, y aplica la QoS que pediste. Se elige con ¦RMW_IMPLEMENTATION¦ (Fast DDS, Cyclone DDS, Zenoh). El descubrimiento usa *multicast*, que muchas redes WiFi maltratan: ahí **Zenoh** o un servidor de descubrimiento ayudan.
¦ROS_DOMAIN_ID¦: un número por equipo, para que los robots de dos mesas no se mezclen.

## Latencia: de qué se compone
$$ t=\underbrace{\frac{L}{B}}_{\text{transmitir}}+\underbrace{\frac{d}{c}}_{\text{propagar}}+t_{colas}+t_{proceso} $$ # Las colas mandan: cuando la ocupación ρ se acerca a 1, crecen como 1/(1−ρ).
$$ t_{cola}\approx\frac{\rho}{1-\rho}\,t_{serv} $$ # Modelo M/M/1. Al 50 %: 1 servicio de espera. Al 90 %: 9.
Informa **percentiles** (p99), no promedios.

## Consistencia
Sin conexión, elige: responder con datos quizá viejos, o no responder (teorema CAP). Un robot casi siempre elige **actuar de forma segura con lo que sabe**.
**Orden:** los relojes de dos máquinas nunca coinciden del todo. Números de secuencia para detectar pérdidas; sellos de tiempo para fusionar.

## Vigilar que el otro vive
**Latido** (*heartbeat*): cada $T$, un aviso. Se declara muerto tras $k$ latidos sin llegar.
$$ t_{det}=k\,T,\qquad P_{falsa}=p^k $$ # Con pérdidas p. k chico: rápido y nervioso. k grande: tranquilo y tarde.
Y la acción al perderlo debe vivir **en el lado del motor**: el que controla ya no está para decirlo.

## Seguridad informática
Por defecto, cualquiera en tu red puede publicar en ¦/cmd_vel¦. SROS2 cifra y autentica. Mínimo: red separada para los robots, y nunca un puerto abierto a internet.

## Micro-ROS
Un cliente ligero en el microcontrolador habla con un **agente** en el computador: el ESP32 aparece como un nodo más.`,
form: [[R`t=\frac LB+\frac dc+t_{colas}+t_{proc}`, 'Latencia'], [R`t_{cola}=\frac{\rho}{1-\rho}t_s`, 'Espera en cola M/M/1'], [R`t_{det}=kT`, 'Detección por latido'], [R`P_{falsa}=p^k`, 'Falsa alarma']],
ejemplo: { t: 'Diseñar el latido de un robot teleoperado', d: { v: 0.8, a: 1.6, p: 0.1, T: 50, k: 4, L: 1500, B: 20, km: 800, d: 0.6 }, c: ({ v, a, p, T, k, L, B, km, d }) => { const td = (k * T) / 1000, fa = p ** k, r = 1000 / T; return { td: td * 1000, x: v * td, fr: (v * v) / 2 / a, tot: v * td + (v * v) / 2 / a, fa, ch: (fa * r * 3600), k5: p ** 6, c5: p ** 6 * r * 3600, t5: 6 * T, x5: (v * 6 * T) / 1000 + (v * v) / 2 / a, tx: (L * 8) / B / 1000, pr: (km * 1000) / 2e8 * 1000, q5: 1, q9: 9, tt: (L * 8) / B / 1000, qw: 9 * ((L * 8) / B / 1000) }; }, x: R`
**Situación.** Robot a {{v}} m/s que frena a {{a}} m/s². Se manda un latido cada {{T}} ms por WiFi con {{p}} de pérdidas. Zona libre por delante: {{d}} m.
**Con {{k}} latidos perdidos** se declara muerto:
- Detección: {{td:0}} ms → recorre {{x:2}} m.
- Frenado: $v^2/2a={{fr:2}}$ m.
- **Total: {{tot:2}} m.** Cabe en {{d}} m. ✓
**Falsas alarmas.** $0{,}1^4={{fa:5}}$ por latido; a 20 por segundo, {{ch:1}} por hora. Un robot que se detiene siete veces por hora sin motivo es insoportable.
**Con 6 latidos:** $0{,}1^6$ → {{c5:2}} por hora: una cada 14 h. Pero el recorrido sube a {{x5:2}} m: **ya casi no queda margen**.
**Salidas:** latidos cada 25 ms con 8 de tolerancia (igual tiempo, muchísimas menos falsas alarmas), bajar la velocidad, o mejorar la red. ¿Cuál harías primero?
**La latencia.** Un paquete de {{L}} bytes a {{B}} Mb/s: {{tx:2}} ms. Propagarse {{km}} km por fibra: {{pr:0}} ms. Con la red al 90 %, la **cola** agrega {{qw:1}} ms: más que todo lo anterior.
**Interpretación.** El tiempo de detección es una decisión de **seguridad**, no de programación.` },
lab: ['rosgrafo', { fc: 30, tp: 25, fl: 10, tn: 10, q: 5, rel: 'bes', per: 20, jit: 30, plazo: 100 }, ['Compara best effort y reliable con 20 % de pérdidas.', 'Sube la fluctuación de la red: ¿qué percentil se dispara?', 'Lleva la ocupación cerca del 100 % y mira la cola.']],
ej: [
{ n: 1, g: (r) => ({ L: r.e(1, 100, 3), B: r.de([1, 5, 10, 50, 100]), d: r.e(100, 9000, 100) }), x: 'Se envían {{L}} kB por un enlace de {{B}} Mb/s a {{d}} km de fibra (2·10⁸ m/s). ¿Tiempo de transmisión y de propagación?', p: [['t', 'Transmitir', 'ms'], ['q', 'Propagar', 'ms']], s: ({ L, B, d }) => ({ t: (L * 8) / B, q: d / 200 }), h: ['Bits entre bits por segundo.'], y: R`{{t:2}} ms y {{q:1}} ms.`, m: [[({ L, B }) => ({ t: L / B }), '1 byte son 8 bits.']] },
{ n: 2, g: (r) => ({ T: r.de([20, 50, 100, 200]), k: r.e(2, 6), p: r.e(1, 20), v: r.e(3, 20) / 10 }), x: d => `Un latido cada ${d.T} ms con ${d.p} % de pérdidas independientes; se declara muerto tras ${d.k} seguidos. ¿Tiempo de detección? ¿Cuántos cm recorre el robot a ${f(d.v, 1)} m/s antes de reaccionar? ¿Cuántas falsas alarmas por día hay, aproximadamente ($p^k$ por latido)?`, p: [['t', 'Detección', 'ms'], ['x', 'Recorrido', 'cm'], ['n', 'Falsas por día', '', 0.03]], piso: { n: 0.0001 }, s: ({ T, k, p, v }) => ({ t: k * T, x: (v * k * T) / 10, n: ((p / 100) ** k * 86400 * 1000) / T }), h: ['Latidos por día: 86 400 000/T.'], y: R`{{t}} ms; {{x:1}} cm; {{n:3}} por día.`, m: [[({ T, p }) => ({ n: ((p / 100) * 86400 * 1000) / T }), 'Esa es la cantidad de latidos perdidos: hacen falta $k$ **seguidos**.']] },
{ n: 3, g: (r) => ({ r: r.e(50, 95, 5), s: r.e(1, 20), n: r.e(2, 6), a: r.e(5, 30) }), x: 'Un nodo tarda {{s}} ms por mensaje y está ocupado al {{r}} % con llegadas aleatorias. ¿Espera media en cola (M/M/1) y tiempo total en el nodo? Una cadena de {{n}} nodos iguales, más {{a}} ms de red: ¿latencia media total?', p: [['w', 'Espera', 'ms'], ['t', 'En el nodo', 'ms'], ['L', 'Cadena', 'ms']], s: ({ r, s, n, a }) => { const q = r / 100, w = (q / (1 - q)) * s; return { w, t: w + s, L: n * (w + s) + a }; }, h: ['$\\tfrac{\\rho}{1-\\rho}t_s$, y luego su propio servicio.'], y: R`{{w:1}}; {{t:1}}; {{L:1}} ms.`, m: [[({ r, s }) => ({ w: (r / 100) * s }), 'Cerca de la saturación, la espera se dispara: divide entre $1-\\rho$.']] },
],
falla: { t: 'un robot que sigue avanzando sin nadie al mando', x: 'El operador cierra su portátil. El robot sigue a 0,5 m/s hasta chocar. El controlador de motores conserva la última orden recibida.', q: '¿Dónde debe ir la protección?', l: ['En el portátil', 'En el controlador de motores: si no llega una orden reciente, frena', 'En la nube', 'En el mando'], ok: 1, si: 'Un plazo de 200 ms en el microcontrolador. La regla: silencio significa **parar**.', no: ['Es justo lo que desapareció.', '', 'Aún más lejos.', 'También se perdió.'] },
preg: [
{ q: 'Para enviar órdenes de velocidad a 50 Hz conviene…', o: ['TCP', 'UDP o best effort con historia de 1', 'correo', 'reliable con cola larga'], ok: 1, si: 'Una orden vieja no sirve: que se pierda.', no: '¿Te interesa la orden de hace 300 ms?' },
{ q: 'Al pasar la ocupación de 50 % a 90 %, la espera en cola…', o: ['casi se duplica', 'crece unas 9 veces', 'no cambia', 'baja'], ok: 1, si: 'De 1 a 9 servicios.', no: 'Calcula ρ/(1−ρ).' },
{ q: 'Para que dos equipos en la misma red no se mezclen…', o: ['se turnan', 'usan ROS_DOMAIN_ID distintos', 'apagan el WiFi', 'cambian de mensaje'], ok: 1, si: 'Y para algo serio, redes separadas.', no: '¿Qué separa los grupos en DDS?' },
],
explica: { q: 'Explica con la radio en la tormenta qué debe suponer un programa que habla con otra máquina.', claves: ['El mensaje puede no llegar.', 'O llegar tarde, repetido o desordenado.', 'Hay que decidir cuánto esperar.', 'Y qué hacer cuando solo hay silencio.'] },
uso: R`
- **Teleoperación.**
- **Flotas de robots.**
- **Fábricas:** celdas que intercambian estado.
- **Tu ESP32 con micro-ROS.**`,
ref: [['ros2', 'Middleware, dominios y seguridad'], ['buttazzo', 'Comunicación en tiempo real']],
};
