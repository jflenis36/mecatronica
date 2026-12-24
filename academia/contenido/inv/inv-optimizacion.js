const R = String.raw;
export default {
idea: R`
Una silla de montar tiene un punto donde, si solo miras adelante y atrás, estás en lo más bajo; y si miras a los lados, en lo más alto. Un algoritmo despistado se sienta ahí y anuncia: "terminé".

En dos variables lo ves. Un robot que optimiza su trayectoria tiene **mil**. Ahí nadie ve nada, y hay que saber qué garantías tienes, y cuáles no.`,
teoria: R`
## El problema general
$$ \min_x f(x)\quad\text{sujeto a}\quad g_i(x)\le0,\ \ h_j(x)=0 $$
Todo cabe: ajustar un modelo, planear una trayectoria, diseñar una viga, entrenar una red.

## La gran división: convexo o no
**Convexo:** el segmento entre dos puntos de la gráfica queda por encima de ella. Entonces todo mínimo local es **global**, y hay algoritmos que lo encuentran con garantía.
| Clase | Costo / restricciones | Escala |
|-|-|-|
| LP | lineal / lineal | millones de variables |
| QP | cuadrático / lineal | control en milisegundos |
| SOCP | + conos (fricción) | miles |
| SDP | + matrices positivas | cientos |
| **NLP** | cualquiera | sin garantía global |
| MIP | + enteros | puede explotar |
Consejo profesional: antes de elegir algoritmo, intenta **reformular** como convexo.

## Las condiciones de óptimo (KKT)
$$ \nabla f+\sum\lambda_i\nabla g_i+\sum\nu_j\nabla h_j=0,\quad\lambda_i\ge0,\quad\lambda_ig_i=0 $$ # En el óptimo, la bajada queda bloqueada por las restricciones activas.
$\lambda_i$ es un **precio**: cuánto mejoraría $f$ si aflojaras esa restricción una unidad. Si vale cero, esa restricción no estorba.

## Los caballos de batalla
**Gradiente:** barato por paso. En un valle estirado zigzaguea: su avance depende del **número de condición** κ:
$$ \frac{f_{k+1}-f^*}{f_k-f^*}\le\left(\frac{\kappa-1}{\kappa+1}\right)^2 $$ # κ = curvatura mayor entre menor. Con κ = 100, unos 115 pasos por cada factor de 100.
**Escalar las variables** (metros con radianes) suele valer más que cambiar de algoritmo.
**Newton:** usa la curvatura; cerca del óptimo duplica las cifras correctas en cada paso. Lejos, necesita freno (búsqueda en línea o región de confianza).
**BFGS / L-BFGS:** aproxima la curvatura con gradientes. El primer intento por defecto si no hay restricciones.
**Gauss–Newton y Levenberg–Marquardt:** mínimos cuadrados; calibración y SLAM.
**SQP y punto interior:** con restricciones no lineales; el motor de la optimización de trayectorias.

## Derivadas
Diferencias finitas: lentas e imprecisas. **Diferenciación automática:** exacta, y en modo inverso cuesta unas pocas evaluaciones **sin importar cuántas variables haya**. Es lo que hace posible el aprendizaje profundo.

## Sin derivadas
Simulaciones con ruido, geometrías discretas: **CMA-ES** (población que aprende la forma del valle), **bayesiana** (cuando cada prueba cuesta horas), genéticos (cuando nada más sirve). Precio: muchas más evaluaciones.

## No convexo, con honestidad
Varios inicios, informar **la distribución** de resultados y no el mejor, y una buena inicialización con un modelo simple. Decir "óptimo" sin prueba es mentir: di "mejor encontrado".

## Varios objetivos
Peso contra rigidez: no hay un mejor, sino un **frente de Pareto**. El algoritmo dibuja el frente; **tú** eliges el punto.`,
form: [[R`\nabla f+\lambda^T\nabla g=0`, 'Condición KKT'], [R`\alpha\approx\frac{2}{L+m}`, 'Mejor paso fijo del gradiente'], [R`\rho=\frac{\kappa-1}{\kappa+1}`, 'Avance del gradiente por paso'], [R`x_{k+1}=x_k-H^{-1}\nabla f`, 'Newton'], [R`\frac{\partial f^*}{\partial b_i}=-\lambda_i`, 'Precio de una restricción']],
ejemplo: { t: 'La viga más ligera, y el precio de cada exigencia', d: { F: 200, L: 0.4, E: 70, sy: 120, dm: 1, b0: 6, rho: 2700, tm: 2 }, c: ({ F, L, E, sy, dm, b0, rho, tm }) => { const hs = Math.sqrt((6 * F * L) / (b0 / 1000 * sy * 1e6)) * 1000, hd = Math.cbrt((4 * F * L ** 3) / (E * 1e9 * (b0 / 1000) * (dm / 1000))) * 1000, h = Math.max(hs, hd), m = rho * L * (b0 / 1000) * (h / 1000) * 1000, b2 = 3, hd2 = Math.cbrt((4 * F * L ** 3) / (E * 1e9 * (b2 / 1000) * (dm / 1000))) * 1000, h2 = Math.max(hd2, Math.sqrt((6 * F * L) / (b2 / 1000 * sy * 1e6)) * 1000), m2 = rho * L * (b2 / 1000) * (h2 / 1000) * 1000, d2 = dm * 1.1, hd3 = hd / Math.cbrt(1.1); return { hs, hd, h, m, hd2, h2, m2, g: 100 * (1 - m2 / m), m3: (m * hd3) / hd, lam: 100 * (1 - 1 / Math.cbrt(1.1)), r: h2 / b2, s: (6 * F * L) / ((b0 / 1000) * (h / 1000) ** 2) / 1e6, k1: 0.5 * Math.log(100) * ((100 + 1) / 2), k2: Math.log(100) / (2 * Math.log(101 / 99)) }; }, x: R`
**Problema.** Ménsula de aluminio de {{L}} m con {{F}} N en la punta. Minimizar masa $\rho Lbh$, con esfuerzo ≤ {{sy}} MPa y flecha ≤ {{dm}} mm. Primero, ancho fijo b = {{b0}} mm.
**Cada restricción pide su altura:**
$$ h_\sigma=\sqrt{\frac{6FL}{b\,\sigma}}={{hs:1}}\ \text{mm},\qquad h_\delta=\sqrt[3]{\frac{4FL^3}{Eb\,\delta}}={{hd:1}}\ \text{mm} $$
Manda la **flecha**. $h={{h:1}}$ mm, masa {{m:0}} g, esfuerzo real {{s:0}} MPa. El esfuerzo está **inactivo**: su precio es cero. Usar una aleación más resistente **no ahorra ni un gramo**.
**El precio de la flecha.** Aflojarla 10 % baja la masa un {{lam:1}} %. Ese es el multiplicador λ, en lenguaje de taller. Merece preguntar: ¿de verdad necesito 1 mm?
**Liberar el ancho.** Como $h\propto b^{-1/3}$, la masa va con $b\,h\propto b^{2/3}$: cuanto más angosta, mejor. Con b = 3 mm: h = {{h2:1}} mm, {{m2:0}} g (−{{g:0}} %).
**¿Y con b = 0,1 mm?** El algoritmo iría feliz hacia allá: una cuchilla altísima. Se pandearía de lado al primer soplido. **Faltaba una restricción**, no un algoritmo. Con h/b ≤ 10 y espesor mínimo de {{tm}} mm, la respuesta vuelve a ser una viga (aquí h/b = {{r:0}}: hay que sujetarla lateralmente o cambiar de perfil).
**El valle estirado.** Si optimizas en metros y grados a la vez, κ puede ser 100, y el gradiente necesita unos {{k2:0}} pasos por cada dos cifras. Reescalando, cinco.
**Interpretación.** El optimizador hace exactamente lo que le pides. El arte está en pedirlo completo.` },
lab: ['superficie', { f: 'valle', x: 2.6, y: 2.2, met: 'grad', a: 0.1, n: 30 }, ['Mira el zigzag en el valle angosto.', 'Cambia a momento y luego a Newton: cuenta los pasos.', 'En el terreno con lomas, prueba varios inicios: ¿llegan al mismo sitio?']],
ej: [
{ n: 1, g: (r) => ({ L: r.e(4, 200, 4), m: r.e(1, 3) }), x: 'Una función cuadrática tiene curvatura máxima {{L}} y mínima {{m}}. ¿Número de condición? ¿Mejor paso fijo del gradiente? ¿Por encima de qué paso diverge?', p: [['k', '$\\kappa$', ''], ['a', 'Mejor paso', ''], ['q', 'Límite', '']], piso: { a: 0.00005, q: 0.00005 }, s: ({ L, m }) => ({ k: L / m, a: 2 / (L + m), q: 2 / L }), h: ['$2/(L+m)$ y $2/L$.'], y: R`κ = {{k:1}}; {{a:4}}; {{q:4}}.`, m: [[({ L, m }) => ({ a: 1 / (L + m), q: 1 / L }), 'El límite de estabilidad es $2/L$: el salto no debe caer más lejos que el punto simétrico.']] },
{ n: 2, g: (r) => ({ a: r.e(1, 8), b: r.e(1, 8), c: r.e(4, 30, 2) }), x: 'Minimiza $x^2+{{a}}\\,y^2$ sujeto a $x+{{b}}\\,y={{c}}$. ¿Óptimo $x$, $y$? ¿Multiplicador λ (con $\\mathcal L=f-\\lambda(x+{{b}}y-{{c}})$)?', p: [['x', '$x$', ''], ['y1', '$y$', ''], ['l', '$\\lambda$', '']], piso: { x: 0.006, y1: 0.006, l: 0.006 }, s: ({ a, b, c }) => { const l = (2 * c) / (1 + (b * b) / a); return { x: l / 2, y1: (b * l) / (2 * a), l }; }, h: ['$2x=\\lambda$; $2ay=\\lambda b$.', 'Sustituye en la restricción.'], y: R`x = {{x:3}}; y = {{y1:3}}; λ = {{l:3}}. Aumentar el lado derecho una unidad subiría el costo en casi λ.`, m: [[({ b, c }) => ({ x: c / (1 + b), y1: c / (1 + b) }), 'Repartir por igual ignora lo que cuesta cada variable.']] },
{ n: 3, g: (r) => ({ k: r.de([10, 50, 100, 500, 1000]), d: r.e(2, 6), n: r.de([10, 100, 1000]), t: r.e(1, 50) }), x: 'a) El gradiente reduce el error en cada paso por $\\left(\\frac{\\kappa-1}{\\kappa+1}\\right)^2$, con κ = {{k}}. ¿Cuántos pasos para reducirlo $10^{ {{d}} }$ veces (redondea hacia arriba)? b) f tiene {{n}} variables y evaluarla cuesta {{t}} ms. ¿Cuántos segundos cuesta un gradiente por diferencias hacia adelante? ¿Y en modo inverso, si cuesta 4 evaluaciones?', p: [['N', 'Pasos', '', 0.01], ['a', 'Diferencias', 's'], ['b', 'Automática', 's']], piso: { b: 0.0005 }, s: ({ k, d, n, t }) => ({ N: Math.ceil((d * Math.log(10)) / (2 * Math.log((k + 1) / (k - 1))) - 1e-9), a: ((n + 1) * t) / 1000, b: (4 * t) / 1000 }), h: ['$N=\\dfrac{d\\ln10}{2\\ln\\frac{\\kappa+1}{\\kappa-1}}$.', 'Hacia adelante: n + 1 evaluaciones.'], y: R`{{N}} pasos; {{a:3}} s contra {{b:3}} s.`, m: [[({ k, d }) => ({ N: Math.ceil((d * Math.log(10)) / Math.log((k + 1) / (k - 1))) }), 'Ese factor está al **cuadrado** para el valor de f.']] },
],
falla: { t: 'una optimización que siempre gana', x: 'Un artículo optimiza la geometría de una pata y logra 30 % menos energía. Al construirla, se rompe en la primera hora.', q: '¿Qué hizo el optimizador?', l: ['Se equivocó de mínimo', 'Lo que se le pidió: nadie incluyó fatiga ni espesor mínimo entre las restricciones', 'Falló numéricamente', 'Usó malas unidades'], ok: 1, si: 'El optimizador explota todo hueco del modelo. Un óptimo "demasiado bueno" señala una restricción olvidada.', no: ['Puede ser el mínimo exacto del problema equivocado.', '', 'No.', 'Habría salido absurdo desde antes.'] },
preg: [
{ q: 'En un problema convexo, un mínimo local es…', o: ['inestable', 'global', 'raro', 'un punto de silla'], ok: 1, si: 'Por eso vale la pena reformular.', no: 'Dibuja un tazón.' },
{ q: 'Un multiplicador λ = 0 indica que esa restricción…', o: ['está rota', 'no limita al óptimo', 'es la más importante', 'es de igualdad'], ok: 1, si: 'Aflojarla no mejora nada.', no: '¿Cuánto pagarías por aflojarla?' },
{ q: 'Entrenar redes con millones de parámetros es posible gracias a…', o: ['Newton', 'la diferenciación automática en modo inverso', 'los genéticos', 'las diferencias finitas'], ok: 1, si: 'El gradiente completo por el precio de unas pocas evaluaciones.', no: '¿Cuánto costaría perturbar cada parámetro?' },
],
explica: { q: 'Explica por qué un programa que busca «lo mejor» puede entregar un disparate.', claves: ['Hace exactamente lo que se le pide.', 'Si olvidas decir algo, lo aprovecha.', 'Puede quedarse en un hoyo que no es el más hondo.', 'Hay que probar desde varios sitios y revisar el sentido.'] },
uso: R`
- **MPC y trayectorias.**
- **Calibración, SLAM.**
- **Diseño estructural y topológico.**
- **Aprendizaje automático.**`,
ref: [['boyd', 'Convexidad, dualidad y condiciones KKT'], ['nocedal', 'Newton, cuasi-Newton, SQP, punto interior'], ['tedrake', 'Optimización de trayectorias']],
};
