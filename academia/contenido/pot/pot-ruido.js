const R = String.raw;
export default {
idea: R`
En un café lleno puedes conversar porque reconoces la voz que te interesa entre todas. Si todos gritan, da igual cuánto te esfuerces: la voz se perdió. Un circuito tiene el mismo problema, y su primera pregunta debe ser: **¿de dónde viene el ruido?** Porque cada fuente se combate de una forma, y la equivocada no sirve de nada.`,
teoria: R`
## Dos familias
**Ruido intrínseco:** nace dentro de los componentes; es aleatorio e inevitable.
**Interferencia:** viene de fuera (red, motores, relojes); tiene forma y causa, y se puede eliminar.
Con un osciloscopio o un espectro se distinguen: el primero es una alfombra pareja; la segunda, picos.

## Ruido intrínseco
$$ e_n=\sqrt{4kTRB} $$ # Térmico o Johnson. Regla: 1 kΩ da 4 nV/√Hz. B es el ancho de banda.
$$ i_n=\sqrt{2qIB} $$ # De disparo: la corriente llega en granos. Importa en fotodiodos.
**Ruido 1/f:** crece hacia bajas frecuencias; domina por debajo de 1–1000 Hz y es la causa de la deriva lenta. No se vence promediando más tiempo: se vence **modulando** la señal (chopper, detección síncrona).
Las fuentes independientes se suman en cuadratura:
$$ e_t=\sqrt{e_1^2+e_2^2+\dots} $$ # 3 y 4 dan 5. Atacar la mayor es lo único que vale la pena.
De valor eficaz a pico a pico: × 6,6 (99,9 % del tiempo).

## Relación señal–ruido
$$ SNR=20\log_{10}\frac{V_s}{V_n},\qquad NF=SNR_{ent}-SNR_{sal} $$ # La figura de ruido dice cuánto empeora un amplificador.

## Cuatro formas en que entra la interferencia
| Acople | Cómo entra | Remedio |
|-|-|-|
| Conductivo | impedancia compartida (tierra común) | conexión en estrella, planos |
| Capacitivo | campo eléctrico de un cable vecino | alejar, blindaje a tierra |
| Inductivo | campo magnético por un lazo | **reducir el área**, trenzar |
| Radiado | onda electromagnética | blindaje completo, filtros |
$$ V_{ind}=2\pi f\,B\,A,\qquad i_{cap}=2\pi f\,C\,V $$ # Los dos crecen con la frecuencia.
!uso Prueba rápida: si el ruido cambia al acercar la mano, es capacitivo; si cambia al girar o juntar los cables, es inductivo.

## Lazos de tierra
Dos equipos conectados a tierra en lugares distintos, más un cable entre ellos, forman un lazo por el que circula corriente de red. Aparecen 50 o 60 Hz. Se rompe con señal diferencial, aislamiento (óptico, magnético) o uniendo el blindaje en un solo extremo a baja frecuencia.

## Reducir ruido con matemática
|Limitar el ancho de banda|el ruido blanco baja con $\sqrt B$|
|Promediar $n$ muestras|baja con $\sqrt n$, si son independientes|
|Detección síncrona|mueve la señal a una frecuencia tranquila y promedia allí|
|Muesca (notch)|quita una frecuencia conocida, como 50 o 60 Hz|
Integrar durante un número entero de ciclos de red (20 ms o 16,7 ms) anula su interferencia: lo hacen los multímetros.
!val $\sqrt n$ solo vale con ruido blanco. Con 1/f o deriva, promediar más allá de cierto punto **empeora**; la varianza de Allan dice cuánto conviene.`,
form: [[R`e_n=\sqrt{4kTRB}`, 'Ruido térmico'], [R`e_t=\sqrt{\sum e_i^2}`, 'Suma de ruidos'], [R`V=2\pi fBA`, 'Voltaje inducido en un lazo'], [R`\sigma_{\bar x}=\sigma/\sqrt n`, 'Promediar']],
ejemplo: { t: 'Un cable de sensor junto a un cable de motor', d: { I: 10, f: 20, r: 3, L: 1, w: 2, R: 10, B: 1000 }, c: ({ I, f, r, L, w, R, B }) => { const Bm = (2e-7 * I) / (r / 100), A = L * (w / 1000), v = 2 * Math.PI * f * 1000 * Bm * A, vt = Math.sqrt(4 * 1.38e-23 * 298 * R * 1000 * B); return { Bm: Bm * 1e6, A: A * 1e4, v: v * 1000, v2: (v * 1000) / 50, v3: (v * 1000) * (r / 30), vt: vt * 1e6, k: v / vt }; }, x: R`
**Datos.** Un par de hilos de sensor separados {{w}} mm corre {{L}} m a {{r}} cm de un cable que lleva {{I}} A pulsantes a {{f}} kHz.
**Incógnita.** Cuánto ruido entra y cómo quitarlo.

**Campo.** $B=\dfrac{\mu_0I}{2\pi r}={{Bm:0}}$ µT.
**Lazo.** $A={{L}}\text{ m}\times{{w}}\text{ mm}={{A:0}}$ cm².
**Voltaje inducido.** $2\pi fBA={{v:0}}$ mV. Cualquier señal de milivoltios quedó sepultada.
**Comparación.** El ruido térmico de {{R}} kΩ en {{B}} Hz es {{vt:2}} µV: miles de veces menor. **Cambiar el amplificador por uno de bajo ruido no serviría de nada.**
**Remedios.** Trenzar el par: el área efectiva se cancela vuelta a vuelta, unas 50 veces menos: {{v2:1}} mV. Alejarlo a 30 cm: {{v3:1}} mV. Los dos juntos, más filtro de 1 kHz: microvoltios.
**Lo mejor.** Trenzar **el cable del motor**: su campo se cancela en el origen, para todos los sensores.
**Interpretación.** Primero se identifica el mecanismo; después se elige el remedio.` },
lab: ['ruido', { S: 1, f: 50, Vcm: 0.5, cm: 80, R: 100, en: 10, B: 10000, n: 1, G: 100 }, ['Calcula el ruido térmico de 100 kΩ y compáralo con la lectura.', 'Reduce el ancho de banda 100 veces: ¿cuánto baja el ruido?', 'Encuentra qué fuente domina y atácala. Mejora otra y comprueba que casi no cambia nada.']],
ej: [
{ n: 1, g: (r) => ({ R: r.de([1, 10, 47, 100, 1000]), B: r.de([100, 1000, 10000, 100000]) }), x: d => `¿Qué ruido térmico eficaz genera una resistencia de ${d.R} kΩ a 25 °C en ${d.B} Hz de ancho de banda? ($k=1{,}38\\times10^{-23}$)`, p: [['e', '$e_n$', 'µV']], s: ({ R, B }) => ({ e: Math.sqrt(4 * 1.38e-23 * 298.15 * R * 1000 * B) * 1e6 }), h: ['$\\sqrt{4kTRB}$ con T = 298 K.'], y: R`{{e:3}} µV eficaces. Pico a pico, unas 6,6 veces más.`, m: [[({ R, B }) => ({ e: Math.sqrt(4 * 1.38e-23 * 25 * R * 1000 * B) * 1e6 }), 'La temperatura va en kelvin.']] },
{ n: 2, g: (r) => ({ a: r.e(2, 20), b: r.e(2, 20), c: r.e(2, 20), k: r.e(2, 5) }), x: 'Tres ruidos independientes miden {{a}}, {{b}} y {{c}} µV eficaces. ¿Cuál es el total? ¿Y si divides entre {{k}} **el mayor**?', p: [['t', 'Total', 'µV'], ['u', 'Tras mejorar', 'µV']], s: ({ a, b, c, k }) => { const q = [a, b, c].sort((x, y) => y - x); return { t: Math.hypot(a, b, c), u: Math.hypot(q[0] / k, q[1], q[2]) }; }, h: ['Raíz de la suma de cuadrados.'], y: R`{{t:2}} µV y {{u:2}} µV.`, m: [[({ a, b, c }) => ({ t: a + b + c }), 'Son independientes: se suman los cuadrados.']] },
{ n: 3, g: (r) => ({ s: r.e(1, 10), n: r.e(20, 200, 20), t: r.e(20, 40, 5), f: r.e(100, 1000, 100) }), x: 'Una señal de {{s}} mV tiene {{n}} mV eficaces de ruido blanco. Se muestrea a {{f}} Hz. ¿Cuál es la SNR en dB? ¿Cuántas muestras hay que promediar para llegar a {{t}} dB y cuánto tiempo toma?', p: [['q', 'SNR', 'dB'], ['m', 'Muestras', ''], ['T', 'Tiempo', 's']], s: ({ s, n, t, f }) => { const m = ((n / s) * 10 ** (t / 20)) ** 2; return { q: 20 * Math.log10(s / n), m, T: m / f }; }, h: ['Promediar $m$ mejora la amplitud en $\\sqrt m$.'], y: R`SNR = {{q:1}} dB. $m=\left(\frac ns10^{SNR/20}\right)^2={{m:0}}$ muestras, {{T:1}} s. Solo sirve si la señal no cambia en ese tiempo.`, m: [[({ s, n, t }) => ({ m: (n / s) * 10 ** (t / 20) }), 'El ruido baja con la raíz de m: hay que elevar al cuadrado.']] },
],
falla: { t: 'un filtro que no quita el ruido', x: 'Una lectura de temperatura oscila 3 °C con periodo de unos 4 segundos. Le ponen un filtro digital de 1 Hz y la oscilación sigue igual. El muestreo es de 10 Hz y la red, de 60 Hz.', q: '¿Qué está pasando?', l: ['El filtro está mal programado', 'Los 60 Hz aparecen como alias lento: 60 no es múltiplo exacto de la tasa real de muestreo', 'La temperatura cambia de verdad', 'El sensor tiene ruido 1/f'], ok: 1, si: 'Si la tasa real es 10,04 Hz, $|60-6\\times10{,}04|=0{,}24$ Hz: 4 segundos. Se quita antes del ADC con un RC, o integrando ciclos completos de red.', no: ['Quita lo que está por encima de 1 Hz; esto está por debajo.', '', '3 °C cada 4 s no es una temperatura física de ese sensor.', 'No tendría un periodo tan definido.'] },
preg: [
{ q: 'Dos ruidos de 10 y 1 µV. Eliminas por completo el de 1. El total baja…', o: ['un 10 %', 'un 0,5 %', 'a la mitad', 'a cero'], ok: 1, si: '$\\sqrt{101}=10{,}05$.', no: 'Ataca siempre al mayor.' },
{ q: '¿Cuándo promediar más **no** ayuda?', o: ['Con ruido blanco', 'Con deriva o ruido 1/f', 'Con ruido térmico', 'Siempre ayuda'], ok: 1, si: 'Lo que promedias ya cambió.', no: 'La regla de la raíz supone muestras independientes alrededor de un valor fijo.' },
{ q: 'Una interferencia cambia cuando trenzas los cables. El acople es…', o: ['conductivo', 'inductivo', 'térmico', 'óptico'], ok: 1, si: 'Trenzar anula el área del lazo.', no: '¿Qué magnitud depende del área entre los dos hilos?' },
],
explica: { q: 'Explica por qué no sirve comprar un amplificador más caro si el ruido viene del cable del motor.', claves: ['Hay ruido que nace dentro del circuito y ruido que entra de fuera.', 'El amplificador caro solo reduce el de dentro.', 'El de fuera es mucho mayor y se suma en cuadratura: domina.', 'Se quita acortando, trenzando, alejando o blindando.'] },
uso: R`
- **Robots:** separar potencia y señal, y trenzar los motores.
- **Celdas de carga:** integrar ciclos de red.
- **IMU:** varianza de Allan para elegir el filtro.
- **Diagnóstico:** primero el espectro, después el remedio.`,
ref: [['ott', 'Acoples, blindaje, tierras y ruido intrínseco'], ['horowitz', 'Ruido y su medición'], ['smithdsp', 'Ruido, promedio y filtros']],
};
