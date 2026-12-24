const R = String.raw;
export default {
idea: R`
Empuja un columpio al azar y no pasa gran cosa. Empújalo un poquito cada vez que vuelve, a su ritmo, y en unos segundos llega alto. La misma fuerza, aplicada **a tiempo**, se acumula.

Todo objeto con algo que lo regresa (un resorte, la gravedad, su propia rigidez) y algo de masa tiene un ritmo propio. Conocerlo sirve para aprovecharlo o para no acercarse a él.`,
teoria: R`
## Movimiento armónico simple
Si la fuerza que regresa es proporcional al desplazamiento, $F=-kx$:
$$ \ddot x+\omega_n^2x=0\;\Rightarrow\;x=A\cos(\omega_nt+\phi),\qquad\omega_n=\sqrt{\frac km} $$ # La segunda derivada del coseno es el mismo coseno con signo contrario.
$A$ y $\phi$ dependen del arranque; $\omega_n$, **solo** de $k$ y $m$. Por eso una cuerda suena igual fuerte o suave. En cualquier valle de energía suave, un poco de Taylor da $k=U''(x_0)$: cerca del equilibrio casi todo es un resorte.
Un péndulo simple cumple $\omega_n=\sqrt{g/L}$ para ángulos pequeños: su masa no importa. A 30° el periodo real ya es 1,7 % más largo.

## Medir $\omega_n$ con el peso
Si un equipo se hunde $\delta$ por su propio peso, $k=mg/\delta$ y
$$ f_n=\frac{1}{2\pi}\sqrt{\frac g\delta}\approx\frac{15{,}8}{\sqrt{\delta_{mm}}}\ \text{Hz} $$ # Sin conocer k ni m por separado.

## Amortiguamiento
Con $F=-c\dot x$ aparece $\zeta=\frac{c}{2\sqrt{km}}$ y $x=Ae^{-\zeta\omega_nt}\cos(\omega_dt+\phi)$. El **decremento logarítmico** permite medir $\zeta$ con una regla sobre la gráfica:
$$ \delta=\frac1n\ln\frac{x_0}{x_n}=\frac{2\pi\zeta}{\sqrt{1-\zeta^2}}\approx2\pi\zeta $$ # Cociente entre dos picos separados n ciclos.
Una viga de acero tiene $\zeta\approx0{,}002$–$0{,}01$; una pieza impresa atornillada, $0{,}02$–$0{,}05$; un amortiguador de auto, $0{,}3$ o más.

## Vibración forzada y resonancia
Con $F_0\cos\omega t$ y $r=\omega/\omega_n$, tras el transitorio la amplitud es:
$$ X=\frac{F_0/k}{\sqrt{(1-r^2)^2+(2\zeta r)^2}} $$ # Sustituye X e^{jωt} en mẍ + cẋ + kx = F₀e^{jωt}.
- $r\ll1$: manda la rigidez, $X\approx F_0/k$.
- $r\approx1$: manda el amortiguamiento, $X\approx\dfrac{F_0/k}{2\zeta}$. Con $\zeta=0{,}01$ son **50 veces** la deflexión estática.
- $r\gg1$: manda la masa, $X\approx F_0/m\omega^2$.

## Aislar una vibración
La fracción de vibración que pasa a través de un soporte es
$$ TR=\sqrt{\frac{1+(2\zeta r)^2}{(1-r^2)^2+(2\zeta r)^2}} $$ # Cociente entre fuerza transmitida y fuerza aplicada.
Solo hay aislamiento si $r>\sqrt2$: el soporte debe ser **blando**, con una frecuencia natural bien por debajo de la excitación. En esa zona, más amortiguamiento empeora el aislamiento, pero hace falta algo para sobrevivir al paso por la resonancia durante el arranque.`,
form: [[R`\omega_n=\sqrt{k/m}`, 'Frecuencia natural'], [R`f_n\approx15{,}8/\sqrt{\delta_{mm}}`, 'A partir del hundimiento'], [R`\zeta\approx\frac{1}{2\pi n}\ln\frac{x_0}{x_n}`, 'Decremento logarítmico'], [R`X=\frac{F_0/k}{\sqrt{(1-r^2)^2+(2\zeta r)^2}}`, 'Amplitud forzada']],
ejemplo: { t: 'Aislar la cámara de un robot de la vibración del motor', d: { m: 0.4, n: 3000, TR: 10, z: 0.1 }, c: ({ m, n, TR, z }) => { const f = n / 60, T = TR / 100; let r = 1.5; for (let i = 0; i < 200; i++) { const g = Math.sqrt((1 + (2 * z * r) ** 2) / ((1 - r * r) ** 2 + (2 * z * r) ** 2)); r *= g > T ? 1.01 : 0.995; } const g = Math.sqrt(1 + 1 / T), fn = f / r, k = m * (2 * Math.PI * fn) ** 2; return { f, r, r0: g, fn, k, d: ((m * 9.81) / k) * 1000, pk: 1 / (2 * z) }; }, x: R`
**Datos.** Cámara de {{m}} kg. El motor vibra a {{n}} rpm. Se quiere que pase como máximo el {{TR}} % con gomas de $\zeta={{z}}$.
**Incógnita.** La rigidez total de las gomas.

**Análisis.** La excitación es de {{f:0}} Hz. Sin amortiguamiento, $TR=\dfrac{1}{r^2-1}=0{,}1$ daría $r=\sqrt{11}={{r0:2}}$. Con $\zeta={{z}}$ hay que resolver la fórmula completa con números: $r\approx{{r:2}}$.
**Resultado.** $f_n=f/r={{fn:1}}$ Hz y $k=m(2\pi f_n)^2={{k:0}}$ N/m.
**Interpretación.** El peso las hunde {{d:2}} mm: es razonable. Pero al arrancar, el motor cruza los {{fn:0}} Hz, donde la vibración se amplifica unas {{pk:0}} veces. Hay que pasar rápido por ahí. Si el motor también trabajara a 900 rpm, este soporte sería el peor posible.` },
lab: ['oscilador', { m: 2, k: 800, c: 4, F: 10, f: 3.2, x0: 0 }, ['La fuerza está a 3,2 Hz, muy cerca de la frecuencia natural. Mira cómo la amplitud crece ciclo a ciclo.', 'Lleva la fuerza a 6 Hz, el doble. ¿Cuánto baja la amplitud?', 'Vuelve a la resonancia y duplica el amortiguamiento. ¿Qué pasa con el pico?']],
ej: [
{ n: 1, g: (r) => ({ m: r.e(0.5, 10, 0.5), d: r.e(1, 25) }), x: 'Al colocar un equipo de {{m}} kg sobre cuatro gomas, se hunde {{d}} mm. Halla la rigidez total y la frecuencia natural.', p: [['k', '$k$', 'N/m'], ['f', '$f_n$', 'Hz']], s: ({ m, d }) => ({ k: (m * 9.81) / (d / 1000), f: Math.sqrt(9.81 / (d / 1000)) / (2 * Math.PI) }), h: ['$k=mg/\\delta$ con δ en metros.'], y: R`$k={{k:0}}$ N/m. $f_n=\frac{1}{2\pi}\sqrt{g/\delta}={{f:2}}$ Hz: no depende de la masa por separado.`, m: [[({ d }) => ({ f: Math.sqrt(9.81 / (d / 1000)) }), 'Eso está en rad/s.']] },
{ n: 2, g: (r) => ({ a: r.e(10, 30), n: r.e(3, 12), k: r.e(2, 8) }), x: 'Golpeas una viga y mides picos: el primero es de {{a}} mm y {{n}} ciclos después es {{k}} veces menor. ¿Cuál es su $\\zeta$? ¿Cuántas veces se amplificaría una vibración en resonancia?', p: [['z', '$\\zeta$', ''], ['q', 'Amplificación', '×']], s: ({ n, k }) => { const d = Math.log(k) / n, z = d / Math.sqrt(4 * Math.PI ** 2 + d * d); return { z, q: 1 / (2 * z), d }; }, h: ['$\\delta=\\frac1n\\ln(x_0/x_n)$ y $\\zeta\\approx\\delta/2\\pi$.', 'En resonancia: $1/2\\zeta$.'], y: R`$\delta=\frac{\ln {{k}} }{ {{n}} }={{d:4}}$, $\zeta={{z:4}}$. En resonancia se amplifica {{q:1}} veces.`, m: [[({ k }) => ({ z: Math.log(k) / (2 * Math.PI) }), 'Falta dividir entre el número de ciclos.']] },
{ n: 3, g: (r) => ({ m: r.e(5, 40, 5), k: r.e(20, 120, 10), z: r.e(0.03, 0.15, 0.02), me: r.e(2, 20, 2), n: r.e(1200, 3600, 100) }), x: 'Una bomba de {{m}} kg está sobre soportes de {{k}} kN/m en total, con $\\zeta={{z:2}}$. Su rotor tiene un desbalance de {{me}} kg·mm y gira a {{n}} rpm. La fuerza es $me\\,\\omega^2$. Halla $r=\\omega/\\omega_n$ y la amplitud de vibración.', p: [['r', '$r$', ''], ['X', '$X$', 'mm', 0.03]], s: ({ m, k, z, me, n }) => { const w = (n * Math.PI) / 30, wn = Math.sqrt((k * 1000) / m), q = w / wn; return { r: q, X: ((me / m) * q * q) / Math.sqrt((1 - q * q) ** 2 + (2 * z * q) ** 2), l: me / m }; }, h: ['$\\omega_n=\\sqrt{k/m}$ y $r=\\omega/\\omega_n$.', 'Con fuerza $me\\omega^2$: $X=\\frac{me}{m}\\frac{r^2}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}}$.'], y: R`$r={{r:3}}$. $X={{l:3}}\cdot\frac{r^2}{\sqrt{(1-r^2)^2+(2\zeta r)^2}}={{X:3}}$ mm. A velocidad muy alta tiende a {{l:3}} mm: el rotor gira alrededor de su centro de masa.`, m: [[({ me, k, n }) => ({ X: ((me * ((n * Math.PI) / 30) ** 2) / 1000 / (k * 1000)) * 1000 }), 'Eso es la deflexión estática. Falta el efecto dinámico.']] },
],
falla: { t: 'un refuerzo que empeoró la vibración', x: 'Un ventilador a 1500 rpm vibra sobre su base. Para arreglarlo, sueldan refuerzos y la base queda cuatro veces más rígida. Ahora vibra mucho más. Antes su frecuencia natural era de 12 Hz.', q: '¿Qué pasó?', l: ['La soldadura debilitó el metal', 'El refuerzo aumentó la fuerza del desbalance', 'La frecuencia natural subió a 24 Hz, casi igual a los 25 Hz del ventilador', 'Se perdió amortiguamiento por el calor'], ok: 2, si: '1500 rpm son 25 Hz. Con $k$ cuatro veces mayor, $\\omega_n$ se duplica y cae en resonancia. Habría que rigidizar mucho más o, al contrario, ablandar.', no: ['Una base debilitada tendría menor rigidez.', 'El desbalance depende del rotor y la velocidad, no de la base.', '', 'Un cambio pequeño de ζ no lo explica sin la resonancia.'] },
preg: [
{ q: 'Duplicas la masa sobre un resorte. ¿Qué pasa con la frecuencia?', o: ['Se duplica', 'Baja a la mitad', 'Baja a 71 %', 'No cambia'], ok: 2, si: '$1/\\sqrt2=0{,}707$.', no: 'La masa está dentro de una raíz.' },
{ q: 'Lejos por encima de la resonancia, ¿qué limita la vibración?', o: ['La rigidez', 'La masa', 'El amortiguamiento', 'La gravedad'], ok: 1, si: 'La fuerza cambia tan rápido que la masa casi no alcanza a moverse. Por eso las máquinas de precisión llevan bases pesadas.', no: 'La rigidez manda por debajo de la resonancia y el amortiguamiento, justo en ella.' },
{ q: 'Un soporte antivibratorio con $r=1{,}2$, ¿qué hace?', o: ['Aísla bien', 'Aísla un poco', 'No tiene efecto', 'Amplifica la vibración'], ok: 3, si: 'Hace falta $r>\\sqrt2$. Entre 0 y 1,41 siempre es peor que atornillar directo.', no: 'Unas gomas mal elegidas empeoran el problema.' },
],
explica: { q: 'Explica qué es la resonancia con el columpio y por qué un soporte blando puede proteger mejor que uno duro.', claves: ['Cada objeto tiene un ritmo propio que depende de su rigidez y su masa.', 'Si lo empujas a ese ritmo, cada empujón se suma al anterior.', 'Solo el amortiguamiento le pone límite.', 'Un soporte blando baja el ritmo propio y lo aleja del de la vibración.'] },
uso: R`
- **Impresoras y robots rápidos:** la primera frecuencia natural limita la aceleración; el "input shaping" cancela esa oscilación.
- **Sensores:** un acelerómetro trabaja muy por debajo de su resonancia.
- **Mantenimiento:** golpear y medir dice $f_n$ y $\zeta$ en un minuto.`,
ref: [['serway', 'Movimiento oscilatorio'], ['rao', 'Respuesta forzada, transmisibilidad y desbalance']],
};
