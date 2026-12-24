import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un gráfico de escalera puede imitar una curva si los escalones son muchos y finos. Un inversor hace eso con el tiempo: solo sabe dar todo o nada, pero cambiando el ancho de miles de pulsos dibuja una senoidal casi perfecta.

Así una batería mueve el motor trifásico de un auto, de un dron o de un robot industrial.`,
teoria: R`
## Del puente H a la senoidal
**Onda cuadrada:** simple, con armónicos fuertes. Su fundamental es $\frac4\pi V=1{,}27V$ y el tercer armónico, un tercio de ella.
**PWM senoidal:** se compara una senoidal (moduladora) con un triángulo rápido (portadora).
$$ V_{1}=m_a\,V_{dc}\ \text{(monofásico, puente completo)},\qquad m_a=\frac{\hat V_{mod}}{\hat V_{tri}}\le1 $$ # Amplitud pico de la fundamental. Con m_a > 1 se sobremodula y vuelven los armónicos bajos.
Los armónicos se van cerca de la frecuencia de la portadora, donde la inductancia del motor los filtra casi sin esfuerzo: $I_h=V_h/(h\,\omega L)$.
|Bipolar|la salida salta de +V a −V; armónicos en $m_f$|
|Unipolar|salta entre 0 y ±V; armónicos en $2m_f$, la mitad de rizado|

## Distorsión
$$ THD=\frac{\sqrt{\sum_{h\ge2}V_h^2}}{V_1} $$ # 48 % en onda cuadrada. En la corriente de un motor con PWM, pocos por ciento.

## Trifásico
Tres medios puentes con moduladoras a 120°. Con PWM senoidal, la tensión máxima entre líneas es
$$ \hat V_{LL}=\frac{\sqrt3}2V_{dc}=0{,}866\,V_{dc} $$ # Sin aprovechar todo el bus.
**Modulación vectorial (SVPWM):** los 8 estados del puente son 6 vectores activos y 2 nulos. El voltaje deseado se arma alternando los dos vectores vecinos y los nulos. Llega a $V_{dc}$ entre líneas: **15 % más** con el mismo hardware. Se logra igual sumando a las tres fases la misma señal, $-\frac{\max+\min}2$, que se cancela entre líneas.

## Mover un motor: V/f
El flujo del motor es proporcional a $V/f$. Para mantenerlo constante, voltaje y frecuencia suben juntos hasta la velocidad nominal; más allá, $V$ ya no puede crecer y el flujo baja: hay velocidad a cambio de par (**debilitamiento de campo**). Con ¦FOC¦, que verás en actuadores, se controla par y flujo por separado.

## Tiempo muerto
Cada conmutación pierde un trocito de voltaje, $\Delta V\approx V_{dc}\,t_m\,f_{sw}\cdot2$, cuyo signo depende de la corriente. A baja velocidad deforma la onda y produce tirones. Se compensa por software.

## Efectos en la instalación
- **$dv/dt$:** miles de V/µs. Con cable largo hay reflexiones que duplican el voltaje en el motor.
- **Corrientes de modo común** que vuelven por los rodamientos y los pican.
- Remedios: cable apantallado conectado a tierra en 360° en los dos extremos, filtros $dv/dt$, anillo de tierra en el eje.

## Conectado a la red
Para inyectar energía solar hay que sincronizarse con la fase de la red (PLL), dar corriente con THD < 5 % y desconectarse si la red cae (**anti-isla**), para no electrocutar a quien la repara.`,
form: [[R`V_1=m_aV_{dc}`, 'Fundamental (monofásico)'], [R`\hat V_{LL}=0{,}866V_{dc}`, 'Trifásico senoidal'], [R`THD=\sqrt{\sum V_h^2}/V_1`, 'Distorsión'], [R`V/f=cte`, 'Flujo constante']],
ejemplo: { t: '¿Alcanza la batería para el motor del robot?', d: { Vb: 48, Vn: 30, fn: 200, fs: 20, L: 0.2, tm: 0.5 }, c: ({ Vb, Vn, fn, fs, L, tm }) => { const s = (0.866 * Vb) / Math.SQRT2, v = Vb / Math.SQRT2; return { s, v, sm: (0.866 * 40) / Math.SQRT2, vm: 40 / Math.SQRT2, mf: fs * 1000 / fn, dI: (Vb / 8) / (L * fs) , dt: 2 * Vb * tm * 1e-6 * fs * 1000, p: (100 * 2 * tm * 1e-6 * fs * 1000), f2: fn * (40 / Math.SQRT2) / Vn, r: 200 / 14 }; }, x: R`
**Datos.** Motor de {{Vn}} V eficaces entre líneas a {{fn}} Hz. Batería de {{Vb}} V, que baja a 40 V al descargarse. PWM de {{fs}} kHz, inductancia de fase {{L}} mH, tiempo muerto {{tm}} µs.
**Incógnita.** ¿Llega a su velocidad nominal?

