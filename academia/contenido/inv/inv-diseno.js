import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Quieres saber si un pegamento es mejor. Pegas con A por la mañana y con B por la tarde. Gana B. ¿Es el pegamento, o es que por la tarde hacía más calor y ya tenías la mano entrenada?

**Ningún análisis** puede separarlo después. Los datos ya nacieron mezclados. El diseño del experimento se decide antes, o no se decide.`,
teoria: R`
## De la pregunta a la hipótesis
|Pregunta|¿la orientación afecta la resistencia?|
|Hipótesis|a 0° resiste al menos 30 % más que a 90°|
|Nula $H_0$|no hay diferencia|
|**Factor**|orientación (lo que cambias)|
|**Respuesta**|carga de rotura, en N (lo que mides)|
|**Controladas**|material, lote, temperatura|
|**Molestas**|humedad, posición en la cama, cansancio|

## Los tres pilares de Fisher
**1. Aleatorizar.** Sortear el orden. No elimina las variables molestas: impide que **se alineen** con tu factor. Protege incluso de las que no conoces.
**2. Replicar.** Repetir con unidades **nuevas**. Medir diez veces la misma pieza dice cómo es tu medidor, no cómo es el material: eso es **pseudorreplicación**.
**3. Bloquear.** Si hay una molestia conocida (el día, el operario), haz el experimento completo dentro de cada día. "Bloquea lo que puedas, sortea lo demás."
El caso más simple de bloque es el **pareado**: cada unidad prueba ambos tratamientos, y se analiza la diferencia.

## ¿Cuántas repeticiones?
$$ n\approx\frac{2\,(z_{1-\alpha/2}+z_{1-\beta})^2\,\sigma^2}{\delta^2} $$ # Por grupo. Con α = 5 % y potencia 80 %, el paréntesis vale (1,96 + 0,84)² = 7,85. Para n pequeño, suma una o dos.
$\delta$: la diferencia más pequeña que **te importaría**. $\sigma$: de un ensayo piloto.
Detectar la mitad cuesta **cuatro** veces más.

## No cambies una cosa a la vez
Es lo que enseñan en la escuela, y desperdicia datos. En un diseño **factorial** se prueban todas las combinaciones:
| | T baja | T alta |
|-|-|-|
| **V baja** | 20 | 30 |
| **V alta** | 22 | 42 |
Efecto de T: $\dfrac{(30-20)+(42-22)}{2}=15$. **Interacción:** el efecto de T es 10 con V baja y 20 con V alta. Cambiando una cosa a la vez, jamás la verías.
$$ 2^k\ \text{combinaciones},\qquad\text{efecto}=\bar y_+-\bar y_- $$
Cada efecto se calcula con **todos** los datos. Con muchos factores, un factorial **fraccionado** ($2^{k-p}$) prueba una parte bien elegida, a cambio de confundir algunas interacciones.
El orden sensato: filtrar (muchos factores, dos niveles), luego afinar con pocos (superficie de respuesta, tres o más niveles).

## Cegar
Quien mide no debería saber qué tratamiento es. Vale también en mecánica: "¿ya se rompió?" lo decide un ojo que espera algo.

