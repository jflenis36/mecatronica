import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un músico oye un acorde y nombra las tres notas. Le llegó **una** sola onda de presión, y su oído la separó en ingredientes. La transformada de Fourier hace lo mismo con cualquier señal: le das una mezcla en el tiempo y te devuelve la receta en frecuencias.

Con ella, un ruido confuso de motor se vuelve una frase clara: "el rodamiento de la izquierda, pista externa".`,
teoria: R`
## La DFT
Para $N$ muestras:
$$ X[k]=\sum_{n=0}^{N-1}x[n]\,e^{-j2\pi kn/N} $$ # Producto interno de tu señal con una onda de k ciclos. Grande si se parecen.
La casilla $k$ corresponde a la frecuencia
$$ f_k=k\,\frac{f_s}N,\qquad\Delta f=\frac{f_s}N=\frac1{T_{total}} $$ # La resolución depende **solo** de cuánto tiempo grabaste, no de lo rápido que muestreaste.
**Amplitud** de una senoide: $A=2\lvert X[k]\rvert/N$ (para $k=0$, sin el 2). Las casillas por encima de $N/2$ son espejo.

## FFT
Cooley y Tukey (1965): dividir en pares e impares, una y otra vez. De $N^2$ a $N\log_2N$ operaciones. Con $N=1024$: de un millón a diez mil.

## Fuga espectral
La DFT supone que tu trozo **se repite** para siempre. Si no contiene un número entero de ciclos, el empalme tiene un salto y la energía se derrama a las casillas vecinas.
Remedio: **ventana**, que lleva los extremos a cero.
| Ventana | Ancho del pico | Fuga | Uso |
|-|-|-|-|
| Rectangular | 2 casillas | −13 dB | ciclos exactos, impactos |
| Hann | 4 | −31 dB | la de siempre |
| Blackman | 6 | −58 dB | tono débil junto a uno fuerte |
| Plana | 9 | −70 dB | medir amplitudes |
Al usar ventana, corrige la amplitud: con Hann, multiplica por 2.

## Rellenar con ceros
Dibuja más puntos entre casillas: la curva se ve más suave, pero **no** separa dos tonos cercanos. Eso solo lo da grabar más.

## Promediar espectros (Welch)
El espectro de una señal ruidosa es a su vez ruidoso. Se parte la grabación en tramos solapados al 50 %, se promedia la potencia: el suelo queda liso y los tonos resaltan.

## Tiempo y frecuencia a la vez
**Espectrograma:** una FFT cada tramo corto. Tramo corto: ves cuándo. Tramo largo: ves qué. No se puede tener todo:
$$ \Delta t\cdot\Delta f\ge\frac1{4\pi} $$ # Principio de incertidumbre, aquí sin nada cuántico.

## Convolución
$$ x*h\ \longleftrightarrow\ X\cdot H $$ # Filtrar en el tiempo es multiplicar en frecuencia. Con filtros largos, ir y volver por FFT es más rápido.

## Receta para un espectro confiable
1. Quita la media (si no, la casilla 0 lo tapa todo) y la tendencia lenta.
2. Elige la duración por la resolución que necesitas y $f_s$ por la frecuencia máxima.
3. Aplica la ventana, calcula la FFT, corrige la amplitud.
4. Promedia varios tramos y grafica en **decibelios**: los tonos débiles también cuentan.

