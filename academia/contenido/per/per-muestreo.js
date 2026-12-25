import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
En las películas antiguas, las ruedas de las carretas parecen girar **hacia atrás**. La cámara toma 24 fotos por segundo; si entre foto y foto la rueda da casi una vuelta completa, el ojo cree que retrocedió un poquito.

Un microcontrolador que lee un sensor es esa cámara. Si toma pocas fotos, inventa movimientos que no existen, y **ningún programa posterior puede descubrir el engaño**.`,
teoria: R`
## Dos operaciones distintas
|**Muestrear**|quedarse con instantes, cada $T_s=1/f_s$|
|**Cuantizar**|redondear cada valor a $b$ bits|
La primera pierde lo que pasa entre muestras; la segunda agrega un error pequeño.

## Teorema del muestreo
$$ f_s>2\,f_{max} $$ # Nyquist–Shannon. Si se cumple, la señal continua se reconstruye **exactamente** con funciones sinc.
La frecuencia $f_s/2$ se llama de **Nyquist**. En la práctica, 5–10 veces la frecuencia de interés: los filtros reales no son un muro.

## Aliasing
Una senoide de frecuencia $f$ muestreada a $f_s$ da los mismos números que otra de frecuencia
$$ f_a=\left\lvert f-f_s\operatorname{red}\!\left(\frac f{f_s}\right)\right\rvert $$ # red: entero más cercano. El resultado siempre cae entre 0 y f_s/2.
**Por qué:** $\cos(2\pi(f+kf_s)nT_s)=\cos(2\pi fnT_s+2\pi kn)$, y sumar vueltas enteras no cambia nada.
La única defensa es un **filtro analógico antes** del conversor. Después ya es tarde.

## El filtro previo
RC de primer orden: atenúa 20 dB por década. Para que lo que se pliega quede por debajo de un escalón de cuantización hacen falta varios órdenes o, mejor, **sobremuestrear** mucho y filtrar en digital.

## Ruido de cuantización
$$ q=\frac{V_{ref}}{2^b},\qquad\sigma_q=\frac q{\sqrt{12}},\qquad SNR=6{,}02\,b+1{,}76\ \text{dB} $$ # Para una senoide que ocupa todo el rango.
Si la señal usa solo la décima parte del rango, pierdes 20 dB: más de 3 bits.
**Sobremuestreo:** promediar 4 veces más muestras gana **1 bit**, siempre que haya algo de ruido que las disperse.

## Señal discreta
$$ x[n]=x(nT_s),\qquad\Omega=2\pi f/f_s\ \text{rad/muestra} $$
Los sistemas lineales e invariantes quedan descritos por su respuesta al impulso: $y[n]=\sum_kh[k]\,x[n-k]$ (**convolución**).

## Salir al mundo analógico
El DAC mantiene el valor entre muestras (**retención de orden cero**): retrasa $T_s/2$ y atenúa cerca de Nyquist: $-3{,}9$ dB en $f_s/2$.

## Elegir la frecuencia, paso a paso
1. ¿Cuál es la frecuencia más alta que **interesa**? (no la más alta que existe).
2. ¿Qué otras frecuencias entran por el sensor? Busca motores, red eléctrica y resonancias.
3. Elige $f_s$ de 10 a 20 veces la que interesa y un filtro analógico que apague todo lo que se plegaría sobre ella.
4. Comprueba cambiando $f_s$: los picos reales se quedan quietos.

