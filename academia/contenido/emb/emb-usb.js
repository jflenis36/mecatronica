import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Conectas un teclado y funciona: sin instalar, sin velocidad que elegir, sin preguntar. Detrás hubo una **entrevista**: ¿quién eres?, ¿qué sabes hacer?, ¿cuánta corriente necesitas? El teclado contestó con documentos en regla y recibió un número de asiento.

USB es complejo para que conectar sea simple. Para usarlo bien basta con entender la entrevista y los cuatro tipos de conversación.`,
teoria: R`
## Un anfitrión manda
El computador (**host**) pregunta; los dispositivos solo responden. Un aparato nunca habla por iniciativa propia: el "aviso" del ratón es en realidad un sondeo cada pocos milisegundos.
| Velocidad | Señal | Uso |
|-|-|-|
| Low | 1,5 Mb/s | teclados |
| Full | 12 Mb/s | casi todos los micros |
| High | 480 Mb/s | cámaras, discos |
| Super | 5 Gb/s y más | video, SSD |
D+ y D− son un par diferencial de 90 Ω. La resistencia de 1,5 kΩ en D+ o en D− le dice al host que llegó alguien y a qué velocidad.

## La enumeración
1. El host detecta la conexión y reinicia el puerto.
2. Pide el descriptor de dispositivo (**VID** y **PID**).
3. Asigna una dirección (1 a 127).
4. Lee configuración, interfaces y **endpoints**.
5. Carga el controlador y activa la configuración.
Si falla, el sistema dice "dispositivo desconocido": casi siempre cable de solo carga, reloj impreciso (se exige ±0,25 % en Full Speed) o descriptores mal escritos.

## Cuatro formas de conversar
| Transferencia | Garantía | Ejemplo |
|-|-|-|
| Control | entrega | configurar |
| Interrupción | latencia máxima | teclado, mando |
| Bulk | entrega, sin plazo | archivos, consola serie |
| Isócrona | ancho de banda, **sin** reintentos | audio, video |
El tiempo se reparte en tramas de 1 ms (Full) o microtramas de 125 µs (High).
$$ r_{int}=\frac{\text{bytes por paquete}}{\text{intervalo}} $$ # Un endpoint de interrupción de 64 B cada 1 ms da 64 kB/s y 1 ms de latencia máxima.
En Full Speed, bulk alcanza en la práctica cerca de 1 MB/s: 19 paquetes de 64 B por trama en teoría.

## Clases: no escribir controladores
|CDC|puerto serie virtual|
|HID|teclado, mando, dispositivos propios de baja tasa|
|MSC|disco|
|UVC / UAC|cámara y audio|
|DFU|actualizar firmware|
Si eliges una clase estándar funciona en cualquier sistema sin instalar nada.
!uso En CDC los "baudios" se ignoran: no hay UART detrás. Y los bytes viajan en paquetes: un mensaje puede llegar **partido** en dos lecturas. Usa tramas igual.

## Alimentación
5 V ± 5–10 %. Hasta 100 mA sin permiso y 500 mA con él (USB 2.0); 900 mA en 3.0. En USB-C, dos resistencias de 5,1 kΩ en CC1 y CC2 piden 5 V hasta 3 A.
**Power Delivery** negocia 9, 15 o 20 V y hasta 100 W (240 W en la versión extendida). Un chip negociador lo resuelve sin programar.
!ojo Olvidar las dos resistencias CC es la razón de que tantas placas funcionen con cable A–C y no con cable C–C.

