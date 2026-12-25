import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un microcontrolador es un computador completo del tamaño de una uña: procesador, memoria y, lo que lo hace especial, **patas que tocan el mundo**. No tiene pantalla ni teclado; tiene un botón, un motor y un trabajo que hacer hasta que se acabe la batería.

En el libro encendiste un LED con ¦digitalWrite¦. Ahora verás qué ocurre debajo, y qué puede aguantar cada pata.`,
teoria: R`
## Periféricos: hardware que trabaja solo
Un micro no es solo CPU: temporizadores, ADC, puertos serie y DMA funcionan en paralelo. El buen firmware **les delega**. Todos se controlan escribiendo en direcciones de memoria (registros):
:::c
#define GPIOA_ODR  (*(volatile uint32_t *)0x40020014)
GPIOA_ODR |= (1u << 5);     // enciende PA5: lee, modifica, escribe
GPIOA->BSRR = (1u << 5);    // mejor: atómico, sin leer
:::

## Una pata por dentro
Salida **push-pull**: dos MOSFET, uno a la alimentación y otro a tierra. Salida **drenador abierto**: solo el de tierra; necesita resistencia externa y permite unir varias (I2C, líneas de alarma).
Entrada: un comparador con histéresis, con resistencia interna opcional de 30–50 kΩ hacia arriba o hacia abajo.
!ojo Una entrada al aire no lee cero: lee **ruido**. Siempre define su nivel.

## Límites que no se negocian
| Límite | Típico |
|-|-|
| Corriente por pata | 8–20 mA |
| Total del chip | 100–200 mA |
| Voltaje en la pata | $V_{DD}+0{,}3$ V |
| Corriente por el diodo de protección | ≤ 5 mA |
Umbrales CMOS: alto si $V>0{,}7V_{DD}$; bajo si $V<0{,}3V_{DD}$. Un sensor de 5 V no se conecta directo a un micro de 3,3 V: usa un divisor o un convertidor de nivel.
$$ R_{LED}=\frac{V_{DD}-V_F}{I},\qquad t_{subida}=2{,}2\,R_{pull}\,C $$ # La resistencia de pull-up débil hace lentos los flancos.

## Al encender
Arranque → configurar relojes → copiar ¦.data¦ de flash a RAM y poner ¦.bss¦ en cero → ¦main()¦. Durante milisegundos las patas están en **alta impedancia**: si una maneja un MOSFET, pon una resistencia de 10 kΩ a tierra o el motor dará un tirón cada vez que arranques.
Varias patas (de arranque, de programación) tienen un papel especial: revísalas antes de asignar.

## Elegir microcontrolador
| Familia | Punto fuerte |
|-|-|
| ATmega328 (8 bits, 16 MHz) | simple, 5 V, aprender |
| RP2040 / RP2350 | E/S programable, barato |
| STM32 (Cortex-M) | motores, periféricos finos |
| ESP32 | wifi y Bluetooth |
Pregunta: ¿qué periféricos simultáneos?, ¿cuánta memoria?, ¿consumo?, ¿existe dentro de cinco años? Deja 30–50 % libre.

## Consumo
$$ I_{medio}=\frac{I_{act}t_{act}+I_{dorm}t_{dorm}}{T},\qquad t_{vida}=\frac{C}{I_{medio}} $$ # Dormir casi siempre convierte horas de batería en años.
La potencia dinámica crece con $CV^2f$: bajar el reloj ayuda, pero terminar rápido y dormir ayuda más.

## Reiniciar por las buenas
**Brown-out:** detiene el chip si la alimentación baja demasiado. **Watchdog:** lo reinicia si el programa deja de dar señales de vida. Actívalos los dos.`,
form: [[R`R=(V_{DD}-V_F)/I`, 'Resistencia de un LED'], [R`I_m=\sum I_it_i/T`, 'Corriente media'], [R`t=2{,}2RC`, 'Flanco con pull-up']],
ejemplo: { t: 'Un sensor de suelo que dura años', d: { Ia: 80, ta: 2, Id: 12, T: 30, C: 2500, us: 0.8 }, c: ({ Ia, ta, Id, T, C, us }) => { const s = T * 60, m = (Ia * ta) / s + Id / 1000, q = (Ia * ta) / s; return { q, m, h: (C * us) / m, d: (C * us) / m / 24, y: (C * us) / m / 8760, dsv: ((C * us) / (q + 5)) / 24, k: (100 * q) / m }; }, x: R`
**Datos.** Cada {{T}} minutos despierta {{ta}} s con wifi ({{Ia}} mA) y luego duerme a {{Id}} µA. Batería de {{C}} mAh, 80 % utilizable.
**Incógnita.** Duración.

