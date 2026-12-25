import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Cambias de auto y las primeras frenadas son bruscas. A los cinco minutos frenas suave: **reajustaste tus ganancias** sin pensarlo. Un control adaptativo hace eso: además de controlar, aprende de sus errores cómo es la máquina en este momento.

Suena a magia, y por eso conviene conocer sus trampas antes que sus virtudes.`,
teoria: R`
## Primero, lo sencillo: programar ganancias
Si sabes de qué depende el cambio (velocidad del aire, peso, ángulo), mide esa variable y elige las ganancias de una tabla. No es adaptación: es **anticipación**. Vuela aviones desde hace 60 años y resuelve la mayoría de los casos.
!val La variable de la tabla debe cambiar despacio comparada con el lazo.

## Autoajustable (indirecto)
Identifica en línea y rediseña. El motor es **mínimos cuadrados recursivos** (RLS):
$$ \mathbf K_k=\frac{P_{k-1}\varphi_k}{\lambda+\varphi_k^TP_{k-1}\varphi_k},\qquad\hat\theta_k=\hat\theta_{k-1}+\mathbf K_k\left(y_k-\varphi_k^T\hat\theta_{k-1}\right) $$
$$ P_k=\frac1\lambda\left(P_{k-1}-\mathbf K_k\varphi_k^TP_{k-1}\right) $$ # λ entre 0,95 y 1: factor de olvido. Memoria efectiva ≈ 1/(1 − λ) muestras.

## Modelo de referencia (directo, MRAC)
Defines cómo **quieres** que responda, $\dot y_m=-a_my_m+b_mr$, y ajustas las ganancias para que el error $e=y-y_m$ tienda a cero. Para la planta $\dot y=-ay+bu$ con $b>0$ y $u=\theta_1r-\theta_2y$:
$$ \dot\theta_1=-\gamma\,e\,r,\qquad\dot\theta_2=\gamma\,e\,y $$ # Sale de exigir que una función de Lyapunov nunca crezca: por eso es estable.
γ grande adapta antes… hasta excitar dinámica rápida no modelada.

## Lo que se demuestra y lo que no
Se garantiza que el **error** tienda a cero. **No** que los parámetros lleguen a los verdaderos: para eso hace falta **excitación persistente**, que la entrada sea suficientemente variada.

## Las cuatro trampas
1. **Deriva:** sin excitación, el ruido mueve los parámetros despacio, hasta que un día explota (*bursting*).
2. **Dinámica no modelada:** con ganancia de adaptación alta puede ser inestable (Rohrs, 1985).
3. **Olvido sin datos nuevos:** $P$ crece exponencialmente (*wind-up* del estimador).
4. **Saturación:** aprende que "no responde", cuando solo estaba al límite.
**Remedios:** zona muerta (no adaptar si $|e|$ es ruido), fuga $\dot\theta=\dots-\sigma\theta$, proyección (límites físicos a los parámetros) y congelar al saturar o sin excitación.

## Para robots
La dinámica de un brazo es **lineal en sus parámetros**: $\tau=Y(q,\dot q,\ddot q)\,\pi$. Slotine y Li (1987) lo aprovecharon: ley de control con estabilidad demostrada que aprende masas y fricciones mientras trabaja.

