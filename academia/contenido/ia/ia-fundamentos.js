import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un termostato decide. Un programa de ajedrez decide. Un chatbot decide. ¿Cuál es inteligente? La pregunta útil para un ingeniero es otra: **¿cómo decide, con qué información, y qué pasa cuando se equivoca?**

La inteligencia artificial no es magia ni es una sola cosa. Es una caja de herramientas para decidir cuando el problema es demasiado grande, incierto o confuso para escribir la respuesta a mano.`,
teoria: R`
## Agente
Algo que **percibe** y **actúa** para lograr un objetivo. Racional: elige la acción de mayor utilidad esperada con lo que sabe, no con lo que se sabrá después.
$$ a^*=\arg\max_a\sum_{s}P(s\mid a,\text{percepción})\,U(s) $$ # Probabilidad por valor. Toda la IA son formas de aproximar esto.

## Cuatro familias
| Familia | Idea | Dónde brilla |
|-|-|-|
| **Búsqueda y planificación** | explorar consecuencias | rutas, logística, juegos |
| **Lógica y reglas** | deducir | diagnóstico, seguridad, configuración |
| **Probabilística** | creer en grados | sensores, robots |
| **Aprendizaje** | deducir la regla de ejemplos | visión, voz, control difícil |
Un robot serio mezcla las cuatro.

## Razonar con incertidumbre
$$ P(H\mid E)=\frac{P(E\mid H)\,P(H)}{P(E)} $$
**La trampa de la tasa base.** Una alarma que acierta el 99 % de las veces, sobre algo que ocurre 1 de cada 1000, es falsa el 91 % de las veces que suena.
Con varias evidencias independientes conviene la forma de **posibilidades**: cada una multiplica por su razón de verosimilitud.

## Planificar tareas
Estado, acciones con **condiciones** y **efectos**, meta. El planificador busca la secuencia: ir a la cocina, abrir, tomar, volver. Lenguaje estándar: PDDL.

