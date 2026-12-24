import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
En una fábrica de los años sesenta, cambiar el modelo de un auto significaba recablear paredes enteras de relés: semanas de trabajo. En 1968 alguien preguntó: ¿y si los relés fueran **imaginarios** y los cables, un programa?

Así nació el PLC. Más de medio siglo después sigue mandando en casi todas las fábricas, no por potente, sino porque lleva veinte años encendido en un gabinete sucio y caliente, y **nadie se acuerda de él**.`,
teoria: R`
## Qué lo hace distinto de un Arduino
- Entradas y salidas de **24 V**, aisladas y protegidas.
- Módulos que se cambian en minutos.
- Ciclo **determinista** y vigilado por un perro guardián.
- Se modifica **sin parar la máquina**.
- Cualquier técnico del mundo entiende su lenguaje.
Un microcontrolador cuesta cien veces menos. Una hora de línea parada, cien veces más.

## El ciclo de barrido
1. Lee **todas** las entradas y las copia a la memoria (imagen).
2. Ejecuta el programa de arriba a abajo.
3. Escribe **todas** las salidas a la vez.
4. Comunicaciones y diagnóstico.
Consecuencia: dentro de un ciclo, una entrada **no cambia**, aunque afuera sí. Tiempo de respuesta en el peor caso:
$$ t_{max}=t_{filtro}+2\,T_{ciclo}+t_{salida} $$ # El cambio llegó justo después de leer: espera un ciclo entero y luego se procesa en el siguiente.
Un pulso más corto que un ciclo puede **no verse**. Para eso: entradas rápidas, contadores de hardware o interrupciones.

## Entradas y salidas
**Digitales, 24 V:** 0 lógico por debajo de 5 V, 1 por encima de 15 V (tipo 1, IEC 61131-2). Entre medio, indefinido.
| Sensor | Entrega | Módulo |
|-|-|-|
| **PNP** | +24 V al activarse | *sinking* (entra corriente) |
| **NPN** | 0 V al activarse | *sourcing* |
En Europa y América Latina, PNP es lo habitual. Mezclarlos es el error de cableado más común.
**Analógicas:** 0–10 V, o **4–20 mA**: el 0 real es 4 mA, así que un cable cortado (0 mA) se distingue de una medida cero; y la corriente no cae con la distancia.
$$ x=x_{min}+\frac{I-4}{16}\,(x_{max}-x_{min}) $$
**Salidas:** transistor (rápida, 0,5 A), relé (cualquier carga, lenta, se gasta), triac (alterna).

## Lenguajes de IEC 61131-3
Escalera (LD), bloques (FBD), texto estructurado (ST) y el gráfico secuencial (SFC) para organizar. La lista de instrucciones (IL) quedó obsoleta en 2013 y se retiró en la edición de 2025.
Regla: enclavamientos en LD, cálculos en ST, secuencias en SFC.
:::text
(* Texto estructurado *)
IF Nivel > 90.0 THEN Bomba := FALSE;
ELSIF Nivel < 20.0 THEN Bomba := TRUE;
END_IF;
:::

## Cablear pensando en el fallo
**Parada: contacto normalmente cerrado.** Si el cable se corta, la máquina **se detiene**. Marcha: normalmente abierto. La seguridad de personas va aparte, en circuito o PLC de seguridad.

