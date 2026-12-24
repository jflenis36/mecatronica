import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Esperas una visita. Puedes asomarte a la puerta cada minuto (y no hacer nada más), o seguir trabajando y confiar en el **timbre**. La interrupción es el timbre: el hardware avisa, el procesador deja lo que hacía, atiende y vuelve exactamente al mismo punto.

Es maravilloso, y es la fuente de los errores más difíciles de encontrar: los que ocurren una vez al día.`,
teoria: R`
## Qué pasa, paso a paso
1. Ocurre el evento y se levanta una **bandera**.
2. El controlador (NVIC en ARM) compara prioridades.
3. El procesador termina la instrucción, guarda sus registros en la pila y salta a la dirección del **vector**.
4. Corre tu rutina (**ISR**). Hay que bajar la bandera, o volverá a entrar para siempre.
5. Recupera los registros y sigue como si nada.
$$ L=\frac{12\text{–}20\ \text{ciclos}}{f}+t_{bloqueo} $$ # Latencia en Cortex-M: entrada fija más el tiempo que otro tuvo las interrupciones apagadas.

## La regla de oro
**Corta, sin esperas, sin sorpresas.** En una ISR no se imprime, no se usa ¦delay¦, no se pide memoria ni se espera otro evento. Toma el dato, déjalo en una cola, levanta una marca y sal.
:::c
static volatile uint32_t cuentas;
void EXTI0_IRQHandler(void) {
  EXTI->PR = 1u << 0;            // baja la bandera
  if (B_alto()) cuentas++; else cuentas--;
}
:::

## Carreras
El programa lee una variable de 64 bits en dos pasos; en medio entra la ISR y la cambia. Resultado: mitad vieja y mitad nueva. O bien: ¦n++¦ en los dos sitios y se pierde una cuenta.
**Remedio:** sección crítica lo más corta posible.
:::c
uint32_t pri = __get_PRIMASK();
__disable_irq();
int64_t copia = posicion;     // copia rápida
__set_PRIMASK(pri);           // restaura, no "habilita" a ciegas
usa(copia);                   // trabaja fuera
:::
Alternativas sin bloqueo: cola circular de un productor y un consumidor; variables del tamaño de palabra; leer dos veces y comparar.
!ojo ¦volatile¦ es necesario, pero **no** suficiente: no evita carreras.

## Prioridades
En ARM, número **menor** = prioridad mayor. Una más urgente puede interrumpir a otra (**anidamiento**). Reparte por plazo, no por "importancia": lo que se pierde en 5 µs va antes que lo que aguanta 10 ms.

## Presupuesto
$$ U_{ISR}=\sum_i f_i\,t_i $$ # Fracción de CPU consumida en interrupciones. Por encima del 50 % algo está mal repartido.
Si un evento ocurre más rápido que $1/t_{ISR}$, el programa principal deja de correr: **tormenta de interrupciones**. Un botón que rebota o un cable suelto puede provocarla.

## Sondeo, interrupción o DMA
|Sondeo|simple y predecible; bueno si el evento es muy frecuente o hay tiempo|
|Interrupción|eventos esporádicos y urgentes|
|DMA|bloques de datos: el hardware copia solo y avisa al final|
Recibir 1 MB/s por interrupción byte a byte son un millón de ISR por segundo. Con DMA y bloques de 512 bytes, 2000.

## Cómo medirlas
Sube una pata al entrar y bájala al salir: el osciloscopio muestra duración, frecuencia y **jitter**. Es la técnica más útil de todas.`,
form: [[R`U=\sum f_it_i`, 'CPU en interrupciones'], [R`f_{max}=1/t_{ISR}`, 'Tasa máxima absoluta'], [R`L=n_c/f+t_{bloqueo}`, 'Latencia']],
ejemplo: { t: 'Dos encoders por interrupción: ¿aguanta?', d: { N: 500, x: 4, rpm: 3000, t: 1.2, ma: 2, L: 0.5 }, c: ({ N, x, rpm, t, ma, L }) => { const fe = (N * x * rpm) / 60, u = ma * fe * t * 1e-6; return { fe: fe / 1000, Te: 1e6 / fe, u: u * 100, rm: (0.5 / (ma * t * 1e-6) * 60) / (N * x), ard: ma * fe * 4e-6 * 100, pe: 1e6 / fe - t - L }; }, x: R`
**Datos.** {{ma}} motores a {{rpm}} rpm, encoders de {{N}} pulsos leídos en cuadratura (×{{x}}). La ISR dura {{t}} µs.
**Incógnita.** Uso de CPU.

