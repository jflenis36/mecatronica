import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Tres formas de dictar un número por teléfono. **UART:** los dos acuerdan hablar a la misma velocidad y confían en sus relojes. **I2C:** una mesa redonda; el que dirige dice un nombre y solo ese contesta. **SPI:** el que dirige marca el compás con la mano y hablan los dos a la vez.

En el libro los usaste. Aquí aprendes a calcular si van a funcionar, y a reconocer en el osciloscopio por qué no.`,
teoria: R`
## UART: sin reloj compartido
Reposo en alto; un bit de **inicio** (bajo), 8 datos empezando por el menos significativo, y uno de **parada**: 10 bits por byte.
El receptor se sincroniza con el flanco de inicio y muestrea en el centro de cada bit. Al llegar al último ya acumuló el error de los dos relojes:
$$ 9{,}5\,\varepsilon<0{,}5\ \Rightarrow\ \varepsilon<5\,\% $$ # Límite ideal entre los dos extremos. En la práctica, menos de 2 % cada uno.
Capa física aparte: TTL (3,3 V, centímetros), RS-232 (±12 V), **RS-485** (diferencial, un kilómetro, muchos nodos): la industria.

## I2C: dos hilos, muchos dispositivos
SDA y SCL en **drenador abierto** con resistencias a la alimentación. Inicio → 7 bits de dirección + lectura/escritura → ACK → bytes con ACK → parada.
La subida la hace la resistencia cargando la capacidad del bus:
$$ t_r=0{,}847\,R_pC_b,\qquad R_{p,min}=\frac{V_{DD}-0{,}4}{3\ \text{mA}} $$ # Del 30 al 70 %. Límite: 1000 ns a 100 kHz, 300 ns a 400 kHz. Capacidad máxima, 400 pF.
Cada módulo comercial trae sus resistencias: al juntar seis quedan en paralelo y pueden ser demasiado fuertes.
**Clock stretching:** un esclavo lento sostiene SCL en bajo para pedir tiempo.
!ojo Bus colgado: si el micro se reinicia a media lectura, el esclavo puede quedarse sujetando SDA. Solución: enviar 9 pulsos de reloj y una parada al arrancar.

## SPI: rápido y sin ceremonia
SCLK, MOSI, MISO y un **CS** por dispositivo. En cada pulso sale un bit y entra otro: es un registro de desplazamiento repartido en dos chips.
| Modo | CPOL | CPHA | Muestrea en |
|-|-|-|-|
| 0 | 0 | 0 | flanco de subida |
| 1 | 0 | 1 | bajada |
| 2 | 1 | 0 | bajada |
| 3 | 1 | 1 | subida |
Modo equivocado = datos corridos un bit: el error más frecuente.

## Comparación
| | UART | I2C | SPI |
|-|-|-|-|
| Hilos | 2 | 2 | 3 + 1 por chip |
| Velocidad | 0,1–3 Mb/s | 0,1–1 Mb/s | 1–80 Mb/s |
| Nodos | 2 | decenas | pocos |
| Confirmación | no | ACK | no |
| Distancia | m (RS-485: km) | < 1 m | < 30 cm |

## Rendimiento útil
$$ \text{útil}=\text{velocidad}\times\frac{\text{bits de datos}}{\text{bits totales}} $$
Leer 6 bytes de una IMU por I2C: dirección, registro, dirección otra vez, 6 datos: 9 bytes × 9 bits + 3 = 84 bits. A 400 kHz, 0,21 ms.

