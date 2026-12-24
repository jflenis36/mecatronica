import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un ADC es una regla que mide voltajes, con marcas cada cierto tramo, y alguien que mira la regla muchas veces por segundo. Lo que cae entre dos marcas se redondea; lo que ocurre entre dos miradas se pierde.

Casi todos los errores al leer sensores vienen de olvidar uno de esos dos límites.`,
teoria: R`
## Los dos límites
$$ LSB=\frac{V_{ref}}{2^n},\qquad f_s>2f_{max} $$ # Resolución en amplitud y en tiempo (Nyquist).
|8 bits|0,39 %|19,5 mV a 5 V|
|12 bits|0,024 %|0,81 mV a 3,3 V|
|16 bits|0,0015 %|50 µV a 3,3 V|
$$ \text{código}=\left\lfloor\frac{V}{V_{ref}}2^n\right\rfloor,\qquad SNR=6{,}02n+1{,}76\ \text{dB} $$ # El redondeo se comporta como un ruido de LSB/√12.

## Alias
Una frecuencia mayor que $f_s/2$ no desaparece: se **disfraza** de otra menor.
$$ f_{alias}=|f-k\,f_s| $$ # k es el entero que la lleva a la banda 0…f_s/2.
Ninguna matemática posterior puede distinguirla. El filtro antialias debe ser analógico y estar **antes** del ADC.

## Cómo miden por dentro
| Tipo | Idea | Velocidad / bits |
|-|-|-|
| Flash | $2^n-1$ comparadores a la vez | gigahercios, 6–8 bits |
| SAR | búsqueda binaria con un DAC | hasta unos MS/s, 10–18 bits |
| Sigma–delta | 1 bit muy rápido y mucho promedio | lento, 16–24 bits |
| Doble rampa | carga y descarga cronometradas | lentísimo, muy estable: multímetros |
El SAR es el de los microcontroladores: en $n$ pasos adivina $n$ bits, como "más alto, más bajo".

## La entrada no es ideal
Al muestrear, un capacitor interno $C_s$ debe cargarse a través de tu fuente antes de que se abra la llave:
$$ t_{muestreo}\ge(R_s+R_{int})\,C_s\,\ln(2^{n+1}) $$ # Para quedar a medio LSB. 12 bits: 9 constantes de tiempo.
Con 100 kΩ y 10 pF son 9 µs. Si lees dos canales seguidos y uno "contagia" al otro, es esto. Solución: seguidor, más tiempo de muestreo o un capacitor de 10–100 nF en el pin.

## Errores reales
Offset y ganancia se corrigen calibrando. La **no linealidad** (INL, DNL), no. Y la **referencia** es la regla misma: si $V_{ref}$ es la alimentación de la tarjeta, su ruido y su deriva van directo a la medida. Con sensores resistivos se alimenta el divisor con la misma referencia: el error se cancela (**medida ratiométrica**).
**Bits efectivos:** $ENOB=\dfrac{SINAD-1{,}76}{6{,}02}$. Uno de 12 bits en un micro suele dar 9–10.

## Promediar para ganar bits
Sumar $4^k$ muestras y dividir entre $2^k$ gana $k$ bits, **siempre que** haya al menos 1 LSB de ruido. Sin ruido, todas dan lo mismo y no se gana nada.