**Frecuencia de eventos.** $\dfrac{500\times4\times3000}{60}={{fe:0}}$ kHz por motor: uno cada {{Te:0}} µs.
**CPU.** $2\times10^5\times1{,}2\times10^{-6}={{u:0}}$ %.
**¿Y en un Arduino Uno**, donde la ISR toma unos 4 µs? {{ard:0}} %: casi no queda tiempo para el control, y si coinciden dos eventos con otra interrupción larga se pierden cuentas.
**Límite sano (50 %).** {{rm:0}} rpm.
**Mejor solución.** El **modo encoder** de los temporizadores: el hardware cuenta solo, con 0 % de CPU y sin pérdidas. El programa lee un registro cuando quiere.
**Interpretación.** Antes de optimizar una ISR conviene preguntar si debería existir. Muchos micros traen el periférico exacto para tu problema.` },
lab: ['encoder', { N: 40, rpm: 120, x: '4', Tm: 50, reb: 90 }, ['Cada flanco sería una interrupción. ¿Cuántas por segundo a 120 rpm?', 'Sube a 300 rpm y pasa de ×1 a ×4: la carga se multiplica.', 'Mira el rebote: ¿qué hace una ISR con flancos falsos?']],
ej: [
{ n: 1, g: (r) => ({ f: r.e(1, 100), t: r.e(0.5, 8, 0.5) }), x: d => `Una interrupción ocurre ${d.f} mil veces por segundo y dura ${f(d.t)} µs. ¿Qué porcentaje de CPU usa? ¿Cuál es la tasa máxima teórica?`, p: [['u', 'CPU', '%'], ['m', 'Máxima', 'kHz']], s: ({ f, t }) => ({ u: (f * t) / 10, m: 1000 / t }), h: ['$U=ft$.'], y: R`{{u:1}} % y {{m:0}} kHz. Si pasa de 100 %, el programa principal no corre nunca.`, m: [[({ f, t }) => ({ u: f * t }), 'Revisa las unidades: kHz × µs = 10⁻³.']] },
{ n: 2, g: (r) => ({ N: r.de([100, 256, 500, 1000, 2048]), t: r.e(1, 6), u: r.e(20, 50, 10) }), x: 'Un encoder de {{N}} pulsos por vuelta se lee en ×4 con una ISR de {{t}} µs. ¿Hasta qué rpm se mantiene por debajo del {{u}} % de CPU?', p: [['n', 'Velocidad', 'rpm']], s: ({ N, t, u }) => ({ n: ((u / 100 / (t * 1e-6)) * 60) / (4 * N) }), h: ['$f=4N\\,n/60$.', '$f\\,t\\le U$.'], y: R`{{n:0}} rpm.`, m: [[({ N, t, u }) => ({ n: ((u / 100 / (t * 1e-6)) * 60) / N }), 'En ×4 hay cuatro flancos por pulso.']] },
{ n: 3, g: (r) => ({ b: r.de([115200, 460800, 921600, 2000000]), t: r.e(1, 4), B: r.de([64, 128, 256, 512]) }), x: 'Por UART llegan datos continuos a {{b}} baudios (10 bits por byte). ¿Qué CPU gasta una ISR de {{t}} µs por byte? ¿Y con DMA, si cada bloque de {{B}} bytes cuesta 5 µs?', p: [['a', 'Por byte', '%'], ['d', 'Con DMA', '%']], piso: { d: 0.01 }, s: ({ b, t, B }) => ({ a: (b / 10) * t * 1e-4, d: (b / 10 / B) * 5 * 1e-4 }), h: ['Bytes por segundo: baudios/10.', 'Bloques por segundo: eso entre $B$.'], y: R`{{a:1}} % contra {{d:3}} %.`, m: [[({ b, t }) => ({ a: b * t * 1e-4 }), 'La interrupción es por byte, no por bit.']] },
],
falla: { t: 'una posición que salta sola', x: 'Un robot lee la posición (int64) que actualiza una ISR a 20 kHz. Una vez cada varias horas, la lectura salta en 4 294 967 296 y vuelve a la normalidad en el siguiente ciclo.', q: '¿Qué pasa?', l: ['El encoder pierde pulsos', 'La lectura de 64 bits se hace en dos partes y la ISR entró en medio de un acarreo', 'Hay un puntero perdido', 'La batería baja'], ok: 1, si: 'El salto es exactamente 2³²: la firma del problema. Copia dentro de una sección crítica de unos nanosegundos.', no: ['No volvería a la normalidad.', '', 'No daría siempre el mismo valor.', 'No produce potencias de 2.'] },
preg: [
{ q: 'La ISR no baja su bandera. ¿Qué ocurre?', o: ['Se ejecuta una vez', 'Entra una y otra vez y el programa principal no avanza', 'Nada', 'Se reinicia'], ok: 1, si: 'El hardware sigue pidiendo atención.', no: '¿Cómo sabe el hardware que ya la atendiste?' },
{ q: '¿Qué NO debe ir en una ISR?', o: ['Leer un registro', 'printf', 'Mover un dato a una cola', 'Bajar la bandera'], ok: 1, si: 'Tarda milisegundos y puede bloquear.', no: 'Busca la operación lenta.' },
{ q: 'Al salir de una sección crítica conviene…', o: ['habilitar siempre las interrupciones', 'restaurar el estado que había antes', 'reiniciar', 'no hacer nada'], ok: 1, si: 'Quizá ya estaban apagadas por quien te llamó.', no: '¿Y si te llamó otra sección crítica?' },
],
explica: { q: 'Explica con el timbre de la puerta cuándo conviene interrumpir, cuándo asomarse y qué problemas trae que te interrumpan a mitad de una cuenta.', claves: ['Si las visitas son raras y urgentes, timbre.', 'Si llegan a cada segundo, el timbre no te deja trabajar.', 'Interrumpido a mitad de una suma puedes retomar con un dato que ya cambió.', 'Se atiende rápido, se anota y se vuelve.'] },
uso: R`
- **Encoders y sensores de efecto Hall.**
- **Paro de emergencia:** la máxima prioridad.
- **Comunicaciones:** con DMA.
- **Sincronizar** el muestreo del ADC con el PWM.`,
ref: [['yiu', 'Excepciones, NVIC y prioridades'], ['koopman', 'Concurrencia y secciones críticas'], ['espidf', 'Interrupciones en el ESP32']],
};
