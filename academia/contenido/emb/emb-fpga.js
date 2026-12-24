import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Con un procesador escribes una **receta** y un cocinero la sigue paso a paso. Con un FPGA construyes **la cocina**: mil cocineros, cada uno haciendo siempre su única tarea, todos a la vez.

Se programa, pero lo que escribes no son instrucciones: es un circuito.`,
teoria: R`
## Qué hay dentro
|LUT|una tabla de verdad de 4–6 entradas: hace cualquier función|
|Flip-flop|uno por cada LUT|
|Bloques de RAM|18–36 Kb cada uno|
|DSP|multiplicador y acumulador en hardware|
|Red de conexiones|la mayor parte del área y del retardo|
|PLL|genera relojes|
Una LUT de 6 entradas es una memoria de $2^6=64$ bits. "Programar" es llenar tablas y cerrar conexiones.

## Verilog describe, no ejecuta
:::verilog
module pwm #(parameter N = 12) (
  input wire clk, input wire [N-1:0] d, output reg q);
  reg [N-1:0] c = 0;
  always @(posedge clk) begin
    c <= c + 1'b1;
    q <= (c < d);
  end
endmodule
:::
¦<=¦ (no bloqueante) en bloques con reloj: todos los flip-flops cambian a la vez, con los valores **de antes** del flanco. ¦=¦ para lógica combinacional. Mezclarlos es el error más común.
Copiar ese módulo cien veces da cien PWM independientes, exactos, sin gastar un ciclo de CPU.

## Paralelismo y segmentación
$$ \text{caudal}=f\times\text{datos por ciclo},\qquad\text{latencia}=\frac{\text{etapas}}{f} $$ # Segmentar sube el caudal; no reduce la latencia.
Un FIR de 64 coeficientes con 64 multiplicadores entrega **un resultado por ciclo**. Un procesador necesita al menos 64 ciclos.

## Cerrar los tiempos
$$ f_{max}=\frac{1}{t_{cq}+t_{log}+t_{ruta}+t_{su}},\qquad\text{holgura}=T-t_{camino} $$ # Holgura negativa = el diseño no funciona, aunque simule bien.
Remedio: registros intermedios, menos niveles de lógica, colocación más cercana.

## El flujo
Simular (*testbench*) → sintetizar → colocar y conectar → análisis de tiempos → generar el archivo → probar. La síntesis toma de minutos a horas: **se depura en simulación**.
Herramientas libres: Yosys y nextpnr para varias familias pequeñas.

## Cruzar dominios de reloj
Un bit: dos flip-flops. Un número: FIFO asíncrona con punteros Gray. Es la fuente número uno de fallos aleatorios.

## ¿Cuándo un FPGA?
| Necesidad | Mejor |
|-|-|
| Lógica compleja con decisiones | micro o CPU |
| 20 PWM y 10 encoders exactos | FPGA |
| Respuesta < 1 µs | FPGA |
| Video en tiempo real, bajo consumo | FPGA o GPU |
| Millones de unidades | ASIC |
| Prototipo la próxima semana | micro |
Los **SoC** (como Zynq) juntan procesador y FPGA: control de corriente en hardware y el resto en C.