**Senoidal.** $V_{LL}=\dfrac{0{,}866\,V_{dc}}{\sqrt2}$: {{s:1}} V con batería llena, {{sm:1}} V descargada. **No alcanza.**
**Vectorial.** $V_{dc}/\sqrt2$: {{v:1}} V llena, {{vm:1}} V descargada. Sirve hasta poco antes del final.
**Con batería baja.** La velocidad con par pleno queda en $f=200\cdot\dfrac{ {{vm:1}} }{ {{Vn}} }={{f2:0}}$ Hz.
**Pulsos por ciclo.** $m_f=f_{sw}/f_1={{mf:0}}$: buena onda (se recomienda > 15–20).
**Rizado.** Del orden de $\dfrac{V_{dc}}{8Lf}={{dI:1}}$ A.
**Tiempo muerto.** Quita hasta {{dt:2}} V, un {{p:0}} % del bus. A baja velocidad, cuando el motor necesita 1 V, eso lo es todo: hay que compensarlo.
**Interpretación.** El cambio de senoidal a vectorial es solo software y vale lo mismo que una batería con un 15 % más de voltaje.` },
lab: ['inversor', { m: 'uni', V: 48, ma: 0.8, f: 50, mf: 21, R: 10, L: 5 }, ['Compara el espectro de la onda cuadrada con el de PWM: ¿dónde están ahora los armónicos?', 'Sube la inductancia y mira la corriente, no el voltaje.', 'Pasa de 1 en la modulación: ¿qué armónicos reaparecen?']],
ej: [
{ n: 1, g: (r) => ({ V: r.e(24, 400, 8), m: r.e(0.3, 1, 0.1) }), x: d => `Un puente completo con bus de ${d.V} V usa PWM senoidal con $m_a=${f(d.m)}$. ¿Cuánto vale la fundamental, en pico y eficaz?`, p: [['p', 'Pico', 'V'], ['e', 'Eficaz', 'V']], s: ({ V, m }) => ({ p: m * V, e: (m * V) / Math.SQRT2 }), h: ['$V_1=m_aV_{dc}$.'], y: R`{{p:1}} V de pico, {{e:1}} V eficaces.`, m: [[({ V, m }) => ({ p: (m * V) / 2 }), 'Eso es para medio puente. El completo aplica todo el bus.']] },
{ n: 2, g: (r) => ({ V: r.de([24, 48, 310, 565]), k: r.e(0.62, 0.7, 0.01) }), x: d => `Un motor pide ${f(d.V * d.k, 1)} V eficaces entre líneas y el bus es de ${d.V} V. ¿Qué máximo da la modulación senoidal y cuál la vectorial? ¿Con cuál alcanza?`, p: [['s', 'Senoidal', 'V'], ['v', 'Vectorial', 'V'], ['q', 'Alcanza', '', [['a', 'Con las dos'], ['v', 'Solo con la vectorial'], ['n', 'Con ninguna']]]], s: ({ V, k }) => { const s = (0.8660254 * V) / Math.SQRT2, v = V / Math.SQRT2, x = V * k; return { s, v, q: x <= s ? 'a' : x <= v ? 'v' : 'n' }; }, h: ['Pico entre líneas: $0{,}866V_{dc}$ y $V_{dc}$.', 'Divide entre √2.'], y: R`{{s:1}} V y {{v:1}} V eficaces.`, m: [[({ V }) => ({ v: V }), 'Ese es el pico: pásalo a valor eficaz.']] },
{ n: 3, g: (r) => ({ V: r.e(20, 200, 10), f: r.de([50, 60, 100]), L: r.e(2, 20, 2), R: r.e(2, 20, 2), h: r.de([3, 5, 7]) }), x: 'Una onda cuadrada de ±{{V}} V y {{f}} Hz alimenta {{R}} Ω en serie con {{L}} mH. Sus armónicos impares valen $\\frac{4V}{h\\pi}$ de pico. Halla la corriente pico de la fundamental y la del armónico {{h}}. ¿Qué porcentaje de la fundamental es?', p: [['a', '$I_1$', 'A'], ['b', '$I_h$', 'A'], ['c', 'Cociente', '%']], s: ({ V, f, L, R, h }) => { const w = (2 * Math.PI * f * L) / 1000, q = (k) => (4 * V) / (k * Math.PI) / Math.hypot(R, k * w); return { a: q(1), b: q(h), c: (100 * q(h)) / q(1) }; }, h: ['$I_h=V_h/\\sqrt{R^2+(h\\omega L)^2}$.'], y: R`$I_1={{a:3}}$ A, $I_h={{b:4}}$ A, {{c:1}} %. La bobina filtra: en voltaje sería $100/h$ %.`, m: [[({ V, f, L, R, h }) => ({ b: (4 * V) / (h * Math.PI) / Math.hypot(R, (2 * Math.PI * f * L) / 1000) }), 'La reactancia también se multiplica por h.']] },
],
falla: { t: 'rodamientos que se dañan desde que se instaló el variador', x: 'Un motor trabajó diez años conectado directo a la red. Le ponen un variador y en seis meses los rodamientos tienen marcas como de tabla de lavar. Los cambian y vuelve a pasar.', q: '¿Cuál es la causa?', l: ['La velocidad es mayor', 'El PWM induce corriente de modo común que se descarga por las bolas', 'El rodamiento es más barato', 'Falta grasa'], ok: 1, si: 'Se corrige con anillo de tierra en el eje, rodamiento aislado en un extremo y cable apantallado bien conectado.', no: ['Podría acortar la vida, pero no dibujar ese patrón.', '', 'Ocurre con cualquier marca.', 'Deja otras huellas.'] },
preg: [
{ q: '¿Para qué sirve una frecuencia de portadora alta?', o: ['Para dar más voltaje', 'Para alejar los armónicos, que la inductancia filtra fácil', 'Para bajar pérdidas', 'Para girar más rápido'], ok: 1, si: 'A cambio, más pérdidas de conmutación.', no: 'La fundamental la decide la moduladora.' },
{ q: 'Un motor de 60 Hz se alimenta a 30 Hz con el voltaje completo. ¿Qué ocurre?', o: ['Gira a la mitad sin problema', 'El flujo se duplicaría: el hierro se satura y la corriente se dispara', 'No arranca', 'Gira al doble'], ok: 1, si: 'Por eso V y f bajan juntos.', no: '$\\Phi\\propto V/f$.' },
{ q: 'Al sumar la misma señal a las tres fases, el motor…', o: ['recibe más corriente', 'no lo nota: solo ve diferencias entre fases', 'gira al revés', 'se frena'], ok: 1, si: 'Es el truco para aprovechar el 15 % extra del bus.', no: 'El voltaje entre líneas es la resta.' },
],
explica: { q: 'Explica cómo un aparato que solo prende y apaga puede fabricar una onda suave.', claves: ['Prende y apaga miles de veces por segundo.', 'Cambia poco a poco cuánto dura cada encendido.', 'El motor o un filtro solo sienten el promedio.', 'Si los anchos suben y bajan como una senoidal, el promedio también.'] },
uso: R`
- **Drivers BLDC** y servomotores.
- **Variadores industriales.**
- **Energía solar** y sistemas de respaldo.
- **Calentamiento por inducción** a decenas de kilohercios.`,
ref: [['mohan', 'Inversores PWM y modulación vectorial'], ['krause', 'Convertidores para accionamientos'], ['hughes', 'Inversores y V/f']],
};