## Armar un protocolo encima
UART solo entrega bytes. Hace falta una **trama**: inicio, longitud, tipo, datos y **CRC**. El receptor debe poder resincronizarse si pierde un byte. Un CRC-16 detecta todos los errores de ráfaga de hasta 16 bits; una suma simple no detecta ni un cambio de orden.`,
form: [[R`t_r=0{,}847R_pC_b`, 'Flanco de I2C'], [R`R_{p,min}=(V_{DD}-0{,}4)/3\text{ mA}`, 'Pull-up mínimo'], [R`|\varepsilon|<5\,\%`, 'Error total tolerable en UART'], [R`r=b/10`, 'Bytes por segundo en UART 8N1']],
ejemplo: { t: 'Seis sensores en un I2C de 400 kHz', d: { n: 6, Cs: 10, L: 60, cl: 1, Rm: 10, V: 3.3 }, c: ({ n, Cs, L, cl, Rm, V }) => { const Cb = n * Cs + 10 + L * cl, R = Rm / n, mx = 300 / (0.847 * Cb) * 1000, mn = (V - 0.4) / 3 * 1000; return { Cb, R, mx, mn, tr: 0.847 * R * Cb, I: (V - 0.4) / R, t10: 0.847 * 10 * Cb, bits: 84, T: (n * 84) / 400, hz: 1000 / ((n * 84) / 400) }; }, x: R`
**Datos.** {{n}} módulos de {{Cs}} pF cada uno, más el micro (10 pF) y {{L}} cm de cable a {{cl}} pF/cm. Alimentación de {{V}} V. Cada módulo trae resistencias de {{Rm}} kΩ.
**Incógnitas.** ¿Cumple el flanco? ¿Cuántas lecturas por segundo?

