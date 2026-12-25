import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
En una esquina de cuatro calles, los autos que entran son los que salen: no se acumulan. Y si das una vuelta a la manzana, terminas a la misma altura de donde partiste, por más subidas y bajadas que haya.

Esas dos obviedades, aplicadas a la carga y a la energía, son las leyes de Kirchhoff. Con ellas y la ley de Ohm se resuelve **cualquier** circuito, incluso con mil componentes.`,
teoria: R`
## Las dos leyes
$$ \sum_{nodo}I=0\quad\text{(se conserva la carga)},\qquad\sum_{lazo}V=0\quad\text{(se conserva la energía)} $$ # Corrientes que entran positivas; al recorrer un lazo, subidas menos caídas.
Pon un sentido a cada corriente, el que quieras. Si el resultado da negativo, iba al revés.

## Atajos de siempre
$$ R_s=R_1+R_2,\qquad R_p=\frac{R_1R_2}{R_1+R_2},\qquad V_o=V\frac{R_2}{R_1+R_2} $$ # Serie, paralelo y divisor. El divisor solo vale si nadie toma corriente en medio.

## Análisis nodal
El método que usan los simuladores:
1. Elige un nodo de referencia (tierra). Los demás voltajes son las incógnitas.
2. En cada nodo, escribe la suma de corrientes que **salen**: $\sum\dfrac{V_n-V_k}{R}=I_{fuentes}$.
3. Resuelve el sistema $\mathbf G\mathbf v=\mathbf i$.
La matriz se arma a simple vista: en la diagonal, la suma de conductancias que tocan el nodo; fuera, menos la conductancia entre los dos nodos. Es simétrica, igual que la matriz de rigidez de un FEM.

## Análisis de mallas
Se asigna una corriente a cada ventana del dibujo y se escribe un lazo por ventana. Conviene cuando hay menos mallas que nodos.

## Superposición
En un circuito lineal, la respuesta a varias fuentes es la suma de las respuestas a cada una por separado. Apagar una fuente de voltaje es ponerla **en corto**; una de corriente, dejarla **abierta**.
!ojo Vale para voltajes y corrientes, no para potencias, que son cuadráticas.

## Thévenin y Norton
Cualquier red lineal, vista desde dos bornes, equivale a una fuente con una resistencia:
$$ V_{th}=V_{abierto},\qquad R_{th}=\frac{V_{abierto}}{I_{corto}},\qquad I_N=\frac{V_{th}}{R_{th}} $$ # R_th también se halla apagando las fuentes y midiendo desde los bornes.
Es la herramienta más práctica de todas: permite preguntar "¿cuánto cae si conecto esto?" sin resolver otra vez. Regla: la carga debe ser **al menos 10 veces** $R_{th}$ para perder menos del 10 %.

## El puente de Wheatstone
Dos divisores comparados. La diferencia es
$$ V_{ab}=V\left(\frac{R_2}{R_1+R_2}-\frac{R_4}{R_3+R_4}\right) $$ # Cero cuando R₁/R₂ = R₃/R₄: equilibrio.
Permite detectar un cambio de 0,1 % en una resistencia, porque mide la **diferencia** y no el total. Es el corazón de las celdas de carga.

## Tierra
"Tierra" es solo el nodo que llamamos cero. Dos equipos con tierras distintas y sin conectar no comparten referencia: sus señales no significan nada entre sí.`,
form: [[R`\sum I=0,\ \sum V=0`, 'Kirchhoff'], [R`V_o=V\frac{R_2}{R_1+R_2}`, 'Divisor sin carga'], [R`\mathbf G\mathbf v=\mathbf i`, 'Análisis nodal'], [R`R_{th}=V_{ab}/I_{cc}`, 'Thévenin']],
ejemplo: { t: 'Dos fuentes, un nodo: panel solar y batería alimentando una carga', d: { Va: 14, Ra: 0.8, Vb: 12.4, Rb: 0.1, Rc: 6 }, c: ({ Va, Ra, Vb, Rb, Rc }) => { const G = 1 / Ra + 1 / Rb + 1 / Rc, J = Va / Ra + Vb / Rb, V = J / G; return { ga: 1 / Ra, gb: 1 / Rb, gc: 1 / Rc, G, J, V, Ia: (Va - V) / Ra, Ib: (Vb - V) / Rb, Ic: V / Rc, s: (Va - V) / Ra + (Vb - V) / Rb, Pa: ((Va - V) / Ra) ** 2 * Ra }; }, x: R`
**Datos.** Un panel, visto como {{Va}} V con {{Ra}} Ω, y una batería de {{Vb}} V con {{Rb}} Ω se conectan al mismo nodo, junto a una carga de {{Rc}} Ω.
**Incógnitas.** El voltaje del nodo y quién alimenta a quién.

