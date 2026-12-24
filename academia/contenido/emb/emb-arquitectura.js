import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un cocinero con una receta: lee un paso, busca los ingredientes, los combina y deja el resultado en la mesa. Luego, el paso siguiente. Si tiene los ingredientes en la mesa va rápido; si debe ir a la bodega por cada uno, casi todo el tiempo se le va caminando.

Un procesador es ese cocinero. Y su problema, desde hace décadas, no es cocinar: es caminar.`,
teoria: R`
## Lo que hay dentro
|Registros|unas pocas decenas de celdas, en la mesa: 1 ciclo|
|ALU|suma, resta, lógica, desplaza|
|Contador de programa (PC)|dirección de la próxima instrucción|
|Banderas|cero, acarreo, signo, desborde|
|Unidad de control|la máquina de estados que lo dirige todo|

## El ciclo
**Buscar** la instrucción en ¦PC¦ → **decodificar** → **ejecutar** → **acceder a memoria** → **escribir** el registro. Un salto condicional solo cambia el PC si cierta bandera lo dice: así nacen el ¦if¦ y el ¦while¦.
$$ T=N_{inst}\times CPI\times\frac1f $$ # La ecuación del rendimiento: instrucciones, ciclos por instrucción y reloj. Mejorar una suele costar otra.

## ISA: el contrato
El conjunto de instrucciones es la frontera entre software y hardware.
|RISC (ARM, RISC-V)|instrucciones simples y regulares; memoria solo con cargar y guardar|
|CISC (x86)|instrucciones variadas; por dentro se traducen a otras simples|
Cortex-M, dominante en microcontroladores, usa ARM; RISC-V es abierta y crece rápido.

