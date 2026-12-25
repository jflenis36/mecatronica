import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un capacitor es un balde y una resistencia es la llave que lo llena. Al principio el agua cae con fuerza; cuando el balde está casi lleno, apenas gotea. Nunca se llena de golpe. Ese "tardar" es útil: sirve para medir tiempos, filtrar ruido y sostener la energía de un chip.

En el libro cargaste un capacitor. Aquí vemos los tres casos con un mismo método, y qué pasa cuando hay dos almacenes que se pasan la energía.`,
teoria: R`
## Los dos que recuerdan
| | Capacitor | Inductor |
|-|-|-|
| Ley | $i=C\dfrac{dv}{dt}$ | $v=L\dfrac{di}{dt}$ |
| Energía | $\frac12Cv^2$ | $\frac12Li^2$ |
| No puede saltar | el voltaje | la corriente |
| Al conectar | parece un cable | parece abierto |
| Al estabilizar (DC) | parece abierto | parece un cable |

## Un solo almacén: primer orden
Kirchhoff en RC: $V=RC\,\dot v+v$. La solución, y la de **cualquier** circuito de primer orden, es
$$ x(t)=x_\infty+(x_0-x_\infty)\,e^{-t/\tau},\qquad\tau=RC\ \text{ o }\ \tau=\frac LR $$ # Solo hacen falta el valor inicial, el final y τ. R es la de Thévenin vista por el almacén.
|$1\tau$|63,2 %|
|$3\tau$|95 %|
|$5\tau$|99,3 %|
Tiempo para pasar de un valor a otro: $t=\tau\ln\dfrac{x_\infty-x_0}{x_\infty-x}$. Tiempo de subida 10–90 %: $2{,}2\tau$. Frecuencia de corte equivalente: $f_c=\dfrac1{2\pi\tau}$.

## Dos almacenes: segundo orden
Un RLC serie cumple $L\ddot q+R\dot q+\frac qC=V$. Es **la misma ecuación** que masa–amortiguador–resorte: $L\leftrightarrow m$, $R\leftrightarrow c$, $1/C\leftrightarrow k$.
$$ \omega_n=\frac1{\sqrt{LC}},\qquad\zeta=\frac R2\sqrt{\frac CL} $$ # Raíces: s = −ζωₙ ± ωₙ√(ζ²−1).
|$\zeta<1$|oscila; sobrepaso $e^{-\pi\zeta/\sqrt{1-\zeta^2}}$|
|$\zeta=1$|lo más rápido sin oscilar|
|$\zeta>1$|lento, sin oscilar|
La energía va y viene entre el campo eléctrico y el magnético, y la resistencia la gasta.

## Lo que esto explica en una tarjeta
- **Desacoplo.** Un chip que pide 100 mA en 5 ns a través de 20 nH de pista vería caer $L\,\Delta i/\Delta t=0{,}4$ V. Un capacitor de 100 nF pegado a sus pines entrega esa carga y solo baja $\Delta v=I\Delta t/C=5$ mV.
- **Campaneo.** Una pista (L) y la entrada de un MOSFET (C) forman un RLC casi sin amortiguar. Una resistencia de 10–100 Ω en serie lo calma.
- **Rebote.** Un botón rebota 1–10 ms; un RC de unos 10 ms más una entrada con [[histéresis]] lo limpia.

## Componentes reales
Un capacitor tiene resistencia (ESR) e inductancia (ESL) en serie: por encima de su frecuencia propia se comporta como bobina. Un electrolítico sirve para energía; uno cerámico, para rapidez. Se usan juntos. Y un cerámico X5R a su voltaje nominal puede perder **más de la mitad** de su capacitancia.`,
form: [[R`x(t)=x_\infty+(x_0-x_\infty)e^{-t/\tau}`, 'Primer orden'], [R`\tau=RC,\ \tau=L/R`, 'Constantes de tiempo'], [R`\omega_n=1/\sqrt{LC},\ \zeta=\frac R2\sqrt{C/L}`, 'RLC serie'], [R`\Delta v=I\Delta t/C`, 'Caída de un capacitor']],
ejemplo: { t: 'Reinicio automático de un microcontrolador', d: { V: 3.3, R: 10, C: 1, Vu: 2.0, tm: 5 }, c: ({ V, R, C, Vu, tm }) => { const tau = R * C, t = -tau * Math.log(1 - Vu / V), Cm = tm / (-R * Math.log(1 - Vu / V)); return { tau, t, Cm, Cn: 0.47, tn: -R * 0.47 * Math.log(1 - Vu / V), I: V / R, td: 5 * 10 * C, tq: 1000 * R * C * 5 / 1000 }; }, x: R`
**Datos.** La entrada de reinicio se libera al pasar de {{Vu}} V. La alimentación es de {{V}} V y tarda en estabilizarse {{tm}} ms. Se propone $R={{R}}$ kΩ a la alimentación y $C={{C}}$ µF a tierra.
**Incógnita.** ¿El chip espera lo suficiente?

