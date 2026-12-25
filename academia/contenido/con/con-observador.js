import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un médico no puede ver tu hígado, pero sí un análisis de sangre; con lo que sabe del cuerpo **deduce** cómo está. Un observador hace eso: corre en paralelo un modelo de la máquina, compara lo que predice con lo que mide y corrige. De una posición saca velocidad, carga y hasta la fuerza de una mano que empuja.

Y antes hay que responder dos preguntas: ¿se puede mover todo? ¿Se puede saber todo?`,
teoria: R`
## Controlabilidad: ¿puedo llevarlo a donde quiera?
$$ \mathcal C=\begin{bmatrix}B&AB&\cdots&A^{n-1}B\end{bmatrix},\qquad\text{controlable}\iff\operatorname{rango}\mathcal C=n $$ # B: lo que empujo directo. AB: lo que logro a través de la dinámica.
No es controlable, por ejemplo, un par de péndulos **idénticos** sobre el mismo carro: siempre se moverán igual.

## Observabilidad: ¿puedo deducirlo todo?
$$ \mathcal O=\begin{bmatrix}C\\CA\\\vdots\\CA^{n-1}\end{bmatrix},\qquad\text{observable}\iff\operatorname{rango}\mathcal O=n $$
De la posición se deduce la velocidad; de la velocidad **no** la posición (falta el punto de partida).
Son duales: (A, B) controlable ⟺ (Aᵀ, Bᵀ) observable.
!ojo Rango completo no significa fácil. Si el determinante es casi cero, hará falta una fuerza enorme o un sensor sin ruido. Mira los valores singulares.
Si un modo no controlable o no observable es estable, se tolera (**estabilizable**, **detectable**).

## El observador de Luenberger
$$ \dot{\hat{\mathbf x}}=\underbrace{A\hat{\mathbf x}+B\mathbf u}_{\text{predice}}+\underbrace{\mathcal L(\mathbf y-C\hat{\mathbf x})}_{\text{corrige}} $$
El error $\mathbf e=\mathbf x-\hat{\mathbf x}$ evoluciona solo:
$$ \dot{\mathbf e}=(A-\mathcal LC)\,\mathbf e $$ # Se eligen sus polos, igual que con el control.

## Qué tan rápido
2 a 6 veces los polos del control. Más rápido: confía en la medida, y el ruido pasa. Más lento: confía en el modelo, y sus errores pasan. El **filtro de Kalman** es el observador cuya $\mathcal L$ sale de los ruidos reales.

## Principio de separación
Si usas $u=-K\hat{\mathbf x}$, los polos totales son los de $A-BK$ **más** los de $A-\mathcal LC$. Se diseñan por separado.
!abierto La separación garantiza estabilidad con el modelo exacto, pero no los márgenes: Doyle mostró en 1978 que un regulador óptimo con observador puede tener un margen arbitrariamente pequeño.

## Observar perturbaciones
Agrega la perturbación como un estado constante: $\dot d=0$. El observador la estima y el control la cancela. Con eso, un brazo **sin sensor de fuerza** nota que alguien lo toca y se detiene.