## Alrededor
SCADA e interfaces (HMI) para operar; redes de campo para distribuir; el PLC en medio.`,
form: [[R`t_{max}=t_f+2T_c+t_s`, 'Peor respuesta'], [R`x=x_{min}+\frac{I-4}{16}\Delta x`, 'Escalar 4–20 mA'], [R`f_{max}<\frac{1}{2(T_c+t_f)}`, 'Pulsos que alcanza a contar']],
ejemplo: { t: '¿Ve el PLC cada botella?', d: { v: 0.8, L: 60, g: 90, T: 12, tf: 3, ts: 8, I: 13.6, lo: 0, hi: 250, n: 24, ma: 8 }, c: ({ v, L, g, T, tf, ts, I, lo, hi, n, ma }) => { const on = L / v, of = g / v, tm = tf + 2 * T + ts; return { on, of, mn: T + tf, k: on / T, tm, d: v * tm, dj: v * (T), f: 1000 / (on + of), fm: 500 / (T + tf), vm: L / (T + tf), x: lo + ((I - 4) / 16) * (hi - lo), xe: ((0.01) / 16) * (hi - lo), I2: (n * ma) / 1000, P: 24 * (n * ma) / 1000 }; }, x: R`
**Línea.** Botellas de {{L}} mm separadas {{g}} mm, a {{v}} m/s. Ciclo del PLC: {{T}} ms; filtro de entrada {{tf}} ms; electroválvula {{ts}} ms.
**¿Las ve todas?** Cada botella tapa el sensor {{on:0}} ms y deja un hueco de {{of:0}} ms. Hace falta al menos ciclo + filtro = {{mn}} ms en cada estado. Sobra: {{k:1}} ciclos por botella.
Velocidad máxima antes de perder cuentas: $60/15={{vm:0}}$ m/s.
**Rechazar una botella mala.** Respuesta en el peor caso: $3+2(12)+8={{tm}}$ ms. En ese tiempo avanza {{d:0}} mm. Y **varía** hasta un ciclo de una botella a otra: {{dj:0}} mm de dispersión.
Para expulsar con ±2 mm no alcanza: se usa una salida rápida disparada por el **encoder** de la banda, no por el tiempo.
**Un sensor de temperatura** 4–20 mA, de {{lo}} a {{hi}} °C, entrega {{I}} mA:
$$ T=\frac{13{,}6-4}{16}\times250={{x:0}}\ ^\circ\text{C} $$
Si marcara 0 mA, no serían −62 °C: es un **cable roto**, y el programa debe decirlo.
**Consumo de entradas.** {{n}} sensores a {{ma}} mA: {{I2:2}} A de la fuente de 24 V.
**Interpretación.** El ciclo de barrido es la primera pregunta de todo proyecto: ¿qué es lo más rápido que tengo que ver?` },
lab: ['plc', { pr: 'motor', I0: false, I1: false, I2: false, pv: 4, pt: 2, ca: 0, sc: 20 }, ['Observa el orden: leer, ejecutar, escribir.', 'Sube el ciclo a 400 ms y da un toque corto: ¿lo ve?', 'Suelta la marcha: ¿qué mantiene encendido el motor?']],
ej: [
{ n: 1, g: (r) => ({ I: r.e(41, 200) / 10, lo: r.de([0, 0, -50]), hi: r.de([100, 150, 200, 400]) }), x: d => `Un transmisor 4–20 mA mide de ${d.lo} a ${d.hi} °C y entrega ${f(d.I, 1)} mA. ¿Qué temperatura es? ¿Cuántos °C cambia por cada mA?`, p: [['x', 'Temperatura', '°C'], ['k', 'Sensibilidad', '°C/mA']], piso: { x: 0.6 }, s: ({ I, lo, hi }) => ({ x: lo + ((I - 4) / 16) * (hi - lo), k: (hi - lo) / 16 }), h: ['El cero está en 4 mA y el rango es de 16 mA.'], y: R`{{x:1}} °C; {{k:2}} °C/mA.`, m: [[({ I, lo, hi }) => ({ x: lo + (I / 20) * (hi - lo) }), 'El cero vivo está en 4 mA, no en 0.']] },
{ n: 2, g: (r) => ({ T: r.e(2, 50), f: r.de([0.5, 3, 5, 10]), s: r.e(2, 20), v: r.e(2, 25) / 10 }), x: d => `Ciclo de ${d.T} ms, filtro de ${f(d.f, 1)} ms, actuador de ${d.s} ms. ¿Respuesta en el peor caso? ¿Cuántos mm avanza una banda a ${f(d.v, 1)} m/s en ese tiempo? ¿Cuál es el pulso más corto que se ve con seguridad?`, p: [['t', 'Peor caso', 'ms'], ['d2', 'Avance', 'mm'], ['p', 'Pulso mínimo', 'ms']], s: ({ T, f: q, s, v }) => { const t = q + 2 * T + s; return { t, d2: v * t, p: T + q }; }, h: ['$t_f+2T_c+t_s$.', 'El pulso debe durar un ciclo más el filtro.'], y: R`{{t:1}} ms; {{d2:0}} mm; {{p:1}} ms.`, m: [[({ T, f: q, s }) => ({ t: q + T + s }), 'En el peor caso el cambio llega justo **después** de leer: son dos ciclos.']] },
{ n: 3, g: (r) => ({ D: r.e(40, 120, 10), z: r.de([1, 2, 4, 8]), v: r.e(3, 20) / 10, T: r.e(5, 30, 5), t: r.e(1, 5) }), x: d => `Un sensor cuenta ${d.z} muesca(s) por vuelta de un rodillo de ${d.D} mm de diámetro que mueve una banda a ${f(d.v, 1)} m/s (muesca y hueco iguales). ¿Cuántos pulsos por segundo llegan? Con ciclo de ${d.T} ms y filtro de ${d.t} ms, ¿cuál es la mayor frecuencia que cuenta sin perder? ¿Hace falta contador rápido?`, p: [['q', 'Pulsos', 'Hz'], ['m', 'Máxima', 'Hz'], ['c', '¿Contador rápido?', '', [['s', 'Sí'], ['n', 'No']]]], s: ({ D, z, v, T, t }) => { const q = (z * v * 1000) / (Math.PI * D), m = 500 / (T + t); return { q, m, c: q > m ? 's' : 'n' }; }, h: ['Vueltas por segundo: $v/(\\pi D)$.', '$1/2(T_c+t_f)$.'], y: R`{{q:1}} Hz contra {{m:1}} Hz.`, m: [[({ T, t }) => ({ m: 1000 / (T + t) }), 'Hay que ver el pulso **y** el hueco: dos ciclos por periodo.']] },
],
falla: { t: 'una máquina que arranca sola tras un corte de cable', x: 'La parada se cableó con un contacto normalmente abierto: al pulsar, llega 24 V y el programa detiene el motor. Un ratón muerde el cable. Un operario pulsa parada y no ocurre nada.', q: '¿Cuál es el error de diseño?', l: ['Faltaba un botón más grande', 'La parada debe usar contacto normalmente cerrado: cable roto = máquina parada', 'El PLC es lento', 'Falta un HMI'], ok: 1, si: 'El estado seguro debe ser la **ausencia** de señal. Y la parada de emergencia, además, por circuito de seguridad.', no: ['No llegaría señal igual.', '', 'La señal nunca llegó.', 'No.'] },
preg: [
{ q: 'Si una entrada cambia a mitad de la ejecución del programa, el PLC…', o: ['la ve de inmediato', 'la ve en el siguiente ciclo', 'se detiene', 'la ignora para siempre'], ok: 1, si: 'Trabaja con la imagen copiada al inicio.', no: '¿Cuándo se leen las entradas?' },
{ q: 'La ventaja del 4–20 mA sobre 0–10 V es que…', o: ['es más rápido', 'detecta cable roto y no pierde señal con la distancia', 'usa menos cable', 'es digital'], ok: 1, si: '0 mA nunca es una medida válida.', no: '¿Qué lee cada uno con el cable cortado?' },
{ q: 'Un sensor PNP activo entrega…', o: ['0 V', '+24 V', 'nada', '10 V'], ok: 1, si: 'Conmuta el positivo.', no: 'P de positivo.' },
],
explica: { q: 'Explica por qué una fábrica paga mucho más por un PLC que por un Arduino que hace la misma cuenta.', claves: ['Aguanta calor, ruido y polvo por años.', 'Se repara en minutos y sin apagar todo.', 'Cualquier técnico lo entiende.', 'Una hora parada cuesta más que el aparato.'] },
uso: R`
- **Líneas de envasado y ensamblaje.**
- **Agua, energía, climatización.**
- **Ascensores y atracciones.**
- **Celdas robóticas:** el PLC coordina, el robot ejecuta.`,
ref: [['petruzella', 'Componentes del PLC y ciclo de barrido'], ['iec61131', 'Lenguajes de programación'], ['fraden', 'Señales de sensores industriales']],
};
