import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Una tarea tiene enunciado y respuesta. Una investigación no tiene ninguna de las dos: hay que **escribir el enunciado**, y puede que la respuesta sea "no".

Por eso muchos que fueron brillantes en los exámenes se pierden aquí. No falta inteligencia. Falta un método para avanzar cuando nadie sabe el camino, ni siquiera tu director.`,
teoria: R`
## De un tema a una pregunta
"Robótica blanda" es un tema. "¿Cuántos ciclos aguanta la compensación de histéresis de un actuador de silicona antes de degradarse un 10 %?" es una **pregunta**: se sabe qué medir y cuándo terminaste.
**Prueba FINER:** factible, interesante, novedosa, ética, relevante.
Y otra, la de "¿y qué?": si sale que sí, ¿qué cambia? ¿Y si sale que no? Una buena pregunta vale **en ambos casos**.

## La propuesta, en dos páginas
1. Qué quieres saber, sin jerga.
2. Qué se hace hoy, y su límite.
3. Tu idea, y por qué ahora.
4. Quién gana si resulta.
5. Riesgos, y plan B.
6. Costo, tiempo y **cómo se comprueba** a mitad y al final.
(Son, en esencia, las preguntas de Heilmeier, usadas en DARPA.)

## Primero lo que puede matarlo
Ordena las tareas por riesgo, no por comodidad. Si el sensor no puede ver lo que necesitas, descúbrelo la **primera** semana con un montaje feo, no el quinto mes con uno precioso.
$$ \text{prioridad}\sim\frac{P(\text{fallar})\times\text{costo si falla tarde}}{\text{costo de comprobarlo ahora}} $$

## Planificar con incertidumbre
Tres estimaciones: optimista $a$, más probable $m$, pesimista $b$.
$$ t_e=\frac{a+4m+b}{6},\qquad\sigma=\frac{b-a}{6},\qquad\sigma_T=\sqrt{\sum\sigma_i^2} $$ # PERT. Suma las tareas del camino crítico. Es una aproximación optimista: las tareas suelen retrasarse juntas.
**Falacia de planificación:** subestimamos siempre. Corrígela mirando cuánto tardó de verdad **lo anterior** que se le parecía.

## El cuaderno
Fecha, qué hice, por qué, qué salió, qué pienso. También lo que falló. A mano o en Markdown, pero **el mismo día**. En tres meses será lo más valioso que tengas.

## Puntos de decisión
Escribe **por adelantado** cuándo parar: "Si en la semana 4 la repetibilidad no baja de 5 %, cambio a encoder magnético". En caliente, nadie abandona a tiempo: el **costo hundido** pesa demasiado.

## Seminarios
- **Club de lectura:** uno presenta un artículo ajeno en 15 min; otro hace de **abogado del diablo**.
- **Avances:** tres diapositivas: qué esperaba, qué salió, qué me atasca.
- **Ensayo de defensa.**
Reglas: se critica el trabajo, no a la persona; toda crítica propone una prueba; quien no entiende, **pregunta**. La pregunta "tonta" suele ser la mejor.

## Ética
Personas en pruebas: consentimiento y comité. Animales: normas. Datos: privacidad. Y pregúntate para qué más podría usarse lo que construyes.

