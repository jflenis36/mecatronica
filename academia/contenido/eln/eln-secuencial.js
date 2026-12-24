import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
El botón de un bolígrafo: lo presionas y sale la punta; presionas **igual** y entra. La misma acción da resultados distintos porque el bolígrafo recuerda. Una compuerta no puede hacer eso: necesita **memoria**.

Con memoria y un reloj que marque el paso, la lógica deja de ser una fórmula y se vuelve un proceso: contadores, semáforos, procesadores.`,
teoria: R`
## La memoria mínima
Dos inversores en lazo se sostienen mutuamente en 0 o en 1. Con dos NOR se puede escribir: es el **latch SR** (S pone 1, R pone 0).
Un latch transparente deja pasar mientras la señal de permiso está activa. El **flip-flop D** solo copia la entrada en el **flanco** del reloj:
$$ Q^+=D\quad\text{en el flanco de subida} $$ # Entre flancos, Q no cambia aunque D salte.
Variantes: **T** (cambia si T = 1) y **JK** ($Q^+=J\overline Q+\overline KQ$).

## Lógica síncrona
Todos los flip-flops comparten el reloj. En cada flanco se fotografían las entradas; durante el resto del ciclo la lógica calcula el siguiente estado. Los glitches ya no importan mientras se calmen a tiempo:
$$ T_{clk}\ge t_{cq}+t_{log}+t_{su},\qquad t_{cq}+t_{log,min}\ge t_h $$ # Preparación y sostenimiento. El camino más lento fija la frecuencia máxima.

## Contadores y registros
|Asíncrono|cada etapa mueve a la siguiente; simple, pero los retardos se acumulan|
|Síncrono|todas cambian a la vez|
|Módulo $N$|vuelve a 0 al llegar a $N$; necesita $\lceil\log_2N\rceil$ bits|
|Registro de desplazamiento|pasa los bits en fila: base de UART y SPI|
|Johnson|la salida negada vuelve a la entrada: $2n$ estados|
Dividir frecuencia es contar: un contador módulo 100 convierte 1 MHz en 10 kHz.

## Máquinas de estados
La herramienta de diseño más útil de este tema:
1. Enumera los **estados** (qué hay que recordar).
2. Dibuja las transiciones con su condición.
3. Asigna salidas: por estado (**Moore**, estable) o por estado y entrada (**Mealy**, responde un ciclo antes).
4. Codifica y sintetiza, en hardware o en ¦switch¦.
Pregunta siempre: ¿qué hace en un estado no previsto? Debe volver a uno seguro.
$$ n=\lceil\log_2(\text{estados})\rceil $$ # Bits en código binario. En FPGA suele usarse un flip-flop por estado (one-hot).

## Lo asíncrono: metaestabilidad
Si una señal externa cambia justo en el flanco, el flip-flop puede quedar indeciso por un tiempo impredecible, como una moneda de canto. No se puede evitar, solo volver improbable: **dos flip-flops en serie** dan un ciclo entero para decidirse. La probabilidad cae exponencialmente con ese tiempo.
!ojo Sincroniza **un bit a la vez**. Para pasar un número entre dos relojes, usa código Gray (cambia un solo bit por paso) o una cola FIFO.

