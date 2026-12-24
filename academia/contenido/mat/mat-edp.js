const R = String.raw;
export default {
idea: R`
Pones una cuchara fría en una sopa. El calor sube por el mango, pero no a todos los puntos a la vez. La temperatura depende de **dos** cosas: qué punto miras y qué hora es.

Cuando una cantidad cambia en el espacio y en el tiempo, su regla de cambio usa derivadas parciales. Con tres ecuaciones de este tipo se describe casi todo: cómo se difunde algo, cómo viaja una onda y cómo queda en reposo.`,
teoria: R`
## De dónde sale la ecuación del calor
Toma una rebanada de barra de espesor $dx$. Lo que se calienta es lo que entra menos lo que sale. Con la ley de Fourier, $q=-k\,\partial T/\partial x$:
$$ \rho c\frac{\partial T}{\partial t}=-\frac{\partial q}{\partial x}=k\frac{\partial^2T}{\partial x^2}\;\Rightarrow\;\frac{\partial T}{\partial t}=\alpha\frac{\partial^2T}{\partial x^2} $$ # Balance de energía más una ley de material.
|$\alpha=k/\rho c$|difusividad térmica|m²/s|
La segunda derivada mide **cuánto difiere un punto del promedio de sus vecinos**. Si está más frío que ellos, se calienta. Por eso el calor suaviza todo.
!uso El tiempo que tarda en notarse un cambio a distancia $L$ es del orden de $L^2/\alpha$. Una pieza el doble de gruesa tarda **cuatro** veces más.

## Las tres familias
| Tipo | Ecuación | Qué describe | Carácter |
|-|-|-|-|
| Parabólica | $u_t=\alpha u_{xx}$ | calor, difusión | suaviza e irreversible |
| Hiperbólica | $u_{tt}=c^2u_{xx}$ | cuerdas, sonido, luz | viaja a velocidad $c$ |
| Elíptica | $u_{xx}+u_{yy}=0$ | campo eléctrico, equilibrio | cada punto es el promedio de su entorno |

## Condiciones de frontera e iniciales
La ecuación sola tiene infinitas soluciones. Falta decir qué ocurre en los bordes: valor fijo (**Dirichlet**, un extremo en hielo), flujo fijo (**Neumann**, un extremo aislado) o convección (**Robin**, flujo proporcional a la diferencia con el aire). Y, si hay tiempo, cómo empezó.

## Separar variables
Se busca $u=X(x)G(t)$. Al sustituir, un lado depende solo de $t$ y el otro solo de $x$; para ser iguales siempre, ambos son una constante $-\lambda^2$:
$$ \frac{\dot G}{\alpha G}=\frac{X''}{X}=-\lambda^2 $$ # Una EDP se partió en dos ecuaciones ordinarias.
Con los extremos a cero solo caben $X_n=\sin\frac{n\pi x}{L}$, y cada forma se apaga a su ritmo:
$$ u(x,t)=\sum_nb_n\sin\frac{n\pi x}{L}\;e^{-\alpha(n\pi/L)^2t} $$ # Los b_n son los coeficientes de Fourier del estado inicial.
Las formas con muchas ondas mueren $n^2$ veces más rápido. Al poco tiempo solo queda la primera.

## La onda: solución de D'Alembert
$u=f(x-ct)+g(x+ct)$ satisface la ecuación de onda para cualquier $f$ y $g$: dos formas que viajan sin deformarse. En una cuerda, $c=\sqrt{T/\mu}$.

## Resolver con una malla
Se reemplazan las derivadas por diferencias entre nodos vecinos. Para el calor, de forma explícita:
$$ T_i^{n+1}=T_i^n+r\,(T_{i+1}^n-2T_i^n+T_{i-1}^n),\qquad r=\frac{\alpha\Delta t}{\Delta x^2}\le\frac12 $$ # Con r > ½ el nodo se pasa del promedio de sus vecinos y la solución oscila y explota.
!ojo Refinar la malla a la mitad obliga a dividir el paso de tiempo entre cuatro. Los métodos implícitos evitan ese límite a cambio de resolver un sistema en cada paso.`,
form: [[R`\frac{\partial T}{\partial t}=\alpha\frac{\partial^2T}{\partial x^2}`, 'Ecuación del calor'], [R`\frac{\partial^2u}{\partial t^2}=c^2\frac{\partial^2u}{\partial x^2}`, 'Ecuación de onda'], [R`\nabla^2u=0`, 'Ecuación de Laplace'], [R`r=\alpha\Delta t/\Delta x^2\le\frac12`, 'Estabilidad explícita']],
ejemplo: { t: '¿Cuánto hay que esperar para que una placa impresa se enfríe por dentro?', d: { e: 6, a: 0.09, T0: 210, Ta: 30, Tf: 60 }, c: ({ e, a, T0, Ta, Tf }) => { const k = a * (Math.PI / e) ** 2, C = 4 / Math.PI; return { k, C, q: (Tf - Ta) / (T0 - Ta), t: Math.log((C * (T0 - Ta)) / (Tf - Ta)) / k, t2: (4 * Math.log((C * (T0 - Ta)) / (Tf - Ta))) / k, g: (e * e) / a }; }, x: R`
**Datos.** Una pared de PLA de {{e}} mm está a {{T0}} °C. Sus dos caras se mantienen a {{Ta}} °C con un ventilador ideal. $\alpha={{a:2}}$ mm²/s.
**Incógnita.** ¿Cuándo baja el centro a {{Tf}} °C?

**Análisis.** Los bordes están fijos, así que valen las formas seno. El estado inicial es uniforme (una onda cuadrada), cuyo primer coeficiente es $\frac4\pi$. Pasado un momento solo queda la primera forma:
$$ \frac{T_{centro}-T_a}{T_0-T_a}\approx\frac4\pi e^{-\alpha\pi^2t/e^2} $$ # En el centro, sin(π/2) = 1.
**Sustitución.** $\alpha\pi^2/e^2={{k:4}}$ s⁻¹, y la fracción buscada es {{q:3}}.
**Resultado.** $t=\dfrac{1}{ {{k:4}} }\ln\dfrac{ {{C:3}} }{ {{q:3}} }={{t:0}}$ s.
**Interpretación.** Una pared del doble de espesor tardaría {{t2:0}} s, cuatro veces más. Por eso las piezas gruesas se deforman: siguen calientes por dentro cuando la superficie ya está rígida. El valor real es mayor, porque el aire no mantiene la cara a {{Ta}} °C.` },
lab: ['calor', { mat: 'al', L: 100, A: 150, B: 20, T0: 20 }, ['Al inicio la temperatura es una curva y al final una recta. En régimen permanente $T_{xx}=0$: cada punto es el promedio de sus vecinos.', 'Duplica el largo de la barra. ¿Cuánto cambia la constante de tiempo?', 'Compara aluminio con plástico. ¿Qué propiedad decide, la conductividad o la difusividad?']],
ej: [
{ n: 1, g: (r) => ({ k: r.e(15, 200, 5), ro: r.e(2.5, 8, 0.5), c: r.e(400, 900, 50), L: r.e(5, 40, 5) }), x: 'Un metal tiene $k={{k}}$ W/(m·K), densidad {{ro}} g/cm³ y calor específico {{c}} J/(kg·K). Halla su difusividad y el tiempo característico $L^2/\\alpha$ para {{L}} mm.', p: [['a', '$\\alpha$', 'mm²/s'], ['t', '$L^2/\\alpha$', 's']], s: ({ k, ro, c, L }) => { const a = (k / (ro * 1000 * c)) * 1e6; return { a, t: (L * L) / a }; }, h: ['$\\alpha=k/(\\rho c)$ con la densidad en kg/m³.', '1 m²/s = 10⁶ mm²/s.'], y: R`$\alpha=\frac{ {{k}} }{ {{ro}}\cdot10^3\cdot{{c}} }\times10^6={{a:2}}$ mm²/s y $L^2/\alpha={{t:2}}$ s.`, m: [[({ L }, s) => ({ t: L / s.a }), 'La distancia va al cuadrado. Revisa las unidades.']] },
{ n: 2, g: (r) => ({ a: r.e(5, 90, 5), dx: r.e(1, 5) }), x: 'Vas a simular una barra con difusividad {{a}} mm²/s y nodos cada {{dx}} mm, con el método explícito. ¿Cuál es el mayor paso de tiempo estable? ¿Y si partes la malla a la mitad?', p: [['t', 'Paso máximo', 's'], ['u', 'Con malla fina', 's']], s: ({ a, dx }) => ({ t: (dx * dx) / (2 * a), u: (dx * dx) / (8 * a) }), h: ['$\\alpha\\Delta t/\\Delta x^2\\le1/2$.'], y: R`$\Delta t\le\frac{ {{dx}}^2 }{2\cdot{{a}} }={{t:4}}$ s. Con $\Delta x/2$ queda la cuarta parte: {{u:4}} s.`, m: [[({ a, dx }) => ({ u: (dx * dx) / (4 * a) }), 'El límite depende del cuadrado del espaciado.']] },
{ n: 3, g: (r) => ({ a: r.e(4, 15), L: r.e(40, 120, 10), T: r.e(80, 200, 10), q: r.e(10, 40, 5) }), x: 'Una barra de {{L}} mm aislada por los lados tiene los dos extremos en hielo (0 °C) y al inicio una temperatura $T={{T}}\\sin(\\pi x/L)$ °C. Con $\\alpha={{a}}$ mm²/s, ¿cuánto tarda el centro en bajar a {{q}} °C? ¿Qué flujo hay en el extremo al inicio, si $k=50$ W/(m·K)?', p: [['t', 'Tiempo', 's'], ['f', 'Flujo inicial', 'kW/m²']], s: ({ a, L, T, q }) => ({ t: (Math.log(T / q) * L * L) / (a * Math.PI ** 2), f: (50 * T * Math.PI) / L }), h: ['Solo existe la primera forma: decae con $e^{-\\alpha\\pi^2t/L^2}$.', 'El flujo es $k\\,\\partial T/\\partial x$ en $x=0$, con $L$ en metros.'], y: R`$t=\frac{L^2}{\alpha\pi^2}\ln\frac{ {{T}} }{ {{q}} }={{t:1}}$ s. En el extremo, $\partial T/\partial x=\frac{\pi T}{L}$, así que $q=k\pi T/L={{f:1}}$ kW/m².`, m: [[({ a, L, T, q }) => ({ t: (Math.log(T / q) * L) / (a * Math.PI) }), 'El exponente lleva $(\\pi/L)^2$: el largo va al cuadrado.']] },
],
falla: { t: 'una simulación que calienta más que el sol', x: 'Una simulación de una placa con método explícito daba buenos resultados. Al refinar la malla para verla mejor, las temperaturas empiezan a alternar entre valores enormes positivos y negativos.', q: '¿Qué se debe corregir?', l: ['El material tiene una conductividad equivocada', 'El paso de tiempo: con la malla más fina, $r$ superó ½', 'La condición inicial', 'El computador se quedó sin memoria'], ok: 1, si: 'Los signos alternados entre nodos vecinos son la firma de esa inestabilidad. Hay que reducir $\\Delta t$ con el cuadrado del espaciado, o usar un método implícito.', no: ['Una conductividad errada daría valores equivocados, pero razonables.', '', 'Era la misma cuando funcionaba.', 'Sin memoria el programa se detendría, no inventaría temperaturas alternadas.'] },
preg: [
{ q: 'En régimen permanente y sin fuentes, la temperatura de una placa cumple $\\nabla^2T=0$. ¿Puede haber un punto interior más caliente que todos los demás?', o: ['Sí, en el centro', 'Sí, si el material es aislante', 'No: cada punto es el promedio de su entorno', 'Solo si hay convección'], ok: 2, si: 'Un promedio no puede superar a todos los valores promediados. Los extremos siempre están en el borde.', no: 'Para que haya un punto caliente adentro hace falta una fuente de calor ahí, y entonces la ecuación es otra.' },
{ q: 'Una pared aislada por fuera, ¿qué condición de frontera tiene en esa cara?', o: ['Temperatura cero', 'Pendiente de temperatura cero', 'Temperatura constante', 'Ninguna'], ok: 1, si: 'Aislar es impedir el flujo, y el flujo es proporcional a la pendiente.', no: 'La cara aislada puede estar a cualquier temperatura; lo que no hay es flujo.' },
{ q: 'Una comida de 2 cm de espesor se enfría en 1 hora. ¿Cuánto tarda, aproximadamente, una de 4 cm?', o: ['1 hora', '2 horas', '4 horas', '8 horas'], ok: 2, si: 'El tiempo de difusión crece con el cuadrado de la distancia.', no: 'No es proporcional al espesor: el calor tiene que recorrer más camino y además hay más calor que sacar.' },
],
explica: { q: 'Explica la ecuación del calor con la idea de "comparar con los vecinos", y por qué una pieza gruesa tarda mucho más en enfriarse.', claves: ['Cada punto mira a sus vecinos: si está más frío que el promedio, se calienta.', 'Cuando todos están igual a su promedio, ya no cambia nada.', 'El tiempo crece con el cuadrado del espesor.', 'Además hay que decir qué pasa en los bordes: fijo, aislado o en contacto con aire.'] },
uso: R`
- **Impresión 3D:** el enfriamiento entre capas decide adhesión y deformación.
- **Electrónica:** el calor de un chip se difunde por el cobre de la tarjeta.
- **Elementos finitos:** resuelven justamente estas ecuaciones en formas complicadas.
- **Campos potenciales:** una ruta sin mínimos locales se obtiene resolviendo $\nabla^2u=0$ en el mapa.`,
ref: [['kreyszig', 'Ecuaciones diferenciales parciales y separación de variables'], ['incropera', 'Conducción transitoria'], ['chapra', 'Diferencias finitas para EDP']],
};