## Escribirlo antes
Hipótesis, n, orden, criterio para excluir datos, análisis. **Antes** de medir. Es una página, y vale más que cualquier estadística posterior.`,
form: [[R`n\approx\frac{2(z_\alpha+z_\beta)^2\sigma^2}{\delta^2}`, 'Repeticiones por grupo'], [R`\text{efecto}=\bar y_+-\bar y_-`, 'Efecto principal'], [R`AB=\tfrac12\left[(y_{22}-y_{12})-(y_{21}-y_{11})\right]`, 'Interacción en 2²'], [R`\sigma_d^2=2\sigma^2(1-\rho)`, 'Ganancia del diseño pareado']],
ejemplo: { t: 'Resistencia de una pieza impresa: 2³ con réplicas', d: { y1: 18.2, y2: 24.1, y3: 19.0, y4: 31.8, y5: 21.5, y6: 27.2, y7: 22.1, y8: 35.3, s: 1.6, r: 3 }, c: ({ y1, y2, y3, y4, y5, y6, y7, y8, s, r }) => { const Y = [y1, y2, y3, y4, y5, y6, y7, y8], e = (g) => Y.reduce((a, y, i) => a + g(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1) * y, 0) / 4; const u = s * Math.sqrt(4 / (8 * r)); return { T: e((a) => a), V: e((a, b) => b), H: e((a, b, c) => c), TV: e((a, b) => a * b), TH: e((a, b, c) => a * c), VH: e((a, b, c) => b * c), u, u2: 2.12 * u, N: 8 * r, m: Y.reduce((a, b) => a + b) / 8, a1: (y2 + y6) / 2 - (y1 + y5) / 2, a2: (y4 + y8) / 2 - (y3 + y7) / 2, n: (2 * 7.85 * s * s) / 4, n2: 2 * 7.85 * s * s }; }, x: R`
**Factores**, cada uno en dos niveles: temperatura de boquilla **T** (200/225 °C), ancho de línea **V** (0,40/0,55 mm), altura de capa **H** (0,28/0,16 mm). Respuesta: resistencia entre capas, en MPa. {{r}} réplicas de cada combinación: {{N}} probetas, impresas **en orden sorteado**.
| T | V | H | Media |
|-|-|-|-|
| − | − | − | {{y1}} |
| + | − | − | {{y2}} |
| − | + | − | {{y3:1}} |
| + | + | − | {{y4}} |
| − | − | + | {{y5}} |
| + | − | + | {{y6}} |
| − | + | + | {{y7}} |
| + | + | + | {{y8}} |
**Efectos principales** (media con + menos media con −): T = {{T:1}}; V = {{V:1}}; H = {{H:1}} MPa.
**Interacciones:** TV = **{{TV:1}}**; TH = {{TH:1}}; VH = {{VH:1}}.
**¿Cuáles son reales?** Entre réplicas, $s={{s}}$. Cada efecto compara 12 contra 12: error $1{,}6\sqrt{4/24}={{u:2}}$. Con 16 grados de libertad, todo lo que pase de ±{{u2:1}} MPa es difícil de achacar al azar. Pasan T, V, H y TV.
**Leer la interacción.** Subir la temperatura da {{a1:1}} MPa con línea angosta, y **{{a2:1}}** con línea ancha. El calor extra solo se aprovecha si hay contacto donde usarlo. Eso ya es **física**, no solo estadística.
**Si hubieras variado una cosa a la vez** desde el punto base, habrías predicho $18{,}2+5{,}9+0{,}8+3{,}3=28{,}2$ para la mejor combinación. La realidad es {{y8}}.
**¿Bastaban 3 réplicas?** Para comparar dos combinaciones sueltas y ver 2 MPa harían falta {{n:0}} por grupo. El factorial lo logra con 3, porque cada efecto usa las {{N}} probetas.
**Interpretación.** Veinticuatro piezas, una tarde, tres respuestas y una interacción que nadie estaba buscando.` },
lab: ['hipotesis', { d: 0.8, sd: 1.5, n: 15, al: '0.05', s: 1 }, ['Fija la diferencia que te importa y sube n hasta una potencia de 80 %.', 'Duplica la dispersión: ¿cuánto crece el n necesario?', 'Con n = 5, cambia la semilla: ¿cuántas veces te pierdes un efecto real?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(100, 300) / 10, b: r.e(120, 400) / 10, c: r.e(100, 350) / 10, d: r.e(150, 500) / 10 }), x: d => `Un factorial 2²: con (T−, V−) sale ${f(d.a, 1)}; (T+, V−) ${f(d.b, 1)}; (T−, V+) ${f(d.c, 1)}; (T+, V+) ${f(d.d, 1)}. Calcula el efecto de T, el de V y la interacción.`, p: [['T', 'Efecto T', ''], ['V', 'Efecto V', ''], ['I', 'Interacción', '']], piso: { T: 0.06, V: 0.06, I: 0.06 }, s: ({ a, b, c, d }) => ({ T: (b + d - a - c) / 2, V: (c + d - a - b) / 2, I: (d - c - (b - a)) / 2 }), h: ['Media de los + menos media de los −.', 'Interacción: mitad de la diferencia entre los dos efectos de T.'], y: R`T = {{T:2}}; V = {{V:2}}; TV = {{I:2}}.`, m: [[({ a, b, c }) => ({ T: b - a, V: c - a }), 'Usaste solo el punto base. En un factorial, cada efecto promedia **todos** los datos.']] },
{ n: 2, g: (r) => ({ s: r.e(5, 40) / 10, d: r.e(5, 40) / 10 }), x: d => `La desviación entre piezas es ${f(d.s, 1)} N y te importa detectar ${f(d.d, 1)} N (α = 5 %, potencia 80 %; usa 7,85). ¿Cuántas piezas por grupo (redondea hacia arriba)? ¿Y para detectar la mitad?`, p: [['n', 'Por grupo', '', 0.001], ['m', 'Para la mitad', '', 0.001]], piso: { n: 0.1, m: 0.1 }, s: ({ s, d }) => ({ n: Math.ceil((2 * 7.85 * s * s) / (d * d) - 1e-9), m: Math.ceil((8 * 7.85 * s * s) / (d * d) - 1e-9) }), h: ['$n=2\\cdot7{,}85\\,\\sigma^2/\\delta^2$.'], y: R`{{n}} y {{m}} por grupo.`, m: [[({ s, d }) => ({ m: 2 * Math.ceil((2 * 7.85 * s * s) / (d * d) - 1e-9) }), 'El efecto va al cuadrado: la mitad cuesta cuatro veces más.']] },
{ n: 3, g: (r) => ({ k: r.e(3, 7), q: r.e(1, 2), r: r.e(1, 4), t: r.e(10, 60, 5), h: r.e(2, 9) / 10, s: r.e(5, 30) / 10 }), x: d => `a) Quieres estudiar ${d.k} factores a dos niveles. ¿Cuántas corridas pide el factorial completo con ${d.r} réplica(s)? ¿Cuántas horas, a ${d.t} min cada una? ¿Y una fracción $2^{k-${d.q}}$, en corridas? b) Midiendo cada pieza antes y después, la correlación es ${f(d.h, 1)} y σ = ${f(d.s, 1)}. ¿Desviación de la diferencia?`, p: [['N', 'Completo', '', 0.001], ['H', 'Tiempo', 'h'], ['F', 'Fracción', '', 0.001], ['e', '$\\sigma_d$', '']], s: ({ k, q, r, t, h, s }) => ({ N: r * 2 ** k, H: (r * 2 ** k * t) / 60, F: r * 2 ** (k - q), e: s * Math.sqrt(2 * (1 - h)) }), h: ['$2^k$ por réplica.', '$\\sigma_d=\\sigma\\sqrt{2(1-\\rho)}$.'], y: R`{{N}} corridas, {{H:1}} h; fracción: {{F}}; σ_d = {{e:2}}.`, m: [[({ s }) => ({ e: s * Math.SQRT2 }), 'Eso vale para muestras independientes. El par comparte variación, y se resta.']] },
],
falla: { t: 'cien mediciones que valen por dos', x: 'Para comparar dos tratamientos térmicos se trata **una** barra con cada uno, y se mide la dureza en 50 puntos de cada barra. El análisis da p < 0,0001 con «n = 100».', q: '¿Cuál es el tamaño real de la muestra?', l: ['100', 'Una barra por tratamiento: no hay réplicas del tratamiento', '50', 'Depende del durómetro'], ok: 1, si: 'Cualquier diferencia entre esas dos barras (posición en el horno, colada) queda atribuida al tratamiento. Hay que tratar varias barras.', no: ['Los 50 puntos de una barra no son independientes.', '', 'Tampoco.', 'No.'] },
preg: [
{ q: 'Aleatorizar el orden sirve para…', o: ['reducir el ruido', 'que las variables molestas no se alineen con el factor', 'ahorrar tiempo', 'aumentar el efecto'], ok: 1, si: 'Aun las que desconoces.', no: 'Piensa en el pegamento de la mañana y la tarde.' },
{ q: 'Una interacción significa que…', o: ['hay un error', 'el efecto de un factor depende del nivel de otro', 'dos factores son iguales', 'no hay efecto'], ok: 1, si: 'Solo un diseño factorial la revela.', no: 'Mira la tabla T × V.' },
{ q: 'Si conoces una molestia (el día), lo mejor es…', o: ['ignorarla', 'bloquear por día', 'medir todo en un día aunque no alcance', 'anotarla nada más'], ok: 1, si: 'Cada día contiene todos los tratamientos.', no: '¿Bloquear o aleatorizar?' },
],
explica: { q: 'Explica por qué probar una cosa por la mañana y otra por la tarde arruina la comparación, y cómo lo arreglas.', claves: ['Otras cosas cambian con la hora.', 'Se mezclan con lo que quieres saber.', 'Sortear el orden las reparte entre los dos.', 'Y repetir con piezas nuevas.'] },
uso: R`
- **Ajustar una impresora** en 8 corridas en vez de 40.
- **Comparar controladores.**
- **Procesos industriales.**
- **Ensayos de vida y materiales.**`,
ref: [['doe', 'Factoriales 2ᵏ, bloques, réplicas y fracciones'], ['montgomery', 'Tamaño de muestra y pruebas'], ['chalmers', 'El experimento']],
};
