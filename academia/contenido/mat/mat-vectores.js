const R = String.raw;
export default {
idea: R`
Si alguien te dice "camina 5 metros", no sabes a dónde ir. Si te dice "5 metros hacia la ventana", sí. Eso es un vector: una cantidad que no está completa sin su dirección.

Lo que importa no es la flecha en sí, sino que las flechas **se suman**: dos personas que empujan una caja en direcciones distintas la mueven como una sola flecha. Los tres productos de esta lección responden tres preguntas: cuánto coinciden, qué plano forman y qué volumen encierran.`,
teoria: R`
## De la flecha a los números
Al elegir unos ejes, un [[vector]] se vuelve una lista de componentes. La flecha existe sin ejes; los números dependen de ellos.
$$ \mathbf a=a_x\hat\imath+a_y\hat\jmath+a_z\hat k,\qquad \|\mathbf a\|=\sqrt{a_x^2+a_y^2+a_z^2} $$ # Pitágoras aplicado dos veces: primero en el piso, luego hacia arriba.
Dividir un vector entre su magnitud deja solo la dirección, el [[vector unitario]] $\hat{\mathbf a}=\mathbf a/\|\mathbf a\|$. Es la forma de apuntar una fuerza de 200 N a lo largo de un cable: $\mathbf F=200\,\hat{\mathbf u}$.

## Sumar es encadenar
Se suman componente a componente porque cada eje es independiente. Con vectores se escriben posiciones relativas: para ir de $A$ a $B$, $\mathbf r_{AB}=\mathbf b-\mathbf a$ (llegada menos salida).

## Producto escalar: cuánto coinciden
$$ \mathbf a\cdot\mathbf b=a_xb_x+a_yb_y+a_zb_z=\|\mathbf a\|\|\mathbf b\|\cos\theta $$ # Aplica la ley de cosenos al triángulo a, b, a−b y desarrolla: los cuadrados se cancelan y queda esta igualdad.
Es un número. Vale cero si son perpendiculares, y su signo dice si apuntan al mismo lado. Da el ángulo entre dos barras, la [[proyección]] de una fuerza sobre un riel ($\mathbf F\cdot\hat{\mathbf u}$) y el trabajo.

## Producto vectorial: qué plano forman
$$ \mathbf a\times\mathbf b=\begin{bmatrix}a_yb_z-a_zb_y\\a_zb_x-a_xb_z\\a_xb_y-a_yb_x\end{bmatrix},\qquad \|\mathbf a\times\mathbf b\|=\|\mathbf a\|\|\mathbf b\|\sin\theta $$ # Se obtiene exigiendo que el resultado sea perpendicular a los dos (producto escalar cero con cada uno).
Su magnitud es el área del paralelogramo que forman, y su dirección sigue la mano derecha. Por eso da la normal de una superficie y el momento de una fuerza, $\mathbf M=\mathbf r\times\mathbf F$. **El orden importa:** $\mathbf b\times\mathbf a=-\mathbf a\times\mathbf b$.

## Producto mixto: volumen y coplanaridad
$$ V=\mathbf a\cdot(\mathbf b\times\mathbf c) $$ # Área de la base por la altura, que es la proyección de a sobre la normal.
Si da cero, los tres vectores están en un mismo plano: aportan solo dos direcciones independientes. Un robot cuyos tres ejes cumplen eso ha perdido un movimiento.

## Geometría útil para robots
La distancia de un punto $P$ a una recta que pasa por $A$ con dirección unitaria $\hat{\mathbf u}$ es $\|(\mathbf p-\mathbf a)\times\hat{\mathbf u}\|$. La distancia a un plano de normal $\hat{\mathbf n}$ es $(\mathbf p-\mathbf a)\cdot\hat{\mathbf n}$, con signo: dice además de qué lado está.
!ojo Los ángulos no se suman como vectores. Girar 90° en x y luego en y no da lo mismo que al revés. Eso se resuelve en [Rotaciones y orientación](#/leccion/rob-rotaciones).`,
form: [[R`\mathbf a\cdot\mathbf b=\|\mathbf a\|\|\mathbf b\|\cos\theta`, 'Producto escalar'], [R`\|\mathbf a\times\mathbf b\|=\|\mathbf a\|\|\mathbf b\|\sin\theta`, 'Producto vectorial'], [R`\mathbf r_{AB}=\mathbf b-\mathbf a`, 'Vector de A a B'], [R`d=\|(\mathbf p-\mathbf a)\times\hat{\mathbf u}\|`, 'Distancia de un punto a una recta']],
ejemplo: { t: 'La tensión de un cable y el momento que produce', d: { T: 900, x: -2, y: -3, z: 6 }, c: ({ T, x, y, z }) => { const L = Math.hypot(x, y, z), k = T / L; return { L, k, Fx: k * x, Fy: k * y, Fz: -k * z, Mx: k * y * z * -1, My: k * x * z, M: k * z * Math.hypot(x, y), an: Math.acos(z / L) * 57.29578 }; }, x: R`
**Datos.** Un cable va de la punta de un mástil, $P=(0;0;{{z}})$ m, a un ancla $A=({{x}};{{y}};0)$ m, con tensión de {{T}} N.
**Incógnitas.** La fuerza sobre el mástil, su momento en la base y el ángulo con el mástil.

**Análisis.** La fuerza va a lo largo del cable, de $P$ hacia $A$. Primero la dirección, luego la magnitud.
$$ \mathbf r_{PA}=({{x}};{{y}};-{{z}}),\quad \|\mathbf r_{PA}\|={{L:3}}\ \text{m},\quad \mathbf F=\frac{ {{T}} }{ {{L:3}} }\mathbf r_{PA}=({{Fx:1}};{{Fy:1}};{{Fz:1}})\ \text{N} $$
**Momento en la base.** Con $\mathbf r=(0;0;{{z}})$ m:
$$ \mathbf M=\mathbf r\times\mathbf F=({{Mx:0}};{{My:0}};0)\ \text{N·m},\qquad \|\mathbf M\|={{M:0}}\ \text{N·m} $$
**Ángulo.** $\cos\theta=\dfrac{(-\mathbf r)\cdot\mathbf F}{\|\mathbf r\|\|\mathbf F\|}={{z}}/{{L:3}}$, así que $\theta={{an:1}}^\circ$.
**Interpretación.** La componente vertical ({{Fz:0}} N) comprime el mástil y no hace momento. Solo lo doblan las componentes horizontales. Un segundo cable opuesto cancelaría ese momento, y por eso los mástiles llevan varios.` },
lab: ['vectores', { ver: 'cruz', a: 0, u: 0, b: 90, v: 0 }, ['A y B están en el piso, a 90°: el producto vectorial apunta recto hacia arriba y su largo es $AB$.', 'Cierra el ángulo entre ellos poco a poco. ¿Qué le pasa al área del paralelogramo y al largo del vector normal?', 'Cambia a producto escalar y busca el ángulo donde se anula. Compáralo con el ángulo donde el vectorial es máximo.']],
ej: [
{ n: 1, g: (r) => ({ F: r.e(50, 300, 10), a: r.e(2, 6), b: r.e(1, 4), c: r.e(1, 5) }), x: 'Un tensor va en la dirección $({{a}};-{{b}};{{c}})$ con {{F}} N. Calcula las componentes $x$ y $z$ de la fuerza.', p: [['x', '$F_x$', 'N'], ['z', '$F_z$', 'N']], s: ({ F, a, b, c }) => { const L = Math.hypot(a, b, c); return { x: (F * a) / L, z: (F * c) / L, L }; }, h: ['Convierte la dirección en vector unitario.', 'La magnitud es $\\sqrt{a^2+b^2+c^2}$.'], y: 'La magnitud de la dirección es {{L:3}}. Multiplicando el unitario por {{F}} N: $F_x={{x:1}}$ N y $F_z={{z:1}}$ N.', m: [[({ F, a, c }) => ({ x: F * a, z: F * c }), 'Olvidaste dividir entre la magnitud de la dirección.']] },
{ n: 2, g: (r) => ({ a: r.e(1, 5), b: r.e(1, 5), c: r.e(1, 5), p: r.e(1, 5), q: r.e(-5, -1), s: r.e(1, 5) }), x: 'Dos barras salen de una junta con direcciones $({{a}};{{b}};{{c}})$ y $({{p}};{{q}};{{s}})$. ¿Qué ángulo forman?', p: [['t', '$\\theta$', '°', 0.015]], s: ({ a, b, c, p, q, s }) => ({ e: a * p + b * q + c * s, t: (Math.acos((a * p + b * q + c * s) / (Math.hypot(a, b, c) * Math.hypot(p, q, s))) * 180) / Math.PI }), piso: { t: 0.3 }, h: ['El producto escalar dividido entre las dos magnitudes es el coseno.', 'Un producto escalar negativo significa ángulo mayor de 90°.'], y: 'El producto escalar vale {{e:0}}. Dividido entre las magnitudes da el coseno, y $\\theta={{t:1}}^\\circ$.' },
{ n: 3, g: (r) => ({ x: r.e(100, 400, 20), y: r.e(100, 400, 20), z: r.e(100, 500, 20), F: r.e(20, 90, 5), ux: r.e(1, 3), uy: r.e(1, 3) }), x: 'La herramienta de un robot está en $({{x}};{{y}};{{z}})$ mm respecto a la base. Al lijar recibe una fuerza de {{F}} N en la dirección $(-{{ux}};{{uy}};0)$. ¿Qué momento recibe la base alrededor de $z$ y cuál es la magnitud total del momento?', p: [['mz', '$M_z$', 'N·m'], ['m', '$\\|\\mathbf M\\|$', 'N·m']], s: ({ x, y, z, F, ux, uy }) => { const L = Math.hypot(ux, uy), fx = (-F * ux) / L, fy = (F * uy) / L, M = [-z * fy, z * fx, x * fy - y * fx].map((v) => v / 1000); return { mz: M[2], m: Math.hypot(...M), fx, fy }; }, h: ['Halla primero las componentes de la fuerza con el vector unitario.', '$M_z=xF_y-yF_x$. Convierte los milímetros a metros.', 'Las otras componentes son $-zF_y$ y $zF_x$.'], y: 'La fuerza es $({{fx:1}};{{fy:1}};0)$ N. Entonces $M_z=xF_y-yF_x={{mz:2}}$ N·m. Las otras dos componentes valen $-zF_y$ y $zF_x$. La magnitud total es {{m:2}} N·m.', m: [[({ x, y, F, ux, uy }) => { const L = Math.hypot(ux, uy); return { mz: (x * F * uy - y * F * ux) / L / 1000 }; }, 'Revisa el signo: $F_x$ es negativa, así que $-yF_x$ suma.']] },
],
falla: { t: 'un brazo que se cree más liviano de lo que es', x: 'Un programa calcula el momento que hace el peso en el hombro con ¦M = F.cruz(r)¦. El motor empuja hacia abajo en vez de sostener.', q: '¿Dónde está el error?', l: ['El peso debería medirse en kilogramos', 'El orden del producto está invertido: $\\mathbf F\\times\\mathbf r=-\\mathbf r\\times\\mathbf F$', 'El producto correcto es el escalar', 'Falta multiplicar por el coseno del ángulo'], ok: 1, si: 'El momento es $\\mathbf r\\times\\mathbf F$. Al invertir el orden, la magnitud es la misma y el sentido es el contrario: el motor ayuda a la gravedad.', no: ['Con masa en lugar de peso el error sería un factor de 9,8, no un sentido contrario.', '', 'El escalar da un número sin eje; no sirve para un momento.', 'El ángulo ya está incluido en el producto vectorial.'] },
preg: [
{ q: 'Si $\\mathbf a\\cdot\\mathbf b<0$, ¿qué sabes con seguridad?', o: ['Que alguno de los vectores es negativo', 'Que forman un ángulo mayor de 90°', 'Que son paralelos y opuestos', 'Que $\\mathbf a\\times\\mathbf b$ también es negativo'], ok: 1, si: 'Las magnitudes son positivas, así que el signo lo pone el coseno, negativo a partir de 90°.', no: 'Un vector no es negativo; sus componentes pueden serlo. Y opuestos exactos es solo el caso de 180°.' },
{ q: 'Tres ejes de un mecanismo cumplen $\\mathbf a\\cdot(\\mathbf b\\times\\mathbf c)=0$. ¿Qué consecuencia tiene?', o: ['Los tres ejes son perpendiculares', 'El mecanismo no necesita motores', 'Los tres ejes están en un mismo plano y se pierde una dirección de movimiento', 'Los tres vectores miden lo mismo'], ok: 2, si: 'El volumen que encierran es cero: están aplastados en un plano. Es el origen de las singularidades.', no: 'Si fueran perpendiculares, el volumen sería máximo, no cero.' },
{ q: 'Las componentes de una fuerza cambian al girar los ejes. ¿Cambia su magnitud?', o: ['No: la flecha es la misma y solo cambia su descripción', 'Sí, porque los números son otros', 'Solo si los ejes giran más de 90°', 'Solo en tres dimensiones'], ok: 0, si: 'Una rotación de ejes conserva longitudes y ángulos. Es una forma excelente de comprobar un cálculo.', no: 'Calcula un caso: $(3;4)$ con los ejes girados 90° es $(4;-3)$, y sigue midiendo 5.' },
],
explica: { q: 'Explica la diferencia entre el producto escalar y el vectorial: qué pregunta contesta cada uno y un uso de cada uno en un robot.', claves: ['El escalar da un número: cuánto apuntan los dos en la misma dirección.', 'El vectorial da un vector perpendicular a los dos, con longitud igual al área que forman.', 'Escalar: ángulos, trabajo, proyección. Vectorial: momentos y normales de superficies.', 'En el vectorial el orden cambia el sentido.'] },
uso: R`
- **Pinzas:** la normal de la superficie de un objeto (producto vectorial de dos bordes) dice desde dónde agarrarlo.
- **Cables y tensores:** magnitud por vector unitario, siempre en ese orden.
- **Evitar choques:** la distancia con signo a un plano dice si el robot va a tocar una pared y de qué lado está.
- **Mallas STL:** cada triángulo guarda su normal. Si está invertida, la impresora confunde el adentro con el afuera.`,
ref: [['stewart', 'Vectores y geometría del espacio'], ['strang', 'Vectores y combinaciones lineales'], ['beer', 'Vectores fuerza y momento de una fuerza']],
};