## Punto fijo
$x\approx n/2^F$. En Q1.15, un entero de 16 bits representa de −1 a casi 1, con paso $2^{-15}$. Al multiplicar dos Q15 resulta Q30: hay que desplazar 15 bits.`,
form: [[R`2^k`, 'Bits de una LUT de k entradas'], [R`\text{caudal}=f\cdot n`, 'Rendimiento'], [R`f_{max}=1/t_{camino}`, 'Frecuencia máxima'], [R`\Delta=2^{-F}`, 'Resolución en punto fijo']],
ejemplo: { t: 'Lazo de corriente: micro contra FPGA', d: { f: 170, cy: 850, ff: 100, e: 12, adc: 1, nm: 6 }, c: ({ f, cy, ff, e, adc, nm }) => ({ tm: cy / f, tt: cy / f + adc, fm: 1000 / (cy / f + adc), tf: e / ff, tft: e / ff + adc, ph: 360 * 5e3 * (cy / f + adc) * 1e-6, ph2: 360 * 5e3 * (e / ff + adc) * 1e-6, u: (100 * nm * cy * 20000) / (f * 1e6) }), x: R`
**Datos.** El control vectorial de un motor cuesta {{cy}} ciclos en un micro de {{f}} MHz. En FPGA son {{e}} etapas a {{ff}} MHz. El ADC tarda {{adc}} µs.
**Micro.** Cálculo: {{tm:1}} µs; con el ADC, {{tt:1}} µs.
**FPGA.** {{tf:2}} µs de cálculo; total {{tft:2}} µs, dominado por el ADC.
**Efecto en el control.** Con cruce a 5 kHz, el retardo resta {{ph:0}}° de fase en el micro y {{ph2:0}}° en el FPGA. Los dos son tolerables: para **un** motor, el micro sobra.
**¿Y {{nm}} motores a 20 kHz?** El micro necesitaría {{u:0}} % de CPU: no alcanza. En el FPGA se copia el bloque 6 veces, o se **reutiliza** uno solo por turnos, pues trabaja al 0,2 % de su capacidad.
**Interpretación.** El FPGA no se elige por ser "más rápido", sino cuando hay muchas cosas exactas y simultáneas. Para un motor, un micro de dos dólares con PWM y ADC sincronizados es mejor ingeniería.` },
lab: ['secuencial', { t: 'cnt', x: true, k: false, f: 3, mod: 16, tp: 5 }, ['Este contador es la mitad de un PWM en Verilog: le falta comparar.', 'Un FPGA pequeño contiene miles de copias de este circuito trabajando a la vez.', 'Aumenta el retardo: ¿a qué frecuencia dejaría de cumplir los tiempos?']],
ej: [
{ n: 1, g: (r) => ({ k: r.e(4, 6), n: r.e(1, 50) }), x: 'Una LUT tiene {{k}} entradas. ¿Cuántos bits guarda? ¿Cuántos bits de configuración ocupan {{n}} mil LUT, en kilobits?', p: [['b', 'Bits', '', 0.001], ['t', 'Total', 'kb']], s: ({ k, n }) => ({ b: 2 ** k, t: n * 2 ** k }), h: ['Una fila por combinación de entradas.'], y: R`{{b}} bits y {{t:0}} kb, sin contar las conexiones.`, m: [[({ k }) => ({ b: 2 * k }), 'Las combinaciones son $2^k$.']] },
{ n: 2, g: (r) => ({ n: r.de([16, 32, 64, 128]), f: r.de([50, 100, 200]), c: r.de([100, 240, 480]) }), x: 'Un FIR de {{n}} coeficientes corre en un FPGA a {{f}} MHz con todos los multiplicadores en paralelo. En un procesador de {{c}} MHz cada coeficiente cuesta 2 ciclos. ¿Cuántos millones de muestras por segundo procesa cada uno? ¿Cuántas veces más rápido es el FPGA?', p: [['a', 'FPGA', 'MS/s'], ['b', 'Procesador', 'MS/s'], ['k', 'Ventaja', '×']], s: ({ n, f, c }) => ({ a: f, b: c / (2 * n), k: (f * 2 * n) / c }), h: ['Segmentado: una muestra por ciclo.', '$f/(2n)$ en el procesador.'], y: R`{{a}} contra {{b:2}} MS/s: {{k:0}} veces, con un reloj más lento.`, m: [[({ n, f }) => ({ a: f / n }), 'Trabajan en paralelo: sale una por ciclo.']] },
{ n: 3, g: (r) => ({ x: r.e(-95, 95, 5) / 100, F: r.de([7, 11, 15]), t: r.e(4, 16), k: r.e(2, 4) }), x: d => `a) Representa ${f(d.x)} en punto fijo con ${d.F} bits fraccionarios: ¿qué entero se guarda y cuál es la resolución? b) Un camino de lógica tarda ${d.t} ns. ¿Qué frecuencia admite, y cuánta partiéndolo en ${d.k} etapas iguales con 0,5 ns extra por registro?`, p: [['n', 'Entero', '', 0.01], ['q', 'Resolución', '×10⁻⁶'], ['a', '$f_{max}$', 'MHz'], ['b', 'Segmentado', 'MHz']], piso: { n: 0.6 }, s: ({ x, F, t, k }) => ({ n: Math.round(x * 2 ** F), q: 1e6 / 2 ** F, a: 1000 / t, b: 1000 / (t / k + 0.5) }), h: ['$n=x\\,2^F$, redondeado.', '$T=t/k+0{,}5$.'], y: R`a) {{n}}, resolución {{q:1}}×10⁻⁶. b) {{a:0}} y {{b:0}} MHz.`, m: [[({ t, k }) => ({ b: (1000 / t) * k }), 'Cada registro añade su propio retardo.']] },
],
falla: { t: 'un diseño que simula bien y falla en la tarjeta', x: 'Un receptor UART en FPGA pasa todas las simulaciones. En la tarjeta funciona casi siempre, pero algunos bytes salen mal y al recompilar cambia **cuáles**.', q: '¿Qué revisas primero?', l: ['El cable USB', 'Que la entrada RX pase por dos flip-flops y que el informe de tiempos no tenga holgura negativa', 'La versión de Verilog', 'El brillo del LED'], ok: 1, si: 'Cambiar con cada compilación delata tiempos: la colocación es distinta cada vez. La simulación funcional no conoce retardos ni metaestabilidad.', no: ['No cambiaría al recompilar.', '', 'Simula bien: el lenguaje está bien.', 'No influye.'] },
preg: [
{ q: 'En un bloque con reloj, `a <= b; b <= a;`…', o: ['deja iguales a los dos', 'los intercambia', 'es un error', 'depende del orden'], ok: 1, si: 'Los dos leen los valores anteriores al flanco.', no: 'No se ejecuta en orden: son dos flip-flops.' },
{ q: 'Segmentar un circuito…', o: ['baja la latencia', 'sube el caudal', 'ahorra registros', 'elimina el reloj'], ok: 1, si: 'Más etapas cortas: reloj más rápido, un dato por ciclo.', no: 'Piensa en una línea de montaje: ¿un auto se arma antes?' },
{ q: 'Para un termostato casero usarías…', o: ['FPGA', 'un microcontrolador', 'GPU', 'ASIC'], ok: 1, si: 'Un problema lento con decisiones.', no: 'No hay nada masivo ni rapidísimo.' },
],
explica: { q: 'Explica la diferencia entre programar un procesador y diseñar en un FPGA con la receta y la cocina.', claves: ['El procesador sigue pasos uno tras otro.', 'En el FPGA se construye el circuito que hace el trabajo.', 'Muchas partes trabajan a la vez, siempre.', 'Es rapidísimo y exacto, pero cuesta más diseñarlo y cambiarlo.'] },
uso: R`
- **Control de muchos ejes** sincronizados.
- **Lidar y cámaras:** procesar al vuelo.
- **EtherCAT** y redes industriales.
- **Prototipos** de chips.`,
ref: [['mano', 'Lógica secuencial, dispositivos programables y Verilog'], ['patterson', 'Segmentación']],
};