**Nodo.** Con la tierra abajo y $V$ en el nodo, la suma de corrientes que salen es cero:
$$ \frac{V-{{Va}}}{ {{Ra}} }+\frac{V-{{Vb}}}{ {{Rb}} }+\frac{V}{ {{Rc}} }=0 $$
**Resolver.** $V=\dfrac{ {{Va}}/{{Ra}}+{{Vb}}/{{Rb}} }{1/{{Ra}}+1/{{Rb}}+1/{{Rc}} }=\dfrac{ {{J:1}} }{ {{G:2}} }={{V:3}}$ V.
**Corrientes.** Panel: {{Ia:2}} A. Batería: {{Ib:2}} A. Carga: {{Ic:2}} A.
**Comprobación.** {{Ia:2}} + ({{Ib:2}}) = {{s:2}} A ✓.
**Interpretación.** La corriente de la batería es {{Ib:2}} A: si es positiva, ayuda a la carga; si fuera negativa, se estaría cargando. Aquí el panel no alcanza y la batería pone el resto. De noche, el panel tomaría corriente de la batería: por eso siempre lleva un diodo en serie.` },
lab: ['circuito', { t: 'mal', V: 12, V2: 5, r1: 1000, r2: 2000, r3: 1000, r4: 2000 }, ['Escribe las ecuaciones de las dos mallas y compara tus corrientes.', 'Invierte la segunda fuente y busca el valor que anula la corriente central.', 'Pasa al puente y equilíbralo: ¿qué proporción cumplen las resistencias?']],
ej: [
{ n: 1, g: (r) => ({ V: r.de([5, 9, 12, 24]), a: r.de([1, 2.2, 4.7, 10]), b: r.de([1, 2.2, 3.3, 4.7, 10]), c: r.de([1, 4.7, 10, 47, 100]) }), x: d => `Un divisor de ${f(d.a)} kΩ y ${f(d.b)} kΩ con ${d.V} V alimenta una carga de ${f(d.c)} kΩ en paralelo con la segunda. Halla la salida en vacío y con carga.`, p: [['o', 'En vacío', 'V'], ['c', 'Con carga', 'V']], s: ({ V, a, b, c }) => { const q = (b * c) / (b + c); return { o: (V * b) / (a + b), c: (V * q) / (a + q), q }; }, h: ['Con carga, $R_2$ se vuelve $R_2\\parallel R_L$.'], y: R`{{o:3}} V sin carga. $R_2\parallel R_L={{q:3}}$ kΩ y la salida baja a {{c:3}} V.`, m: [[(d, s) => ({ c: s.o }), 'La carga también toma corriente: no es la misma salida.']] },
{ n: 2, g: (r) => ({ V: r.de([10, 12, 24]), a: r.e(1, 10), b: r.e(1, 10), c: r.e(1, 5), R: r.e(1, 20) }), x: 'Una fuente de {{V}} V con $R_1={{a}}$ kΩ en serie y $R_2={{b}}$ kΩ a tierra entrega su salida a través de $R_3={{c}}$ kΩ. Halla el equivalente de Thévenin y la corriente en una carga de {{R}} kΩ.', p: [['V', '$V_{th}$', 'V'], ['r', '$R_{th}$', 'kΩ'], ['I', 'Corriente', 'mA']], s: ({ V, a, b, c, R }) => { const v = (V * b) / (a + b), r = (a * b) / (a + b) + c; return { V: v, r, I: v / (r + R) }; }, h: ['Con la salida abierta no pasa corriente por $R_3$.', 'Con la fuente en corto, $R_1$ y $R_2$ quedan en paralelo.'], y: R`$V_{th}={{V:3}}$ V, $R_{th}=R_1\parallel R_2+R_3={{r:3}}$ kΩ, $I={{I:3}}$ mA.`, m: [[({ a, b, c }) => ({ r: a + b + c }), 'Al apagar la fuente (corto), $R_1$ y $R_2$ quedan en paralelo.']] },
{ n: 3, g: (r) => ({ V: r.de([5, 10]), R: r.de([120, 350, 1000]), e: r.e(200, 2000, 100), k: r.e(2, 2.2, 0.1) }), x: d => `Un puente de cuatro galgas de ${d.R} Ω alimentado con ${d.V} V mide una deformación de ${d.e} µε con factor de galga ${f(d.k)}. Dos galgas suben $\\Delta R$ y dos bajan (puente completo). ¿Cuánto vale $\\Delta R$ y cuántos milivoltios da el puente? ¿Y si solo una galga fuera activa?`, p: [['r', '$\\Delta R$', 'mΩ'], ['a', 'Completo', 'mV'], ['b', 'Una activa', 'mV']], s: ({ V, R, e, k }) => { const x = k * e * 1e-6; return { r: R * x * 1000, a: V * x * 1000, b: V * 1000 * ((1 + x) / (2 + x) - 0.5) }; }, h: ['$\\Delta R/R=k\\varepsilon$.', 'Completo: $V\\,k\\varepsilon$. Una activa: cerca de la cuarta parte.'], y: R`$\Delta R={{r:0}}$ mΩ. Completo: {{a:3}} mV. Un cuarto de puente: {{b:3}} mV.`, m: [[(d, s) => ({ a: s.a / 2 }), 'Eso es medio puente. Con cuatro activas se suman todas.']] },
],
falla: { t: 'un sensor que marca distinto en cada equipo', x: 'Un sensor entrega 2,50 V medido con multímetro (10 MΩ). Conectado a una entrada de 10 kΩ, el equipo lee 1,25 V. El técnico cambia el equipo y ocurre lo mismo.', q: '¿Qué pasa?', l: ['Los dos equipos están dañados', 'La resistencia de salida del sensor es de unos 10 kΩ y la entrada lo carga', 'El multímetro está mal calibrado', 'Falta tierra'], ok: 1, si: 'Thévenin: con $R_L=R_{th}$ queda la mitad. Se resuelve con un seguidor de voltaje.', no: ['Dos equipos con la misma falla exacta es improbable.', '', 'Con 10 MΩ casi no toma corriente: es el que mide bien.', 'Daría lecturas erráticas, no exactamente la mitad.'] },
preg: [
{ q: 'Resuelves un nodo y una corriente da −3 mA. ¿Qué haces?', o: ['Repito la cuenta', 'Entiendo que circula en sentido contrario al que dibujé', 'La cambio a +3 mA sin más', 'El circuito es imposible'], ok: 1, si: 'El signo es información.', no: 'La elección inicial del sentido es arbitraria.' },
{ q: 'Para aplicar superposición, una fuente de corriente se apaga…', o: ['poniéndola en corto', 'dejándola abierta', 'invirtiéndola', 'quitando la tierra'], ok: 1, si: 'Corriente cero es un circuito abierto.', no: 'Apagar es hacer cero su valor: ¿qué elemento garantiza corriente cero?' },
{ q: '¿Por qué un puente detecta cambios pequeñísimos?', o: ['Porque usa más voltaje', 'Porque resta el valor fijo y deja solo el cambio', 'Porque usa resistencias caras', 'Porque trabaja con alterna'], ok: 1, si: 'Un cambio de 1 mV sobre 2,5 V es invisible; sobre 0 V se amplifica mil veces.', no: 'Mira la fórmula: es una diferencia entre dos divisores.' },
],
explica: { q: 'Explica las dos leyes de Kirchhoff con una esquina de calles y con un paseo por una montaña.', claves: ['Lo que entra a un cruce tiene que salir: la carga no se acumula.', 'Si caminas y vuelves al mismo lugar, estás a la misma altura.', 'En un circuito, la altura es el voltaje.', 'Con eso y la ley de Ohm se escriben ecuaciones para cualquier circuito.'] },
uso: R`
- **Celdas de carga y sensores de presión:** puentes.
- **Lecturas de batería con ADC:** divisor y su resistencia de Thévenin.
- **Simuladores (SPICE):** análisis nodal en cada instante.
- **Depuración:** seguir la corriente y buscar dónde no cuadra.`,
ref: [['sadiku', 'Métodos de análisis y teoremas de circuitos'], ['horowitz', 'Divisores y equivalente de Thévenin']],
};