## DAC: el camino inverso
Escalera R–2R, o un PWM filtrado: con $n$ bits de PWM y un RC cuyo corte esté 100 veces por debajo de su frecuencia se obtiene un DAC lento y gratis.`,
form: [[R`LSB=V_{ref}/2^n`, 'Resolución'], [R`f_{alias}=|f-kf_s|`, 'Alias'], [R`SNR=6{,}02n+1{,}76`, 'Relación señal–ruido ideal'], [R`t\ge RC\ln2^{n+1}`, 'Tiempo de adquisición']],
ejemplo: { t: 'Medir la corriente de un motor con PWM', d: { I: 20, R: 5, G: 25, Vr: 3.3, n: 12, f: 20 }, c: ({ I, R, G, Vr, n, f }) => { const V = (I * R) / 1000, L = (Vr * 1000) / 2 ** n; return { mV: I * R, V: V * G, L, r: (L / (R * G)) * 1000, c: Math.floor(((I / 2 * R * G) / 1000 / Vr) * 2 ** n), al: Math.abs(f * 1000 - 1000 * 20), al2: Math.abs(20000 - 3 * 7000) / 1000, P: I * I * R / 1000, t: 9 * 11 * 8 / 1000, u: (100 * V * G) / Vr }; }, x: R`
**Datos.** Hasta {{I}} A por una resistencia de {{R}} mΩ, amplificador con $G={{G}}$, ADC de {{n}} bits a {{Vr}} V. PWM de {{f}} kHz.
**Incógnitas.** Resolución y **cuándo** muestrear.