## Antirrebote
Un botón rebota milisegundos. Digitalmente: acepta el cambio solo si se mantiene $n$ muestras seguidas.`,
form: [[R`T_{clk}\ge t_{cq}+t_{log}+t_{su}`, 'Periodo mínimo'], [R`n=\lceil\log_2N\rceil`, 'Bits para N estados'], [R`f_o=f/N`, 'Divisor de frecuencia'], [R`Q^+=J\overline Q+\overline KQ`, 'Flip-flop JK']],
ejemplo: { t: 'Un detector de sentido de giro para un encoder', d: { cq: 2, lg: 6, su: 1.5, f: 50 }, c: ({ cq, lg, su, f }) => ({ T: cq + lg + su, fm: 1000 / (cq + lg + su), v: (f * 1e6) / 4 / 1024 / 4 * 60 / 1000, ok: 1000 / f }), x: R`
**Problema.** Un encoder da dos señales, A y B, desfasadas un cuarto de ciclo. Al girar a un lado la secuencia es 00→01→11→10→00; al otro, la inversa. Hay que contar hacia arriba o hacia abajo.
**Estados.** Los cuatro valores de AB. Se recuerda el anterior, $A'B'$: 2 bits.
**Observación.** La secuencia es código Gray: en cada paso cambia **un** solo bit.
$$ \text{paso}=(A\oplus A')\oplus(B\oplus B'),\qquad\text{sentido}=A'\oplus B $$
Comprueba con 00→01: $A'\oplus B=1$. Con 00→10: $A'\oplus B=0$ ✓.
Si A y B cambian a la vez, se perdió un paso: **error**, y conviene contarlo.
**Entradas.** Vienen de fuera: dos flip-flops de sincronización por señal antes de todo.
**Tiempos.** $T_{min}={{cq}}+{{lg}}+{{su}}={{T:1}}$ ns: hasta {{fm:0}} MHz. Con reloj de {{f}} MHz sobra.
**Interpretación.** Un encoder de 1024 pulsos da 4096 cuentas por vuelta. Aun exigiendo cuatro muestras por paso, el circuito sigue hasta {{v:0}} mil rpm. Un microcontrolador por interrupciones se ahogaría mucho antes; por eso traen este bloque en hardware.` },
lab: ['secuencial', { t: 'cnt', x: true, k: false, f: 2, mod: 10, tp: 20 }, ['Cambia el módulo y mira el instante en que vuelve a cero.', 'Compara el contador asíncrono con el síncrono: aumenta el retardo y busca los valores falsos.', 'En el flip-flop D, cambia la entrada entre flancos: la salida no se entera.']],
ej: [
{ n: 1, g: (r) => ({ f: r.de([1, 8, 16, 50, 100]), o: r.de([1, 10, 25, 50, 100, 1000]) }), x: 'De un reloj de {{f}} MHz se quiere obtener {{o}} Hz con un contador. ¿Qué módulo necesita y cuántos flip-flops?', p: [['N', 'Módulo', ''], ['b', 'Flip-flops', '']], piso: { b: 0.1 }, s: ({ f, o }) => ({ N: (f * 1e6) / o, b: Math.ceil(Math.log2((f * 1e6) / o)) }), h: ['$N=f/f_o$.', '$\\lceil\\log_2N\\rceil$.'], y: R`$N={{N:0}}$ y {{b}} bits.`, m: [[(d, s) => ({ b: Math.floor(Math.log2(s.N)) - 1 }), 'Redondea hacia arriba: $2^b$ debe ser al menos $N$.']] },
{ n: 2, g: (r) => ({ c: r.e(0.5, 3, 0.5), g: r.e(0.5, 3, 0.5), k: r.e(3, 12), s: r.e(0.5, 2, 0.5) }), x: d => `Entre dos registros hay ${d.k} compuertas de ${f(d.g)} ns. $t_{cq}=${f(d.c)}$ ns y $t_{su}=${f(d.s)}$ ns. ¿Cuál es la frecuencia máxima? ¿Y si se parte el camino por la mitad con un registro intermedio (compuertas ${d.k % 2 ? 'repartidas ' + Math.ceil(d.k / 2) + ' y ' + Math.floor(d.k / 2) : 'por igual'})?`, p: [['a', 'Original', 'MHz'], ['b', 'Con registro', 'MHz']], s: ({ c, g, k, s }) => ({ a: 1000 / (c + g * k + s), b: 1000 / (c + g * Math.ceil(k / 2) + s) }), h: ['$T\\ge t_{cq}+t_{log}+t_{su}$.', 'Manda la mitad más larga.'], y: R`{{a:1}} MHz y {{b:1}} MHz. Es segmentar (pipeline): más frecuencia, un ciclo más de espera.`, m: [[({ c, g, k, s }) => ({ b: 2000 / (c + g * k + s) }), 'No se duplica: los tiempos del registro se pagan en cada tramo.']] },
{ n: 3, g: (r) => ({ e: r.e(3, 40), n: r.e(3, 8), t: r.e(1, 5), b: r.e(4, 15) }), x: 'a) Una máquina de {{e}} estados, ¿cuántos flip-flops usa en binario y cuántos en one-hot? b) Un botón rebota hasta {{b}} ms. Se muestrea cada {{t}} ms y se exigen {{n}} lecturas iguales seguidas. ¿Cuántos milisegundos estables exige el filtro? ¿Basta?', p: [['x', 'Binario', ''], ['o', 'One-hot', ''], ['m', 'Tiempo', 'ms'], ['s', '¿Basta?', '', [['s', 'Sí'], ['n', 'No']]]], piso: { x: 0.1 }, s: ({ e, n, t, b }) => ({ x: Math.ceil(Math.log2(e)), o: e, m: (n - 1) * t, s: (n - 1) * t >= b ? 's' : 'n' }), h: ['Entre $n$ muestras hay $n-1$ intervalos.'], y: R`{{x}} y {{o}}. Exige {{m}} ms sin cambios.`, m: [[({ n, t }) => ({ m: n * t }), 'Con n muestras hay n−1 intervalos.']] },
],
falla: { t: 'un contador que salta números', x: 'Un FPGA cuenta pulsos de un sensor externo conectado directo a la entrada de habilitación de un contador de 8 bits. Una vez cada varias horas la cuenta salta de 127 a 200 o algo parecido.', q: '¿Cuál es la causa probable?', l: ['El sensor da pulsos dobles', 'La entrada asíncrona llega cerca del flanco y unos flip-flops la ven y otros no', 'El contador es de pocos bits', 'Radiación cósmica'], ok: 1, si: 'De 127 a 128 cambian los 8 bits. Con un solo punto de sincronización (dos flip-flops), todos ven lo mismo.', no: ['Sumaría uno de más, no 73.', '', 'Desbordaría en 255, no antes.', 'Es posible, pero muchísimo menos frecuente.'] },
preg: [
{ q: '¿Qué distingue un flip-flop de un latch?', o: ['El tamaño', 'El flip-flop solo cambia en el flanco del reloj', 'El latch no guarda nada', 'El voltaje'], ok: 1, si: 'Por eso el diseño síncrono usa flip-flops.', no: 'Los dos guardan un bit. Cambia **cuándo** escuchan.' },
{ q: 'Un semáforo tiene verde, amarillo y rojo. ¿Cuántos flip-flops como mínimo?', o: ['1', '2', '3', '8'], ok: 1, si: 'Y queda un código sin usar: haz que lleve al rojo.', no: '$2^1<3\\le2^2$.' },
{ q: 'Una salida de Moore, frente a una de Mealy…', o: ['cambia solo con el estado: es más limpia y un ciclo más lenta', 'es más rápida', 'necesita menos estados', 'no usa reloj'], ok: 0, si: 'La de Mealy responde directamente a la entrada, glitches incluidos.', no: 'Piensa de qué depende cada una.' },
],
explica: { q: 'Explica qué es una máquina de estados con el ejemplo de un bolígrafo de botón o un torniquete.', claves: ['Hay un número limitado de situaciones posibles.', 'El aparato recuerda en cuál está.', 'La misma acción produce cosas distintas según esa situación.', 'Se dibuja con círculos y flechas: situaciones y qué las cambia.'] },
uso: R`
- **Decodificar encoders** y contar pulsos.
- **Protocolos** serie: registros de desplazamiento y estados.
- **Firmware:** la misma máquina de estados en código.
- **PLC:** GRAFCET es una máquina de estados con normas.`,
ref: [['mano', 'Lógica secuencial síncrona, registros y contadores'], ['patterson', 'Relojes y elementos de estado']],
};