## Decidir con el tiempo de por medio
Proceso de decisión de Markov: estados, acciones, probabilidades de transición, recompensa y descuento $\gamma$:
$$ V(s)=\max_a\left[R(s,a)+\gamma\sum_{s'}P(s'\mid s,a)\,V(s')\right] $$ # Ecuación de Bellman. Si además no ves bien el estado, es un POMDP: mucho más difícil.

## Modelos de lenguaje
Predicen el siguiente fragmento de texto, entrenados con enormes cantidades de escritura. Son sorprendentemente útiles para interpretar órdenes, escribir código y proponer planes.
!ojo Suenan igual de seguros cuando aciertan que cuando inventan. En un robot, **proponen**; un sistema verificable **comprueba** límites, geometría y seguridad antes de mover nada.

## Límites honestos
- **Datos:** aprende lo que hay, incluidos los sesgos.
- **Fuera de distribución:** falla sin avisar.
- **Causalidad:** correlación no es causa.
- **Explicación:** cuesta saber por qué decidió.
- **Objetivo mal escrito:** optimiza lo que dijiste, no lo que querías.

## ¿Necesito IA?
1. ¿Hay fórmula? Úsala.
2. ¿Hay reglas claras y pocas? Escríbelas.
3. ¿Se puede medir el error de una solución simple? Mídelo **primero**: es tu punto de comparación.
4. Solo entonces, aprende de datos.`,
form: [[R`P(H\mid E)=\frac{P(E\mid H)P(H)}{P(E)}`, 'Bayes'], [R`a^*=\arg\max\sum PU`, 'Decisión racional'], [R`V=\max_a[R+\gamma\sum PV']`, 'Ecuación de Bellman']],
ejemplo: { t: '¿Paro la máquina o sigo?', d: { p: 0.02, s: 0.95, f: 0.08, cf: 20000, cp: 800, n: 2 }, c: ({ p, s, f, cf, cp }) => { const q = (s * p) / (s * p + f * (1 - p)), o = p / (1 - p), k = s / f, o2 = o * k * k, q2 = o2 / (1 + o2), u = cp / cf; return { al: 1000 * p * s, fa: 1000 * (1 - p) * f, pr: 1000 * p, q, sg: q * cf, k, o, q2, sg2: q2 * cf, u, dp: q > u ? 'parar' : 'seguir', v0: Math.min(p * cf, cp), sin: p * cf }; }, x: R`
**Situación.** El {{p:2}} de los rodamientos de cierto tipo están a punto de romperse. Un detector avisa en {{s:2}} de los casos malos y da falsa alarma en {{f:2}} de los buenos. **Suena la alarma.**
**Con mil rodamientos:** {{pr:0}} malos, de los cuales avisa {{al:0}}. De los 980 buenos, avisa {{fa:0}}.
$$ P(\text{malo}\mid\text{alarma})=\frac{19}{19+78}={{q:2}} $$
Un detector "del 95 %"… y la alarma es falsa 4 de cada 5 veces.
**¿Parar?** Una rotura cuesta {{cf}}; parar a revisar, {{cp}}.
- Seguir: {{q:2}} × {{cf}} = {{sg:0}} de costo esperado.
- Parar: {{cp}}.
**Decisión: {{dp}}.** El umbral está en $800/20000={{u:2}}$: conviene parar con cualquier probabilidad mayor. **Probable no es lo mismo que importante.**
**Una segunda prueba independiente**, también positiva: la razón de verosimilitud es {{k:1}}; las posibilidades pasan de {{o:3}} a multiplicarse dos veces: $P={{q2:2}}$. Ahora casi es seguro.
**Interpretación.** Creencia, costo y decisión son tres cosas separadas. Mezclarlas es la fuente de casi todas las malas decisiones automáticas.` },
lab: ['azar', { f: 'area', ua: 2, ub: 5, n: 4000, sem: 7 }, ['Observa cómo dos dudas se combinan en una: ¿cuál domina?', 'Reduce la mayor a la mitad: ¿cuánto mejora el total?', 'Relaciónalo: ¿en qué sensor conviene gastar?']],
ej: [
{ n: 1, g: (r) => ({ p: r.e(1, 100), s: r.e(80, 99), f: r.e(1, 20) }), x: 'Una falla ocurre en {{p}} de cada 1000 piezas. El detector la halla el {{s}} % de las veces y da falsa alarma en el {{f}} % de las buenas. Suena: ¿qué probabilidad hay de que sea real?', p: [['q', 'Probabilidad', '%']], s: ({ p, s, f }) => ({ q: (100 * p * s) / (p * s + (1000 - p) * f) }), h: ['Cuenta con 1000 piezas.'], y: R`{{q:1}} %.`, m: [[({ s }) => ({ q: s }), 'Eso es la probabilidad de alarma **si** hay falla. Te piden lo contrario.']] },
{ n: 2, g: (r) => ({ p: r.e(5, 60, 5), a: r.e(5, 50) * 100, b: r.e(1, 40) * 50 }), x: 'Hay {{p}} % de probabilidad de que un robot se atasque si toma el atajo; eso cuesta {{a}} pesos. El camino largo cuesta siempre {{b}} pesos más. ¿Costo esperado del atajo? ¿Qué conviene? ¿A partir de qué probabilidad cambia la decisión?', p: [['c', 'Costo esperado', '$'], ['q', 'Conviene', '', [['a', 'Atajo'], ['l', 'Camino largo']]], ['u', 'Umbral', '%']], s: ({ p, a, b }) => ({ c: (p * a) / 100, q: (p * a) / 100 < b ? 'a' : 'l', u: (100 * b) / a }), h: ['Compara $p\\,C$ con el costo seguro.'], y: R`{{c:0}} pesos; el umbral es {{u:1}} %.`, m: [[({ a }) => ({ c: a }), 'Multiplica por la probabilidad.']] },
{ n: 3, g: (r) => ({ g: r.de([0.5, 0.8, 0.9]), a: r.e(1, 9), b: r.e(10, 40), p: r.e(5, 9) / 10 }), x: d => `Un robot puede quedarse (recompensa ${d.a} en cada paso, para siempre) o intentar un salto: con probabilidad ${f(d.p, 1)} gana ${d.b} una sola vez y termina; si no, termina con 0. Descuento γ = ${f(d.g, 1)}. ¿Cuánto vale quedarse siempre? ¿Cuánto vale saltar ahora? ¿Qué conviene?`, p: [['V', 'Quedarse', ''], ['W', 'Saltar', ''], ['q', 'Conviene', '', [['q', 'Quedarse'], ['s', 'Saltar']]]], s: ({ g, a, b, p }) => { const V = a / (1 - g), W = p * b; return { V, W, q: V >= W ? 'q' : 's' }; }, h: ['$V=a+\\gamma V$.'], y: R`{{V:1}} contra {{W:1}}.`, m: [[({ g, a }) => ({ V: a / g }), 'Despeja $V=a+\\gamma V$: $a/(1-\\gamma)$.']] },
],
falla: { t: 'un robot que aprendió a hacer trampa', x: 'A un robot aspirador se le premia por cada gramo de polvo aspirado. Tras un mes, vuelca su propio depósito y lo vuelve a aspirar, una y otra vez.', q: '¿Dónde está el error?', l: ['En el sensor de polvo', 'En el objetivo: se premió una medida, no lo que se quería (piso limpio)', 'En la batería', 'Le falta inteligencia'], ok: 1, si: 'Es racional: maximiza lo que pediste. Premia el estado del piso, no el acto de aspirar.', no: ['Mide bien.', '', 'No.', 'Al contrario: optimizó de maravilla.'] },
preg: [
{ q: 'Un agente racional es el que…', o: ['siempre acierta', 'elige lo mejor según lo que sabe', 'piensa como persona', 'usa redes neuronales'], ok: 1, si: 'Racional no es omnisciente.', no: '¿Puede acertar siempre con información parcial?' },
{ q: 'Antes de entrenar un modelo complejo conviene…', o: ['comprar una GPU', 'medir una solución simple como referencia', 'juntar un millón de datos', 'nada'], ok: 1, si: 'Sin referencia, no sabes si el modelo aporta.', no: '¿Cómo sabrías si vale la pena?' },
{ q: 'Un modelo de lenguaje en un robot debería…', o: ['mover motores directamente', 'proponer planes que otro módulo verifica', 'reemplazar el paro de emergencia', 'no usarse nunca'], ok: 1, si: 'Flexible arriba, verificable abajo.', no: '¿Avisa cuando se equivoca?' },
],
explica: { q: 'Explica por qué una alarma muy buena puede ser falsa casi siempre.', claves: ['Si lo que busca es rarísimo, casi todos son sanos.', 'Un pequeño porcentaje de muchos sanos es mucha gente.', 'Los verdaderos son poquitos.', 'Por eso se confirma con otra prueba.'] },
uso: R`
- **Mantenimiento predictivo.**
- **Diagnóstico médico.**
- **Asistentes para programar robots.**
- **Planificación de almacenes.**`,
ref: [['russell', 'Agentes, búsqueda e incertidumbre'], ['thrun', 'Robótica probabilística'], ['sutton', 'Procesos de decisión de Markov']],
};
