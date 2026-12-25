import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
A veces no sabes cuánto vale algo, pero sí **cómo cambia**. Una taza de café se enfría más rápido cuanto más caliente está. No conoces su temperatura en una hora, pero esa frase basta para calcularla.

Una ecuación diferencial es esa frase escrita con precisión: una regla que relaciona una cantidad con su propio ritmo de cambio. Resolverla es encontrar la historia completa.`,
teoria: R`
## Vocabulario
El **orden** es la derivada más alta. Es **lineal** si la incógnita y sus derivadas aparecen sin potencias ni productos entre ellas. Una de orden $n$ necesita $n$ condiciones iniciales: para una masa, posición y velocidad.

## Primer orden: la constante de tiempo
El café, un capacitor que se carga y un motor que acelera cumplen lo mismo:
$$ \tau\dot y+y=y_\infty $$ # El ritmo de cambio es proporcional a lo que falta para llegar.
Llama $e=y-y_\infty$ a lo que falta. Entonces $\dot e=-e/\tau$. Se separan las variables y se integra, $\int\frac{de}{e}=-\int\frac{dt}{\tau}$:
$$ y(t)=y_\infty+(y_0-y_\infty)\,e^{-t/\tau} $$ # En t = τ se ha recorrido el 63,2 % del camino; en 3τ, el 95 %; en 5τ, el 99,3 %.
|$\tau$|constante de tiempo: cuánto tarda en reaccionar|s|
|$y_\infty$|valor final|unidad de y|

## Segundo orden: masa, resorte y amortiguador
$$ m\ddot x+c\dot x+kx=F $$ # Segunda ley de Newton con tres fuerzas.
Se prueba $x=e^{st}$. Como derivar multiplica por $s$, la ecuación diferencial se vuelve algebraica: $ms^2+cs+k=0$. El discriminante $c^2-4mk$ separa tres comportamientos:
- **Sobreamortiguado** ($c^2>4mk$): dos exponenciales; vuelve despacio, sin pasarse.
- **Crítico** ($c^2=4mk$): el regreso más rápido sin pasarse.
- **Subamortiguado** ($c^2<4mk$): raíces complejas $-\zeta\omega_n\pm i\omega_d$; oscila mientras se apaga.
$$ \omega_n=\sqrt{\frac km},\qquad \zeta=\frac{c}{2\sqrt{km}},\qquad \omega_d=\omega_n\sqrt{1-\zeta^2} $$ # Se obtienen dividiendo entre m e identificando s² + 2ζωₙs + ωₙ² = 0.

## Homogénea más particular
En una ecuación lineal, la solución es la suma de una parte **libre** (sin entrada, que depende del arranque y se apaga) y una **forzada** (que imita a la entrada). Es lo que en un laboratorio llamas transitorio y régimen permanente.

## Todo se reduce a primer orden
Con $x_1=x$ y $x_2=\dot x$, una de segundo orden son dos de primero:
$$ \dot x_1=x_2,\qquad \dot x_2=\frac{F-cx_2-kx_1}{m} $$ # El estado es todo lo que necesitas saber hoy para predecir mañana.
Ese formato $\dot{\mathbf x}=\mathbf f(\mathbf x,t)$ es el que entienden los simuladores y el control moderno.

