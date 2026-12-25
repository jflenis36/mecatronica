import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Imagina a alguien con una fuerza inmensa y una sola orden: "haz que esas dos agujas marquen lo mismo". No sabe amplificar ni filtrar. Pero según **cómo le conectes** las agujas, ese esfuerzo por igualarlas termina amplificando, sumando o filtrando con precisión exquisita.

Eso es un amplificador operacional. La inteligencia no está en él, sino en la **realimentación**.`,
teoria: R`
## El componente
$$ V_o=A\,(V_+-V_-),\qquad A\approx10^5\text{–}10^6 $$ # Sin realimentar, cualquier microvoltio lo manda al extremo: es un comparador.

## Dos reglas de oro
Con realimentación **negativa** y sin saturar:
1. $V_+=V_-$: la salida hace lo necesario para igualarlas.
2. Por las entradas no circula corriente.
Con eso y Kirchhoff se resuelve todo.
!ojo Si la salida toca la alimentación, la regla 1 deja de valer. Compruébalo siempre al final.

## Circuitos esenciales
| Circuito | Salida |
|-|-|
| Seguidor | $V_o=V_i$; aísla |
| No inversor | $V_o=V_i\left(1+\dfrac{R_2}{R_1}\right)$ |
| Inversor | $V_o=-V_i\dfrac{R_2}{R_1}$ |
| Sumador | $V_o=-R_f\sum\dfrac{V_k}{R_k}$ |
| Diferencial | $V_o=\dfrac{R_2}{R_1}(V_2-V_1)$ |
| Integrador | $V_o=-\dfrac1{RC}\int V_i\,dt$ |
| Transimpedancia | $V_o=-I\,R_f$ (fotodiodos) |
**Deducción del inversor.** $V_+=0$, así que $V_-=0$ (tierra virtual). Toda la corriente $V_i/R_1$ sigue por $R_2$: $V_o=0-\frac{V_i}{R_1}R_2$.

## Por qué funciona la realimentación
Si se devuelve una fracción $\beta$ de la salida:
$$ G=\frac{A}{1+A\beta}\approx\frac1\beta $$ # Con Aβ enorme, la ganancia ya no depende de A, sino de dos resistencias.
Se sacrifica ganancia para obtener exactitud, linealidad y ancho de banda. Es la misma idea del control de un robot.

## Lo que la hoja de datos advierte
|Producto ganancia–ancho de banda|$G\cdot f_{max}=GBW$: con 1 MHz y ganancia 100, llegas a 10 kHz|
|Velocidad de respuesta (slew rate)|límite en V/µs: $f\le SR/(2\pi V_p)$|
|Offset $V_{os}$|error de entrada, se multiplica por la ganancia|
|Corriente de polarización|cae en resistencias altas; usa entrada FET|
|Rango de entrada y salida|"rail-to-rail" si trabajas con una sola fuente|

## Comparador con histéresis
Cerca del umbral, el ruido lo hace conmutar decenas de veces. Con realimentación **positiva** hay dos umbrales separados y cambia una sola vez:
$$ \Delta V=\frac{R_1}{R_1+R_2}(V_{oH}-V_{oL}) $$ # Disparador de Schmitt.

## Amplificador de instrumentación
Tres operacionales: dos de entrada altísima y un restador. La ganancia se fija con **una sola** resistencia y rechaza lo común a las dos entradas 80–120 dB. Es la pieza para celdas de carga y señales biológicas.

