const R = String.raw;
export default {
idea: R`
Para saber cuánto pesas no te fías de la aguja en el instante en que saltas sobre la balanza: esperas, o miras el promedio de su vaivén. Acabas de filtrar. Y pagaste el precio universal de todo filtro: **esperar**.

Quitar ruido y reaccionar rápido son deseos opuestos. Diseñar un filtro es negociar entre los dos.`,
teoria: R`
## Dos familias
| | FIR | IIR |
|-|-|-|
| Ecuación | $y[n]=\sum b_kx[n-k]$ | además usa salidas anteriores |
| Estable | siempre | depende de los polos |
| Fase | puede ser lineal: no deforma | la deforma |
| Costo | muchos coeficientes | pocos |
| Uso | audio, imagen, análisis | control en tiempo real |

## Promedio móvil
$$ y[n]=\frac1M\sum_{k=0}^{M-1}x[n-k],\qquad\text{retardo}=\frac{M-1}2T_s $$ # Reduce el ruido blanco √M veces. Anula exactamente f = k·f_s/M: elige M para matar 50 o 60 Hz.

## Paso bajo de un polo: el más útil de todos
$$ y\mathrel{+}=\alpha\,(x-y),\qquad\alpha=1-e^{-2\pi f_c/f_s}\approx\frac{T_s}{T_s+\tau} $$ # Una línea de código. Retardo a bajas frecuencias: τ = 1/(2πf_c). Reduce ruido por √(α/(2−α)).

## Segundo orden (biquad)
$$ y[n]=b_0x[n]+b_1x[n-1]+b_2x[n-2]-a_1y[n-1]-a_2y[n-2] $$
Con cinco números se hace paso bajo, alto, banda o **muesca** (notch). Filtros mayores se construyen encadenando biquads, por estabilidad numérica.
**Butterworth:** el más plano; 40 dB/década con orden 2 y retardo $\sqrt2/(2\pi f_c)$.
**Muesca** en $f_0$: ceros sobre el círculo unidad, polos justo adentro con radio $r$. Ancho $\approx(1-r)f_s/\pi$.

## Fase cero
Filtrar los datos **hacia adelante y luego hacia atrás** cancela el retardo. Perfecto para analizar grabaciones; imposible en vivo, porque usa el futuro.

## Mediana
Ordena las últimas $M$ muestras y toma la del medio. **Elimina picos aislados** (ultrasonido, LiDAR) sin suavizar bordes. No es lineal: no tiene respuesta en frecuencia.
Regla: primero mediana corta (3 o 5) para los disparates, luego paso bajo para el ruido.

## El precio en control
Un filtro en el lazo resta fase:
$$ \Delta\varphi=\arctan\frac{f}{f_c}\ \text{(un polo)} $$ # Con f_c = 10 veces el cruce, 6°. Con 2 veces, 27°.
Si el retardo no se puede pagar, hace falta un **modelo**: eso es Kalman.

## Derivar señales ruidosas
Derivar multiplica por $2\pi f$: amplifica justo lo que sobra. Siempre con paso bajo:
$$ D(s)=\frac{s}{\tau s+1} $$

## Detalles de quien ya sufrió
- Inicializa la salida con la **primera muestra**, no con cero.
- Un filtro diseñado a 1 kHz no sirve a 500 Hz: los coeficientes dependen de $f_s$.
- En enteros, cuida el redondeo: con α pequeño, la salida puede congelarse.`,
form: [[R`y\mathrel{+}=\alpha(x-y)`, 'Paso bajo de un polo'], [R`\alpha=1-e^{-2\pi f_c/f_s}`, 'Su coeficiente'], [R`\text{retardo}=\frac{M-1}{2}T_s`, 'Promedio móvil'], [R`\Delta\varphi=\arctan(f/f_c)`, 'Fase perdida']],
ejemplo: { t: 'Elegir filtro para una celda de carga', d: { fs: 500, s: 8, obj: 1, f0: 60, fc: 5 }, c: ({ fs, s, obj, f0, fc }) => { const M = Math.ceil((s / obj) ** 2), a = 1 - Math.exp((-2 * Math.PI * fc) / fs), an = (2 * (obj / s) ** 2) / (1 + (obj / s) ** 2), H60 = (m) => Math.abs(Math.sin((Math.PI * f0 * m) / fs) / (m * Math.sin((Math.PI * f0) / fs))), M2 = Math.round((fs / f0) * 8); return { M, rm: (1000 * (M - 1)) / 2 / fs, a, rr: Math.sqrt(a / (2 - a)), sf: s * Math.sqrt(a / (2 - a)), tau: 1000 / (2 * Math.PI * fc), an, tn: (1000 * -1) / (fs * Math.log(1 - an)), fcn: (-Math.log(1 - an) * fs) / 2 / Math.PI, h60: 100 * H60(M), M2, h2: 100 * H60(M2), r2: (1000 * (M2 - 1)) / 2 / fs, g60: 100 / Math.sqrt(1 + (f0 / fc) ** 2), st: 1000 * 4.6 / (2 * Math.PI * fc) }; }, x: R`
**Problema.** Celda leída a {{fs}} Hz con {{s}} g de ruido; se quiere ±{{obj}} g, y hay zumbido de {{f0}} Hz.
**Promedio móvil.** Para bajar el ruido 8 veces: $M=8^2={{M}}$ muestras. Retardo {{rm:0}} ms. Deja pasar {{h60:1}} % de los 60 Hz.
**Afinando M.** {{M2}} muestras son casi 8 ciclos exactos de 60 Hz: pasa solo {{h2:1}} %, con retardo parecido ({{r2:0}} ms).
**Un polo a {{fc}} Hz.** $\alpha=1-e^{-2\pi5/500}={{a:4}}$. El ruido baja a {{sf:1}} g: todavía no cumple. Los 60 Hz pasan al {{g60:0}} %.
**Un polo que cumpla.** Hace falta $\alpha={{an:4}}$: corte en {{fcn:2}} Hz y constante de {{tn:0}} ms.
**Comparación justa.** Para el mismo ruido, los dos cuestan un retardo de decenas de milisegundos: el ruido solo se compra con tiempo. El promedio, además, mata el zumbido; el polo cuesta una multiplicación y ninguna memoria.
**Decisión.** Para pesar algo quieto, promedio de {{M2}}. Para una balanza que controla un motor, menos filtro y mejor blindaje.
**Interpretación.** Antes de filtrar más, pregúntate de dónde sale el ruido: quitarlo en el cable no retrasa nada.` },
lab: ['filtro', { t: 'un', fc: 12, M: 10, f: 4, ni: 0.5, nb: 0.2, cua: false }, ['Baja fc a 4 Hz: ¿cuánto se retrasa la señal?', 'Prueba el promedio con M = 20 y mira la interferencia.', 'Compara la muesca con el paso bajo: ¿cuál respeta mejor la señal?']],
ej: [
{ n: 1, g: (r) => ({ M: r.e(4, 50), f: r.de([100, 200, 500, 1000]), s: r.e(2, 30) }), x: 'Se promedian {{M}} muestras tomadas a {{f}} Hz con ruido de {{s}} unidades. ¿Qué ruido queda? ¿Qué retardo introduce? ¿Cuál es la primera frecuencia que anula?', p: [['r', 'Ruido', ''], ['t', 'Retardo', 'ms'], ['z', 'Primer cero', 'Hz']], s: ({ M, f, s }) => ({ r: s / Math.sqrt(M), t: ((M - 1) * 500) / f, z: f / M }), h: ['$\\sigma/\\sqrt M$; $(M-1)T_s/2$; $f_s/M$.'], y: R`{{r:2}}; {{t:1}} ms; {{z:1}} Hz.`, m: [[({ M, s }) => ({ r: s / M }), 'Baja con la raíz de M.']] },
{ n: 2, g: (r) => ({ c: r.e(1, 40), f: r.de([200, 500, 1000]), s: r.e(2, 20) }), x: 'Filtro de un polo con corte {{c}} Hz a {{f}} Hz de muestreo. ¿α? ¿Constante de tiempo? ¿Qué ruido queda si entran {{s}} unidades?', p: [['a', 'α', '', 0.01], ['t', 'τ', 'ms'], ['r', 'Ruido', '']], s: ({ c, f, s }) => { const a = 1 - Math.exp((-2 * Math.PI * c) / f); return { a, t: 1000 / 2 / Math.PI / c, r: s * Math.sqrt(a / (2 - a)) }; }, h: ['$1-e^{-2\\pi f_c/f_s}$.', '$\\sqrt{\\alpha/(2-\\alpha)}$.'], y: R`α = {{a:4}}; {{t:1}} ms; {{r:2}}.`, m: [[({ c }) => ({ t: 1000 / c }), 'Es $1/(2\\pi f_c)$.'], [({ c, f }) => ({ a: c / f }), 'Falta el $2\\pi$ (y la exponencial).']] },
{ n: 3, g: (r) => ({ w: r.e(1, 10), k: r.e(2, 12), M: r.e(2, 20), f: r.de([500, 1000]), p: r.e(35, 60) }), x: d => `Un lazo cruza a ${d.w} Hz con ${d.p}° de margen de fase. Se agrega un paso bajo de un polo en ${d.w * d.k} Hz y un promedio de ${d.M} muestras a ${d.f} Hz. ¿Cuántos grados resta cada uno y qué margen queda?`, p: [['a', 'El polo', '°'], ['b', 'El promedio', '°'], ['c', 'Margen', '°']], s: ({ w, k, M, f, p }) => { const D = 180 / Math.PI, a = Math.atan(1 / k) * D, b = (360 * w * (M - 1)) / 2 / f; return { a, b, c: p - a - b }; }, h: ['$\\arctan(f/f_c)$.', 'Retardo puro: $360\\,f\\,T$.'], y: R`{{a:1}}° y {{b:1}}°: quedan {{c:1}}°.`, m: [[({ w, M, f }) => ({ b: (360 * w * M) / f }), 'El retardo es la **mitad** de la ventana.']] },
],
falla: { t: 'un robot que empezó a oscilar al "limpiar" el sensor', x: 'Un robot equilibrista funcionaba con ruido audible en los motores. Alguien promedió 40 lecturas del giroscopio. El ruido se fue… y el robot cae.', q: '¿Qué pasó?', l: ['El giroscopio se dañó', 'El retardo del filtro consumió el margen de fase', 'Faltan más muestras', 'La batería'], ok: 1, si: 'Con 200 Hz, 40 muestras son casi 100 ms. Un péndulo de esa altura no perdona. Menos filtro, o un filtro complementario.', no: ['El dato está bien, solo tarde.', '', 'Lo empeoraría.', 'Coincidencia.'] },
preg: [
{ q: 'Contra picos aislados disparatados conviene…', o: ['promedio móvil', 'mediana', 'muesca', 'nada'], ok: 1, si: 'El promedio reparte el disparate; la mediana lo descarta.', no: '¿Qué hace un 9999 en un promedio de cinco?' },
{ q: 'Filtrar ida y vuelta (fase cero) no sirve en control porque…', o: ['es caro', 'necesita muestras futuras', 'es inestable', 'atenúa poco'], ok: 1, si: 'Es solo para datos grabados.', no: '¿Con qué dato empieza la pasada de vuelta?' },
{ q: 'Cambiaste el lazo de 1 kHz a 500 Hz y no tocaste el filtro. Ahora su corte…', o: ['es igual', 'bajó a la mitad', 'se duplicó', 'desapareció'], ok: 1, si: 'Los coeficientes están atados a f_s.', no: 'Mira la fórmula de α.' },
],
explica: { q: 'Explica con la balanza del baño por qué no existe un filtro perfecto.', claves: ['Para quitar el vaivén hay que esperar.', 'Mientras esperas, la información es vieja.', 'Si algo cambia de verdad, te enteras tarde.', 'Se elige según cuánto retardo tolera el uso.'] },
uso: R`
- **Todos los sensores de un robot.**
- **Electrocardiograma:** muesca de 50/60 Hz.
- **Audio.**
- **Derivada del PID.**`,
ref: [['oppenheim', 'Diseño de filtros'], ['smithdsp', 'Promedio móvil y filtros recursivos'], ['astrompid', 'Filtrado de la derivada']],
};