## Las no lineales
Un péndulo obedece $\ddot\theta=-\frac gL\sin\theta$. No tiene solución con funciones elementales. Hay dos salidas: **linealizar** ($\sin\theta\approx\theta$) o **integrar con números**, como en [Métodos numéricos](#/leccion/mat-numericos).
!ojo Una ecuación no lineal puede tener varios equilibrios. Cada linealización solo es fiel cerca del suyo.`,
form: [[R`y=y_\infty+(y_0-y_\infty)e^{-t/\tau}`, 'Respuesta de primer orden'], [R`\omega_n=\sqrt{k/m}`, 'Frecuencia natural'], [R`\zeta=\frac{c}{2\sqrt{km}}`, 'Razón de amortiguamiento'], [R`ms^2+cs+k=0`, 'Ecuación característica']],
ejemplo: { t: '¿Cuánto amortiguador necesita la base de una cámara?', d: { m: 1.5, k: 600, c: 12 }, c: ({ m, k, c }) => { const w = Math.sqrt(k / m), z = c / (2 * Math.sqrt(k * m)); return { w, z, cc: 2 * Math.sqrt(k * m), wd: w * Math.sqrt(1 - z * z), f: (w * Math.sqrt(1 - z * z)) / (2 * Math.PI), ts: 4 / (z * w), D: c * c - 4 * m * k, Mp: 100 * Math.exp((-Math.PI * z) / Math.sqrt(1 - z * z)) }; }, x: R`
**Datos.** Una cámara de {{m:1}} kg va sobre gomas de rigidez {{k}} N/m y amortiguamiento {{c}} N·s/m.
**Incógnitas.** ¿Oscila? ¿Cuánto tarda en calmarse? ¿Qué amortiguamiento sería el crítico?

**Análisis.** $ms^2+cs+k=0$ con discriminante $c^2-4mk={{D:0}}$. Es negativo: oscila.
$$ \omega_n=\sqrt{\tfrac{ {{k}} }{ {{m:1}} }}={{w:1}}\ \text{rad/s},\qquad \zeta=\frac{ {{c}} }{2\sqrt{ {{k}}\cdot{{m:1}} }}={{z:3}} $$
**Resultado.** Oscila a {{f:2}} Hz. Su envolvente es $e^{-\zeta\omega_nt}$, que baja al 2 % en $4/(\zeta\omega_n)={{ts:2}}$ s.
**Interpretación.** Tras un golpe se pasa un {{Mp:0}} % al otro lado. El crítico sería $2\sqrt{km}={{cc:0}}$ N·s/m. No siempre conviene llegar ahí: una base muy amortiguada transmite más la vibración rápida.` },
lab: ['oscilador', { m: 1.5, k: 600, c: 12, F: 0, x0: 100 }, ['Es el ejemplo resuelto. Compara la frecuencia que mide el laboratorio con la calculada.', 'Sube $c$ hasta que deje de cruzar el cero. Anota ese valor y compáralo con $2\\sqrt{km}$.', 'Sigue subiendo $c$. ¿Llega antes o después al reposo?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(60, 95, 5), b: r.e(18, 28), T: r.e(8, 25), t: r.e(5, 30, 5) }), x: 'Un motor se apaga a {{a}} °C en un cuarto a {{b}} °C. Su constante de tiempo térmica es {{T}} min. ¿Qué temperatura tiene a los {{t}} min y cuánto tarda en llegar a 40 °C?', p: [['y', 'Temperatura', '°C'], ['s', 'Tiempo', 'min']], s: ({ a, b, T, t }) => ({ y: b + (a - b) * Math.exp(-t / T), s: T * Math.log((a - b) / (40 - b)) }), h: ['Lo que decae es la diferencia con el ambiente.', 'Para el tiempo, despeja con logaritmo natural.'], y: R`$T(t)={{b}}+({{a}}-{{b}})e^{-t/ {{T}} }={{y:1}}$ °C. Despejando, $t={{T}}\ln\frac{ {{a}}-{{b}} }{40-{{b}} }={{s:1}}$ min.`, m: [[({ a, T, t }) => ({ y: a * Math.exp(-t / T) }), 'Eso supone un ambiente a 0 °C.']] },
{ n: 2, g: (r) => ({ m: r.e(0.5, 4, 0.5), k: r.e(100, 900, 50), z: r.e(0.1, 0.8, 0.1) }), x: 'Una masa de {{m}} kg cuelga de un resorte de {{k}} N/m. ¿Qué amortiguador da $\\zeta={{z}}$ y a qué frecuencia oscilará?', p: [['c', '$c$', 'N·s/m'], ['f', 'Frecuencia', 'Hz']], s: ({ m, k, z }) => ({ c: 2 * z * Math.sqrt(k * m), f: (Math.sqrt(k / m) * Math.sqrt(1 - z * z)) / (2 * Math.PI) }), h: ['Despeja $c$ de la definición de $\\zeta$.', 'Oscila a $\\omega_d$, no a $\\omega_n$.'], y: R`$c=2\zeta\sqrt{km}={{c:2}}$ N·s/m. $\omega_d=\omega_n\sqrt{1-\zeta^2}$, que en hercios es {{f:3}}.`, m: [[({ m, k }) => ({ f: Math.sqrt(k / m) }), 'Eso es $\\omega_n$ en rad/s. Se pide la frecuencia amortiguada en Hz.']] },
{ n: 3, g: (r) => ({ J: r.e(2, 9) * 1e-5, b: r.e(1, 6) * 1e-5, k: r.e(0.02, 0.05, 0.005), R: r.e(1, 4, 0.5), V: r.e(6, 24, 2) }), x: d => `Un motor cumple $J\\dot\\omega=\\frac kR(V-k\\omega)-b\\omega$ con $J=${f(d.J * 1e5)}\\times10^{-5}$ kg·m², $k=${f(d.k)}$, $R=${f(d.R)}$ Ω, $b=${f(d.b * 1e5)}\\times10^{-5}$ N·m·s y $V=${d.V}$ V. Halla su constante de tiempo y su velocidad final.`, p: [['t', '$\\tau$', 's'], ['w', '$\\omega_\\infty$', 'rad/s']], s: ({ J, b, k, R, V }) => ({ t: J / ((k * k) / R + b), w: ((k / R) * V) / ((k * k) / R + b) }), h: ['Agrupa los términos con $\\omega$ y divide hasta tener $\\tau\\dot\\omega+\\omega=\\omega_\\infty$.', 'La suma $k^2/R+b$ actúa como amortiguamiento total.'], y: R`$\left(\frac{k^2}{R}+b\right)$ acompaña a $\omega$. Entonces $\tau=\dfrac{J}{k^2/R+b}={{t:3}}$ s y $\omega_\infty=\dfrac{kV/R}{k^2/R+b}={{w:1}}$ rad/s.`, m: [[({ J, b }) => ({ t: J / b }), 'Falta el freno eléctrico: la contraelectromotriz también amortigua, y suele ser lo dominante.']] },
],
falla: { t: 'un amortiguador nuevo que empeoró la prueba', x: 'Una balanza electrónica tardaba 2 s en estabilizarse porque oscilaba. Le ponen un amortiguador diez veces mayor. Ahora no oscila, pero tarda 9 s.', q: '¿Qué pasó?', l: ['La celda de carga se dañó', 'Quedó muy sobreamortiguada: una de sus dos exponenciales se volvió muy lenta', 'La masa del plato aumentó', 'Con más amortiguamiento la frecuencia natural sube'], ok: 1, si: 'Pasado el punto crítico, una raíz se acerca a cero ($s\\approx-k/c$) y domina. El tiempo mínimo está cerca de $\\zeta\\approx0{,}7$, con un sobrepaso muy pequeño.', no: ['Llega al valor correcto, solo que despacio.', '', 'Nadie cambió el plato, y una masa mayor daría más oscilación.', '$\\omega_n$ depende solo de $k$ y $m$.'] },
preg: [
{ q: 'Un sistema de primer orden recorre el 63 % del cambio en 2 s. ¿Cuánto tarda en recorrer el 95 %?', o: ['Alrededor de 3 s', 'Alrededor de 4 s', 'Alrededor de 6 s', 'Alrededor de 10 s'], ok: 2, si: '$1-e^{-3}=0{,}95$: hacen falta tres constantes de tiempo.', no: 'No es proporcional: cuanto menos falta, más lento avanza.' },
{ q: '¿Cuántos datos iniciales hacen falta para predecir el movimiento de una masa con resorte?', o: ['Uno: la posición', 'Dos: posición y velocidad', 'Tres: posición, velocidad y aceleración', 'Ninguno'], ok: 1, si: 'La ecuación es de segundo orden. La aceleración la da la propia ecuación.', no: 'El número de condiciones es igual al orden de la ecuación.' },
{ q: 'Las raíces características son $-1\\pm8i$. ¿Qué se ve?', o: ['Una oscilación rápida que se apaga en unos 4 s', 'Una oscilación que crece', 'Un regreso sin oscilar', 'Una oscilación perpetua'], ok: 0, si: 'La parte real da la envolvente $e^{-t}$, que baja al 2 % en 4 s; la imaginaria, la oscilación de 8 rad/s.', no: 'Lee por separado: el signo de la parte real dice si se apaga y la imaginaria, si oscila.' },
],
explica: { q: 'Explica qué es una ecuación diferencial con el ejemplo del café, y qué es la constante de tiempo.', claves: ['No dice cuánto vale algo, sino a qué ritmo cambia según cómo está.', 'El café se enfría rápido cuando está muy caliente y lento cuando casi llegó.', 'La constante de tiempo es lo que tarda en recorrer cerca de dos tercios del camino.', 'Hace falta saber cómo empezó para saber cómo sigue.'] },
uso: R`
- **Motores, hornos, tanques y filtros RC:** todos son de primer orden en una primera aproximación.
- **Suspensiones, brazos flexibles y servos:** segundo orden. $\zeta$ decide si vibran.
- **Simulación:** un robot completo es un sistema de ecuaciones de primer orden que se integra mil veces por segundo.`,
ref: [['boyce', 'Ecuaciones lineales de primer y segundo orden'], ['kreyszig', 'Sistemas masa-resorte'], ['ogata', 'Respuesta de sistemas de segundo orden']],
};