## Estabilidad
Un capacitor en la salida o en la entrada negativa agrega retardo: si la realimentación llega a 180° tarde, se vuelve positiva y oscila. Se corrige con unas decenas de ohmios en serie con la carga capacitiva.`,
form: [[R`V_+=V_-,\ I_\pm=0`, 'Reglas de oro'], [R`G=1+R_2/R_1`, 'No inversor'], [R`G=-R_2/R_1`, 'Inversor'], [R`G\cdot f=GBW`, 'Límite de frecuencia']],
ejemplo: { t: 'Adaptar un sensor de temperatura a un ADC', d: { s: 10, T1: 0, T2: 80, Vr: 3.3, os: 2, GBW: 1 }, c: ({ s, T1, T2, Vr, os, GBW }) => { const V2 = (s * T2) / 1000, G = Vr / V2, R1 = 10, R2 = (G - 1) * R1, Gr = 1 + 30 / R1; return { V2: V2 * 1000, G, R2, Gr, Vm: V2 * Gr, r: (Vr / 4096) * 1000, dT: ((Vr / 4096) * 1000) / (s * Gr), eT: os / s, f: (GBW * 1000) / Gr, d0: ((Vr / 4096) * 1000) / s }; }, x: R`
**Datos.** Sensor de {{s}} mV/°C, de {{T1}} a {{T2}} °C. ADC de 12 bits a {{Vr}} V. Operacional con $V_{os}={{os}}$ mV y GBW de {{GBW}} MHz, alimentado a 3,3 V.
**Incógnitas.** Ganancia, resistencias y error.