**Parte activa.** $\dfrac{80\times2}{1800}={{q:4}}$ mA en promedio.
**Parte dormida.** {{Id}} µA = 0,012 mA.
**Total.** {{m:4}} mA. El {{k:0}} % es del rato despierto.
$$ t=\frac{ {{C}}\times0{,}8}{ {{m:4}} }={{h:0}}\ \text{h}={{y:1}}\ \text{años} $$
**La trampa.** Si la tarjeta de desarrollo trae un regulador y un LED que gastan 5 mA siempre, durará {{dsv:0}} días. No es el micro: es lo de alrededor.
**Siguiente mejora.** Como domina lo activo, conviene transmitir menos veces: guardar 6 lecturas y enviarlas juntas.
**Interpretación.** Antes de optimizar se mide en qué se va la carga. Y a partir de unos años cuenta la autodescarga de la batería, que aquí se ignoró.` },
lab: ['cpu', { pr: 'mask', f: 4, bt: true }, ['El puerto de entrada es un número: cada pata es un bit. Mira qué hace el AND con 4.', 'Suelta el botón: ¿qué camino toma el salto?', 'Cambia al LED: XOR invierte un solo bit y deja quietos los demás.']],
ej: [
{ n: 1, g: (r) => ({ V: r.de([3.3, 5]), F: r.de([1.8, 2.0, 2.1]), I: r.e(2, 12) }), x: d => `Un LED rojo ($V_F=${f(d.F, 1)}$ V) se conecta a una pata de ${f(d.V, 1)} V para que pasen ${d.I} mA. ¿Qué resistencia? ¿Qué potencia disipa ella?`, p: [['R', '$R$', 'Ω'], ['P', '$P$', 'mW']], s: ({ V, F, I }) => ({ R: ((V - F) / I) * 1000, P: (V - F) * I }), h: ['La resistencia recibe $V-V_F$.'], y: R`{{R:0}} Ω; {{P:1}} mW.`, m: [[({ V, I }) => ({ R: (V / I) * 1000 }), 'Descuenta la caída del LED.']] },
{ n: 2, g: (r) => ({ a: r.e(20, 150, 10), t: r.e(0.5, 5, 0.5), s: r.de([5, 10, 20, 50, 100]), m: r.de([1, 5, 10, 30, 60]), C: r.e(1000, 3000, 250) }), x: d => `Un nodo consume ${d.a} mA durante ${f(d.t)} s cada ${d.m} min, y duerme a ${d.s} µA. Con ${d.C} mAh utilizables, ¿cuál es la corriente media y cuántos días dura?`, p: [['i', '$I_m$', 'mA'], ['d', 'Días', '']], s: ({ a, t, s, m, C }) => { const T = m * 60, i = (a * t + (s / 1000) * (T - t)) / T; return { i, d: C / i / 24 }; }, h: ['Promedia por tiempo.', 'mAh ÷ mA = horas.'], y: R`{{i:4}} mA; {{d:0}} días.`, m: [[({ a, s, C }) => ({ i: (a + s / 1000) / 2 }), 'Pondera por lo que dura cada estado.']] },
{ n: 3, g: (r) => ({ R: r.de([4.7, 10, 40, 100]), C: r.e(50, 1000, 50), f: r.e(1, 100) }), x: d => `Una entrada con pull-up de ${f(d.R, 1)} kΩ tiene ${d.C} pF de cable. ¿Cuánto tarda en subir (10–90 %)? Si el flanco no debe pasar de un décimo del periodo, ¿sirve para una señal de ${d.f} kHz?`, p: [['t', '$t_r$', 'µs'], ['s', '¿Sirve?', '', [['s', 'Sí'], ['n', 'No']]]], s: ({ R, C, f }) => { const t = (2.2 * R * C) / 1000; return { t, s: t <= 100 / f ? 's' : 'n', P: 100 / f }; }, h: ['$2{,}2RC$.', 'Un décimo del periodo en µs es $100/f_{kHz}$.'], y: R`{{t:2}} µs; el límite es {{P:2}} µs.`, m: [[({ R, C }) => ({ t: (R * C) / 1000 }), 'Eso es una constante de tiempo; del 10 al 90 % son 2,2.']] },
],
falla: { t: 'un motor que da un tirón al encender', x: 'Cada vez que se enciende un robot, sus ruedas giran un instante antes de quedar quietas. El código pone los pines en bajo en la primera línea de main.', q: '¿Qué falta?', l: ['Poner los pines en bajo dos veces', 'Resistencias a tierra en las compuertas: durante el arranque las patas flotan', 'Un micro más rápido', 'Un delay al inicio'], ok: 1, si: 'Antes de `main` pasan milisegundos sin control. El estado seguro lo da el **hardware**, no el programa.', no: ['La primera línea ya llega tarde.', '', 'Sigue habiendo arranque.', 'Lo alarga.'] },
preg: [
{ q: 'Una entrada digital sin conectar lee…', o: ['0', '1', 'valores al azar', 'el último valor'], ok: 2, si: 'Es una antena de altísima impedancia.', no: '¿Quién define su voltaje?' },
{ q: 'Para que varios chips compartan una línea de alarma se usan salidas…', o: ['push-pull', 'en drenador abierto con una resistencia', 'analógicas', 'PWM'], ok: 1, si: 'Cualquiera puede bajarla sin pelear con los demás.', no: '¿Qué pasa si uno pone 1 y otro 0 en push-pull?' },
{ q: 'La tarea del watchdog es…', o: ['medir la temperatura', 'reiniciar si el programa se cuelga', 'ahorrar energía', 'contar el tiempo'], ok: 1, si: 'Debe alimentarse solo si todo va bien de verdad.', no: '¿Quién vigila al programa?' },
],
explica: { q: 'Explica por qué un sensor que duerme casi siempre puede durar años con la misma batería que otro gasta en un día.', claves: ['Lo que cuenta es el consumo promedio.', 'Despierto gasta mucho, pero unos segundos.', 'Dormido gasta miles de veces menos.', 'También cuenta lo que gastan las piezas de alrededor.'] },
uso: R`
- **Robots:** periféricos de motor y encoder dedicados.
- **IoT:** sueño profundo y transmisión agrupada.
- **Tableros:** entradas optoaisladas de 24 V.
- **Prototipos:** revisar los pines de arranque antes de rutear.`,
ref: [['yiu', 'Periféricos, relojes y modos de bajo consumo'], ['espidf', 'GPIO y modos de sueño del ESP32'], ['makee', 'Montajes con microcontroladores']],
};
