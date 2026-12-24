import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un malabarista mantiene cinco platos girando sobre varas. No los gira a la vez: corre al que está más cerca de caerse, le da un impulso y va al siguiente. Con una sola mano parece que todos giran solos.

Un sistema operativo de tiempo real (RTOS) es ese malabarista: un solo procesador, muchas tareas, y siempre la más urgente primero.`,
teoria: R`
## Del superlazo a las tareas
Un ¦while(1)¦ que llama a todo por turno es simple, pero la tarea más lenta retrasa a todas. Con un RTOS cada tarea es un lazo propio, con su **prioridad** y su **pila**:
:::c
void tareaControl(void *arg) {
  TickType_t t = xTaskGetTickCount();
  for (;;) {
    vTaskDelayUntil(&t, pdMS_TO_TICKS(5));  // periodo exacto
    paso_control();
  }
}
xTaskCreate(tareaControl, "ctl", 512, NULL, 5, NULL);
:::
¦vTaskDelay(5)¦ espera 5 ms *desde ahora* y acumula deriva; ¦vTaskDelayUntil¦ mantiene el periodo.

## Estados y planificación
|Corriendo|solo una por núcleo|
|Lista|podría correr, pero hay otra más prioritaria|
|Bloqueada|espera tiempo, un dato o un semáforo: **no gasta CPU**|
Con planificación **expropiativa**, en cuanto una tarea más prioritaria está lista, interrumpe a la otra. El cambio de contexto cuesta unos 1–5 µs.
$$ U_{cambio}=f_{cambios}\times t_{cambio} $$

## Comunicarse sin pisarse
| Mecanismo | Úsalo para |
|-|-|
| **Cola** | pasar datos (se copian); la opción por defecto |
| Semáforo binario | avisar: "llegó algo" (desde una ISR) |
| Semáforo contador | $n$ recursos iguales |
| **Mutex** | proteger algo compartido; tiene dueño |
| Grupo de eventos | esperar varias condiciones |
!uso Mejor compartir **mensajes** que memoria: una tarea es dueña del recurso y las demás le piden cosas por una cola.

## Los tres monstruos
**Condición de carrera:** el resultado depende de quién llegue antes.
**Interbloqueo:** A tiene el mutex 1 y espera el 2; B tiene el 2 y espera el 1. Regla: todos los toman en el **mismo orden**, y siempre con tiempo límite.
**Inversión de prioridad:** la tarea baja tiene el mutex que la alta necesita, y una media le quita la CPU a la baja. La alta espera a la media sin relación alguna. Ocurrió en Marte, en 1997, con la Pathfinder. Remedio: **herencia de prioridad** (los mutex de FreeRTOS la traen; los semáforos binarios, no).

## Cuánta pila
Cada tarea necesita la suya: llamadas + variables + contexto (unos 100–200 bytes con FPU). Mide con ¦uxTaskGetStackHighWaterMark¦ tras exigirla, y deja 30 % libre.
$$ RAM=\sum_i\text{pila}_i+n\cdot TCB+\text{colas} $$