## Una línea de C por dentro
:::asm
; a = b + 4;
ldr  r0, [r7, #8]    ; carga b
adds r0, #4          ; suma
str  r0, [r7, #4]    ; guarda a
:::
Son tres instrucciones. Entre la primera y la última puede entrar una interrupción: por eso ¦contador++¦ no es atómico.

## Segmentación (pipeline)
Como en una lavandería: mientras una carga se seca, otra se lava. Idealmente sale una instrucción por ciclo. Se atasca por:
- **dependencia de datos:** necesito un resultado que aún no está;
- **salto:** no sé qué sigue; se predice y, si falla, se vacía;
- **recurso ocupado.**
$$ CPI=1+\sum\text{frecuencia}\times\text{penalización} $$

## La jerarquía de memoria
| Nivel | Tamaño típico | Espera |
|-|-|-|
| Registros | 64 B | 0–1 ciclo |
| Caché L1 | 32 KB | 1–4 |
| Caché L2 | 1 MB | 12 |
| RAM | GB | 100–300 |
| Flash de un micro | 1 MB | 0–7 |
| Disco SSD | TB | 100 000 |
$$ t_{medio}=t_{acierto}+p_{fallo}\,t_{penal} $$ # Funciona por localidad: lo recién usado, y lo vecino, se volverá a usar.
!uso Recorre las matrices por filas (como están en memoria). Hacerlo por columnas puede ser 10 veces más lento con el mismo número de operaciones.

## Von Neumann y Harvard
Una sola memoria para programa y datos, o dos caminos separados que permiten buscar y leer a la vez. Los micros suelen ser Harvard por dentro.

## Ley de Amdahl
$$ S=\frac{1}{(1-p)+p/s} $$ # Si solo se acelera la fracción p, el resto manda. Con p = 0,9 y s infinito, el máximo es 10.
Por eso primero se mide y luego se optimiza.`,
form: [[R`T=N\cdot CPI/f`, 'Tiempo de ejecución'], [R`t=t_a+p_ft_p`, 'Tiempo medio de memoria'], [R`S=\dfrac{1}{(1-p)+p/s}`, 'Ley de Amdahl']],
ejemplo: { t: '¿Cabe un filtro en un lazo de 10 kHz?', d: { n: 32, cm: 2, ov: 5, f: 72, fl: 10, pf: 28 }, c: ({ n, cm, ov, f, fl, pf }) => { const c = n * (cm + ov) + 40, d = (f * 1000) / fl, cs = n * (pf + ov + 2) + 40; return { c, us: c / f, d, p: (100 * c) / d, cs, ps: (100 * cs) / d, ch: n * (1 + 1.5) + 40, pd: (100 * (n * 2.5 + 40)) / d, S: c / (n * 2.5 + 40) }; }, x: R`
**Datos.** Filtro FIR de {{n}} coeficientes en un Cortex-M4 a {{f}} MHz; lazo de {{fl}} kHz.
**Incógnita.** Fracción de CPU.

**Presupuesto.** $72\times10^6/10^4={{d:0}}$ ciclos por vuelta.
**Con unidad de punto flotante.** Multiplicar y acumular ({{cm}} ciclos) más cargar dos datos, avanzar y saltar (~{{ov}}): {{n}}×7 + 40 = {{c}} ciclos = {{us:2}} µs, el **{{p:1}} %**.
**Sin FPU** (Cortex-M0): cada operación flotante se emula con unas {{pf}} instrucciones: {{cs}} ciclos, {{ps:0}} %.
**Mejorado.** Procesar dos muestras de 16 bits a la vez (SIMD) y desenrollar el lazo: ~2,5 ciclos por coeficiente, {{pd:1}} %, {{S:1}} veces más rápido.
**Interpretación.** El cálculo era lo de menos: 5 de cada 7 ciclos se iban en **mover** datos. Ahí ataca un DSP: tiene instrucciones que cargan, multiplican, acumulan y avanzan en un solo ciclo.` },
lab: ['cpu', { pr: 'suma', f: 2, bt: false }, ['Sigue el contador de programa en cada paso. ¿Cuándo salta hacia atrás?', 'Ejecuta el programa del LED: el retardo es un lazo vacío. ¿Qué hace mientras tanto el procesador?', 'Con la máscara, presiona el botón y mira qué bit sobrevive al AND.']],
ej: [
{ n: 1, g: (r) => ({ N: r.e(10, 500, 10), c: r.e(1, 3, 0.1), f: r.de([16, 48, 72, 168, 240]) }), x: d => `Una rutina ejecuta ${d.N} mil instrucciones con CPI de ${f(d.c, 1)} a ${d.f} MHz. ¿Cuánto tarda? ¿A cuántas veces por segundo podría repetirse?`, p: [['t', 'Tiempo', 'ms'], ['r', 'Repeticiones', '1/s']], s: ({ N, c, f }) => ({ t: (N * c) / f, r: (1000 * f) / (N * c) }), h: ['$T=N\\,CPI/f$.'], y: R`{{t:3}} ms; {{r:0}} veces por segundo.`, m: [[({ N, c, f }) => ({ t: N / f / c }), 'El CPI multiplica: más ciclos, más tiempo.']] },
{ n: 2, g: (r) => ({ p: r.e(50, 95, 5), s: r.e(2, 20) }), x: 'El {{p}} % del tiempo de un programa se gasta en álgebra de matrices. Con aceleración por hardware esa parte va {{s}} veces más rápido. ¿Cuánto mejora el total? ¿Cuál es el límite aunque la aceleración fuera infinita?', p: [['S', 'Mejora', '×'], ['m', 'Límite', '×']], s: ({ p, s }) => ({ S: 1 / (1 - p / 100 + p / 100 / s), m: 1 / (1 - p / 100) }), h: ['Ley de Amdahl.'], y: R`{{S:2}} veces; como máximo {{m:1}}.`, m: [[({ p, s }) => ({ S: (p / 100) * s }), 'La parte no acelerada sigue costando lo mismo.']] },
{ n: 3, g: (r) => ({ a: r.e(1, 4), h: r.e(80, 99), k: r.de([50, 100, 200]), l: r.e(20, 40, 5) }), x: 'La caché responde en {{a}} ciclos y acierta el {{h}} % de las veces; un fallo cuesta {{k}} ciclos más. ¿Cuánto cuesta en promedio un acceso? Si el {{l}} % de las instrucciones accede a memoria y el CPI ideal es 1 (ya incluye el acierto), ¿cuál es el CPI real?', p: [['t', 'Acceso medio', 'ciclos'], ['c', 'CPI', '']], s: ({ a, h, k, l }) => ({ t: a + (1 - h / 100) * k, c: 1 + (l / 100) * (1 - h / 100) * k }), h: ['$t_a+p_ft_p$.', 'CPI = 1 + accesos × fallos × penalización.'], y: R`{{t:2}} ciclos y CPI = {{c:2}}. Un 1 % más de fallos pesa mucho más de lo que parece.`, m: [[({ a, h, k }) => ({ t: (h / 100) * a + (1 - h / 100) * k }), 'En un fallo también se gastó el tiempo de buscar en la caché.']] },
],
falla: { t: 'el mismo cálculo, ocho veces más lento', x: 'Dos funciones suman una imagen de 4000×3000. Una recorre fila por fila y la otra, columna por columna. Hacen las mismas sumas, pero una tarda 9 ms y la otra 75.', q: '¿Por qué?', l: ['El compilador falló', 'Por columnas, cada acceso salta 4000 posiciones y casi siempre falla la caché', 'Las columnas son más largas', 'Las sumas son distintas'], ok: 1, si: 'La caché trae líneas de 64 bytes: por filas se aprovechan completas.', no: ['El código generado es equivalente.', '', 'El total de píxeles es igual.', 'El resultado es idéntico.'] },
preg: [
{ q: 'Un procesador de 100 MHz puede ser más rápido que uno de 200 MHz…', o: ['Nunca', 'Sí, si necesita menos instrucciones o menos ciclos por cada una', 'Solo en teoría', 'Solo con más memoria'], ok: 1, si: 'Cuenta el producto completo.', no: 'La frecuencia es uno de tres factores.' },
{ q: '¿Qué guarda el contador de programa?', o: ['Cuántos programas hay', 'La dirección de la siguiente instrucción', 'El resultado', 'El tiempo'], ok: 1, si: 'Cambiarlo es saltar.', no: '¿Cómo sabe el procesador qué hacer después?' },
{ q: '`contador++` en un Cortex-M…', o: ['es una sola instrucción indivisible', 'son cargar, sumar y guardar: puede interrumpirse en medio', 'no se puede', 'usa la caché'], ok: 1, si: 'Origen de muchos errores con interrupciones.', no: 'ARM solo opera entre registros.' },
],
explica: { q: 'Explica con el cocinero y la bodega por qué un procesador rápido puede pasar casi todo el tiempo esperando.', claves: ['Calcular es rapidísimo; traer los datos es lento.', 'Lo que se usa seguido se deja en la mesa (caché).', 'Funciona porque solemos reutilizar lo mismo y lo de al lado.', 'Ordenar bien los datos acelera sin cambiar el cálculo.'] },
uso: R`
- **Elegir micro:** ¿necesito FPU, DSP, caché?
- **Depurar:** leer el ensamblador cuando algo no cuadra.
- **Visión en robots:** el orden de los datos manda.
- **Estimar** si un algoritmo cabe antes de escribirlo.`,
ref: [['patterson', 'Rendimiento, segmentación y jerarquía de memoria'], ['yiu', 'Arquitectura de los Cortex-M3 y M4']],
};