**Capacidad.** $C_b=60+10+60={{Cb:0}}$ pF.
**Ventana de resistencias.** Máxima por flanco: $\dfrac{300\text{ ns}}{0{,}847\,C_b}={{mx:0}}$ Ω. Mínima por corriente: {{mn:0}} Ω.
**La real.** Seis de {{Rm}} kΩ en paralelo: {{R:2}} kΩ. Está dentro: $t_r={{tr:0}}$ ns y {{I:1}} mA al bajar.
**Con un solo módulo** conservando el cable: 10 kΩ darían más de 800 ns. Por eso "con uno falla y con seis funciona", al revés de lo que se espera.
**Rendimiento.** 84 bits por sensor: los seis en {{T:2}} ms; como máximo {{hz:0}} rondas por segundo.
**Interpretación.** Para un control a 1 kHz no alcanza: SPI, o dos buses I2C. La velocidad del bus no es la velocidad de los datos.` },
lab: ['buses', { b: 'i2c', d: 77, dir: 60, v: '400000', par: false, modo: '0', ack: true, C: 200, Rp: 4.7 }, ['Baja la resistencia hasta cumplir 300 ns. ¿Qué precio tiene?', 'Quita el ACK: ¿en qué bit te enteras de que nadie contestó?', 'Pasa a SPI y cambia de modo: mira en qué flanco se lee cada bit.']],
ej: [
{ n: 1, g: (r) => ({ b: r.de([9600, 57600, 115200, 921600]), n: r.e(10, 200, 10), f: r.de([10, 50, 100]) }), x: 'Se envían tramas de {{n}} bytes, {{f}} veces por segundo, por UART 8N1 a {{b}} baudios. ¿Cuánto dura cada trama y qué porcentaje del canal se ocupa?', p: [['t', 'Trama', 'ms'], ['u', 'Ocupación', '%']], s: ({ b, n, f }) => ({ t: (n * 10000) / b, u: (100 * n * 10 * f) / b }), h: ['10 bits por byte.'], y: R`{{t:3}} ms y {{u:1}} %. Más de 100 % significa que no cabe.`, m: [[({ b, n }) => ({ t: (n * 8000) / b }), 'Cuenta los bits de inicio y parada.']] },
{ n: 2, g: (r) => ({ C: r.e(50, 400, 10), t: r.de([300, 1000]), V: r.de([3.3, 5]) }), x: d => `Un bus I²C a ${f(d.V, 1)} V tiene ${d.C} pF y exige un flanco menor de ${d.t} ns. ¿Cuál es la mayor resistencia admisible? ¿Y la menor (3 mA)?`, p: [['M', 'Máxima', 'kΩ'], ['m', 'Mínima', 'kΩ']], s: ({ C, t, V }) => ({ M: t / (0.847 * C), m: (V - 0.4) / 3 }), h: ['$R\\le t_r/(0{,}847C_b)$.', '$R\\ge(V-0{,}4)/3$ mA.'], y: R`Entre {{m:2}} y {{M:2}} kΩ. Si la mínima supera a la máxima, hay que bajar la capacidad o la velocidad.`, m: [[({ C, t }) => ({ M: t / (2.2 * C) }), '2,2 es para 10–90 %; I²C mide del 30 al 70 %.']] },
{ n: 3, g: (r) => ({ a: r.e(5, 40, 5) / 10, b: r.e(5, 40, 5) / 10, f: r.de([8, 16]), k: r.de([57600, 115200, 230400]) }), x: d => `a) Un transmisor va ${f(d.a)} % rápido y el receptor ${f(d.b)} % lento. ¿Qué error total hay? ¿Funciona (límite 5 %)? b) Un micro de ${d.f} MHz genera ${d.k} baudios con $f/(8\\,(N+1))$. ¿Qué $N$ entero usa y qué error comete?`, p: [['e', 'Error total', '%'], ['s', '¿Funciona?', '', [['s', 'Sí'], ['n', 'No']]], ['N', '$N$', '', 0.001], ['q', 'Error de baudios', '%', 0.05]], piso: { q: 0.05, N: 0.1 }, s: ({ a, b, f, k }) => { const N = Math.round((f * 1e6) / 8 / k) - 1, re = (f * 1e6) / 8 / (N + 1); return { e: a + b, s: a + b < 5 ? 's' : 'n', N, q: 100 * (re / k - 1) }; }, h: ['Los errores opuestos se suman.', '$N+1=\\text{redondeo}(f/8b)$. Error con signo.'], y: R`a) {{e:1}} %. b) $N={{N}}$, error {{q:1}} %. Por eso existen cristales de 11,0592 MHz.`, m: [[({ a, b }) => ({ e: Math.abs(a - b) }), 'Uno va rápido y el otro lento: se suman.']] },
],
falla: { t: 'una IMU que entrega el doble', x: 'Una IMU por SPI funciona con la biblioteca del fabricante. Al reescribir el driver, todos los registros leídos salen exactamente al doble (o corridos un bit): donde debería decir 0x71 dice 0xE2.', q: '¿Qué está mal?', l: ['La IMU está dañada', 'El modo SPI: se muestrea medio ciclo tarde o temprano', 'Falta la resistencia pull-up', 'La alimentación'], ok: 1, si: '0x71 × 2 = 0xE2: desplazado un bit a la izquierda. Compara CPOL y CPHA con la hoja de datos.', no: ['Con la otra biblioteca funciona.', '', 'SPI es push-pull.', 'Daría errores al azar.'] },
preg: [
{ q: '¿Qué bus eliges para una pantalla de 320×240 a color fluida?', o: ['UART', 'I2C', 'SPI o paralelo', 'Cualquiera'], ok: 2, si: '1,2 Mb por imagen: hacen falta decenas de Mb/s.', no: 'Calcula los bits por imagen y multiplícalos por 30.' },
{ q: 'Dos sensores I2C idénticos con la misma dirección fija…', o: ['funcionan', 'chocan: contestan los dos', 'se turnan', 'suman'], ok: 1, si: 'Usa un multiplexor de I2C, un pin de dirección o dos buses.', no: '¿Cómo sabría cada uno que le hablan a él?' },
{ q: 'Un CRC sirve para…', o: ['cifrar', 'detectar que la trama se dañó', 'comprimir', 'corregir siempre'], ok: 1, si: 'Si no coincide, se descarta la trama.', no: 'Es una huella de los datos.' },
],
explica: { q: 'Explica las tres formas de comunicarse con la llamada telefónica, la mesa redonda y el director de orquesta.', claves: ['UART: acuerdan la velocidad antes y cada uno usa su reloj.', 'I2C: se llama por nombre y solo contesta el nombrado.', 'SPI: uno marca el compás y los dos hablan a la vez.', 'Cada uno cambia hilos, velocidad y cantidad de participantes.'] },
uso: R`
- **UART:** GPS, lidar, consola.
- **I2C:** sensores lentos, EEPROM, pantallas pequeñas.
- **SPI:** IMU rápidas, memorias, radios.
- **RS-485:** servos en cadena y Modbus.`,
ref: [['i2c', 'Especificación del bus: tiempos y niveles eléctricos'], ['horowitz', 'Buses serie'], ['espidf', 'Controladores UART, I2C y SPI']],
};
