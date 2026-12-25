const R = String.raw;
export default {
idea: R`
Veinte personas en una sala a oscuras, un solo micrófono. Regla: si dos empiezan a la vez, cada una dice su número de prioridad cifra por cifra, y quien escuche una cifra más importante que la suya, **calla al instante**. El que gana ni se entera de que hubo disputa: su mensaje sale intacto.

Así conversan los computadores de un auto, desde los frenos hasta el espejo.`,
teoria: R`
## Dos cables que se restan
CAN-H y CAN-L trenzados, 120 Ω en **cada extremo** (60 Ω medidos con todo apagado: la primera prueba de diagnóstico).
|Recesivo (1)|los dos a 2,5 V; diferencia 0|
|Dominante (0)|3,5 V y 1,5 V; diferencia 2 V|
Un 0 siempre **vence** a un 1, como en un drenador abierto.

## Arbitraje sin pérdida
Todos transmiten su identificador y leen el bus a la vez. Quien envía 1 y lee 0 perdió: se retira y reintenta. Resultado: **menor identificador = mayor prioridad**, y no se desperdicia tiempo.
!uso El identificador nombra el **mensaje** ("velocidad de rueda"), no al nodo. Asígnalos por plazo.

## La trama
| Campo | Bits |
|-|-|
| Inicio | 1 |
| Identificador + RTR | 12 (o 32 extendido) |
| Control (con longitud) | 6 |
| Datos | 0–64 |
| CRC + delimitador | 16 |
| ACK | 2 |
| Fin | 7 (+ 3 entre tramas) |
**Relleno:** tras cinco bits iguales se inserta uno contrario, para que los relojes sigan sincronizados. En el peor caso, con $s$ bytes:
$$ n=8s+47+\left\lfloor\frac{34+8s-1}{4}\right\rfloor $$ # Identificador de 11 bits, incluido el espacio entre tramas. Con 8 bytes: 135 bits.

## Velocidad contra distancia
El arbitraje exige que el bit dominante de un extremo llegue al otro y regrese **dentro del mismo bit**:
$$ t_{bit}>2\,(L/v+t_{nodo}) $$ # v ≈ 0,2 m/ns. Regla: 1 Mb/s hasta 40 m; 500 kb/s, 100 m; 125 kb/s, 500 m.

## Carga del bus y peor respuesta
$$ U=\sum_i\frac{C_i}{T_i},\qquad R_i=B+C_i+\sum_{j\in hp(i)}\left\lceil\frac{R_i-C_i+\tau}{T_j}\right\rceil C_j $$ # Espera a la trama más larga ya en curso (B) y a todas las más prioritarias. Se resuelve iterando.
Regla de diseño: carga por debajo de 50–60 %.

## Errores: el bus se cura solo
Cinco mecanismos detectan fallos (bit, relleno, CRC, forma, ACK). Quien lo nota aborta la trama y se repite. Cada nodo lleva contadores: con 128 errores pasa a **pasivo**; con 256 se **desconecta** (bus-off). Un nodo averiado no tumba a los demás.

## CAN FD y protocolos encima
FD sube la velocidad **después** del arbitraje (hasta 5–8 Mb/s) y lleva 64 bytes. CAN no dice qué significan los datos: para eso están CANopen (máquinas, servos), J1939 (camiones), o un documento propio, con cada señal, escala y unidad.
!ojo Si solo hay un nodo en el bus, nadie da ACK y reintenta para siempre: parece averiado y no lo está.`,
form: [[R`n=8s+47+\lfloor(33+8s)/4\rfloor`, 'Bits en el peor caso'], [R`U=\sum C_i/T_i`, 'Carga del bus'], [R`t_{bit}>2(L/v+t_n)`, 'Límite de longitud']],
ejemplo: { t: 'Cuatro motores y una IMU en un solo bus', d: { b: 500, n: 4, f: 500, fi: 200 }, c: ({ b, n, f, fi }) => { const C = 135 / b, m = n * f * 2 * C / 1000, im = fi * 2 * C / 1000; return { C: C * 1000, cm: 100 * m, ci: 100 * im, U: 100 * (m + im), U1: 50 * (m + im), Uf: 100 * (n * f + n * f / n + fi) * C / 1000 / 2, R: 10 * C, g: (m + im) }; }, x: R`
**Datos.** Bus a {{b}} kb/s. {{n}} motores: cada uno recibe una orden y responde su estado a {{f}} Hz, con 8 bytes. Una IMU envía 2 tramas a {{fi}} Hz.
**Incógnita.** ¿Cabe?

**Una trama.** 135 bits en el peor caso: {{C:0}} µs.
**Motores.** $4\times500\times2\times0{,}27$ ms/s = {{cm:0}} %.
**IMU.** {{ci:0}} %.
**Total.** {{U:0}} %: **no cabe**. El bus se satura y los mensajes de menor prioridad no salen nunca.
**Opción 1.** 1 Mb/s (con menos de 40 m): {{U1:0}} %. Todavía por encima del 60 % recomendable.
**Opción 2.** Además, juntar las cuatro consignas de 16 bits en **una** trama de difusión: 1 + 4 tramas por ciclo en vez de 8: {{Uf:0}} %. Bien.
**Ventaja extra.** Los cuatro motores reciben la orden en el mismo instante.
**Interpretación.** Empaquetar bien los datos rindió tanto como duplicar la velocidad, y no costó nada.` },
lab: ['buses', { b: 'can', d: 77, dir: 60, v: '1000000', par: false, modo: '0', ack: true, C: 100, Rp: 4.7 }, ['Busca un dato con muchos bits iguales y cuenta los de relleno.', 'Cambia el identificador: ¿cuál ganaría entre 60 y 20?', 'Compara la duración de la trama con la de I²C para el mismo dato.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(1, 127), b: r.e(1, 127), c: r.e(1, 127) }), x: 'Tres nodos empiezan a transmitir a la vez los identificadores {{a}}, {{b}} y {{c}}. ¿Cuál gana y cuál sale en segundo lugar?', p: [['g', 'Gana', '', 0.0001], ['s', 'Segundo', '', 0.0001]], s: ({ a, b, c }) => { const q = [a, b, c].sort((x, y) => x - y); return { g: q[0], s: q[1] }; }, h: ['El 0 es dominante.'], y: R`Primero {{g}}, después {{s}}.`, m: [[({ a, b, c }) => ({ g: Math.max(a, b, c) }), 'Al revés: número menor, prioridad mayor.']] },
{ n: 2, g: (r) => ({ s: r.e(1, 8), b: r.de([125, 250, 500, 1000]), f: r.e(50, 500, 50), n: r.e(1, 8) }), x: 'Se envían {{n}} mensajes distintos de {{s}} bytes a {{f}} Hz por un bus de {{b}} kb/s. ¿Cuántos bits tiene cada trama en el peor caso, cuánto dura y qué carga produce?', p: [['q', 'Bits', '', 0.001], ['t', 'Duración', 'µs'], ['U', 'Carga', '%']], s: ({ s, b, f, n }) => { const q = 8 * s + 47 + Math.floor((33 + 8 * s) / 4); return { q, t: (q * 1000) / b, U: (100 * n * f * q) / (b * 1000) }; }, h: ['$8s+47+\\lfloor(33+8s)/4\\rfloor$.'], y: R`{{q}} bits, {{t:0}} µs, {{U:1}} %. Por encima de 60 %, rediseña; por encima de 100 %, es imposible.`, m: [[({ s, b, f, n }) => ({ U: (100 * n * f * 8 * s) / (b * 1000) }), 'Contaste solo los datos: la envoltura pesa tanto como ellos.']] },
{ n: 3, g: (r) => ({ b: r.de([125, 250, 500, 1000]), t: r.e(100, 250, 25) }), x: 'El bit debe durar al menos el doble del viaje más el retardo de los nodos ({{t}} ns por sentido). La señal viaja a 0,2 m/ns y solo se puede usar el 75 % del bit (punto de muestreo). ¿Qué longitud admite un bus de {{b}} kb/s?', p: [['L', '$L$', 'm']], s: ({ b, t }) => ({ L: 0.2 * ((0.75 * 1e6) / b / 2 - t) }), h: ['Tiempo útil: $0{,}75\\times10^6/b$ ns.', '$L=v(t_{útil}/2-t_{nodo})$.'], y: R`{{L:0}} m. Es física: el arbitraje exige que todos se oigan dentro de un bit.`, m: [[({ b, t }) => ({ L: 0.2 * ((0.75 * 1e6) / b - t) }), 'La señal debe ir **y** volver.']] },
],
falla: { t: 'un bus que falla al agregar un nodo', x: 'Un bus de 3 nodos funcionaba. Agregan un cuarto con su propia resistencia de 120 Ω y aparecen errores intermitentes. Medida entre H y L con todo apagado: 40 Ω.', q: '¿Qué hacer?', l: ['Bajar la velocidad', 'Quitar la terminación del nodo que no está en un extremo', 'Agregar otra resistencia', 'Cambiar el identificador'], ok: 1, si: '40 Ω son tres de 120 en paralelo. Deben medirse 60 Ω: solo dos, en los extremos.', no: ['Tapa el síntoma.', '', 'Daría 30 Ω.', 'No afecta lo eléctrico.'] },
preg: [
{ q: 'Un solo nodo conectado transmite y reporta errores sin parar. ¿Por qué?', o: ['Está dañado', 'Nadie le da el ACK', 'Falta el CRC', 'Va muy rápido'], ok: 1, si: 'Conecta un segundo nodo activo.', no: '¿Quién pone el bit de confirmación?' },
{ q: '¿Qué pasa con el mensaje que pierde el arbitraje?', o: ['Se pierde', 'Se reintenta solo cuando el bus queda libre', 'Destruye al otro', 'Va al CRC'], ok: 1, si: 'Lo hace el controlador, sin intervención del programa.', no: 'El ganador ni lo nota; ¿y el perdedor?' },
{ q: 'El relleno de bits existe para…', o: ['cifrar', 'garantizar flancos que resincronicen los relojes', 'alargar la trama', 'la prioridad'], ok: 1, si: 'Sin flancos, los relojes se separan.', no: 'CAN tampoco lleva hilo de reloj.' },
],
explica: { q: 'Explica cómo se ponen de acuerdo veinte aparatos para usar un solo cable sin que nadie dirija y sin perder mensajes.', claves: ['Todos escuchan mientras hablan.', 'Un tipo de bit tapa al otro.', 'Al decir su número, quien oye uno más importante se calla.', 'El que gana no tiene que repetir nada y los demás reintentan.'] },
uso: R`
- **Autos, camiones y tractores.**
- **Robots:** servos con reducción integrada.
- **Drones** con DroneCAN.
- **Ascensores y equipos médicos.**`,
ref: [['can', 'Especificación del protocolo, tramas y arbitraje'], ['koopman', 'Redes en sistemas embebidos']],
};
