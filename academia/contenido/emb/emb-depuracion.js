const R = String.raw;
export default {
idea: R`
Un buen médico no receta por corazonada: pregunta, mide, formula una hipótesis y pide **la prueba que la separa** de las demás. Depurar es exactamente eso. El mal depurador cambia tres cosas a la vez, el error desaparece y nunca sabrá por qué… hasta que vuelva.

Es una habilidad que se aprende, y probablemente la que más tiempo te va a devolver.`,
teoria: R`
## El método
1. **Reproducir.** Si no puedes provocarlo, aún no puedes arreglarlo.
2. **Reducir.** Quita todo lo que se pueda sin que desaparezca.
3. **Observar.** ¿Qué sé de verdad y qué estoy suponiendo?
4. **Hipótesis** que prediga algo comprobable.
5. **Experimento:** cambia **una** cosa.
6. **Corregir la causa** y comprobar que el error se va, y vuelve si deshaces el cambio.
7. **Prueba automática** para que no regrese.
Anota todo. Al tercer día, tu memoria miente.

## Buscar por mitades
$$ n=\lceil\log_2N\rceil $$ # Con 1000 cambios sospechosos, 10 pruebas bastan. git bisect lo automatiza.
Sirve para versiones, para una cadena de señal (¿está bien a la mitad?) y para el código.

## Instrumentos del oficio
| Herramienta | Responde |
|-|-|
| Depurador (SWD/JTAG) | ¿dónde se detuvo?, ¿qué valen las variables? |
| Punto de observación | ¿**quién** escribe esta variable? |
| Analizador lógico | ¿qué bits viajaron y cuándo? |
| Osciloscopio | ¿son limpios los niveles?, ¿hay ruido? |
| Una pata que sube y baja | ¿cuánto tarda?, ¿cuándo corre? |
| Traza a memoria circular | ¿qué pasó justo antes? |
!uso El analizador ve ceros y unos; el osciloscopio, voltajes. Un 1 de 1,8 V confunde al micro y se ve perfecto en el analizador.

## printf también altera
Imprimir 40 caracteres a 115 200 baudios toma 3,5 ms. Puede **ocultar** un problema de tiempos: es un *heisenbug*. Alternativa: guardar en RAM y vaciar después, o una interfaz tipo RTT, de microsegundos.

## Cuando el Cortex-M se cae
**HardFault:** los registros quedaron en la pila. PC apunta a la instrucción culpable; CFSR dice el motivo; BFAR, la dirección inválida.
|PC en una zona sin código|puntero a función corrupto o pila desbordada|
|Dirección casi cero|puntero nulo|
|Acceso no alineado|conversión de punteros|
Escribe un manejador que guarde esos datos en una memoria que sobreviva al reinicio.

## Sospechosos habituales
|"A veces"|carrera, variable sin inicializar, pila, alimentación|
|"Solo en la máquina"|ruido, tierras, temperatura|
|"Tras X tiempo exacto"|desborde de un contador, fuga|
|"Con el depurador funciona"|tiempos, o memoria inicializada por él|
|"Al agregar una línea"|desborde de memoria que cambió de víctima|

## Errores raros: estadística
Si falla una de cada $N$ veces y pruebas $n$ veces sin fallos, ¿lo arreglaste?
$$ P(\text{ningún fallo por azar})=\left(1-\frac1N\right)^n\approx e^{-n/N} $$ # Para 95 % de confianza: n ≈ 3N.

## Prevenir es más barato
¦assert¦ generosos, advertencias como errores, análisis estático, pruebas en PC, revisión por otra persona. Un error hallado al escribir cuesta minutos; en el campo, semanas.`,
form: [[R`n=\lceil\log_2N\rceil`, 'Pruebas por bisección'], [R`n\approx3N`, 'Pruebas para confiar (95 %)'], [R`t=10\,n_c/b`, 'Lo que cuesta un printf']],
ejemplo: { t: 'Un robot que se reinicia una vez por hora', d: { f: 60, h: 4 }, c: ({ f, h }) => ({ n: (3 * f) / 60, p: 100 * Math.exp(-(h * 60) / f), p2: 100 * Math.exp(-1), N: 3 * f, com: 200, b: Math.ceil(Math.log2(200)), hb: Math.ceil(Math.log2(200)) * 3 }), x: R`
**Síntoma.** Se reinicia, en promedio, una vez cada {{f}} minutos.
**1. Observar.** El registro de causa de reinicio dice **brown-out**: bajó la alimentación. Descarta de golpe software colgado, watchdog y pila.
**2. Hipótesis.** (a) Batería gastada; (b) un pico de los motores hunde el riel de 5 V; (c) un conector flojo.
**3. ¿Qué experimento las separa?** Osciloscopio en los 5 V, disparo por flanco de bajada en 4,5 V, junto a la señal de dirección de los motores.
- Si (a): baja lentamente.
- Si (b): coincide con cada inversión de giro.
- Si (c): coincide con golpes.
**4. Resultado.** Hundimientos a 4,1 V de 300 µs al invertir **los dos** motores a la vez.
**5. Corrección.** Rampa de aceleración, y un convertidor con entrada separada para la lógica.
**6. ¿Quedó arreglado?** Probar 1 h sin fallos no basta: hay {{p2:0}} % de probabilidad de que pase por suerte. Con {{n:0}} horas se tiene 95 % de confianza; con {{h}}, el riesgo es {{p:1}} %. Mejor: provocarlo a propósito con inversiones continuas.
**Interpretación.** Leer un registro ahorró días. Y si fuera de software, con {{com}} versiones sospechosas, la bisección necesitaría {{b}} pruebas.` },
lab: ['buses', { b: 'uart', d: 85, dir: 60, v: '9600', par: true, modo: '0', ack: true, C: 100, Rp: 4.7 }, ['Lee la trama como un analizador lógico: ubica inicio, datos, paridad y parada.', '85 es 0x55 = 01010101: el patrón favorito para medir baudios. ¿Por qué?', 'Escribe qué verías si el receptor estuviera a la mitad de velocidad.']],
ej: [
{ n: 1, g: (r) => ({ N: r.e(20, 5000, 20), t: r.e(5, 60, 5) }), x: 'Un error apareció en alguno de los últimos {{N}} cambios. Compilar y probar uno toma {{t}} minutos. ¿Cuántas pruebas necesita la bisección y cuántas horas en total?', p: [['n', 'Pruebas', '', 0.001], ['h', 'Horas', 'h']], s: ({ N, t }) => { const n = Math.ceil(Math.log2(N)); return { n, h: (n * t) / 60 }; }, h: ['$\\lceil\\log_2N\\rceil$.'], y: R`{{n}} pruebas; {{h:1}} h.`, m: [[({ N }) => ({ n: N / 2 }), 'Cada prueba descarta la mitad de lo que queda.']] },
{ n: 2, g: (r) => ({ N: r.e(5, 200, 5), c: r.de([90, 95, 99]) }), x: 'Un fallo ocurre 1 de cada {{N}} veces. ¿Cuántas pruebas seguidas sin fallos necesitas para tener {{c}} % de confianza de haberlo arreglado?', p: [['n', 'Pruebas', '', 0.03]], s: ({ N, c }) => ({ n: Math.log(1 - c / 100) / Math.log(1 - 1 / N) }), h: ['$(1-1/N)^n=1-c$.', 'Despeja con logaritmos.'], y: R`$n=\dfrac{\ln(1-c)}{\ln(1-1/N)}={{n:0}}$.`, m: [[({ N }) => ({ n: N }), 'Con N pruebas todavía hay 37 % de probabilidad de que sea suerte.']] },
{ n: 3, g: (r) => ({ c: r.e(20, 80, 5), b: r.de([9600, 57600, 115200, 921600]), T: r.de([1, 2, 5, 10]) }), x: 'En un lazo de {{T}} ms se agrega un `printf` de {{c}} caracteres a {{b}} baudios que espera a terminar. ¿Cuánto tarda y qué fracción del periodo consume? ¿Se rompe el lazo?', p: [['t', 'Tarda', 'ms'], ['u', 'Fracción', '%'], ['s', '¿Se rompe?', '', [['s', 'Sí'], ['n', 'No']]]], s: ({ c, b, T }) => { const t = (c * 10000) / b; return { t, u: (100 * t) / T, s: t > T ? 's' : 'n' }; }, h: ['10 bits por carácter.'], y: R`{{t:2}} ms: {{u:0}} % del periodo. Aunque no lo rompa, cambia los tiempos.`, m: [[({ c, b }) => ({ t: (c * 1000) / b }), 'Falta multiplicar por 10 bits.']] },
],
falla: { t: 'un error que desaparece al buscarlo', x: 'Un programa falla al arrancar. Agregas un printf para ver una variable y funciona. Lo quitas y vuelve a fallar. En el depurador, paso a paso, también funciona.', q: '¿Qué conclusión es la más razonable?', l: ['Dejar el printf puesto', 'Hay una dependencia de tiempo: algo se usa antes de estar listo', 'El compilador tiene un error', 'El depurador lo repara'], ok: 1, si: 'El printf y el paso a paso agregan retraso: suele ser un sensor que tarda milisegundos en arrancar. Se espera a su bandera de listo, no un tiempo al azar.', no: ['Funcionará hasta el día que cambie el tiempo.', '', 'Casi nunca lo es.', 'Solo cambia el ritmo.'] },
preg: [
{ q: 'Una variable cambia y no sabes quién la escribe. Usas…', o: ['printf en todas partes', 'un punto de observación (watchpoint)', 'reiniciar', 'otra variable'], ok: 1, si: 'El hardware detiene el programa en la escritura exacta.', no: 'Busca la herramienta que vigila una dirección.' },
{ q: 'Cambiaste cable, código y sensor; ahora funciona. Entonces…', o: ['quedó resuelto', 'no sabes cuál era la causa', 'era el cable', 'era el código'], ok: 1, si: 'Un cambio por experimento.', no: '¿Cuál de los tres lo arregló?' },
{ q: '¿Qué muestra el osciloscopio que no muestra el analizador lógico?', o: ['Los bytes', 'Niveles y forma de la señal', 'El código', 'El protocolo'], ok: 1, si: 'Un nivel dudoso se ve como 0 o 1 perfecto en el analizador.', no: '¿Qué hace el analizador con 1,6 V?' },
],
explica: { q: 'Explica el método para encontrar una falla con el ejemplo de unas luces de Navidad que no encienden.', claves: ['Primero, comprobar que siempre falla igual.', 'Probar a la mitad de la serie y descartar medio problema.', 'Cambiar una sola cosa a la vez.', 'Al arreglarlo, comprobar que esa era la causa de verdad.'] },
uso: R`
- **Puesta en marcha** de tarjetas nuevas.
- **Fallos de campo:** registro de causa de reinicio.
- **Integración:** separar mecánica, eléctrica y software.
- **Equipos:** informes con pasos para reproducir.`,
ref: [['koopman', 'Pruebas, depuración y calidad en embebidos'], ['yiu', 'Análisis de fallos y registros de estado']],
};