**Señal.** De 0 a {{V2:0}} mV. Sin amplificar, cada paso del ADC ({{r:2}} mV) vale {{d0:3}} °C y solo se usa la cuarta parte de la escala.
**Ganancia ideal.** $ {{Vr}}/{{V2:0}}\,\text{mV}={{G:2}}$. No inversor con $R_1=10$ kΩ: $R_2={{R2:1}}$ kΩ. Se elige 30 kΩ: $G={{Gr:0}}$, máximo {{Vm:1}} V.
**Resolución.** {{dT:3}} °C por paso.
**Error por offset.** {{os}} mV de entrada equivalen a {{eT:1}} °C, **diez veces** peor que la resolución. Se corrige calibrando en un punto.
**Ancho de banda.** $GBW/G={{f:0}}$ kHz: de sobra para una temperatura.
**Interpretación.** El operacional debe ser rail-to-rail: uno clásico (LM358) solo llega a unos 1,8 V con esta alimentación y mediría mal por encima de 45 °C. La resolución no es exactitud: aquí manda el offset.` },
lab: ['opamp', { t: 'no', R1: 10, R2: 90, C: 10, A: 0.5, f: 1000, Vs: 12, gbw: 1 }, ['Sube la amplitud hasta que la salida se recorte.', 'Sube la frecuencia: ¿cuándo empieza a caer la ganancia?', 'Pasa al inversor y compara la fase de la salida.']],
ej: [
{ n: 1, g: (r) => ({ a: r.de([1, 2.2, 4.7, 10]), b: r.de([10, 22, 33, 47, 100]), v: r.e(20, 150, 10) }), x: d => `Con $R_1=${f(d.a)}$ kΩ y $R_2=${d.b}$ kΩ, y ${d.v} mV de entrada, ¿qué da el montaje no inversor? ¿Y el inversor?`, p: [['n', 'No inversor', 'V'], ['i', 'Inversor', 'V']], s: ({ a, b, v }) => ({ n: (v / 1000) * (1 + b / a), i: (-v / 1000) * (b / a) }), h: ['$1+R_2/R_1$ y $-R_2/R_1$.'], y: R`{{n:3}} V y {{i:3}} V.`, m: [[({ a, b, v }) => ({ n: (v / 1000) * (b / a) }), 'El no inversor lleva un 1 extra.']] },
{ n: 2, g: (r) => ({ G: r.e(5, 100, 5), B: r.de([1, 3, 10]), S: r.de([0.5, 5, 13]), V: r.e(1, 10) }), x: d => `Un operacional tiene GBW de ${d.B} MHz y slew rate de ${f(d.S)} V/µs. Con ganancia ${d.G}, ¿qué ancho de banda tiene? ¿Hasta qué frecuencia puede dar ${d.V} V de pico sin deformar por slew rate?`, p: [['f', 'Ancho de banda', 'kHz'], ['s', 'Por slew rate', 'kHz']], s: ({ G, B, S, V }) => ({ f: (B * 1000) / G, s: (S * 1000) / (2 * Math.PI * V) }), h: ['$f=GBW/G$.', 'La pendiente máxima de un seno es $2\\pi fV_p$.'], y: R`{{f:1}} kHz y $SR/2\pi V_p={{s:1}}$ kHz. Manda el menor.`, m: [[({ S, V }) => ({ s: (S * 1000) / V }), 'Falta el 2π.']] },
{ n: 3, g: (r) => ({ R: r.e(1, 10), F: r.e(100, 990, 10), V: r.de([3.3, 5]), u: r.e(1, 2, 0.1) }), x: d => `Un comparador rail-to-rail a ${f(d.V)} V tiene la señal en (−) y en (+) una referencia de ${f(d.u)} V a través de $R_1=${d.R}$ kΩ, con $R_2=${d.F}$ kΩ de realimentación desde la salida. ¿Cuáles son los dos umbrales y la histéresis?`, p: [['a', 'Alto', 'V'], ['b', 'Bajo', 'V'], ['h', 'Histéresis', 'mV']], s: ({ R, F, V, u }) => { const a = (u * F + V * R) / (R + F), b = (u * F) / (R + F); return { a, b, h: (a - b) * 1000 }; }, h: ['$V_+$ es un divisor entre la referencia y la salida.', 'Calcula con la salida alta y luego en cero.'], y: R`$V_+=\frac{V_{ref}R_2+V_oR_1}{R_1+R_2}$: {{a:3}} V y {{b:3}} V. Histéresis {{h:1}} mV.`, m: [[({ R, F, V }) => ({ a: (V * R) / (R + F) }), 'Ese es solo el aporte de la salida. Falta sumar el de la referencia.']] },
],
falla: { t: 'un amplificador que lee 0 V con señal negativa', x: 'Un no inversor con fuente única de 5 V amplifica un micrófono cuya señal oscila entre −50 y +50 mV. La salida muestra solo las mitades positivas.', q: '¿Qué falta?', l: ['Más ganancia', 'Desplazar la señal a mitad de la alimentación: no puede salir voltaje negativo', 'Un filtro', 'Otro micrófono'], ok: 1, si: 'Se crea una referencia de 2,5 V y se acopla la señal con un capacitor. También se puede usar fuente doble.', no: ['Recortaría también por arriba.', '', 'No cambia el nivel de continua.', 'El micrófono se comporta bien.'] },
preg: [
{ q: 'Un seguidor tiene ganancia 1. ¿Para qué sirve?', o: ['Para nada', 'Para que una fuente débil alimente una carga sin que caiga su voltaje', 'Para invertir', 'Para filtrar'], ok: 1, si: 'Entrada altísima, salida casi cero.', no: 'Recuerda el divisor cargado.' },
{ q: 'La salida está pegada a la alimentación. Las reglas de oro…', o: ['siguen valiendo', 'dejan de valer: $V_+\\ne V_-$', 'valen al revés', 'solo vale la segunda en inversores'], ok: 1, si: 'Ya no puede hacer más esfuerzo por igualarlas.', no: 'Suponen que la salida tiene libertad de moverse.' },
{ q: 'Con offset de 1 mV y ganancia 1000, sin señal, la salida marca…', o: ['1 mV', '0 V', '1 V', '1 µV'], ok: 2, si: 'El offset se amplifica como si fuera señal.', no: 'Está en la entrada.' },
],
explica: { q: 'Explica cómo dos resistencias pueden fijar con exactitud la ganancia de un amplificador muy impreciso.', claves: ['El amplificador tiene muchísima ganancia, pero no se sabe cuánta.', 'Se devuelve una parte de la salida a la entrada para comparar.', 'Corrige hasta que las dos entradas sean iguales.', 'Lo que decide el resultado es la fracción devuelta, y esa la ponen las resistencias.'] },
uso: R`
- **Acondicionar sensores** hasta el rango del ADC.
- **Medir corriente** con una resistencia de pocos miliohmios.
- **Filtros activos y antialias.**
- **Comparadores** con histéresis para niveles y finales de carrera.`,
ref: [['sedra', 'Amplificadores operacionales'], ['horowitz', 'Realimentación y operacionales de precisión']],
};
