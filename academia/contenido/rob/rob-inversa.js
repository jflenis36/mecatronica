import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Ves un vaso y tu mano llega. Nunca pensaste "hombro a 34°, codo a 81°". Pero tu cerebro tuvo que resolverlo, y había **infinitas** respuestas. Eligió una cómoda.

Para el robot es el problema difícil: a veces hay varias soluciones, a veces ninguna, a veces infinitas. Y el control necesita una **cada milisegundo**.`,
teoria: R`
## El brazo plano: ley de cosenos
Con $D=\dfrac{x^2+y^2-L_1^2-L_2^2}{2L_1L_2}$:
$$ \theta_2=\operatorname{atan2}\left(\pm\sqrt{1-D^2},\,D\right) $$ # + y −: codo abajo y codo arriba. Si |D| > 1, el punto es inalcanzable.
$$ \theta_1=\operatorname{atan2}(y,x)-\operatorname{atan2}(L_2\sin\theta_2,\ L_1+L_2\cos\theta_2) $$
Alcance: $|L_1-L_2|\le r\le L_1+L_2$.

## Seis ejes: desacoplar
Si los tres últimos ejes se cortan en un punto (**muñeca esférica**, regla de Pieper), el problema se parte:
1. Centro de la muñeca: $\mathbf p_w=\mathbf p-d_6R\,\hat{\mathbf z}$.
2. Los tres primeros ejes lo ubican: geometría.
3. Los tres últimos orientan: $\,{}^3R_6=({}^0R_3)^TR$, que son ángulos de Euler.
Hasta **8** soluciones: hombro (2) × codo (2) × muñeca (2). Por eso casi todos los brazos industriales tienen muñeca esférica: se resuelven en microsegundos.

## Método numérico
Para geometrías sin fórmula o redundantes: Newton con el jacobiano.
$$ \Delta\mathbf q=J^{+}\mathbf e,\qquad J^+=J^T(JJ^T)^{-1} $$ # e: error de pose (posición y rotación). Se repite hasta que sea pequeño.
Cerca de una singularidad, $J^+$ explota. **Mínimos cuadrados amortiguados:**
$$ \Delta\mathbf q=J^T(JJ^T+\lambda^2I)^{-1}\mathbf e $$ # λ sacrifica algo de exactitud por movimientos razonables.
Converge en 3–10 pasos desde un buen inicio: usa la solución del instante anterior. Con puntos lejanos puede caer en un mínimo local o en un límite.

## Redundancia
Con más ejes que tareas queda un **espacio nulo**: movimientos internos que no mueven la mano.
$$ \Delta\mathbf q=J^+\mathbf e+(I-J^+J)\,\mathbf z $$ # z: lo que te gustaría además (alejarse de límites, subir el codo).

## Elegir una solución
Descarta las que violan límites o chocan. De las que quedan, la **más cercana** a la postura actual, ponderando más los ejes grandes. Nunca saltes de una rama a otra a mitad de una trayectoria: el brazo daría un latigazo.

## ¿Fórmula o iteración?
La fórmula cerrada es instantánea, da **todas** las soluciones y nunca falla en converger; pero exige una geometría amable y no admite condiciones extra. La iteración sirve para cualquier robot y acepta límites, obstáculos y preferencias, a cambio de dar **una** solución que depende del punto de partida. Muchos sistemas usan las dos: la fórmula para arrancar y la iteración para refinar con el modelo calibrado.