## Ritmo constante
La fluctuación del instante (*jitter*) $\delta t$ produce un error $2\pi fA\,\delta t$: con 1 kHz y 10 µs, 6 % de la amplitud. Muestrea con temporizador y DMA, nunca con ¦delay()¦.`,
form: [[R`f_s>2f_{max}`, 'Muestreo'], [R`f_a=\lvert f-kf_s\rvert`, 'Frecuencia falsa'], [R`SNR=6{,}02b+1{,}76`, 'Cuantización (dB)'], [R`e\approx2\pi fA\,\delta t`, 'Fluctuación del reloj']],
ejemplo: { t: 'Un acelerómetro en un motor', d: { fs: 200, fv: 237, fb: 40, b: 12, Vr: 3.3, sen: 300, A: 0.05, fc: 50 }, c: ({ fs, fv, fb, b, Vr, sen, A, fc }) => { const fa = Math.abs(fv - fs * Math.round(fv / fs)), q = (Vr * 1000) / 2 ** b, sq = q / Math.sqrt(12), at = 1 / Math.sqrt(1 + (fv / fc) ** 2), f2 = 2000, V = A * sen; return { fa, q, sq, g: (1000 * sq) / sen, V, snr: 20 * Math.log10(V / Math.SQRT2 / sq), max: 6.02 * b + 1.76, at: 100 * at, bt: 100 / Math.sqrt(1 + (fb / fc) ** 2), f2, ov: f2 / fs, bits: Math.log2(f2 / fs) / 2 }; }, x: R`
**Situación.** Interesa la vibración de {{fb}} Hz de un eje. El motor también vibra a {{fv}} Hz. Se muestrea a {{fs}} Hz.
**Lo que aparece.** $\lvert237-200\rvert={{fa}}$ Hz: una vibración **falsa**, pegada a la de 40 Hz. Nadie podría distinguirlas en los datos.
**Un RC de {{fc}} Hz antes del ADC** deja pasar {{at:0}} % de los 237 Hz, pero también baja la de 40 Hz a {{bt:0}} %. Insuficiente y dañino.
**Mejor:** muestrear a {{f2}} Hz. Los 237 Hz quedan en su sitio; un filtro digital los quita con limpieza y luego se diezma a 200 Hz.
**De regalo:** promediar {{ov:0}} muestras gana {{bits:1}} bits.
**Resolución.** {{b}} bits en {{Vr}} V: $q={{q:3}}$ mV, $\sigma_q={{sq:3}}$ mV. Con {{sen}} mV/g son {{g:2}} mg.
**Señal** de {{A}} g: {{V:0}} mV de amplitud. SNR de {{snr:0}} dB, lejos de los {{max:0}} dB teóricos: la señal usa 1 % del rango. Una ganancia de 50 antes del ADC lo arregla.
**Interpretación.** Los dos errores (plegamiento y rango desperdiciado) se corrigen **antes** de convertir. El código no puede.` },
lab: ['adc', { f: 12, A: 1.4, fs: 100, b: 4, Vr: 3.3, int: 0, fc: 500 }, ['Fija f = 90 Hz con fs = 100: ¿qué frecuencia ves?', 'Sube de 4 a 12 bits y mira el error.', 'Agrega una interferencia y luego baja el filtro previo.']],
ej: [
{ n: 1, g: (r) => ({ f: r.e(20, 900, 10), s: r.de([100, 200, 250, 500, 1000]) }), x: 'Una vibración de {{f}} Hz se muestrea a {{s}} Hz. ¿Qué frecuencia aparente verás? ¿Hay aliasing?', p: [['a', 'Aparente', 'Hz'], ['q', '¿Aliasing?', '', [['s', 'Sí'], ['n', 'No']]]], piso: { a: 0.5 }, s: ({ f, s }) => ({ a: Math.abs(f - s * Math.round(f / s)), q: f > s / 2 ? 's' : 'n' }), h: ['Resta el múltiplo de $f_s$ más cercano.'], y: R`{{a}} Hz.`, m: [[({ f, s }) => ({ a: f % s }), 'El resto sirve solo si es menor que $f_s/2$: resta el múltiplo más **cercano**.']] },
{ n: 2, g: (r) => ({ b: r.de([8, 10, 12, 16]), V: r.de([3.3, 5]), p: r.e(2, 100) }), x: d => `Un ADC de ${d.b} bits y ${f(d.V, 1)} V mide una senoide que ocupa el ${d.p} % del rango (pico a pico). ¿Escalón, en mV? ¿SNR por cuantización? ¿Cuántos bits aprovecha realmente?`, p: [['q', 'Escalón', 'mV'], ['s', 'SNR', 'dB'], ['n', 'Bits útiles', 'bits']], s: ({ b, V, p }) => { const s = 6.02 * b + 1.76 + 20 * Math.log10(p / 100); return { q: (V * 1000) / 2 ** b, s, n: (s - 1.76) / 6.02 }; }, h: ['$6{,}02b+1{,}76+20\\log(\\text{fracción})$.'], y: R`{{q:3}} mV; {{s:1}} dB; {{n:1}} bits.`, m: [[({ b }) => ({ s: 6.02 * b + 1.76 }), 'Eso vale solo si ocupa todo el rango.']] },
{ n: 3, g: (r) => ({ f: r.e(100, 5000, 100), t: r.e(1, 50), k: r.e(2, 5), h: r.e(10, 60, 5), s: r.de([200, 500, 1000]) }), x: d => `a) Una senoide de ${d.f} Hz se muestrea con fluctuación de ${d.t} µs. ¿Qué error máximo hay, en % de la amplitud? b) ¿Cuántas veces hay que sobremuestrear para ganar ${d.k} bits? c) Un RC de ${d.h} Hz filtra antes de muestrear a ${d.s} Hz: ¿cuántos dB atenúa en la frecuencia de Nyquist?`, p: [['e', 'Error', '%'], ['N', 'Veces', ''], ['A', 'Atenuación', 'dB']], s: ({ f, t, k, h, s }) => ({ e: 200 * Math.PI * f * t * 1e-6, N: 4 ** k, A: 10 * Math.log10(1 + (s / 2 / h) ** 2) }), h: ['$2\\pi f\\,\\delta t$.', '$4^k$.', '$10\\log(1+(f/f_c)^2)$.'], y: R`{{e:2}} %; {{N}} veces; {{A:1}} dB.`, m: [[({ k }) => ({ N: 2 ** k }), 'Cada bit cuesta 4 veces más muestras: el ruido baja con la raíz.']] },
],
falla: { t: 'una vibración de 10 Hz que nadie encuentra', x: 'Un registrador a 100 Hz muestra una oscilación limpia de 10 Hz en una máquina. Los mecánicos buscan una semana. La única frecuencia real cercana es el zumbido de un transformador de 110 Hz... o eso dice un osciloscopio.', q: '¿Cómo se confirma y corrige?', l: ['Promediando más', 'Cambiando la frecuencia de muestreo: si el pico se mueve, es falso; se corrige con filtro analógico', 'Cambiando el sensor', 'Con un filtro digital de 10 Hz'], ok: 1, si: 'Una señal real no cambia de frecuencia porque tú muestrees distinto. |110 − 100| = 10.', no: ['El falso también sobrevive al promedio.', '', 'El sensor mide bien.', 'Ocultaría también una vibración real.'] },
preg: [
{ q: 'El filtro contra aliasing debe estar…', o: ['en el programa', 'antes del ADC, analógico', 'en el DAC', 'en la gráfica'], ok: 1, si: 'Tras muestrear, la falsa y la verdadera son idénticas.', no: '¿Se puede distinguir después?' },
{ q: 'Muestrear a exactamente 2f una senoide puede dar…', o: ['la señal perfecta', 'todo ceros, si caes en los cruces', 'el doble', 'ruido'], ok: 1, si: 'Por eso la desigualdad es estricta.', no: 'Dibuja un seno y toma los cruces por cero.' },
{ q: 'Una señal pequeña en un ADC de 12 bits…', o: ['usa los 12 bits', 'desperdicia bits', 'no se mide', 'se amplifica sola'], ok: 1, si: 'Ajusta la ganancia para llenar el rango.', no: '¿Cuántos escalones recorre?' },
],
explica: { q: 'Explica con la rueda de la carreta qué es el aliasing y por qué no se arregla después.', claves: ['Se toman fotos cada cierto tiempo.', 'Si gira casi una vuelta entre fotos, parece ir al revés.', 'Las fotos son idénticas a las de una rueda lenta.', 'Mirando solo las fotos no hay forma de saberlo.'] },
uso: R`
- **Todo sensor con ADC.**
- **Encoders:** pulsos perdidos si se leen lento.
- **Audio:** 44,1 kHz para oír hasta 20 kHz.
- **Imágenes:** el muaré es aliasing en el espacio.`,
ref: [['oppenheim', 'Muestreo de señales continuas'], ['smithdsp', 'Conversión analógico-digital'], ['fraden', 'Interfaz de sensores']],
};