## ¿Robusto o adaptativo?
Variación acotada y rápida: robusto. Grande y lenta: adaptativo o tabla. Lo práctico: un control robusto de base y adaptación lenta encima, con límites.`,
form: [[R`\hat\theta\leftarrow\hat\theta+K(y-\varphi^T\hat\theta)`, 'RLS'], [R`N_{ef}\approx\dfrac1{1-\lambda}`, 'Memoria del olvido'], [R`\dot\theta=\pm\gamma\,e\,\varphi`, 'Ley de adaptación MRAC'], [R`\tau=Y\pi`, 'Dinámica lineal en parámetros']],
ejemplo: { t: 'Estimar el peso de una caja al levantarla', d: { lam: 0.95, m0: 1, P0: 10, F1: 36, a1: 11.8, F2: 31, a2: 9.9 }, c: ({ lam, m0, P0, F1, a1, F2, a2 }) => { const K1 = (P0 * a1) / (lam + a1 * a1 * P0), e1 = F1 - a1 * m0, m1 = m0 + K1 * e1, P1 = (P0 - K1 * a1 * P0) / lam, K2 = (P1 * a2) / (lam + a2 * a2 * P1), e2 = F2 - a2 * m1, m2 = m1 + K2 * e2; return { K1, e1, m1, P1, K2, e2, m2, N: 1 / (1 - lam), g: m2 * 9.81, s: 20 * 0.005 * 1000 }; }, x: R`
**Problema.** Una pinza levanta una caja. Se mide la fuerza $F$ y la aceleración total $\phi=\ddot z+g$. Modelo: $F=m\,\phi$. Un solo parámetro.
**Inicio.** $\hat m={{m0}}$ kg con poca confianza: $P={{P0}}$. Olvido λ = {{lam}}.
**Muestra 1.** $F={{F1}}$ N, $\phi={{a1}}$ m/s².
$$ K=\frac{P\phi}{\lambda+\phi^2P}={{K1:4}},\quad\epsilon=F-\phi\hat m={{e1:1}}\ \text{N},\quad\hat m={{m1:3}}\ \text{kg} $$
De golpe casi toda la corrección, porque $P$ era grande. Ahora $P={{P1:4}}$.
**Muestra 2.** $F={{F2}}$, $\phi={{a2}}$: $K={{K2:4}}$, $\epsilon={{e2:2}}$ N, $\hat m={{m2:3}}$ kg. Ya solo afina.
**Uso.** Se anticipa $\hat mg={{g:1}}$ N y el brazo no se hunde al recibir la carga.
**Memoria.** ~{{N:0}} muestras: a 5 ms, {{s:0}} ms.
**Precaución.** Si la caja queda apoyada en la mesa, $F$ y $\phi$ ya no dicen el peso: hay que **congelar** el estimador al detectar contacto.
**Interpretación.** Una suma y una división por ciclo, y el robot "siente" lo que carga. Lo difícil no es la fórmula: es saber cuándo **no** aplicarla.` },
lab: ['identifica', { u: 'prbs', K: 2, tau: 1.2, sg: 10, N: 300, h: 0.1, or: '1', s: 1 }, ['Compara PRBS y escalón: la excitación persistente es la clave de adaptar.', 'Aumenta el ruido y pocas muestras: imagina adaptar con esos datos.', '¿Qué parámetro se estima peor cuando la entrada casi no cambia?']],
ej: [
{ n: 1, g: (r) => ({ l: r.de([0.9, 0.95, 0.98, 0.99, 0.995, 0.999]), T: r.de([1, 2, 5, 10]) }), x: d => `Un estimador usa olvido λ = ${f(d.l, 3)} cada ${d.T} ms. ¿Cuántas muestras recuerda y a cuánto tiempo equivale? ¿Qué peso conserva una muestra de hace 100 pasos?`, p: [['n', 'Muestras', ''], ['t', 'Memoria', 'ms'], ['w', 'Peso', '', 0.03]], piso: { w: 0.001 }, s: ({ l, T }) => ({ n: 1 / (1 - l), t: T / (1 - l), w: l ** 100 }), h: ['$1/(1-\\lambda)$.', '$\\lambda^{100}$.'], y: R`{{n:0}} muestras; {{t:0}} ms; {{w:4}}.`, m: [[({ l }) => ({ n: 1 / l }), 'Es $1/(1-\\lambda)$.']] },
{ n: 2, g: (r) => ({ m: r.e(1, 5), M: r.e(2, 10), P: r.de([0.1, 1, 10]), p: r.e(8, 12) }), x: 'Se estima una masa con $F=m\\phi$. El valor actual es {{m}} kg con $P={{P}}$, λ = 1. Llega $\\phi={{p}}$ m/s² y $F={{M}}\\cdot{{p}}$ N. ¿Qué ganancia $K$ usa RLS y qué masa resulta?', p: [['K', '$K$', ''], ['q', 'Masa', 'kg']], s: ({ m, M, P, p }) => { const K = (P * p) / (1 + p * p * P); return { K, q: m + K * (M * p - m * p) }; }, h: ['$K=P\\phi/(\\lambda+\\phi^2P)$.', '$\\hat m+K(F-\\phi\\hat m)$.'], y: R`$K={{K:4}}$; {{q:3}} kg. Con P grande salta casi hasta {{M}}; con P pequeña desconfía.`, m: [[({ m, M, P, p }) => ({ q: m + (P * p) / (1 + p * p * P) }), 'Multiplica K por el error de predicción.']] },
{ n: 3, g: (r) => ({ a: r.e(1, 5), b: r.e(1, 5), A: r.e(4, 12) }), x: 'La planta es $\\dot y=-{{a}}y+{{b}}u$ y se quiere que se comporte como $\\dot y_m=-{{A}}y_m+{{A}}r$. Con $u=\\theta_1r-\\theta_2y$, ¿qué valores ideales tienen $\\theta_1$ y $\\theta_2$?', p: [['x', '$\\theta_1$', ''], ['y2', '$\\theta_2$', '']], piso: { y2: 0.01 }, s: ({ a, b, A }) => ({ x: A / b, y2: (A - a) / b }), h: ['Sustituye $u$ y agrupa: $-(a+b\\theta_2)y+b\\theta_1r$.', 'Iguala con el modelo.'], y: R`$\theta_1={{x:3}}$, $\theta_2={{y2:3}}$. La ley adaptativa los busca sin conocer a ni b.`, m: [[({ a, b, A }) => ({ y2: (A + a) / b }), '$a+b\\theta_2=A$: resta.']] },
],
falla: { t: 'un piloto que enloquece en calma', x: 'Un dron adaptativo vuela impecable con viento. En un día sin una hoja moviéndose, tras 20 minutos suspendido, da una sacudida violenta y se recupera.', q: '¿Cómo se llama y cómo se evita?', l: ['Resonancia; bajar la masa', 'Deriva de parámetros por falta de excitación; zona muerta, fuga y límites', 'Windup de la integral; quitarla', 'Ruido; más filtros'], ok: 1, si: 'Sin movimiento no hay información, y el ruido fue empujando los parámetros. Con viento había excitación de sobra.', no: ['No ocurriría solo en calma.', '', 'No daría una única sacudida tan tarde.', 'Estuvo siempre.'] },
preg: [
{ q: 'Programar ganancias según la velocidad del aire es…', o: ['control adaptativo', 'anticipar con una tabla, sin aprender', 'control óptimo', 'imposible'], ok: 1, si: 'Y suele ser la mejor primera opción.', no: '¿Usa el error para cambiar algo?' },
{ q: 'Que el error tienda a cero implica que los parámetros estimados son los reales…', o: ['siempre', 'solo con excitación suficiente', 'nunca', 'si γ es grande'], ok: 1, si: 'Muchas combinaciones dan el mismo resultado para una entrada simple.', no: '¿Se distingue masa de fricción si el carro no se mueve?' },
{ q: 'Al saturar el actuador, el estimador debe…', o: ['acelerar', 'congelarse', 'reiniciarse', 'cambiar de modelo'], ok: 1, si: 'O usar en el modelo la entrada realmente aplicada.', no: '¿La planta recibió lo que se le pidió?' },
],
explica: { q: 'Explica con el cambio de auto qué es adaptarse y por qué puede salir mal.', claves: ['Usas tus errores para cambiar cómo actúas.', 'Necesitas frenar varias veces para aprender.', 'Si no frenas nunca, no aprendes, o crees cosas falsas.', 'Conviene poner límites a lo que uno puede "aprender".'] },
uso: R`
- **Autosintonía** de PID industriales.
- **Brazos** con cargas desconocidas.
- **Aviones y misiles:** tablas de ganancias.
- **Prótesis:** se ajustan a cada persona.`,
ref: [['slotine', 'Control adaptativo y manipuladores'], ['ljung', 'Estimación recursiva'], ['astrom', 'Programación de ganancias']],
};