## Latencia real en robótica
Un adaptador USB–serie puede guardar datos 16 ms antes de enviarlos: letal para un lazo cerrado. Se puede bajar a 1 ms en su configuración. Para tiempo real se prefieren CAN, EtherCAT o SPI.`,
form: [[R`r=\dfrac{\text{bytes}}{\text{intervalo}}`, 'Tasa por interrupción'], [R`P=V\,I`, 'Potencia negociada'], [R`\Delta V=I\,R_{cable}`, 'Caída en el cable']],
ejemplo: { t: 'Alimentar un robot pequeño desde USB-C', d: { P: 45, ef: 92, Vb: 20, R: 0.15, L: 5 }, c: ({ P, ef, Vb, R, L }) => { const I = P / Vb, i5 = P / 5; return { I, dv: I * R, pl: I * I * R, i5, dv5: i5 * R, pu: (P * ef) / 100, i5o: ((P - I * I * R) * ef) / 100 / 5, t: 15 }; }, x: R`
**Problema.** Un robot de escritorio necesita {{P}} W: computador y cuatro motores. ¿Se puede con un cargador USB-C?
**A 5 V.** Harían falta {{i5:0}} A: el estándar da 3 A como máximo ({{t}} W). Y en un cable con {{R}} Ω de ida y vuelta caerían {{dv5:2}} V. No.
**A 20 V con Power Delivery.** $I={{P}}/{{Vb}}={{I:2}}$ A. Caída: {{dv:2}} V. Pérdida en el cable: {{pl:2}} W. Perfecto.
**Dentro del robot.** Un convertidor reductor de {{ef}} % baja a 5 V: entrega {{i5o:1}} A para la electrónica.
**Arranque de motores.** Un pico por encima de lo negociado hace que el cargador corte. Se limita la corriente en el driver y se agrega un banco de capacitores **después** de un limitador de encendido, porque USB no admite más de 10 µF directos en VBUS al conectar.
**Si el cargador solo da 5 V.** El robot debe detectarlo y negarse a mover los motores.
**Interpretación.** Subir el voltaje para transportar potencia es la misma idea de las líneas de alta tensión, en un cable de un metro.` },
lab: ['buses', { b: 'uart', d: 77, dir: 60, v: '115200', par: false, modo: '0', ack: true, C: 100, Rp: 4.7 }, ['Este es el puerto serie que USB CDC **imita**. Mide cuánto tarda un byte a 115 200.', 'Compara: un paquete USB lleva 64 bytes en menos de 60 µs.', 'Cambia los baudios. ¿Por qué en un CDC nativo ese número no importa?']],
ej: [
{ n: 1, g: (r) => ({ P: r.e(10, 100, 5), V: r.de([5, 9, 15, 20]), R: r.e(0.05, 0.3, 0.05) }), x: d => `Un equipo consume ${d.P} W por un cable USB-C de ${f(d.R)} Ω (ida y vuelta) a ${d.V} V nominales. ¿Qué corriente circula, aproximadamente $P/V$? ¿Cuántos vatios se pierden en el cable?`, p: [['I', '$I$', 'A'], ['p', 'Pérdida', 'W']], s: ({ P, V, R }) => ({ I: P / V, p: (P / V) ** 2 * R }), h: ['$I=P/V$; $P_p=I^2R$.'], y: R`{{I:2}} A y {{p:2}} W. Más de 5 A no lo admite ningún cable USB.`, m: [[({ P, V, R }) => ({ p: (P / V) * R }), 'Eso es la caída en voltios; la potencia lleva I².']] },
{ n: 2, g: (r) => ({ b: r.de([8, 16, 32, 64]), i: r.de([1, 2, 4, 8, 10]), n: r.e(6, 30, 2) }), x: 'Un mando HID envía paquetes de {{b}} bytes cada {{i}} ms. ¿Cuántos kB/s puede transmitir? Si su estado completo mide {{n}} bytes, ¿cuántas veces por segundo llega completo?', p: [['r', 'Tasa', 'kB/s'], ['f', 'Estados', '1/s']], s: ({ b, i, n }) => ({ r: b / i, f: 1000 / (i * Math.ceil(n / b)) }), h: ['Bytes por ms = kB/s.', 'Si no cabe en un paquete, usa varios.'], y: R`{{r:2}} kB/s; {{f:0}} estados por segundo.`, m: [[({ b, i, n }) => ({ f: (1000 * b) / i / n }), 'Cada estado ocupa un número entero de paquetes.']] },
{ n: 3, g: (r) => ({ w: r.de([640, 1280, 1920]), f: r.de([15, 30, 60]), b: r.de([12, 16]), c: r.e(10, 25, 5) }), x: d => `Una cámara de ${d.w}×${{ 640: 480, 1280: 720, 1920: 1080 }[d.w]} a ${d.f} imágenes/s usa ${d.b} bits por píxel. ¿Cuántos Mb/s genera sin comprimir? ¿Cabe en USB High Speed (280 Mb/s útiles)? ¿Y comprimida ${d.c}:1?`, p: [['m', 'Tasa', 'Mb/s'], ['s', '¿Cabe?', '', [['s', 'Sí'], ['n', 'No']]], ['k', 'Comprimida', 'Mb/s']], s: ({ w, f, b, c }) => { const m = (w * { 640: 480, 1280: 720, 1920: 1080 }[w] * f * b) / 1e6; return { m, s: m <= 280 ? 's' : 'n', k: m / c }; }, h: ['Píxeles × imágenes × bits.'], y: R`{{m:0}} Mb/s; comprimida, {{k:1}} Mb/s. Comprimir agrega decenas de milisegundos de retraso.`, m: [[(d, s) => ({ m: s.m / 8 }), 'Eso son megabytes por segundo.']] },
],
falla: { t: 'un puerto que pierde mensajes', x: 'Un programa lee del puerto USB-CDC líneas de texto con `read(64)` y las interpreta. Una de cada cien viene cortada: "x=12.3 y=4" y después "5.6".', q: '¿Cuál es el error?', l: ['El cable', 'Suponer que cada lectura trae un mensaje completo', 'Los baudios', 'El CRC de USB falla'], ok: 1, si: 'USB garantiza los bytes y su orden, no los límites. Hay que acumular y separar por fin de línea o por longitud.', no: ['Los datos llegan íntegros, solo repartidos.', '', 'En CDC nativo se ignoran.', 'Reintenta solo.'] },
preg: [
{ q: '¿Quién inicia una transferencia USB?', o: ['Quien tenga datos', 'Siempre el host', 'El dispositivo', 'El cable'], ok: 1, si: 'El dispositivo espera a que le pregunten.', no: 'En USB no hay "interrupciones" de verdad.' },
{ q: 'Para enviar video en vivo, donde un dato tarde no sirve, se usa…', o: ['control', 'bulk', 'isócrona', 'interrupción'], ok: 2, si: 'Reserva ancho de banda y no reintenta.', no: '¿De qué serviría repetir una imagen vieja?' },
{ q: 'Una placa funciona con cable A–C, pero no con C–C. Falta…', o: ['un controlador', 'las resistencias de 5,1 kΩ en CC', 'un capacitor', 'el VID'], ok: 1, si: 'Sin ellas el cargador C no entrega los 5 V.', no: '¿Cómo sabe un cargador C que hay algo conectado?' },
],
explica: { q: 'Explica qué ocurre en los primeros segundos al conectar un aparato USB, como si fuera una entrevista.', claves: ['El computador nota que llegó alguien.', 'Pregunta quién es y qué sabe hacer.', 'Le asigna un número y le concede cierta corriente.', 'A partir de ahí es el computador quien pregunta siempre.'] },
uso: R`
- **Programar y depurar** placas.
- **Cámaras y lidar** hacia el computador del robot.
- **Mandos** con HID, sin controladores.
- **Alimentación** negociada con Power Delivery.`,
ref: [['usb', 'Especificación USB 2.0'], ['espidf', 'Clases CDC y HID en dispositivos']],
};
