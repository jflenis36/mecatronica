import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Una bandada de estorninos gira al unísono sin director. Cada pájaro mira a unos **siete vecinos** y hace tres cosas simples: no chocar, ir parecido, no alejarse. De ahí sale esa nube viva.

Con varios robots se puede hacer lo mismo. La pregunta elegante: ¿qué regla local, sin jefe, produce el resultado global que quiero?`,
teoria: R`
## ¿Con jefe o sin jefe?
|**Centralizado**|óptimo y simple de razonar; un punto de fallo; no escala|
|**Distribuido**|cada uno decide con sus vecinos; resiste fallos; más difícil de analizar|
|**Híbrido**|un coordinador reparte tareas; cada robot evita choques solo. Lo habitual|

## La red como matriz
Robots = nodos, quién oye a quién = aristas. **Laplaciano:**
$$ L=D-A $$ # D: número de vecinos en la diagonal. A: 1 si son vecinos.
Sus valores propios lo dicen todo: el primero es siempre 0; el segundo, $\lambda_2$ (**conectividad algebraica**, Fiedler), es positivo si y solo si la red está conectada.

## Consenso
Cada uno se mueve hacia el promedio de sus vecinos:
$$ \dot x_i=-\sum_{j\in N_i}(x_i-x_j)\quad\Leftrightarrow\quad\dot{\mathbf x}=-L\,\mathbf x $$
Con enlaces de ida y vuelta, todos terminan en el **promedio inicial**, y la velocidad la fija $\lambda_2$:
$$ \text{error}\sim e^{-\lambda_2t} $$
En pasos: $\mathbf x_{k+1}=\mathbf x_k-\epsilon L\mathbf x_k$, estable si $\epsilon<\dfrac{2}{\lambda_{max}}$; basta $\epsilon<1/d_{max}$.
| Red de $n$ | $\lambda_2$ |
|-|-|
| Completa | $n$ |
| Estrella | 1 |
| Anillo | $2-2\cos(2\pi/n)$ |
| Línea | $2-2\cos(\pi/n)$ |
**Formación:** el mismo consenso sobre $\mathbf x_i-\mathbf d_i$, con $\mathbf d_i$ el lugar de cada uno.

## Repartir tareas
**Asignación óptima:** algoritmo húngaro, $O(n^3)$, con un coordinador.
**Subasta:** cada robot ofrece su costo; gana el menor; se anuncia; se repite. Casi óptima, distribuida, tolera que un robot desaparezca.
Cuidado con la suma: el total más bajo puede dejar a uno con todo el trabajo. A veces se minimiza **el peor**.

## Ponerse de acuerdo con mentirosos
Si un robot averiado repite siempre el mismo número, el consenso simple lo sigue: todos terminan donde él diga. Defensa sencilla: que cada uno descarte el valor más alto y el más bajo de sus vecinos antes de promediar. Cuesta conexiones (hay que oír a más vecinos), y por eso la **redundancia de la red** es una decisión de seguridad.

## No estorbarse
Rutas de varios robots a la vez: óptimo es NP-difícil. Prácticas: prioridades, reservar tramos en el tiempo, zonas de un solo sentido, búsqueda por conflictos (CBS).
**Bloqueo mutuo:** A espera a B, B espera a A. Se evita con un orden fijo para pedir recursos.