## Contra derivar
Derivar la posición amplifica el ruido con la frecuencia: 0,1 mm de ruido a 1 kHz son 100 mm/s. Un observador da una velocidad suave y **sin retraso** de filtro, porque usa también la orden enviada.`,
form: [[R`\mathcal C=[B\ AB\ \dots]`, 'Controlabilidad'], [R`\mathcal O=[C;\ CA;\ \dots]`, 'Observabilidad'], [R`\dot e=(A-\mathcal LC)e`, 'Error del observador'], [R`l_1=2\zeta\omega_o,\ l_2=\omega_o^2`, 'Masa libre, midiendo posición']],
ejemplo: { t: 'Velocidad sin tacómetro y detector de choques', d: { m: 5, po: 40, q: 0.05, T: 1, fe: 15 }, c: ({ m, po, q, T, fe }) => ({ l1: 2 * po, l2: po * po, dv: (q * Math.SQRT2) / (T / 1000), r: q * Math.sqrt((po ** 3 * T) / 4000), t: 4 / po * 1000, bias: fe / m / (po * po) * 1000, l3a: 3 * po, l3b: 3 * po * po, l3c: po ** 3, td: 5 / po * 1000 }), x: R`
**Datos.** Carro de {{m}} kg movido por una fuerza conocida. Se mide la posición cada {{T}} ms con {{q}} mm de ruido.
**¿Es observable?** $C=[1\ 0]$, $CA=[0\ 1]$: rango 2 ✓.
**Derivar directamente.** Ruido en la velocidad: $\dfrac{\sqrt2\times0{,}05}{0{,}001}={{dv:0}}$ mm/s. Inservible.
**Observador** con polos dobles en −{{po}}:
$$ s^2+l_1s+l_2=(s+{{po}})^2\ \Rightarrow\ l_1={{l1}},\ l_2={{l2}} $$
Ruido estimado de velocidad: unos {{r:1}} mm/s, y converge en unos {{t:0}} ms.
**Si algo empuja con {{fe}} N** que el modelo ignora, queda un error de posición estimada de $\dfrac{F/m}{l_2}={{bias:2}}$ mm, constante. Esa es la pista.
**Observador ampliado.** Con la fuerza como tercer estado y tres polos en −{{po}}: ganancias {{l3a}}, {{l3b}} y {{l3c}}. Estima los {{fe}} N en ~{{td:0}} ms.
**Interpretación.** Con software y un encoder se obtuvo un tacómetro y un detector de contacto. Sirve tan bien como sea bueno el modelo: la fricción no modelada también aparecerá como "alguien empuja".` },
lab: ['observador', { pc: 4, po: 12, ru: 1, d: 0, dm: 0, us: 'est', r: 0.4 }, ['Compara la velocidad estimada con la derivada.', 'Sube los polos del observador a 20: ¿cuánto ruido entra?', 'Aplica una perturbación: el estimado se separa del real.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(1, 5), b: r.e(1, 5), c: r.e(1, 5), d: r.e(1, 5), p: r.e(0, 3), q: r.e(1, 3) }), x: 'Con $A=\\begin{bmatrix}{{a}}&{{b}}\\\\{{c}}&{{d}}\\end{bmatrix}$ y $B=\\begin{bmatrix}{{p}}\\\\{{q}}\\end{bmatrix}$, calcula $AB$ y el determinante de $[B\\ AB]$. ¿Es controlable?', p: [['x', '$AB$, fila 1', '', 0.001], ['y', '$AB$, fila 2', '', 0.001], ['D', 'Determinante', '', 0.001], ['s', '¿Controlable?', '', [['s', 'Sí'], ['n', 'No']]]], piso: { D: 0.01 }, s: ({ a, b, c, d, p, q }) => { const x = a * p + b * q, y = c * p + d * q, D = p * y - q * x; return { x, y, D, s: D !== 0 ? 's' : 'n' }; }, h: ['Fila por columna.', '$\\det=p\\,y-q\\,x$.'], y: R`$AB=({{x}},{{y}})$; determinante {{D}}.`, m: [[({ a, b, c, d, p, q }) => ({ x: a * p + c * q }), 'Multiplicaste por la columna de A, no por la fila.']] },
{ n: 2, g: (r) => ({ w: r.e(5, 60), z: r.de([0.7, 1]) }), x: d => `Una masa libre (estados: posición y velocidad) se mide en posición. ¿Qué ganancias $l_1$ y $l_2$ dan un observador con ω = ${d.w} rad/s y ζ = ${f(d.z, 1)}? ¿En cuánto tiempo converge (≈ 4/ζω)?`, p: [['a', '$l_1$', '1/s'], ['b', '$l_2$', '1/s²'], ['t', 'Tiempo', 'ms']], s: ({ w, z }) => ({ a: 2 * z * w, b: w * w, t: 4000 / (z * w) }), h: ['$\\det(sI-A+\\mathcal LC)=s^2+l_1s+l_2$.'], y: R`{{a:1}}, {{b:0}} y {{t:0}} ms.`, m: [[({ w, z }) => ({ a: w * w, b: 2 * z * w }), 'Están intercambiadas: $l_1$ corrige la posición.']] },
{ n: 3, g: (r) => ({ q: r.e(1, 20) / 100, T: r.de([0.5, 1, 2, 5]), F: r.e(2, 40, 2), m: r.e(1, 10), w: r.e(20, 80, 10) }), x: d => `a) Con ruido de ${f(d.q)} mm y muestreo de ${f(d.T, 1)} ms, ¿qué ruido de velocidad produce restar dos posiciones? b) Un observador con polos dobles en −${d.w} estima una masa de ${d.m} kg a la que empujan ${d.F} N no modelados. ¿Qué error permanente de posición tiene?`, p: [['v', 'Ruido', 'mm/s'], ['e', 'Error', 'mm']], s: ({ q, T, F, m, w }) => ({ v: (q * Math.SQRT2 * 1000) / T, e: ((F / m) * 1000) / (w * w) }), h: ['$\\sqrt2\\,\\sigma/T$.', '$e=(F/m)/l_2$, con $l_2=\\omega^2$.'], y: R`{{v:0}} mm/s y {{e:2}} mm.`, m: [[({ q, T }) => ({ v: (q * 1000) / T }), 'Hay ruido en las dos lecturas: factor √2.']] },
],
falla: { t: 'un observador que se niega a creer', x: 'Un estimador de velocidad funciona bien en vacío. Cuando el robot carga una caja del doble de su peso, la velocidad estimada se adelanta y el control oscila.', q: '¿Por qué?', l: ['El sensor se saturó', 'El modelo del observador usa la masa vieja: predice más aceleración de la real', 'El motor es débil', 'Hay más ruido'], ok: 1, si: 'Actualiza la masa, estima la perturbación como estado, o sube $\\mathcal L$ para confiar más en la medida.', no: ['Midió bien antes y después.', '', 'Es otra cosa.', 'El ruido no cambia por la carga.'] },
preg: [
{ q: 'Midiendo solo la velocidad de un carro, su posición…', o: ['es observable', 'no es observable', 'depende del ruido', 'es controlable'], ok: 1, si: 'Integrar da el cambio, no el origen.', no: '¿Desde dónde empezó?' },
{ q: 'Un observador más rápido…', o: ['es siempre mejor', 'sigue antes, pero deja pasar más ruido', 'gasta menos', 'no necesita modelo'], ok: 1, si: 'Es el dilema de siempre.', no: '¿En quién confía más: en el modelo o en la medida?' },
{ q: 'El principio de separación dice que…', o: ['control y observador se diseñan por separado', 'no hace falta sensor', 'los polos se suman', 'todo es robusto'], ok: 0, si: 'Los polos totales son la unión de los dos conjuntos.', no: 'Mira la matriz completa: es triangular por bloques.' },
],
explica: { q: 'Explica cómo un programa puede conocer la velocidad de algo que no tiene velocímetro.', claves: ['Imita la máquina con un modelo y le da las mismas órdenes.', 'Compara la posición imaginada con la medida.', 'Si difieren, corrige la imaginación un poco.', 'El modelo ya incluye la velocidad: se lee de ahí.'] },
uso: R`
- **Motores sin sensor:** estimar posición del rotor.
- **Brazos colaborativos:** detectar contacto.
- **Baterías:** estimar carga que no se puede medir.
- **Vehículos:** ángulo de deriva.`,
ref: [['astrom', 'Alcanzabilidad, observabilidad y realimentación de salida'], ['ogata', 'Observadores de estado'], ['franklin', 'Estimadores']],
};
