import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Nadie le explica a un bebé las ecuaciones del equilibrio. Se para, cae, llora, se para distinto, da un paso, y todos aplauden. Con caídas y aplausos aprende a caminar.

El aprendizaje por refuerzo es ese método: probar, recibir premio o castigo, y ajustar. Es la forma más general de aprender a **actuar**… y la que más golpes necesita.`,
teoria: R`
## El marco
En cada paso: estado $s$, acción $a$, recompensa $r$, nuevo estado $s'$. Se busca una **política** $\pi(a\mid s)$ que maximice el retorno:
$$ G_t=\sum_{k=0}^\infty\gamma^k\,r_{t+k+1} $$ # γ: cuánto importa el futuro. Horizonte efectivo ≈ 1/(1−γ): con 0,99, unos 100 pasos.

## Valor y Bellman
$$ Q^*(s,a)=\mathbb E\left[r+\gamma\max_{a'}Q^*(s',a')\right] $$ # Cuánto vale hacer a en s y luego actuar perfecto. Si conoces Q*, decidir es elegir el máximo.

## Q-learning (Watkins, 1989)
$$ Q(s,a)\leftarrow Q(s,a)+\alpha\Big[\underbrace{r+\gamma\max_{a'}Q(s',a')-Q(s,a)}_{\text{sorpresa }\delta}\Big] $$ # Aprende de cada paso, sin conocer el modelo del mundo.
**Explorar o aprovechar:** ε-voraz: con probabilidad ε, una acción al azar. ε grande al inicio, pequeña al final.
**SARSA** usa la acción que de verdad tomará: aprende a ser prudente si todavía explora. En el acantilado, Q-learning camina por el borde; SARSA, un paso más adentro.

## Con redes
|**DQN**|una red aproxima Q; acciones discretas|
|**Gradiente de política**|ajusta π directamente; acciones continuas|
|**Actor–crítico** (PPO, SAC)|uno actúa, otro evalúa. Lo que se usa en robots|
$$ \nabla J=\mathbb E\left[\nabla\ln\pi(a\mid s)\,A(s,a)\right] $$ # A: ventaja, cuánto mejor que lo normal salió. Refuerza lo que sorprendió para bien.

## Diseñar la recompensa
Lo más difícil. **Escasa** (solo al llegar): honesta, pero casi nunca ocurre por azar. **Densa** (premiar acercarse): rápida, pero invita a trampas.
Forma segura de dar pistas sin cambiar la solución: $F=\gamma\Phi(s')-\Phi(s)$ (potencial).
Penaliza energía, brusquedad y choques.

## De la simulación al robot
Un robot real no aguanta millones de caídas. Se entrena en miles de simulaciones paralelas y se **aleatoriza** todo: masa, fricción, retardo, ruido. La política aprende a resistir la duda, y la realidad es una variante más.
**Imitación:** arrancar con demostraciones humanas reduce la exploración enormemente.

## Límites
- Hambre de datos.
- Sensible a semillas: informa varias corridas.
- Sin garantías: envuélvelo con límites de par, posición y un controlador clásico de rescate.
!ojo Si hay un buen modelo, LQR o MPC suelen ganar con mil veces menos esfuerzo. El refuerzo brilla cuando el contacto o la percepción hacen imposible escribir el modelo.`,
form: [[R`G=\sum\gamma^kr_{t+k+1}`, 'Retorno'], [R`Q\leftarrow Q+\alpha[r+\gamma\max Q'-Q]`, 'Q-learning'], [R`1/(1-\gamma)`, 'Horizonte efectivo'], [R`\nabla J=E[\nabla\ln\pi\,A]`, 'Gradiente de política']],
ejemplo: { t: 'Un pasillo de cuatro casillas', d: { g: 0.9, a: 0.5, r: 10, c: -1 }, c: ({ g, a, r, c }) => { const v3 = r + 0, v2 = c + g * v3, v1 = c + g * v2, q1 = a * r, q2 = a * c, q3 = q1 + a * (r - q1), q4 = q2 + a * (c + g * q1 - q2); return { v3, v2, v1, q1, q2, q3, q4, h: 1 / (1 - g), d: c + g * q1 - q2, V: c / (1 - g), sr: c + g * v1 }; }, x: R`
**Mundo.** Casillas 1, 2, 3 y meta. Cada paso cuesta {{c}}; entrar a la meta da {{r}} y termina. $\gamma={{g}}$, $\alpha={{a}}$. Acciones: izquierda y derecha. Q empieza en cero.
**Valores verdaderos** (Bellman, desde la meta hacia atrás):
- $Q^*(3,\text{der})={{v3:1}}$
- $Q^*(2,\text{der})=-1+0{,}9(10)={{v2:1}}$
- $Q^*(1,\text{der})=-1+0{,}9(8)={{v1:1}}$
**Primer episodio** (derecha tres veces):
- En 1: $0+0{,}5[-1+0{,}9(0)-0]={{q2:1}}$. En 2, igual: {{q2:1}}.
- En 3: $0+0{,}5[10-0]={{q1:1}}$. **Solo la casilla junto a la meta se entera del premio.**
**Segundo episodio.**
- En 2: la sorpresa es $-1+0{,}9(5)-(-0{,}5)={{d:1}}$ → {{q4:2}}.
- En 3: {{q3:2}}.
La noticia del premio **viaja una casilla por episodio**. En un pasillo de mil, mil episodios: por eso las recompensas escasas son tan duras.
**¿Quedarse quieto?** Costaría $-1/(1-0{,}9)={{V:0}}$. El horizonte efectivo es de {{h:0}} pasos.
**Interpretación.** El algoritmo no sabe qué es un pasillo. Solo corrige sorpresas, y eso basta.` },
lab: ['refuerzo', { m: 'cor', a: 0.3, g: 0.95, e: 0.2, de: true, des: 10 }, ['Mira cómo el valor se propaga desde la meta hacia atrás.', 'Pon ε = 0 desde el inicio: ¿qué puede salir mal?', 'En el precipicio, sube el resbalón: ¿cambia el camino elegido?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(1, 9) / 10, g: r.de([0.8, 0.9, 0.95, 0.99]), q: r.e(-5, 10), r: r.e(-5, 10), m: r.e(-5, 15) }), x: d => `$Q(s,a)=${d.q}$. Se toma la acción, se recibe ${d.r} y el mejor valor del nuevo estado es ${d.m}. Con α = ${f(d.a, 1)} y γ = ${f(d.g, 2)}, ¿cuál es la sorpresa y el nuevo Q?`, p: [['d2', 'Sorpresa', '', 0.005], ['Q', 'Nuevo Q', '', 0.005]], piso: { d2: 0.02, Q: 0.02 }, s: ({ a, g, q, r, m }) => { const d2 = r + g * m - q; return { d2, Q: q + a * d2 }; }, h: ['$\\delta=r+\\gamma\\max Q\'-Q$.'], y: R`δ = {{d2:3}}; Q = {{Q:3}}.`, m: [[({ a, g, q, r, m }) => ({ Q: r + g * m }), 'Eso es el objetivo completo: solo avanza una fracción α hacia él.']] },
{ n: 2, g: (r) => ({ g: r.de([0.5, 0.8, 0.9]), a: r.e(1, 9), b: r.e(-5, 5), c: r.e(5, 30) }), x: d => `Recompensas ${d.a}, ${d.b} y ${d.c}, y luego termina. ¿Retorno desde el inicio con γ = ${f(d.g, 1)}? ¿Y si en vez de terminar recibiera 1 en cada paso para siempre después de esas tres?`, p: [['G', 'Retorno', '', 0.005], ['H', 'Con continuación', '', 0.005]], piso: { G: 0.02, H: 0.02 }, s: ({ g, a, b, c }) => { const G = a + g * b + g * g * c; return { G, H: G + g ** 3 / (1 - g) }; }, h: ['$a+\\gamma b+\\gamma^2c$.', 'La cola vale $\\gamma^3/(1-\\gamma)$.'], y: R`{{G:2}} y {{H:2}}.`, m: [[({ a, b, c }) => ({ G: a + b + c }), 'Lo que llega después vale menos: descuenta.']] },
{ n: 3, g: (r) => ({ n: r.e(3, 6), g: r.de([0.8, 0.9]), c: r.e(1, 3), M: r.e(10, 40, 5), e: r.e(5, 30, 5), k: r.e(3, 5) }), x: d => `Pasillo de ${d.n} casillas antes de la meta. Cada paso cuesta ${d.c}; el paso que entra a la meta da ${d.M} (en vez de costar). γ = ${f(d.g, 1)}. a) ¿Cuánto vale la casilla más lejana? b) Con ε = ${d.e} % y ${d.k} acciones, ¿qué probabilidad hay de elegir la mejor en un paso?`, p: [['V', 'Valor', '', 0.01], ['P', 'Probabilidad', '%', 0.01]], piso: { V: 0.03 }, s: ({ n, g, c, M, e, k }) => { let v = M; for (let i = 1; i < n; i++) v = -c + g * v; return { V: v, P: 100 - e + e / k }; }, h: ['Desde la meta hacia atrás: $V\\leftarrow-c+\\gamma V$.', 'Al azar también puede salir la mejor.'], y: R`{{V:2}}; {{P:1}} %.`, m: [[({ e }) => ({ P: 100 - e }), 'La acción al azar acierta una de cada $k$ veces.']] },
],
falla: { t: 'una política que solo camina en simulación', x: 'Un cuadrúpedo aprende a trotar perfecto en simulación. En el robot real tiembla y cae al primer paso. Todas las simulaciones usaron la misma masa, fricción y cero retardo.', q: '¿Cuál es el remedio principal?', l: ['Entrenar diez veces más', 'Aleatorizar parámetros, agregar retardo y ruido, y modelar mejor los motores', 'Un robot nuevo', 'Subir la recompensa'], ok: 1, si: 'Aprendió los detalles de un mundo que no existe. Con mil mundos distintos, aprende lo que tienen en común.', no: ['Se especializaría aún más.', '', 'No es el robot.', 'No cambia el mundo simulado.'] },
preg: [
{ q: 'γ cercano a 0 produce un agente…', o: ['paciente', 'miope', 'óptimo', 'lento'], ok: 1, si: 'Solo le importa el premio inmediato.', no: '¿Cuánto pesa el siguiente paso?' },
{ q: 'Sin explorar, Q-learning…', o: ['aprende más rápido', 'puede quedarse con la primera solución que encontró', 'es más seguro', 'no cambia'], ok: 1, si: 'Nunca sabrá qué había por la otra puerta.', no: '¿Cómo descubriría algo mejor?' },
{ q: 'Con un modelo lineal bueno y costo cuadrático, conviene…', o: ['refuerzo profundo', 'LQR', 'Q-learning tabular', 'imitación'], ok: 1, si: 'La solución óptima sale de una ecuación.', no: '¿Hay fórmula?' },
],
explica: { q: 'Explica con el bebé que aprende a caminar los conceptos de estado, acción, recompensa y exploración.', claves: ['Estado: cómo está parado ahora.', 'Acción: qué intenta.', 'Recompensa: caerse o avanzar.', 'Explorar: probar cosas nuevas aunque ya sepa gatear.'] },
uso: R`
- **Locomoción de cuadrúpedos.**
- **Manipulación con contacto.**
- **Juegos y logística.**
- **Ajuste de controladores.**`,
ref: [['sutton', 'Diferencias temporales y gradiente de política'], ['tedrake', 'Control óptimo y aprendizaje'], ['russell', 'Aprendizaje por refuerzo']],
};