## Leer un espectro de máquina
Con giro $f_r$: desbalance → 1×; desalineación → 2×; engranaje → dientes × $f_r$, con bandas laterales a ±$f_r$; rodamiento → múltiplos **no enteros**.`,
form: [[R`X[k]=\sum x[n]e^{-j2\pi kn/N}`, 'DFT'], [R`\Delta f=f_s/N=1/T`, 'Resolución'], [R`A=2\lvert X[k]\rvert/N`, 'Amplitud'], [R`x*h\leftrightarrow XH`, 'Convolución']],
ejemplo: { t: 'DFT a mano y luego diagnóstico', d: { fs: 8, N: 8, a: 3, b: 1, F: 2000, M: 1024, rpm: 1450, z: 20 }, c: ({ fs, N, a, b, F, M, rpm, z }) => { const x = Array.from({ length: N }, (_, n) => a * Math.cos((2 * Math.PI * n) / N) + b * Math.sin((2 * Math.PI * 2 * n) / N)), X = (k) => [x.reduce((s, v, n) => s + v * Math.cos((2 * Math.PI * k * n) / N), 0), -x.reduce((s, v, n) => s + v * Math.sin((2 * Math.PI * k * n) / N), 0)], o = {}; x.forEach((v, i) => (o[`x${i}`] = v)); const df = F / M, fr = rpm / 60; return { ...o, r1: X(1)[0], i1: X(1)[1], r2: X(2)[0], i2: X(2)[1], A1: (2 * Math.hypot(...X(1))) / N, A2: (2 * Math.hypot(...X(2))) / N, df, T: M / F, fr, fg: z * fr, k: fr / df, kr: Math.round(fr / df), sep: 1, Ts: 1 / 0.5, Mn: 2 ** Math.ceil(Math.log2(F / 0.5)), op: M * M, of: M * Math.log2(M) }; }, x: R`
**Ocho muestras** de $3\cos(2\pi t)+\operatorname{sen}(4\pi t)$ a {{fs}} Hz:
{{x0:2}}; {{x1:2}}; {{x2:2}}; {{x3:2}}; {{x4:2}}; {{x5:2}}; {{x6:2}}; {{x7:2}}.
**Casilla 1** (1 Hz): $X[1]={{r1:0}}$, real pura → amplitud $2\times12/8={{A1:0}}$. ✓
**Casilla 2** (2 Hz): $X[2]={{i2:0}}j$, imaginaria pura → amplitud {{A2:0}}; el signo negativo dice "seno". ✓
De ocho números revueltos salieron las dos ondas exactas.
**Un caso real.** Motor a {{rpm}} rpm, acelerómetro a {{F}} Hz, {{M}} muestras.
- Resolución: $\Delta f={{df:2}}$ Hz (grabación de {{T:2}} s).
- Giro: {{fr:2}} Hz, en la casilla {{k:1}}: cae **entre** dos casillas, así que hay fuga. Ventana de Hann.
- Engranaje de {{z}} dientes: {{fg:0}} Hz, con bandas laterales a ±{{fr:1}} Hz: se separan bien.
**Separar 24,2 de 24,7 Hz** (deslizamiento de un motor) exige $\Delta f\le0{,}5$: al menos {{Ts:0}} s, es decir, {{Mn}} muestras. Muestrear más rápido no ayuda.
**Costo.** DFT directa: {{op}} productos. FFT: {{of:0}}.
**Interpretación.** Dos preguntas antes de grabar: ¿frecuencia máxima? (define $f_s$) y ¿qué tan juntos están los tonos? (define cuánto tiempo).` },
lab: ['espectro', { m: 'dos', f1: 50, df: 12, a2: 0.3, n: 512, v: true, r: 0.1 }, ['Acerca los dos tonos a 1 Hz: ¿con cuántas muestras se separan?', 'Quita la ventana y busca un tono débil (a2 = 0,03).', 'Pasa al motor: ¿qué picos reconoces?']],
ej: [
{ n: 1, g: (r) => ({ f: r.de([500, 1000, 2000, 5000, 10000]), N: r.de([256, 512, 1024, 2048, 4096]), k: r.e(5, 100) }), x: 'Con {{f}} Hz y {{N}} muestras, ¿qué resolución tiene la DFT? ¿Qué frecuencia es la casilla {{k}}? ¿Cuánto duró la grabación?', p: [['d', '$\\Delta f$', 'Hz'], ['q', 'Casilla', 'Hz'], ['T', 'Duración', 's']], s: ({ f, N, k }) => ({ d: f / N, q: (k * f) / N, T: N / f }), h: ['$f_s/N$.'], y: R`{{d:3}} Hz; {{q:2}} Hz; {{T:3}} s.`, m: [[({ f, N, k }) => ({ q: (k * f) / N / 2 }), 'La casilla $N$ corresponde a $f_s$, no a $f_s/2$.']] },
{ n: 2, g: (r) => ({ a: r.e(-9, 9), b: r.e(-9, 9), c: r.e(-9, 9), d: r.e(-9, 9) }), x: 'Calcula a mano la DFT de [{{a}}, {{b}}, {{c}}, {{d}}]: casillas 0, 1 y 2.', p: [['A', '$X[0]$', '', 0.001], ['B', 'Re $X[1]$', '', 0.001], ['C', 'Im $X[1]$', '', 0.001], ['D', '$X[2]$', '', 0.001]], piso: { A: 0.05, B: 0.05, C: 0.05, D: 0.05 }, s: ({ a, b, c, d }) => ({ A: a + b + c + d, B: a - c, C: d - b, D: a - b + c - d }), h: ['Para $N=4$, los factores son $1,-j,-1,j$.'], y: R`{{A}}; {{B}} + ({{C}})j; {{D}}.`, m: [[({ b, d }) => ({ C: b - d }), 'El signo del exponente es negativo: $-jb+jd$.']] },
{ n: 3, g: (r) => ({ r: r.e(900, 3600, 60), z: r.e(12, 40), s: r.e(2, 20) / 10, f: r.de([2000, 5000, 10000]) }), x: d => `Un eje a ${d.r} rpm mueve un engranaje de ${d.z} dientes. a) ¿A qué frecuencia engrana? b) Se sospechan dos tonos separados ${f(d.s, 1)} Hz: ¿cuántos segundos hay que grabar como mínimo? c) A ${d.f} Hz, ¿qué potencia de 2 de muestras se elige?`, p: [['g2', 'Engrane', 'Hz'], ['T', 'Tiempo', 's'], ['N', 'Muestras', '', 0.001]], s: ({ r, z, s, f }) => ({ g2: (z * r) / 60, T: 1 / s, N: 2 ** Math.ceil(Math.log2(f / s) - 1e-9) }), h: ['$z\\,n/60$; $1/\\Delta f$; redondea hacia arriba.'], y: R`{{g2:1}} Hz; {{T:2}} s; {{N}} muestras.`, m: [[({ r, z }) => ({ g2: z * r }), 'Las rpm son por minuto.']] },
],
falla: { t: 'un tono que mide 30 % menos de lo real', x: 'Un calibrador genera una vibración de exactamente 1,00 g a 100 Hz. El analizador muestra 0,70 g repartidos en varias casillas.', q: '¿Qué pasa?', l: ['Sensor dañado', 'Fuga: 100 Hz cae entre casillas; usar ventana (plana) y corregir su ganancia', 'Aliasing', 'Falta amplificar'], ok: 1, si: 'La energía está, pero repartida. Otra opción: elegir N para que haya ciclos enteros.', no: ['Fallaría en todas las frecuencias.', '', 'Cambiaría la frecuencia, no la amplitud.', 'Taparía el error solo en ese caso.'] },
preg: [
{ q: 'Para separar dos frecuencias muy cercanas hay que…', o: ['muestrear más rápido', 'grabar más tiempo', 'rellenar con ceros', 'amplificar'], ok: 1, si: 'Δf = 1/T.', no: '¿De qué depende la resolución?' },
{ q: 'En un espectro de motor, un pico a 1× la velocidad sugiere…', o: ['rodamiento', 'desbalance', 'engranaje', 'red eléctrica'], ok: 1, si: 'Una fuerza que da una vuelta por vuelta.', no: '¿Qué fuerza se repite una vez por giro?' },
{ q: 'La ventana de Hann…', o: ['mejora la resolución', 'reduce la fuga y ensancha el pico', 'elimina el ruido', 'evita el aliasing'], ok: 1, si: 'Nada es gratis: pico al doble de ancho.', no: 'Mira la tabla.' },
],
explica: { q: 'Explica con el acorde y el músico qué hace la transformada de Fourier.', claves: ['Llega una sola onda mezclada.', 'Se compara con cada nota posible.', 'Las que se parecen dan un número grande.', 'El resultado es la receta: cuánto hay de cada una.'] },
uso: R`
- **Mantenimiento predictivo.**
- **Identificación de resonancias** para filtros muesca.
- **Audio y radio.**
- **Compresión:** JPEG y MP3 usan parientes cercanos.`,
ref: [['oppenheim', 'Transformada discreta y FFT'], ['smithdsp', 'La DFT y sus aplicaciones'], ['strang', 'La FFT como factorización']],
};