## Terminar
Se termina cuando la pregunta tiene respuesta, no cuando el robot es perfecto. Un resultado negativo bien hecho **es** un resultado, y ahorra años a otros.`,
form: [[R`t_e=\frac{a+4m+b}{6}`, 'Duración esperada (PERT)'], [R`\sigma=\frac{b-a}{6}`, 'Dispersión de una tarea'], [R`\sigma_T=\sqrt{\sum\sigma_i^2}`, 'Del camino crítico'], [R`VE=\sum p_iV_i-C`, 'Valor esperado de comprobar antes']],
ejemplo: { t: 'Un plan de doce semanas, hecho con números', d: { a1: 1, m1: 2, b1: 4, a2: 2, m2: 3, b2: 8, a3: 1, m3: 2, b3: 5, a4: 2, m4: 3, b4: 6, T: 12, p: 0.4, ct: 6, cp: 1 }, c: ({ a1, m1, b1, a2, m2, b2, a3, m3, b3, a4, m4, b4, T, p, ct, cp }) => { const A = [[a1, m1, b1], [a2, m2, b2], [a3, m3, b3], [a4, m4, b4]], t = A.map(([a, m, b]) => (a + 4 * m + b) / 6), s = A.map(([a, , b]) => (b - a) / 6), E = t.reduce((a, b) => a + b), S = Math.hypot(...s), z = (T - E) / S, F = 0.5 * (1 + Math.sign(z) * Math.sqrt(1 - Math.exp((-2 * z * z) / Math.PI))); return { t1: t[0], t2: t[1], t3: t[2], t4: t[3], s1: s[0], s2: s[1], s3: s[2], s4: s[3], E, S, z, F: 100 * F, s: m1 + m2 + m3 + m4, h: E + 1.28 * S, x: p * ct, g: p * ct - cp }; }, x: R`
**Pregunta.** ¿Cuántos ciclos tarda en degradarse un 10 % la compensación de histéresis de un dedo blando?
**¿Y qué?** Si son diez mil, se puede usar un día entero. Si son doscientos, hay que recalibrar cada hora. **Las dos respuestas sirven.**
**Tareas** (semanas: optimista, probable, pesimista):
| Tarea | a | m | b | Esperada | σ |
|-|-|-|-|-|-|
| 1. Montaje y sensor | {{a1}} | {{m1}} | {{b1}} | {{t1:2}} | {{s1:2}} |
| 2. Moldear 10 dedos | {{a2}} | {{m2}} | {{b2}} | {{t2:2}} | {{s2:2}} |
| 3. Control y calibración | {{a3}} | {{m3}} | {{b3}} | {{t3:2}} | {{s3:2}} |
| 4. Ensayo y análisis | {{a4}} | {{m4}} | {{b4}} | {{t4:2}} | {{s4:2}} |
Sumando "lo probable": {{s}} semanas. Suena a holgura para {{T}}. Con las tres estimaciones:
$$ t_e={{E:1}},\quad\sigma_T={{S:2}},\quad z=\frac{12-{{E:1}}}{ {{S:2}} }={{z:2}} $$
Probabilidad de terminar a tiempo: **{{F:0}} %**. Para 90 %, haría falta prometer {{h:1}} semanas. La verdadera es algo menor: las tareas se retrasan juntas.
**¿Qué puede matarlo?** Que el sensor de curvatura se degrade **antes** que el dedo: no se sabría cuál falló. Probabilidad estimada: 40 %. Descubrirlo al final cuesta {{ct}} semanas; comprobarlo ahora, {{cp}}, con un dedo feo y un motor viejo.
$$ 0{,}4\times6-1=+{{g:1}}\ \text{semanas de valor esperado} $$
**Va primero**, aunque sea lo menos divertido.
**Punto de decisión:** «Si el sensor deriva más de 3 % en 5000 ciclos, paso a medir la curvatura con cámara.» Escrito el día 1.
**Entregable mínimo:** la curva de degradación de **tres** dedos con su banda. Diez dedos y un modelo, si sobra tiempo.
**Interpretación.** El plan no predice el futuro. Sirve para saber **pronto** que el futuro cambió.` },
lab: ['hipotesis', { d: 0.8, sd: 1, n: 15, al: '0.05', s: 1 }, ['Usa la potencia para decidir cuántos dedos moldear.', '¿Qué efecto mínimo te cambiaría una decisión?', 'Escribe tu criterio de parada antes de ver los datos.']],
ej: [
{ n: 1, g: (r) => { const a = r.e(1, 5), m = a + r.e(1, 4); return { a, m, b: m + r.e(1, 9) }; }, x: 'Una tarea: optimista {{a}}, probable {{m}}, pesimista {{b}} semanas. ¿Duración esperada y desviación?', p: [['t', 'Esperada', 'sem'], ['s', 'σ', 'sem']], piso: { s: 0.006 }, s: ({ a, m, b }) => ({ t: (a + 4 * m + b) / 6, s: (b - a) / 6 }), h: ['El valor probable pesa 4.'], y: R`{{t:2}} ± {{s:2}} semanas.`, m: [[({ a, m, b }) => ({ t: (a + m + b) / 3 }), 'PERT da peso 4 al valor más probable.']] },
{ n: 2, g: (r) => ({ E: r.e(20, 60), a: r.e(5, 30) / 10, b: r.e(5, 30) / 10, c: r.e(5, 30) / 10, k: r.e(1, 12) }), x: d => `Las tres tareas del camino crítico suman ${d.E} días esperados, con desviaciones ${f(d.a, 1)}; ${f(d.b, 1)} y ${f(d.c, 1)}. ¿Desviación total? El plazo es de ${d.E + d.k} días: ¿cuántas desviaciones de margen hay? ¿Qué plazo daría 95 % de probabilidad (z = 1,645)?`, p: [['S', 'σ total', 'días'], ['z', 'Margen', 'σ'], ['P', 'Plazo 95 %', 'días', 0.005]], s: ({ E, a, b, c, k }) => { const S = Math.hypot(a, b, c); return { S, z: k / S, P: E + 1.645 * S }; }, h: ['Las varianzas se suman.'], y: R`σ = {{S:2}}; z = {{z:2}}; {{P:1}} días.`, m: [[({ E, a, b, c, k }) => ({ S: a + b + c, z: k / (a + b + c), P: E + 1.645 * (a + b + c) }), 'Se suman las varianzas y luego se saca la raíz.']] },
{ n: 3, g: (r) => ({ p: r.e(10, 70, 5), T: r.e(3, 12), c: r.e(1, 6) / 2, q: r.e(60, 95, 5) }), x: d => `Una idea tiene ${d.p} % de probabilidad de tener un defecto fatal que, descubierto al final, cuesta ${d.T} semanas. Una prueba rápida cuesta ${f(d.c, 1)} semanas y detecta el defecto el ${d.q} % de las veces. ¿Valor esperado neto de hacer la prueba? Si la prueba **no** detecta nada, ¿qué probabilidad queda de que el defecto exista? ¿Conviene?`, p: [['v', 'Valor neto', 'sem'], ['r1', 'Queda', '%'], ['q1', '¿Conviene?', '', [['s', 'Sí'], ['n', 'No']]]], piso: { v: 0.02, r1: 0.2 }, s: ({ p, T, c, q }) => { const a = p / 100, d = q / 100, v = a * d * T - c; return { v, r1: (100 * a * (1 - d)) / (a * (1 - d) + 1 - a), q1: v > 0 ? 's' : 'n' }; }, h: ['Ahorro: $p\\,q\\,T$, menos el costo.', 'Bayes: defecto no detectado entre todo lo que «pasa».'], y: R`{{v:2}} semanas; queda un {{r1:1}} % de duda.`, m: [[({ p, T, c, q }) => ({ v: (p * T) / 100 - c, r1: (p * (100 - q)) / 100 }), 'La prueba no siempre detecta, y la probabilidad final se normaliza entre los casos que pasan.']] },
],
falla: { t: 'cinco meses puliendo lo fácil', x: 'Un estudiante dedica cinco meses a la carcasa, la interfaz y el logo. El sexto descubre que el sensor no distingue lo que debía medir.', q: '¿Qué principio evita esto?', l: ['Trabajar más horas', 'Atacar primero el riesgo que puede matar el proyecto', 'Comprar mejor sensor', 'Cambiar de tema'], ok: 1, si: 'Una semana con un montaje feo habría bastado. Lo cómodo da sensación de avance, no avance.', no: ['Habría pulido más.', '', 'Quizás, pero al sexto mes ya es tarde.', 'Repetiría el error en otro.'] },
preg: [
{ q: 'Una buena pregunta de investigación…', o: ['tiene respuesta sí', 'es útil salga lo que salga', 'es muy amplia', 'ya está contestada'], ok: 1, si: 'Así ningún resultado es un fracaso.', no: '¿Y si sale que no?' },
{ q: 'El criterio de parada se escribe…', o: ['cuando va mal', 'antes de empezar', 'al final', 'nunca'], ok: 1, si: 'Después, el costo hundido decide por ti.', no: '¿Cuándo eres más objetivo?' },
{ q: 'Un resultado negativo bien hecho…', o: ['se oculta', 'se documenta: evita que otros repitan el camino', 'es un error', 'no cuenta'], ok: 1, si: 'Y evita el sesgo de publicación.', no: '¿Qué pasa si todos lo ocultan?' },
],
explica: { q: 'Escribe tu propia pregunta de investigación en una frase y explica qué harías si la respuesta fuera sí y si fuera no.', claves: ['Dice qué medir y en qué condiciones.', 'Sirve en los dos casos.', 'Empieza por lo que puede arruinarla.', 'Tiene un punto escrito para detenerse.'] },
uso: R`
- **Trabajo de grado o posgrado.**
- **Desarrollo en empresas:** es el mismo método.
- **El sexto proyecto** de esta academia: tu robot de investigación.
- **Aprender solo**, para siempre.`,
ref: [['booth', 'De un tema a una pregunta'], ['keshav', 'Leer y revisar literatura'], ['chalmers', 'Programas de investigación']],
};