## Comprobar siempre
Pasa el resultado por la cinemática **directa**. Es barato y no perdona errores.
!uso ¦atan2¦, nunca ¦acos¦ ni ¦atan¦: distingue cuadrantes y no se vuelve impreciso cerca de 0 y 180°.`,
form: [[R`\cos\theta_2=\dfrac{r^2-L_1^2-L_2^2}{2L_1L_2}`, 'Codo'], [R`\theta_1=\operatorname{atan2}(y,x)-\beta`, 'Hombro'], [R`\mathbf p_w=\mathbf p-d_6R\hat z`, 'Centro de la muñeca'], [R`\Delta q=J^T(JJ^T+\lambda^2I)^{-1}e`, 'Paso amortiguado']],
ejemplo: { t: 'Las dos formas de alcanzar un punto', d: { a: 300, b: 250, x: 350, y: 200 }, c: ({ a, b, x, y }) => { const D = (x * x + y * y - a * a - b * b) / (2 * a * b), G = 180 / Math.PI, s = Math.sqrt(1 - D * D), t2 = Math.atan2(s, D), t1 = Math.atan2(y, x) - Math.atan2(b * s, a + b * D), u1 = Math.atan2(y, x) + Math.atan2(b * s, a + b * D); return { r: Math.hypot(x, y), D, t2: t2 * G, t1: t1 * G, u2: -t2 * G, u1: u1 * G, cx: a * Math.cos(t1) + b * Math.cos(t1 + t2), cy: a * Math.sin(t1) + b * Math.sin(t1 + t2), h1: a * Math.sin(t1), h2: a * Math.sin(u1), mi: a - b, mx: a + b }; }, x: R`
**Datos.** $L_1={{a}}$, $L_2={{b}}$ mm. Objetivo: ({{x}}, {{y}}) mm.
**¿Alcanza?** $r={{r:1}}$, entre {{mi}} y {{mx}} ✓.
**Codo.**
$$ D=\frac{350^2+200^2-300^2-250^2}{2\cdot300\cdot250}={{D:4}}\ \Rightarrow\ \theta_2=\pm{{t2:1}}^\circ $$
**Hombro.** Restando el ángulo que aporta el segundo eslabón:
| | $\theta_1$ | $\theta_2$ | altura del codo |
|-|-|-|-|
| A | {{t1:1}}° | {{t2:1}}° | {{h1:0}} mm |
| B | {{u1:1}}° | {{u2:1}}° | {{h2:0}} mm |
**Comprobación.** A en la directa: ({{cx:1}}, {{cy:1}}) ✓.
**¿Cuál?** La A pone el codo por **debajo** del hombro: si el brazo está sobre una mesa, choca. Se elige la B.
**¿Y si el objetivo fuera (560, 0)?** $D>1$: inalcanzable. El programa debe decirlo, no mandar a los motores un número inválido.
**Interpretación.** La matemática da todas las soluciones; escoger necesita saber del mundo.` },
lab: ['manipulador', { m: 'inv', x: 0.5, y: 0.15, z: 0.35, pit: 180, ma: true }, ['Cambia entre codo arriba y codo abajo con la misma pose.', 'Aleja el objetivo hasta que no llegue: ¿qué entrega el método amortiguado?', 'Mueve el objetivo despacio junto a una singularidad y mira las articulaciones.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(20, 50, 5), b: r.e(15, 45, 5), x: r.e(-80, 80, 5), y: r.e(0, 80, 5) }), x: 'Un brazo plano tiene eslabones de {{a}} y {{b}} cm. ¿A qué distancia está el punto ({{x}}, {{y}}) cm? ¿Lo alcanza?', p: [['r', 'Distancia', 'cm'], ['s', '¿Alcanza?', '', [['s', 'Sí'], ['n', 'No']]]], piso: { r: 0.1 }, s: ({ a, b, x, y }) => { const r = Math.hypot(x, y); return { r, s: r <= a + b && r >= Math.abs(a - b) ? 's' : 'n', M: a + b, m: Math.abs(a - b) }; }, h: ['$|L_1-L_2|\\le r\\le L_1+L_2$.'], y: R`{{r:1}} cm; el anillo va de {{m}} a {{M}}.`, m: [[({ x, y }) => ({ r: Math.abs(x) + Math.abs(y) }), 'Usa Pitágoras.']] },
{ n: 2, g: (r) => ({ a: r.e(20, 50, 5), b: r.e(20, 50, 5), p: r.e(0, 80, 5), q: r.e(20, 130, 5) }), x: d => { const D = Math.PI / 180, x = d.a * Math.cos(d.p * D) + d.b * Math.cos((d.p + d.q) * D), y = d.a * Math.sin(d.p * D) + d.b * Math.sin((d.p + d.q) * D); return `Eslabones de ${d.a} y ${d.b} cm; objetivo (${f(x, 2)}, ${f(y, 2)}) cm. Halla la solución con θ₂ **positivo** y el θ₁ de la otra solución.`; }, p: [['t1', '$\\theta_1$', '°'], ['t2', '$\\theta_2$', '°'], ['u1', '$\\theta_1$ (otra)', '°']], piso: { t1: 0.5, t2: 0.5, u1: 0.7 }, s: ({ a, b, p, q }) => { const D = Math.PI / 180, Q = q * D, be = Math.atan2(b * Math.sin(Q), a + b * Math.cos(Q)) / D; return { t1: p, t2: q, u1: p + 2 * be }; }, h: ['Ley de cosenos para θ₂.', 'θ₁ = atan2(y, x) ∓ β.'], y: R`({{t1:1}}°, {{t2:1}}°); la otra: ({{u1:1}}°, −{{t2:1}}°).`, m: [[({ a, b, p, q }) => { const Q = (q * Math.PI) / 180; return { t1: p + (Math.atan2(b * Math.sin(Q), a + b * Math.cos(Q)) * 180) / Math.PI }; }, 'Ese es atan2(y, x): falta restar β.']] },
{ n: 3, g: (r) => ({ L: r.e(5, 20), x: r.e(20, 60, 5), y: r.e(-30, 30, 5), z: r.e(10, 60, 5), p: r.e(0, 90, 15) }), x: 'La herramienta debe quedar en ({{x}}, {{y}}, {{z}}) cm, y se prolonga {{L}} cm desde el centro de la muñeca. En el plano vertical del brazo, apunta {{p}}° **hacia abajo** de la horizontal. ¿Qué ángulo pone la base? ¿Dónde queda el centro de la muñeca (distancia horizontal al eje y altura)?', p: [['b', 'Base', '°'], ['r', 'Horizontal', 'cm'], ['h', 'Altura', 'cm']], piso: { b: 0.4, r: 0.2, h: 0.2 }, s: ({ L, x, y, z, p }) => { const P = (p * Math.PI) / 180; return { b: (Math.atan2(y, x) * 180) / Math.PI, r: Math.hypot(x, y) - L * Math.cos(P), h: z + L * Math.sin(P) }; }, h: ['La base mira hacia el objetivo.', 'Retrocede $L$ en la dirección de la herramienta.'], y: R`Base {{b:1}}°; muñeca a {{r:1}} cm y {{h:1}} cm de altura.`, m: [[({ L, x, y, z, p }) => { const P = (p * Math.PI) / 180; return { r: Math.hypot(x, y) + L * Math.cos(P), h: z - L * Math.sin(P) }; }, 'Se retrocede desde la punta hacia la muñeca, no al revés.']] },
],
falla: { t: 'un latigazo a mitad de línea recta', x: 'Un brazo debe trazar una recta. A mitad de camino el codo cambia de arriba a abajo en un instante y casi golpea la mesa. Cada punto, por separado, es correcto.', q: '¿Qué faltó?', l: ['Más puntos', 'Elegir en cada punto la solución más cercana a la anterior', 'Bajar el error a 1e-9', 'Otra herramienta'], ok: 1, si: 'El programa tomaba "la primera válida". Se conserva la rama, y si se acerca una singularidad se frena o se evita.', no: ['Saltaría igual.', '', 'Los puntos son exactos.', 'No cambia nada.'] },
preg: [
{ q: 'Un brazo de 6 ejes con muñeca esférica tiene hasta…', o: ['1 solución', '2', '8', 'infinitas'], ok: 2, si: '2 × 2 × 2.', no: 'Cuenta hombro, codo y muñeca.' },
{ q: 'El amortiguamiento λ sirve para…', o: ['ganar exactitud', 'evitar movimientos enormes cerca de singularidades', 'ir más rápido', 'elegir el codo'], ok: 1, si: 'A cambio de un pequeño error.', no: '¿Qué pasa con $(JJ^T)^{-1}$ si $JJ^T$ es casi singular?' },
{ q: 'Con un brazo de 7 ejes, el espacio nulo permite…', o: ['mover la mano más rápido', 'cambiar la postura sin mover la mano', 'alcanzar más lejos', 'ahorrar un motor'], ok: 1, si: 'Es tu codo con la mano sobre la mesa.', no: '¿Qué movimientos no afectan a la herramienta?' },
],
explica: { q: 'Explica por qué es más difícil calcular los ángulos a partir de la posición que al revés.', claves: ['Con los ángulos dados, la mano queda en un solo lugar.', 'Para un mismo lugar puede haber varias posturas, o ninguna.', 'Hay que elegir según límites, choques y cercanía.', 'En algunas posturas un movimiento pequeño exige giros enormes.'] },
uso: R`
- **Tomar objetos** vistos por una cámara.
- **Patas de robots:** tres ejes, solución cerrada.
- **Animación** de personajes.
- **CNC de 5 ejes:** el postprocesador es cinemática inversa.`,
ref: [['craig', 'Cinemática inversa y solución de Pieper'], ['spong', 'Desacoplo cinemático'], ['siciliano', 'Algoritmos de inversión y redundancia']],
};
