const R = String.raw;
export default {
idea: R`
C es como manejar un auto mecánico: sientes el motor, decides cada cambio y nadie te protege si te equivocas. A cambio, sabes exactamente qué hace la máquina. Casi todo lo que se mueve (motores, drones, prótesis, lavadoras) corre C o C++.

Aprenderlo no es memorizar sintaxis: es entender qué ocurre en los registros y en la memoria cuando escribes una línea.`,
teoria: R`
## Del texto a la máquina
**Preprocesador** (¦#include¦, ¦#define¦) → **compilador** (a ensamblador) → **ensamblador** (objeto) → **enlazador** (une todo y asigna direcciones). Saber en qué etapa falla ahorra horas: "undefined reference" es del enlazador.
Compila siempre con ¦-Wall -Wextra -Werror¦. Cada advertencia ignorada es un error que ya te avisaron.

## Tipos con tamaño
¦int¦ mide 16 bits en un Arduino Uno y 32 en un ESP32. En firmware usa ¦stdint.h¦:
| Tipo | Rango |
|-|-|
| ¦uint8_t¦ | 0 a 255 |
| ¦int16_t¦ | −32 768 a 32 767 |
| ¦uint32_t¦ | 0 a 4 294 967 295 |
| ¦float¦ | unas 7 cifras |
$$ \text{sin signo: }0\ldots2^n-1,\qquad\text{con signo: }-2^{n-1}\ldots2^{n-1}-1 $$ # Complemento a dos.
**Desbordar** sin signo da la vuelta (definido). Con signo es **comportamiento indefinido**: el compilador puede hacer cualquier cosa, incluso borrar tu comprobación.

## Trampas de la aritmética
:::c
int  a = 7 / 2;              // 3: división entera
float b = 7 / 2;             // 3.0: ya se perdió
float c = 7 / 2.0f;          // 3.5
uint8_t x = 200, y = 100;
uint8_t s = x + y;           // 44
int32_t mm = lectura * 5000 / 1024;  // ¿desborda antes de dividir?
if (temp == 0.1f) {}         // nunca compares flotantes con ==
:::
Medir tiempo con ¦millis()¦: ¦(uint32_t)(ahora - antes) >= 1000¦ funciona aun cuando el contador da la vuelta a los 49,7 días. ¦ahora >= antes + 1000¦ no.

## Operar con bits
| Acción | Código |
|-|-|
| poner el bit n | ¦r ¦ (1u << n)¦ con OR |
| borrar | ¦r & ~(1u << n)¦ |
| invertir | ¦r ^ (1u << n)¦ |
| leer | ¦(r >> n) & 1u¦ |
$$ r_{nuevo}=(r\ \&\ \sim m)\ |\ (v\ll n) $$ # Escribir un campo: primero se borra con la máscara m, luego se coloca el valor.

## Funciones y ámbito
Los parámetros se pasan **por copia**. Una variable local vive en la pila y muere al salir. ¦static¦ dentro de una función conserva su valor; en un archivo, la oculta de los demás. ¦const¦ por defecto: que cambiar algo sea una decisión.

## ¦volatile¦
Le dice al compilador "este valor puede cambiar solo". Obligatorio para registros y variables que toca una interrupción. No la hace atómica: un ¦uint32_t¦ en un micro de 8 bits se lee en cuatro pasos y puede cambiar a la mitad.

## Módulos
¦motor.h¦ declara lo que otros pueden usar; ¦motor.c¦ lo implementa y esconde el resto con ¦static¦. Reglas de estilo para sistemas críticos: MISRA C.`,
form: [[R`-2^{n-1}\ldots2^{n-1}-1`, 'Rango con signo'], [R`(r\,\&\sim m)\,|\,(v\ll n)`, 'Escribir un campo'], [R`(a+b)\bmod2^n`, 'Suma sin signo']],
ejemplo: { t: 'Convertir una lectura a milivoltios sin flotantes', d: { N: 900, V: 5000, b: 1024 }, c: ({ N, V, b }) => { const p = N * V, w = ((p + 32768) % 65536) - 32768; return { p, w: w < -32768 ? w + 65536 : w, mal: Math.trunc((w < -32768 ? w + 65536 : w) / b), ok: Math.floor(p / b), r: Math.floor((p + b / 2) / b), ex: p / b, mx: Math.floor(32767 / V) }; }, x: R`
**Problema.** En un Arduino Uno (¦int¦ de 16 bits), $N={{N}}$ del ADC de 10 bits, referencia de {{V}} mV.
:::c
int mv = N * 5000 / 1024;
:::
**Qué pasa.** El producto es {{p}}, y no cabe en 16 bits (máximo 32 767). En la práctica suele quedar envuelto en {{w:0}}, y el resultado es {{mal}} mV: absurdo. Formalmente es comportamiento indefinido.
Solo funcionaría para $N\le{{mx}}$: con el sensor casi en cero, parecía correcto en la mesa.
**Corrección.** Forzar 32 bits **antes** de multiplicar:
:::c
int32_t mv = (int32_t)N * 5000 / 1024;          // trunca
int32_t mr = ((int32_t)N * 5000 + 512) / 1024;  // redondea
:::
Valor exacto {{ex:2}}; truncado {{ok}}, redondeado {{r}}.
**Interpretación.** Multiplicar antes de dividir conserva precisión, pero exige verificar el tamaño del intermedio. ¦(int32_t)(N * 5000)¦ no arregla nada: convierte cuando el daño ya está hecho.` },
lab: ['logica', { m: 10412, A: false, B: true, C: false, D: true }, ['Una tabla de verdad de 16 filas es un número de 16 bits. Cambia un bit y observa.', 'Identifica qué máscara dejaría solo las filas con A = 1.', 'Escribe la función en C con &, | y ~ y compárala con la simplificada.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(100, 255), b: r.e(80, 255), c: r.e(1, 100), d: r.e(101, 200) }), x: 'Con `uint8_t`: a) ¿cuánto vale {{a}} + {{b}}? b) ¿cuánto vale {{c}} − {{d}}?', p: [['s', 'Suma', '', 0.001], ['r', 'Resta', '', 0.001]], piso: { s: 0.1 }, s: ({ a, b, c, d }) => ({ s: (a + b) % 256, r: (c - d + 256) % 256 }), h: ['Módulo 256.', 'Si da negativo, suma 256.'], y: R`{{s}} y {{r}}.`, m: [[({ a, b }) => ({ s: a + b }), 'Solo caben 8 bits: se pierde el acarreo.']] },
{ n: 2, g: (r) => ({ r0: r.e(0, 255), n: r.e(1, 4), v: r.e(0, 7) }), x: 'Un registro de 8 bits vale {{r0}} (decimal). Escribe el valor {{v}} en el campo de 3 bits que empieza en el bit {{n}}, sin tocar los demás. ¿Cuál es la máscara $m$ y cuánto queda el registro (en decimal)?', p: [['m', 'Máscara', '', 0.001], ['R', 'Registro', '', 0.001]], piso: { R: 0.1 }, s: ({ r0, n, v }) => ({ m: 7 << n, R: (r0 & ~(7 << n) & 255) | (v << n) }), h: ['$m=7\\ll n$.', 'Borra y después coloca.'], y: R`$m={{m}}$; registro = {{R}}.`, m: [[({ r0, n, v }) => ({ R: r0 | (v << n) }), 'Falta borrar el campo antes: los unos viejos se quedan.']] },
{ n: 3, g: (r) => ({ f: r.de([16, 80, 160, 240]), b: r.de([16, 32]) }), x: 'Un contador de {{b}} bits avanza a {{f}} MHz. ¿Cada cuánto da la vuelta (en milisegundos)? Si `antes` = $2^{ {{b}} }-100$ y `ahora` = 150, ¿cuántos ciclos pasaron según la resta sin signo?', p: [['t', 'Vuelta', 'ms'], ['d', 'Ciclos', '', 0.001]], s: ({ f, b }) => ({ t: 2 ** b / (f * 1000), d: 250 }), h: ['$2^b/f$.', 'La resta módulo $2^b$ da la distancia correcta.'], y: R`{{t:3}} ms. Pasaron 100 + 150 = {{d}} ciclos: la resta sin signo acierta aunque haya dado la vuelta.`, m: [[({ f, b }) => ({ t: 2 ** (b - 1) / (f * 1000) }), 'Sin signo usa los b bits.']] },
],
falla: { t: 'una máquina que falla a los 49 días', x: 'Un sistema de riego deja de regar tras mes y medio encendido. Al reiniciarlo vuelve a funcionar otro mes y medio.', cod: 'uint32_t prox = 0;\nvoid loop() {\n  if (millis() >= prox) {\n    riega();\n    prox = millis() + 6UL*3600*1000;\n  }\n}', q: '¿Qué ocurre?', l: ['Se agota la memoria', 'prox se calcula cerca del desborde de millis() y la comparación queda mal', 'El reloj se atrasa', 'riega() bloquea'], ok: 1, si: 'Con `if ((uint32_t)(millis() - ultimo) >= PERIODO)` el desborde es inofensivo. Pruébalo simulando un contador que arranca cerca del límite.', no: ['No pide memoria.', '', 'Atrasarse no lo detendría.', 'Funcionó mes y medio.'] },
preg: [
{ q: '¿Cuánto vale 5/2*2.0 en C?', o: ['5.0', '4.0', '2.5', '10.0'], ok: 1, si: '5/2 = 2 (entero), luego 2×2.0.', no: 'Se evalúa de izquierda a derecha; ¿de qué tipo es 5/2?' },
{ q: '`volatile` garantiza que…', o: ['el acceso es atómico', 'cada lectura va de verdad a la memoria', 'la variable es rápida', 'no se puede escribir'], ok: 1, si: 'El compilador no la guarda en un registro.', no: 'Atomicidad es otra cosa.' },
{ q: '"undefined reference to motor_init" significa…', o: ['error de sintaxis', 'el enlazador no encontró la implementación', 'falta el .h', 'desborde'], ok: 1, si: 'Se declaró, pero no se compiló o enlazó el .c.', no: 'El compilador estuvo conforme: ¿quién se quejó?' },
],
explica: { q: 'Explica, con el odómetro de un auto, por qué un número en un computador puede dar la vuelta y qué se hace al respecto.', claves: ['Tiene una cantidad fija de dígitos.', 'Tras el máximo vuelve a cero.', 'La diferencia entre dos lecturas sigue siendo correcta si se resta de la misma forma.', 'Hay que elegir un tamaño suficiente y prever el caso.'] },
uso: R`
- **Firmware** de control de motores y sensores.
- **Drivers** de Linux y sistemas de tiempo real.
- **Bibliotecas numéricas** que usa Python por debajo.
- **Protocolos:** armar y desarmar tramas con bits.`,
ref: [['kr', 'El lenguaje C: tipos, operadores y estructura de programas'], ['misra', 'Guías de C para sistemas críticos']],
};