## Reglas prácticas
- Pocas tareas (3 a 8): una por ritmo o por recurso, no una por función.
- Prioridad por **plazo**, no por importancia.
- En una ISR, solo las funciones ¦…FromISR¦, y salir.
- Nunca un ciclo de espera activa en una tarea prioritaria: congela a todas las demás.`,
form: [[R`U=\sum C_i/T_i`, 'Uso de CPU'], [R`U_c=f_ct_c`, 'Costo de los cambios'], [R`RAM=\sum\text{pila}_i+n\,TCB`, 'Memoria']],
ejemplo: { t: 'Repartir en tareas un robot seguidor', d: { C1: 0.6, T1: 5, C2: 6, T2: 40, C3: 3, T3: 100, C4: 12, T4: 500, tc: 4 }, c: ({ C1, T1, C2, T2, C3, T3, C4, T4, tc }) => { const u = 100 * (C1 / T1 + C2 / T2 + C3 / T3 + C4 / T4), f = 2 * (1000 / T1 + 1000 / T2 + 1000 / T3 + 1000 / T4); return { u, f, uc: (f * tc) / 1e4, sl: C1 + C2 + C3 + C4, j: C2 + C3 + C4, a: 100 * C1 / T1, b: 100 * C2 / T2, c: 100 * C3 / T3, d: 100 * C4 / T4 }; }, x: R`
**Trabajos.** Control de motores: {{C1}} ms cada {{T1}} ms. Cámara de línea: {{C2}} ms cada {{T2}}. Batería y sensores lentos: {{C3}} ms cada {{T3}}. Telemetría: {{C4}} ms cada {{T4}}.
**Con superlazo.** Si coinciden, una vuelta tarda {{sl:1}} ms: el control se atrasa hasta {{j:0}} ms, cuatro periodos. El robot se saldría de la línea justo cuando transmite.
**Con RTOS.** Cuatro tareas; prioridad según periodo: control, cámara, sensores, telemetría.
**Uso.** {{a:0}} + {{b:0}} + {{c:0}} + {{d:1}} = {{u:1}} %.
**Cambios.** Unos {{f:0}} por segundo × {{tc}} µs = {{uc:2}} %: despreciable.
**Comunicación.** La cámara manda el error a una **cola de tamaño 1 que se sobrescribe**: al control le interesa el último dato, no la historia. La telemetría, en cambio, usa una cola normal.
**El detalle fino.** La telemetría y los sensores comparten el bus I2C: un mutex, con tiempo límite de 10 ms. El control **no** lo toca: así jamás espera a nadie.
**Interpretación.** Mismo procesador, mismo código, misma carga. Solo cambió el orden, y el retraso del control pasó de {{j:0}} ms a microsegundos.` },
lab: ['rtos', { e: 'inv', m: 'fija', h: false, C1: 1, T1: 10, C2: 4, T2: 15, C3: 5, T3: 35 }, ['Mira la tarea alta esperando a la media: eso es la inversión.', 'Activa la herencia: ¿qué cambia en la línea de la tarea baja?', 'Pasa a tareas independientes y súbeles la carga hasta que falle un plazo.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(0.2, 2, 0.2), A: r.de([5, 10]), b: r.e(1, 6), B: r.de([20, 25, 40]), c: r.e(5, 20, 5), C: r.de([100, 200]) }), x: d => `Tres tareas: ${f(d.a, 1)} ms cada ${d.A} ms, ${d.b} ms cada ${d.B} ms y ${d.c} ms cada ${d.C} ms. ¿Qué uso de CPU suman? Si coinciden en un superlazo, ¿cuánto se atrasaría la primera?`, p: [['u', 'Uso', '%'], ['j', 'Atraso', 'ms']], s: ({ a, A, b, B, c, C }) => ({ u: 100 * (a / A + b / B + c / C), j: b + c }), h: ['$\\sum C/T$.', 'Espera a que terminen las otras dos.'], y: R`{{u:1}} % y {{j:0}} ms.`, m: [[({ a, A, b, B, c, C }) => ({ u: (100 * (a + b + c)) / (A + B + C) }), 'Se suman las fracciones, no los tiempos.']] },
{ n: 2, g: (r) => ({ f: r.de([1000, 2000, 5000, 10000]), t: r.e(1, 6), n: r.e(3, 8), p: r.de([512, 1024, 2048]) }), x: 'Un sistema hace {{f}} cambios de contexto por segundo de {{t}} µs, y tiene {{n}} tareas con pila de {{p}} bytes y 100 bytes de control cada una. ¿Qué CPU gastan los cambios y cuánta RAM las tareas?', p: [['u', 'CPU', '%'], ['m', 'RAM', 'KB (1024)']], s: ({ f, t, n, p }) => ({ u: (f * t) / 1e4, m: (n * (p + 100)) / 1024 }), h: ['$U=ft$.'], y: R`{{u:2}} % y {{m:1}} KB. La memoria, no la CPU, suele ser el límite.`, m: [[({ f, t }) => ({ u: (f * t) / 1e3 }), 'µs × Hz = 10⁻⁶; para % multiplica por 100.']] },
{ n: 3, g: (r) => ({ c: r.e(1, 4), m: r.e(5, 30, 5), s: r.e(1, 5) }), x: 'La tarea baja toma un mutex y lo usará {{s}} ms. Enseguida la alta lo pide (necesita {{c}} ms después de obtenerlo) y despierta una media que corre {{m}} ms sin usar el mutex. ¿En cuánto termina la alta sin herencia de prioridad? ¿Y con ella?', p: [['a', 'Sin herencia', 'ms'], ['b', 'Con herencia', 'ms']], s: ({ c, m, s }) => ({ a: m + s + c, b: s + c }), h: ['Sin herencia: media, luego baja, luego alta.', 'Con herencia la baja corre con prioridad alta hasta soltar.'], y: R`{{a}} ms contra {{b}} ms. Sin herencia, el atraso depende de tareas ajenas: no se puede acotar.`, m: [[({ c, m }) => ({ a: m + c }), 'También debe terminar la baja para soltar el mutex.']] },
],
falla: { t: 'un sistema que se congela los martes', x: 'Dos tareas usan el bus SPI y la memoria SD. La tarea A toma primero SPI y luego SD; la B, primero SD y luego SPI. Funciona días y de pronto las dos se detienen para siempre.', q: '¿Cuál es la solución de fondo?', l: ['Subir la prioridad de A', 'Que todas tomen los mutex en el mismo orden (y con tiempo límite)', 'Aumentar la pila', 'Reiniciar cada noche'], ok: 1, si: 'Sin espera circular no hay interbloqueo. El tiempo límite permite, además, detectarlo y registrarlo.', no: ['Quedaría igual: A espera a B y B a A.', '', 'La pila no participa.', 'Esconde el problema.'] },
preg: [
{ q: 'Una tarea bloqueada esperando una cola…', o: ['gasta CPU revisando', 'no gasta CPU', 'se borra', 'pierde prioridad'], ok: 1, si: 'El planificador la despierta cuando llega el dato.', no: 'Diferencia bloquear de esperar en un while.' },
{ q: 'Para proteger un recurso compartido entre tareas de distinta prioridad se usa…', o: ['un semáforo binario', 'un mutex con herencia', 'volatile', 'delay'], ok: 1, si: 'El mutex sabe quién lo tiene.', no: 'Solo uno de ellos evita la inversión de prioridad.' },
{ q: 'La prioridad más alta debe tenerla…', o: ['la tarea más importante para el cliente', 'la de plazo más corto', 'la más larga', 'la primera creada'], ok: 1, si: 'Es la que menos puede esperar.', no: '¿Quién sufre más por esperar 5 ms?' },
],
explica: { q: 'Explica con el malabarista cómo un solo procesador atiende varias tareas, y qué es una inversión de prioridad.', claves: ['Atiende un rato a cada una, siempre la más urgente.', 'Es tan rápido que parecen simultáneas.', 'Inversión: la urgente espera algo que tiene una lenta, y otra del medio no deja trabajar a la lenta.', 'Se arregla prestándole a la lenta la urgencia de quien espera.'] },
uso: R`
- **Drones:** estabilización a 1 kHz junto a radio y registro.
- **ESP32:** corre FreeRTOS desde siempre.
- **Robots:** control, comunicaciones y seguridad separados.
- **Equipos médicos:** tareas con plazos verificables.`,
ref: [['freertos', 'Tareas, colas, mutex y herencia de prioridad'], ['buttazzo', 'Protocolos de acceso a recursos']],
};