**Escala.** {{I}} A × {{R}} mΩ = {{mV}} mV; amplificado, {{V:2}} V: usa el {{u:0}} % del rango.
**Resolución.** $LSB={{L:3}}$ mV, equivalente a {{r:1}} mA. A media corriente el código es {{c:0}}.
**El problema.** La corriente tiene un rizado a {{f}} kHz. Muestreando a 7 kHz sin sincronizar, ese rizado aparece como una oscilación falsa de {{al2:0}} kHz: alias.
**La solución.** Disparar el ADC **en el centro** de cada pulso de PWM. Ahí la corriente pasa justo por su valor medio, y además está lejos de los flancos ruidosos.
**Impedancia.** La salida del amplificador es baja; con 11 kΩ y 8 pF de por medio harían falta 9 constantes: {{t:1}} µs.
**Interpretación.** Este es un muestreo que viola Nyquist a propósito y funciona: como está sincronizado, el alias cae exactamente en frecuencia cero. Los controladores de motor lo hacen en hardware, sin gastar CPU. La resistencia disipa {{P:0}} W a plena corriente.` },
lab: ['adc', { f: 12, A: 1.4, fs: 100, b: 4, Vr: 3.3, int: 0, fc: 500 }, ['Sube los bits de 2 a 8 y mira la escalera.', 'Baja la frecuencia de muestreo a 13 Hz con señal de 12 Hz. ¿Qué frecuencia ves?', 'Activa la interferencia y busca el filtro que evita el alias.']],
ej: [
{ n: 1, g: (r) => ({ n: r.de([8, 10, 12, 16]), V: r.de([2.5, 3.3, 5]), p: r.e(0.1, 0.9, 0.05) }), x: d => `Un ADC de ${d.n} bits con referencia de ${f(d.V)} V mide ${f(d.p * d.V, 4)} V. ¿Cuánto vale un LSB y qué código entrega?`, p: [['l', 'LSB', 'mV'], ['c', 'Código', '', 0.01]], piso: { c: 1.1 }, s: ({ n, V, p }) => ({ l: (V * 1000) / 2 ** n, c: Math.floor(p * 2 ** n + 1e-6) }), h: ['$LSB=V_{ref}/2^n$.'], y: R`$LSB={{l:4}}$ mV y código {{c}}.`, m: [[({ n, V }) => ({ l: (V * 1000) / n }), 'Se divide entre $2^n$, no entre $n$.']] },
{ n: 2, g: (r) => ({ s: r.de([100, 200, 500, 1000]), q: r.e(0.6, 3.4, 0.2) }), x: d => `Se muestrea a ${d.s} Hz una señal de ${f(d.q * d.s)} Hz sin filtro. ¿A qué frecuencia aparece?`, p: [['a', 'Alias', 'Hz']], piso: { a: 0.5 }, s: ({ s, q }) => { const k = Math.round(q); return { a: Math.abs(q - k) * s, k }; }, h: ['Resta el múltiplo de $f_s$ más cercano.'], y: R`$|f-{{k}}f_s|={{a:1}}$ Hz.`, m: [[({ s, q }) => ({ a: q * s - s / 2 }), 'Se resta un múltiplo entero de la frecuencia de muestreo.']] },
{ n: 3, g: (r) => ({ n: r.de([10, 12, 16]), R: r.e(1, 100), C: r.e(4, 20, 2), k: r.e(1, 4) }), x: 'Un ADC de {{n}} bits tiene un capacitor de muestreo de {{C}} pF y la fuente es de {{R}} kΩ. ¿Cuánto tiempo mínimo de muestreo necesita para quedar a medio LSB? Además, ¿cuántas muestras debes sumar para ganar {{k}} bits por sobremuestreo?', p: [['t', 'Tiempo', 'µs'], ['m', 'Muestras', '']], s: ({ n, R, C, k }) => ({ t: (R * C * (n + 1) * Math.LN2) / 1000, m: 4 ** k }), h: ['$t=RC\\ln2^{n+1}$ y kΩ·pF = ns.', 'Cada bit cuesta cuadruplicar las muestras.'], y: R`$t={{t:3}}$ µs. $4^{ {{k}} }={{m}}$ muestras.`, m: [[({ k }) => ({ m: 2 ** k }), 'El ruido baja con la raíz: hacen falta 4 veces más por bit.']] },
],
falla: { t: 'una temperatura que sube cuando arranca el wifi', x: 'Un termistor en divisor desde 3,3 V se lee con el ADC de un ESP32, cuya referencia interna es de 1,1 V. Cada transmisión de wifi, la temperatura "sube" 2 °C.', q: '¿Por qué?', l: ['El wifi calienta el sensor', 'La alimentación cae al transmitir; el divisor baja con ella y la referencia no', 'El termistor capta radio', 'El código tiene un error'], ok: 1, si: 'Dos remedios: medir ratiométricamente, o alimentar el divisor desde una referencia estable y sincronizar la lectura con la radio en reposo.', no: ['No en milisegundos.', '', 'Con capacitor en el pin sería muy poco.', 'La correlación con la alimentación es física.'] },
preg: [
{ q: 'Un filtro digital después del ADC, ¿puede quitar el alias?', o: ['Sí, si es de orden alto', 'No: ya es indistinguible de una señal real', 'Sí, con más bits', 'Solo a baja temperatura'], ok: 1, si: 'Hay que evitarlo antes.', no: 'Las muestras de las dos señales son idénticas.' },
{ q: '¿Qué ADC eliges para una balanza?', o: ['Flash', 'Sigma–delta de 24 bits', 'SAR de 10 bits', 'Un comparador'], ok: 1, si: 'Lenta y con muchísima resolución: justo lo suyo.', no: 'El peso cambia despacio y se quieren pasos diminutos.' },
{ q: 'Promedias 1000 lecturas de un ADC cuya entrada no tiene nada de ruido. ¿Ganas resolución?', o: ['Sí, 5 bits', 'No: todas las lecturas son iguales', 'Sí, 10 bits', 'Depende de la referencia'], ok: 1, si: 'Un poco de ruido ayuda: por eso a veces se agrega a propósito (dither).', no: 'El promedio de números idénticos es el mismo número.' },
],
explica: { q: 'Explica los dos errores que comete quien mide con una regla de pocas marcas y mirando de vez en cuando.', claves: ['Lo que cae entre dos marcas se redondea.', 'Lo que pasa entre dos miradas no se ve.', 'Si algo se mueve muy rápido, puede parecer que se mueve lento o al revés, como las ruedas en el cine.', 'Más marcas arreglan lo primero; mirar más seguido o quitar lo rápido, lo segundo.'] },
uso: R`
- **Lectura de sensores** en microcontroladores.
- **Control de motores:** muestreo sincronizado con el PWM.
- **IMU y micrófonos digitales:** sigma–delta dentro del sensor.
- **Generar señales** con PWM y un RC.`,
ref: [['ti_adc', 'Especificaciones y errores de convertidores'], ['horowitz', 'Conversión A/D y D/A'], ['smithdsp', 'ADC y DAC, teorema de muestreo']],
};
