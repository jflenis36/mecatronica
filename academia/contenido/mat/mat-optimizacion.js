const R = String.raw;
export default {
idea: R`
Diseñar es elegir. ¿Qué espesor? ¿Qué reducción? ¿Qué ruta? Cada elección mejora algo y empeora otra cosa. Optimizar es escribir con honestidad **qué significa mejor** y luego dejar que un método busque.

La parte difícil no es la búsqueda. Es formular bien la pregunta: un optimizador cumple al pie de la letra lo que le pides, aunque sea una tontería.`,
teoria: R`
## Los tres ingredientes
$$ \min_{\mathbf x}f(\mathbf x)\quad\text{sujeto a}\quad g_i(\mathbf x)\le0,\ h_j(\mathbf x)=0 $$ # Variables de decisión, función objetivo y restricciones.
Ejemplo: $\mathbf x$ = (ancho, alto) de una viga; $f$ = masa; $g$ = esfuerzo menos esfuerzo admisible. Si olvidas una restricción, el óptimo la aprovechará.

## Descenso de gradiente
$$ \mathbf x_{k+1}=\mathbf x_k-\alpha\nabla f(\mathbf x_k) $$ # Un paso cuesta abajo. α es la tasa de aprendizaje.
En una parábola $f=\frac\lambda2x^2$, el paso multiplica el error por $1-\alpha\lambda$: converge solo si $0<\alpha<2/\lambda$. Con varias direcciones manda la de mayor curvatura, y la de menor curvatura avanza muy lento. El número de condición $\kappa=\lambda_{max}/\lambda_{min}$ mide lo alargado del valle. El **momento** guarda parte del paso anterior y reduce el zigzag.

## Newton y familia
$$ \mathbf x_{k+1}=\mathbf x_k-H^{-1}\nabla f $$ # Salta al mínimo de la parábola que mejor imita a f.
En una función cuadrática llega en un paso. Calcular $H$ es caro; los métodos cuasi-Newton (BFGS) la estiman con los gradientes. Para ajustar modelos a datos se usa **Gauss-Newton** o Levenberg-Marquardt, que aproxima $H\approx J^TJ$.

## Con restricciones: KKT
En el óptimo, el gradiente del objetivo se equilibra con los de las restricciones que están **activas**:
$$ \nabla f+\sum\mu_i\nabla g_i=0,\qquad\mu_i\ge0,\qquad\mu_ig_i=0 $$ # Como una bola apoyada en una pared: la pared empuja solo si la toca.
|$\mu_i$|precio sombra: cuánto mejoraría $f$ si aflojas la restricción $i$|unidad de f / unidad de g|
Un $\mu$ grande señala qué límite conviene negociar. Es la información más valiosa que da un optimizador.

## Convexidad: cuándo confiar
Una función es convexa si el segmento entre dos puntos de su gráfica nunca queda por debajo de ella (tiene forma de tazón). En ese caso todo mínimo local es **el** mínimo global. Mínimos cuadrados, programación lineal y muchos problemas de control predictivo son convexos.
!ojo Si no es convexa, el resultado depende de dónde empezaste. Hay que lanzar varias búsquedas desde puntos distintos y decirlo en el informe.

## Sin derivadas
Si $f$ sale de una simulación ruidosa o de variables enteras (número de dientes), se usan búsqueda directa, recocido simulado o algoritmos evolutivos. Gastan muchas más evaluaciones y no garantizan el óptimo.

## Varios objetivos
Ligero y rígido se contradicen. No hay un solo óptimo, sino un **frente de Pareto**: diseños donde mejorar uno obliga a empeorar el otro. Elegir en ese frente es una decisión de ingeniería, no de matemáticas.`,
form: [[R`\mathbf x_{k+1}=\mathbf x_k-\alpha\nabla f`, 'Descenso de gradiente'], [R`\mathbf x_{k+1}=\mathbf x_k-H^{-1}\nabla f`, 'Newton'], [R`0<\alpha<2/\lambda_{max}`, 'Paso estable'], [R`\nabla f+\sum\mu_i\nabla g_i=0`, 'Condición KKT']],
ejemplo: { t: 'La viga más liviana que cumple dos límites', d: { F: 400, L: 300, S: 90, E: 70, dm: 1, b: 10 }, c: ({ F, L, S, E, dm, b }) => { const h1 = Math.sqrt((6 * F * L) / (b * S)), h2 = Math.cbrt((4 * F * L ** 3) / (E * 1000 * b * dm)); const h = Math.max(h1, h2); return { h1, h2, h, m: b * h * L * 2.7e-6 * 1000, s: (6 * F * L) / (b * h * h), dm2: dm * 1.1, h3: Math.cbrt((4 * F * L ** 3) / (E * 1000 * b * dm * 1.1)), aho: 100 * (1 - Math.cbrt(1 / 1.1)) }; }, x: R`
**Datos.** Una ménsula de aluminio de {{L}} mm y ancho {{b}} mm sostiene {{F}} N. Límites: {{S}} MPa de esfuerzo y {{dm}} mm de flecha. $E={{E}}$ GPa.
**Incógnita.** La altura $h$ de menor masa.

**Análisis.** La masa crece con $h$: el óptimo está pegado a una restricción. Hay que ver a cuál.
- Esfuerzo: $\dfrac{6FL}{bh^2}\le\sigma$ da $h\ge\sqrt{\dfrac{6FL}{b\sigma}}={{h1:1}}$ mm.
- Flecha: $\dfrac{4FL^3}{Ebh^3}\le\delta$ da $h\ge\sqrt[3]{\dfrac{4FL^3}{Eb\delta}}={{h2:1}}$ mm.
**Resultado.** Manda la **mayor**: $h={{h:1}}$ mm, con una masa de {{m:0}} g. La restricción activa es la flecha; el esfuerzo real es de solo {{s:0}} MPa.
**Interpretación.** Cambiar a una aleación más resistente no serviría de nada: su restricción no está activa. Aceptar un 10 % más de flecha sí ahorra un {{aho:1}} % de masa. Ese es el precio sombra.` },
lab: ['superficie', { f: 'valle', met: 'grad', a: 0.8, n: 30 }, ['En el valle alargado el descenso zigzaguea. Aumenta $\\alpha$ hasta que diverja y anota el límite.', 'Cambia a momento con el mismo $\\alpha$: ¿cuántos pasos ahorra?', 'Prueba Newton: llega en un paso porque la función es cuadrática. Luego repite en Rosenbrock.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(2, 10), c: r.e(1, 9), x: r.e(-6, 12), q: r.e(0.02, 0.08, 0.01) }), x: 'Para $f(x)=\\frac{ {{a}} }{2}(x-{{c}})^2$ con $x_0={{x}}$ y $\\alpha={{q:2}}$, halla $x_1$ y el mayor $\\alpha$ con el que converge.', p: [['x1', '$x_1$', ''], ['m', '$\\alpha_{max}$', '']], piso: { x1: 0.02 }, s: ({ a, c, x, q }) => ({ x1: x - q * a * (x - c), m: 2 / a }), h: ['$f\'(x)={{a}}(x-{{c}})$.', 'El error se multiplica por $1-\\alpha\\lambda$ en cada paso.'], y: R`$x_1={{x}}-{{q:2}}\cdot{{a}}({{x}}-{{c}})={{x1:3}}$. Converge si $|1-{{a}}\alpha|<1$, o sea $\alpha<{{m:3}}$.`, m: [[({ a }) => ({ m: 1 / a }), 'Con $1/\\lambda$ llega en un paso: es el mejor, no el límite.']] },
{ n: 2, g: (r) => ({ Jm: r.e(20, 200, 10), Jl: r.e(1000, 20000, 500) }), x: 'Un motor de inercia {{Jm}} g·cm² acelera una carga de {{Jl}} g·cm² con una reducción $i$ sin pérdidas. La aceleración de la carga es $\\alpha=\\dfrac{iT}{i^2J_m+J_L}$. ¿Qué $i$ la hace máxima?', p: [['i', '$i$', '']], s: ({ Jm, Jl }) => ({ i: Math.sqrt(Jl / Jm) }), h: ['Deriva respecto a $i$ e iguala a cero el numerador.', 'Queda $J_L-i^2J_m=0$.'], y: R`$\frac{d\alpha}{di}\propto(i^2J_m+J_L)-2i^2J_m=0$, así que $i=\sqrt{J_L/J_m}={{i:2}}$. En el óptimo, la carga vista desde el motor iguala a la inercia del motor.`, m: [[({ Jm, Jl }) => ({ i: Jl / Jm }), 'La reducción actúa al cuadrado sobre la inercia: falta la raíz.']] },
{ n: 3, g: (r) => ({ a: r.e(2, 6), b: r.e(2, 6), S: r.e(10, 40, 2) }), x: 'Reparte un caudal total de {{S}} L/min entre dos bombas con costos ${{a}}q_1^2$ y ${{b}}q_2^2$ (en centavos por hora). Halla $q_1$ y cuánto costaría aproximadamente 1 L/min adicional.', p: [['q', '$q_1$', 'L/min'], ['l', 'Costo marginal', '¢/h', 0.03]], s: ({ a, b, S }) => ({ q: (b * S) / (a + b), l: (2 * a * b * S) / (a + b) }), h: ['Lagrange: los costos marginales de las dos bombas se igualan.', '$2aq_1=2bq_2$ y $q_1+q_2=S$.'], y: R`$q_1=\frac{b}{a+b}S={{q:2}}$ L/min. El multiplicador es $\lambda=2aq_1={{l:1}}$ ¢/h por cada L/min adicional.`, m: [[({ a, b, S }) => ({ q: (a * S) / (a + b) }), 'Al revés: la bomba más cara debe trabajar menos.'], [({ S }) => ({ q: S / 2 }), 'Mitad y mitad solo es óptimo si cuestan igual.']] },
],
falla: { t: 'un optimizador que entrega una pieza imposible', x: 'Un programa minimiza el peso de un soporte con la única condición de que el esfuerzo sea menor que el admisible. Entrega una lámina de 0,2 mm de espesor y 150 mm de alto.', q: '¿Cuál es el problema de fondo?', l: ['El algoritmo se atascó en un mínimo local', 'Faltan restricciones: pandeo, espesor mínimo fabricable y flecha', 'La función objetivo debería ser el esfuerzo', 'El paso era demasiado grande'], ok: 1, si: 'El optimizador respondió bien a una pregunta incompleta. Una lámina así se pandea y no se puede fabricar. El óptimo siempre se apoya en lo que olvidaste escribir.', no: ['Encontró justo lo que se le pidió.', '', 'Minimizar el esfuerzo daría una pieza enorme y tampoco evitaría el pandeo.', 'Un paso grande impediría converger; aquí convergió.'] },
preg: [
{ q: 'En el óptimo, una restricción tiene multiplicador cero. ¿Qué significa?', o: ['Que se está violando', 'Que no está limitando: aflojarla no ayuda', 'Que es la más importante', 'Que el problema no tiene solución'], ok: 1, si: 'No la toca, como una pared lejana. No vale la pena gastar en mejorarla.', no: 'Los multiplicadores positivos señalan las restricciones que sí aprietan.' },
{ q: '¿Por qué importa que un problema sea convexo?', o: ['Porque siempre tiene solución con lápiz', 'Porque no necesita restricciones', 'Porque cualquier mínimo que encuentres es el mejor posible', 'Porque el gradiente es constante'], ok: 2, si: 'No hay trampas locales, sin importar dónde empieces.', no: 'Convexo no significa simple ni sin restricciones; significa sin mínimos locales engañosos.' },
{ q: 'Dos diseños: A pesa 100 g y flecta 1 mm; B pesa 120 g y flecta 1,2 mm. ¿Cuál está en el frente de Pareto?', o: ['Los dos', 'Solo A, porque es mejor en ambos', 'Solo B, porque es más robusto', 'Ninguno'], ok: 1, si: 'B está dominado: pierde en todo. Se descarta sin discutir preferencias.', no: 'Al frente solo pertenecen los diseños a los que nadie les gana en todo a la vez.' },
],
explica: { q: 'Explica qué es optimizar un diseño, qué es una restricción activa y por qué una computadora puede dar un "óptimo" absurdo.', claves: ['Hay que decir qué se quiere mejorar, qué se puede cambiar y qué límites hay.', 'Una restricción activa es la que está frenando la mejora; las otras sobran.', 'La computadora aprovecha todo lo que no prohibiste.', 'Si el problema tiene varios valles, el resultado depende de dónde empezó la búsqueda.'] },
uso: R`
- **Diseño generativo:** minimiza masa o flexibilidad con volumen limitado.
- **Control óptimo y predictivo:** resuelve una optimización en cada ciclo.
- **SLAM y calibración:** mínimos cuadrados no lineales con Gauss-Newton.
- **Redes neuronales:** descenso de gradiente con pasos estimados sobre pocos datos a la vez.`,
ref: [['nocedal', 'Búsqueda de línea, Newton y restricciones'], ['boyd', 'Convexidad y condiciones KKT'], ['rao', 'Optimización aplicada al diseño mecánico']],
};