## En ROS 2
Un **espacio de nombres** por robot (¦/r1/scan¦), marcos con prefijo, mapa común. Coordinación de flotas: Open-RMF y el estándar VDA 5050 para vehículos de fábrica.
Más robots no siempre es más rápido: a partir de cierto número, el tránsito domina.`,
form: [[R`\dot x=-Lx`, 'Consenso'], [R`L=D-A`, 'Laplaciano'], [R`e\sim e^{-\lambda_2t}`, 'Velocidad de acuerdo'], [R`\epsilon<1/d_{max}`, 'Paso estable']],
ejemplo: { t: 'Cuatro robots se ponen de acuerdo en un punto', d: { a: 2, b: 6, c: 10, d: 14, e: 0.25 }, c: ({ a, b, c, d, e }) => { const X = [a, b, c, d], lin = [[1], [0, 2], [1, 3], [2]], ani = [[1, 3], [0, 2], [1, 3], [2, 0]], paso = (x, N) => x.map((v, i) => v - e * N[i].reduce((s, j) => s + v - x[j], 0)), n1 = paso(X, lin), n2 = paso(n1, lin), m1 = paso(X, ani), m2 = paso(m1, ani), rng = (v) => Math.max(...v) - Math.min(...v), corre = (N) => { let x = X, k = 0; while (rng(x) > 0.12 && k < 999) { x = paso(x, N); k++; } return k; }; return { m: (a + b + c + d) / 4, p0: n1[0], p1: n1[1], p2: n1[2], p3: n1[3], q0: n2[0], q3: n2[3], r0: m1[0], r1: m1[1], r2: m1[2], r3: m1[3], l2: 2 - 2 * Math.cos(Math.PI / 4), l2a: 2 - 2 * Math.cos(Math.PI / 2), kl: corre(lin), ka: corre(ani), rl: Math.log(100) / (2 - 2 * Math.cos(Math.PI / 4)), ra: Math.log(100) / 2 }; }, x: R`
**Situación.** Cuatro robots en una recta, en {{a}}, {{b}}, {{c}} y {{d}} m, quieren reunirse. Nadie tiene mapa ni jefe; cada uno oye solo a sus vecinos de fila.
**La regla,** con ε = {{e}}: $x_i\leftarrow x_i-0{,}25\sum(x_i-x_j)$.
**Paso 1.** Robot 1: $2-0{,}25(2-6)={{p0:0}}$. Robot 2: $6-0{,}25[(6-2)+(6-10)]={{p1:0}}$: está en el medio de sus vecinos, no se mueve. Resultado: {{p0:0}}, {{p1:0}}, {{p2:0}}, {{p3:0}}.
**Paso 2.** Los extremos: {{q0:2}} y {{q3:2}}.
**¿Dónde se encuentran?** En el promedio inicial, {{m:0}} m. La suma nunca cambia, porque lo que uno avanza por su vecino, el vecino lo retrocede.
**¿Qué tan rápido?** Línea: $\lambda_2=2-2\cos45^\circ={{l2:2}}$. Pasos hasta quedar a 12 cm: {{kl}}.
**Un solo enlace más** (el 1 oye al 4: anillo): $\lambda_2={{l2a:0}}$ y {{ka}} pasos. Un cable virtual reduce el tiempo a menos de un tercio.
**¿Y si se corta la línea por la mitad?** $\lambda_2=0$: dos reuniones distintas, en 4 y en 12.
**Interpretación.** El resultado lo da la regla; la **rapidez y la resistencia** las da la forma de la red.` },
lab: ['enjambre', { m: 'con', n: 10, R: 2.2, f: 'cir', k: 0.4, per: 0, s: 2 }, ['Reduce el alcance R hasta que la red se rompa: ¿cuántos grupos quedan?', 'Con formación en V, sube la pérdida de mensajes.', 'En bandada, busca el mínimo de vecinos que mantiene la cohesión.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(0, 20), b: r.e(0, 20), c: r.e(0, 20), e: r.de([0.1, 0.2, 0.25, 0.3]) }), x: d => `Tres robots en fila (1–2–3) tienen valores ${d.a}, ${d.b}, ${d.c}. Con ε = ${f(d.e, 2)}, ¿qué valor tendrá el **del medio** tras un paso de consenso? ¿Y a qué valor convergen todos?`, p: [['x', 'Robot 2', '', 0.005], ['m', 'Final', '', 0.005]], piso: { x: 0.02, m: 0.02 }, s: ({ a, b, c, e }) => ({ x: b - e * (2 * b - a - c), m: (a + b + c) / 3 }), h: ['$x_i-\\epsilon\\sum(x_i-x_j)$.'], y: R`{{x:2}}; convergen a {{m:2}}.`, m: [[({ a, b, c }) => ({ x: (a + b + c) / 3 }), 'En un paso solo avanza una parte, según ε.']] },
{ n: 2, g: (r) => ({ n: r.e(4, 20), t: r.de(['a', 'l', 'c', 'e']), f: r.de([10, 50, 100]) }), x: d => `${d.n} robots se comunican en ${({ a: 'anillo', l: 'línea', c: 'red completa', e: 'estrella' })[d.t]}. ¿Cuánto vale λ₂? ¿Cuánto tarda el desacuerdo en reducirse ${d.f} veces (tiempo continuo)?`, p: [['L', '$\\lambda_2$', ''], ['t2', 'Tiempo', 's']], s: ({ n, t, f: q }) => { const L = { a: 2 - 2 * Math.cos((2 * Math.PI) / n), l: 2 - 2 * Math.cos(Math.PI / n), c: n, e: 1 }[t]; return { L, t2: Math.log(q) / L }; }, h: ['Tabla de $\\lambda_2$.', '$t=\\ln(q)/\\lambda_2$.'], y: R`λ₂ = {{L:4}}; {{t2:1}} s.`, m: [[({ n, t, f: q }) => { const L = { a: 2 - 2 * Math.cos(Math.PI / n), l: 2 - 2 * Math.cos((2 * Math.PI) / n), c: n - 1, e: n }[t]; return { L, t2: Math.log(q) / L }; }, 'Revisa cuál fórmula corresponde a esa forma de red.']] },
{ n: 3, g: (r) => ({ a: r.e(2, 30), b: r.e(2, 30), c: r.e(2, 30), d: r.e(2, 30), e: r.e(2, 30), f: r.e(2, 30), g: r.e(2, 30), h: r.e(2, 30), i: r.e(2, 30) }), x: 'Tres robots y tres tareas. Costos (m): R1: {{a}}, {{b}}, {{c}}. R2: {{d}}, {{e}}, {{f}}. R3: {{g}}, {{h}}, {{i}}. ¿Cuál es el menor recorrido **total** con una tarea por robot? ¿Cuál es el menor **peor recorrido** posible?', p: [['T', 'Total mínimo', 'm', 0.001], ['P', 'Mejor peor caso', 'm', 0.001]], s: ({ a, b, c, d, e, f: F, g, h, i }) => { const C = [[a, b, c], [d, e, F], [g, h, i]], P = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]; return { T: Math.min(...P.map((p) => C[0][p[0]] + C[1][p[1]] + C[2][p[2]])), P: Math.min(...P.map((p) => Math.max(C[0][p[0]], C[1][p[1]], C[2][p[2]]))) }; }, h: ['Son solo 6 combinaciones: escríbelas.'], y: R`{{T}} m en total; {{P}} m el peor.`, m: [[({ a, b, c, d, e, f: F, g, h, i }) => ({ T: Math.min(a, b, c) + Math.min(d, e, F) + Math.min(g, h, i), P: Math.max(Math.min(a, b, c), Math.min(d, e, F), Math.min(g, h, i)) }), 'Dos robots no pueden tomar la misma tarea.']] },
],
falla: { t: 'dos robots que se esperan para siempre', x: 'Dos robots llegan a un pasillo por extremos opuestos. Cada uno reserva su mitad y espera la otra. Llevan veinte minutos inmóviles, y ninguno marca error.', q: '¿Qué se debe diseñar?', l: ['Pasillos más anchos', 'Reserva del pasillo completo o prioridades, con plazo y retroceso', 'Más batería', 'Un tercer robot'], ok: 1, si: 'Es un bloqueo mutuo. Tomar todo o nada, con un orden acordado, lo hace imposible.', no: ['No siempre se puede; y pasará en la puerta siguiente.', '', 'No.', 'Se sumaría a la espera.'] },
preg: [
{ q: 'Si λ₂ = 0, la red…', o: ['es perfecta', 'está partida en grupos', 'es muy rápida', 'tiene un solo robot'], ok: 1, si: 'No puede haber acuerdo global.', no: '¿Puede un grupo influir en otro?' },
{ q: 'Con consenso y enlaces simétricos, el valor final es…', o: ['el del líder', 'el promedio inicial', 'cero', 'el máximo'], ok: 1, si: 'La suma se conserva.', no: '¿Qué pasa con la suma en cada paso?' },
{ q: 'Pasar de 10 a 40 robots en el mismo almacén puede…', o: ['siempre cuadruplicar el rendimiento', 'reducir el rendimiento por congestión', 'no hacer nada', 'ahorrar batería'], ok: 1, si: 'El espacio también es un recurso.', no: '¿Qué pasa en una cocina con demasiados cocineros?' },
],
explica: { q: 'Explica cómo un grupo sin jefe puede ponerse de acuerdo en un punto de encuentro.', claves: ['Cada uno ve solo a sus vecinos.', 'Da un pequeño paso hacia ellos.', 'Se repite muchas veces.', 'Si nadie queda aislado, terminan juntos.'] },
uso: R`
- **Almacenes con cientos de robots.**
- **Espectáculos de drones.**
- **Redes de sensores.**
- **Sincronizar relojes.**`,
ref: [['astrom', 'El consenso como sistema dinámico'], ['siciliano', 'Sistemas de varios robots'], ['ros2', 'Espacios de nombres']],
};