**Valores.** Inicial $v_0=0$, final $v_\infty={{V}}$ V, $\tau=RC={{tau:0}}$ ms.
**Tiempo hasta {{Vu}} V.**
$$ t=\tau\ln\frac{ {{V}}-0}{ {{V}}-{{Vu}} }={{t:2}}\ \text{ms} $$
**Mínimo necesario.** Para {{tm}} ms bastaría $C={{Cm:2}}$ µF. Con {{Cn}} µF daría {{tn:2}} ms: justo por debajo. Se queda 1 µF.
**Interpretación.** Falta un detalle: si la energía se corta un instante, $C$ sigue cargado y **no habrá reinicio**. Un diodo de $C$ hacia la alimentación lo descarga rápido. Los supervisores integrados hacen esto mejor por unos centavos, y miden el voltaje de verdad en lugar de suponerlo.` },
lab: ['rlc', { t: 'rlc', o: 'esc', V: 5, R: 40, L: 10, C: 1, f: 500 }, ['Encuentra la resistencia que da el amortiguamiento crítico.', 'Multiplica C por 4: ¿cuánto cambian la frecuencia y el amortiguamiento?', 'Pasa a RC con onda cuadrada y busca cuándo la salida deja de alcanzar el valor final.']],
ej: [
{ n: 1, g: (r) => ({ R: r.de([1, 2.2, 4.7, 10, 22, 47, 100]), C: r.de([0.1, 0.47, 1, 2.2, 4.7, 10]), V: r.de([3.3, 5, 12]), p: r.e(30, 90, 10) }), x: d => `Un capacitor de ${f(d.C)} µF descargado se carga con ${f(d.R)} kΩ desde ${f(d.V)} V. ¿Cuánto vale τ? ¿Cuánto tarda en llegar al ${d.p} % de la fuente?`, p: [['T', '$\\tau$', 'ms'], ['t', 'Tiempo', 'ms']], s: ({ R, C, p }) => ({ T: R * C, t: -R * C * Math.log(1 - p / 100) }), h: ['kΩ × µF = ms.', '$t=-\\tau\\ln(1-p)$.'], y: R`$\tau={{T:3}}$ ms y $t={{t:3}}$ ms.`, m: [[({ R, C, p }) => ({ t: (R * C * p) / 100 }), 'La carga no es lineal: usa el logaritmo.']] },
{ n: 2, g: (r) => ({ L: r.e(5, 200, 5), R: r.e(5, 100, 5), V: r.de([12, 24]), k: r.e(50, 90, 10) }), x: 'Una electroválvula de {{L}} mH y {{R}} Ω se conecta a {{V}} V. ¿Qué corriente final toma y cuánto tarda en llegar al {{k}} % de ella? Al apagarla con un diodo ideal, ¿cuánto tarda en caer al 10 %?', p: [['I', 'Final', 'A'], ['t', 'Subida', 'ms'], ['a', 'Apagado', 'ms']], s: ({ L, R, V, k }) => ({ I: V / R, t: (-L / R) * Math.log(1 - k / 100), a: (L / R) * Math.log(10), T: L / R }), h: ['$\\tau=L/R$: mH/Ω = ms.', 'Al apagar: $e^{-t/\\tau}=0{,}1$.'], y: R`$I=V/R={{I:3}}$ A, $\tau={{T:3}}$ ms. Sube en {{t:3}} ms y cae en $\tau\ln10={{a:3}}$ ms.`, m: [[({ L, R, k }) => ({ t: (L * R * -Math.log(1 - k / 100)) / 1000 }), 'En un inductor $\\tau=L/R$, no $LR$.']] },
{ n: 3, g: (r) => ({ L: r.de([1, 2.2, 4.7, 10, 22, 47]), C: r.de([1, 2.2, 4.7, 10, 22, 100]), z: r.e(0.2, 0.7, 0.1) }), x: d => `Un filtro LC tiene ${f(d.L)} µH y ${f(d.C)} µF. ¿A qué frecuencia oscila sin pérdidas? ¿Qué resistencia en serie da $\\zeta=${f(d.z)}$ y qué sobrepaso tendría?`, p: [['f', '$f_n$', 'kHz'], ['R', '$R$', 'Ω'], ['s', 'Sobrepaso', '%']], s: ({ L, C, z }) => ({ f: 1 / (2 * Math.PI * Math.sqrt(L * C * 1e-12)) / 1000, R: 2 * z * Math.sqrt(L / C), s: 100 * Math.exp((-Math.PI * z) / Math.sqrt(1 - z * z)) }), h: ['$R=2\\zeta\\sqrt{L/C}$.'], y: R`$f_n={{f:2}}$ kHz, $R={{R:3}}$ Ω, sobrepaso {{s:1}} %.`, m: [[({ L, C, z }) => ({ R: 2 * z * Math.sqrt(C / L) }), 'Es $\\sqrt{L/C}$, la impedancia característica.']] },
],
falla: { t: 'un microcontrolador que se cuelga al encender un LED de potencia', x: 'Cada vez que se enciende un LED de 1 A, el microcontrolador se reinicia. La fuente es de 5 A y el multímetro marca 5,02 V estables. El osciloscopio muestra caídas de 1,5 V que duran 2 µs.', q: '¿Qué falta?', l: ['Una fuente más grande', 'Capacitores de desacoplo junto al chip y al LED: la inductancia del cable impide que la corriente llegue a tiempo', 'Un LED más pequeño', 'Bajar la frecuencia del micro'], ok: 1, si: 'La fuente puede dar la corriente, pero no en microsegundos. El multímetro promedia y no lo ve.', no: ['5 A alcanzan de sobra.', '', 'Escondería el defecto.', 'No cambia la caída.'] },
preg: [
{ q: 'En el instante de conectar, un capacitor descargado se comporta como…', o: ['un circuito abierto', 'un cable', 'una batería', 'una resistencia'], ok: 1, si: 'Por eso hay un pico de corriente al encender equipos con grandes capacitores.', no: 'Su voltaje es cero y no puede saltar.' },
{ q: 'Subes R en un RLC serie hasta $\\zeta=3$. La respuesta…', o: ['oscila más', 'se vuelve más lenta, sin oscilar', 'es instantánea', 'se vuelve inestable'], ok: 1, si: 'Domina la raíz lenta, cerca de $1/RC$.', no: 'Compara con una puerta con un cierre demasiado duro.' },
{ q: '¿Cuánto tarda un RC en llegar "por completo" a su valor final?', o: ['1 τ', '3 τ', '5 τ', 'En teoría nunca; en la práctica, 5 τ'], ok: 3, si: 'Queda un 0,7 %, menor que casi cualquier tolerancia.', no: 'La exponencial se acerca sin tocar.' },
],
explica: { q: 'Explica por qué un capacitor se carga rápido al principio y lento al final, usando el balde y la llave.', claves: ['Lo que empuja es la diferencia entre la fuente y el capacitor.', 'Al inicio esa diferencia es grande y entra mucha corriente.', 'A medida que se llena, empuja menos y entra menos.', 'Con más resistencia o más capacidad, todo tarda más.'] },
uso: R`
- **Desacoplo** en cada chip: 100 nF pegado al pin.
- **Filtros de entrada** y antirrebote.
- **Precarga** de capacitores grandes para limitar el pico de encendido.
- **Solenoides:** cuánto tardan en actuar y en soltar.`,
ref: [['sadiku', 'Circuitos de primer y segundo orden'], ['scherz', 'Capacitores, inductores y transitorios'], ['ott', 'Desacoplo de alimentación']],
};
