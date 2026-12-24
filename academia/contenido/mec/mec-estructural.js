const R = String.raw;
export default {
idea: R`
Un hueso no es macizo: por dentro es una espuma ordenada, densa donde hay carga y casi vacía donde no. Una torre de antena es aire con unos cuantos tubos. Las mejores estructuras no son las que tienen más material, sino las que lo ponen **en el camino de la fuerza**.

Aquí juntas todo lo anterior: estática, resistencia, pandeo y vibración, en una sola decisión de diseño.`,
teoria: R`
## Los cuatro requisitos
Una estructura puede fallar de cuatro maneras, y hay que verificar todas:
|Resistencia|$\sigma'\le S_y/n$|
|Rigidez|$\delta\le\delta_{adm}$; en vigas suele ser $L/250$ a $L/1000$|
|Estabilidad|$P\le P_{cr}/n$|
|Dinámica|$f_1$ lejos de las excitaciones|
En robótica y máquinas herramienta casi siempre gobierna la rigidez; en columnas esbeltas, la estabilidad; en piezas cortas, la resistencia.

## Pandeo
Una columna recta es un equilibrio que deja de ser estable. Si se curva un poco, el momento $Py$ la curva más. De $EIy''+Py=0$:
$$ P_{cr}=\frac{\pi^2EI}{(KL)^2},\qquad\sigma_{cr}=\frac{\pi^2E}{\lambda^2},\quad\lambda=\frac{KL}{\sqrt{I/A}} $$ # Euler. La resistencia del material no aparece: manda la rigidez.
|Extremos|$K$ teórico|
|-|-|
|Articulado–articulado|1|
|Empotrado–articulado|0,7|
|Empotrado–empotrado|0,5|
|Empotrado–libre|2|
Por debajo de $\lambda_c=\sqrt{2\pi^2E/S_y}$ la columna cede antes de pandear y se usa la fórmula de **Johnson**: $\sigma_{cr}=S_y\left[1-\frac12(\lambda/\lambda_c)^2\right]$.
!ojo Pandea en el eje **débil**: usa el menor $I$. Las paredes delgadas también se arrugan localmente, como una lata.

## Camino de carga
La rigidez de una estructura hecha de tramos en serie la decide el más blando: $1/k=\sum1/k_i$. Antes de engrosar nada, pregunta qué porcentaje de la flecha pone cada tramo. Muy a menudo el culpable es una **unión**.
- Secciones **cerradas** a torsión: un tubo rectangular es cientos de veces más rígido que el mismo tubo con una ranura.
- **Triangular** convierte flexión en tracción y compresión.
- Acercar los apoyos rinde al cubo.

## Optimización topológica
Se reparte el espacio en elementos con densidad $\rho_e$ entre 0 y 1 y se minimiza la flexibilidad con un volumen dado:
$$ \min_\rho\ \mathbf u^T\mathbf K\mathbf u\quad\text{con}\quad\sum\rho_ev_e\le V,\qquad E_e=\rho_e^{\,3}E_0 $$ # SIMP: el cubo castiga las densidades intermedias, que rinden poco para lo que pesan.
El algoritmo quita donde la energía de deformación es baja y pone donde es alta: es la misma regla que sigue el hueso. Lo que entrega es una **sugerencia de forma**: hay que redibujarla, agregarle radios, verificar pandeo, fatiga y todos los casos de carga, y comprobar que se pueda fabricar.
!uso Dale los casos de carga reales. Optimizada para una sola fuerza, una pieza puede doblarse como papel si la empujas de lado.

## Diseñar para lo que no sabes
El factor de seguridad cubre tres ignorancias: carga, material y modelo. Con cargas medidas y material certificado, 1,3–1,5; en una pieza de taller con carga estimada, 2–3; donde puede haber personas debajo, lo que diga la norma.`,
form: [[R`P_{cr}=\frac{\pi^2EI}{(KL)^2}`, 'Euler'], [R`\sigma_{cr}=S_y[1-\frac12(\lambda/\lambda_c)^2]`, 'Johnson'], [R`1/k=\sum1/k_i`, 'Tramos en serie'], [R`E_e=\rho_e^3E_0`, 'SIMP']],
ejemplo: { t: 'Un actuador lineal que empuja: ¿se dobla el vástago?', d: { d: 10, L: 300, F: 1500, Sy: 400 }, c: ({ d, L, F, Sy }) => { const E = 205000, r = d / 4, lam = (2 * L) / r, l2 = L / r, lc = Math.sqrt((2 * Math.PI ** 2 * E) / Sy), A = (Math.PI * d * d) / 4, P = (Math.PI ** 2 * E * A) / lam ** 2, P2 = l2 > lc ? (Math.PI ** 2 * E * A) / l2 ** 2 : A * Sy * (1 - 0.5 * (l2 / lc) ** 2), dn = d * ((3 * F) / P) ** 0.25; return { r, lam, lc, A, s: F / A, ns: (Sy * A) / F, P, n: P / F, P2, n2: P2 / F, l2, dn }; }, x: R`
**Datos.** Vástago de acero de {{d}} mm que sobresale {{L}} mm y empuja con {{F}} N. $S_y={{Sy}}$ MPa.
**Incógnita.** ¿Es seguro si la punta queda libre? ¿Y si se guía?

**Resistencia.** $\sigma=F/A={{s:1}}$ MPa: factor {{ns:0}}. Parece sobrado.
**Esbeltez.** $\sqrt{I/A}=d/4={{r:1}}$ mm. Con la punta libre, $K=2$: $\lambda={{lam:0}}$, mucho mayor que $\lambda_c={{lc:0}}$. Vale Euler.
$$ P_{cr}=\frac{\pi^2EA}{\lambda^2}={{P:0}}\ \text{N}\;\Rightarrow\;n={{n:2}} $$
**Con guía en la punta** (articulada en los dos extremos, $K=1$, $\lambda={{l2:0}}$): $P_{cr}={{P2:0}}$ N y $n={{n2:1}}$.
**Interpretación.** El mismo vástago pasa de inseguro a holgado con solo guiar la punta. Sin guía, para llegar a $n=3$ haría falta un diámetro de {{dn:1}} mm. Por eso los fabricantes de cilindros publican tablas de carrera máxima según el montaje.` },
lab: ['pandeo', { ap: 'aa', mat: 'alu', L: 1000, b: 20, h: 10, P: 500 }, ['Sube la carga poco a poco: no pasa nada… hasta que pasa.', 'Empotra los dos extremos y compara la carga crítica.', 'Cambia la sección de 20×10 a 14×14: misma área, ¿misma carga crítica?']],
ej: [
{ n: 1, g: (r) => ({ b: r.e(10, 40, 5), h: r.e(5, 20, 5), L: r.e(300, 1500, 100), k: r.de([['articulada en los dos extremos', 1], ['empotrada y libre', 2], ['empotrada en los dos extremos', 0.5]]) }), x: d => `Una barra de aluminio ($E=69$ GPa) de ${d.b} × ${d.h} mm y ${d.L} mm está ${d.k[0]}. ¿Cuál es su carga crítica de Euler?`, p: [['P', '$P_{cr}$', 'N']], s: ({ b, h, L, k }) => ({ P: (Math.PI ** 2 * 69000 * ((Math.max(b, h) * Math.min(b, h) ** 3) / 12)) / (k[1] * L) ** 2, I: (Math.max(b, h) * Math.min(b, h) ** 3) / 12 }), h: ['Pandea en el eje débil: el lado menor va al cubo.'], y: R`$I_{min}={{I:1}}$ mm⁴. $P_{cr}=\frac{\pi^2EI}{(KL)^2}={{P:1}}$ N.`, m: [[({ b, h, L, k }) => ({ P: (Math.PI ** 2 * 69000 * ((Math.min(b, h) * Math.max(b, h) ** 3) / 12)) / (k[1] * L) ** 2 }), 'Usaste el eje fuerte. La barra pandea hacia su lado más débil.']] },
{ n: 2, g: (r) => ({ a: r.e(200, 1000, 100), b: r.e(50, 400, 50), c: r.e(20, 200, 20), F: r.e(50, 300, 50) }), x: 'La flecha de un brazo viene de tres tramos en serie: eslabón ({{a}} N/mm), reductor ({{b}} N/mm) y unión atornillada ({{c}} N/mm). Halla la rigidez total y la flecha con {{F}} N. ¿Qué porcentaje de la flecha pone la unión?', p: [['k', '$k$', 'N/mm'], ['d', 'Flecha', 'mm'], ['p', 'Unión', '%']], s: ({ a, b, c, F }) => { const k = 1 / (1 / a + 1 / b + 1 / c); return { k, d: F / k, p: (100 * k) / c }; }, h: ['En serie se suman las flexibilidades.'], y: R`$k={{k:1}}$ N/mm, flecha {{d:2}} mm. La unión pone el {{p:0}} %: es ahí donde conviene trabajar o no, según ese número.`, m: [[({ a, b, c }) => ({ k: a + b + c }), 'Eso es en paralelo. Aquí la fuerza pasa por los tres, uno tras otro.']] },
{ n: 3, g: (r) => ({ F: r.e(2, 10), L: r.e(400, 1200, 100), n: r.e(2, 4) }), x: 'Un puntal de acero ($E=205$ GPa, $S_y=250$ MPa) de sección circular maciza y {{L}} mm, articulado, debe soportar {{F}} kN con factor {{n}}. Supón Euler y halla el diámetro mínimo. ¿Es válido Euler ahí ($\\lambda>127$)?', p: [['d', '$d$', 'mm'], ['v', '¿Vale Euler?', '', [['s', 'Sí'], ['x', 'No, hay que usar Johnson']]]], s: ({ F, L, n }) => { const d = ((64 * F * 1000 * n * L * L) / (Math.PI ** 3 * 205000)) ** 0.25, l = (4 * L) / d; return { d, v: l > 127.2 ? 's' : 'x', l }; }, h: ['$I=\\pi d^4/64$.', '$\\lambda=4L/d$.'], y: R`$d=\left(\frac{64nFL^2}{\pi^3E}\right)^{1/4}={{d:2}}$ mm. $\lambda=4L/d={{l:0}}$.`, m: [[({ F, L }) => ({ d: ((64 * F * 1000 * L * L) / (Math.PI ** 3 * 205000)) ** 0.25 }), 'Falta el factor de seguridad.']] },
],
falla: { t: 'una pieza optimizada que falla al manipularla', x: 'Un soporte se optimizó topológicamente para una carga vertical: 60 % menos de peso y factor 2,5 en la simulación. En servicio funciona, pero tres de diez se rompieron en el transporte.', q: '¿Qué faltó?', l: ['Más resolución de malla', 'Incluir en la optimización las cargas de manipulación, transporte y montaje', 'Un material más caro', 'Pintarlo'], ok: 1, si: 'El algoritmo quitó todo lo que no servía para la carga que le dieron. Lo que no se declara, no existe para él.', no: ['Afinaría el resultado del mismo problema mal planteado.', '', 'Disimularía el error de planteamiento.', 'No aporta resistencia.'] },
preg: [
{ q: 'Una columna esbelta de acero corriente pandea. ¿Mejora si se usa acero de alta resistencia?', o: ['Sí, al doble', 'No: Euler depende de E, que es igual', 'Sí, un poco', 'Empeora'], ok: 1, si: 'Hay que cambiar la sección, la longitud o los apoyos.', no: 'Busca $S_y$ en la fórmula de Euler.' },
{ q: 'La misma área de material: ¿qué sección resiste mejor el pandeo en cualquier dirección?', o: ['Barra maciza', 'Pletina', 'Tubo redondo', 'Perfil en L'], ok: 2, si: 'Lejos del centro y con igual $I$ en todas direcciones. Con un límite: si la pared es muy delgada, se arruga.', no: 'Conviene $I$ grande y parejo.' },
{ q: '¿Qué entrega realmente una optimización topológica?', o: ['Una pieza lista para fabricar', 'Una idea de por dónde debe pasar el material, para redibujar y verificar', 'El material óptimo', 'La carga máxima'], ok: 1, si: 'Es el comienzo del diseño, no el final.', no: 'Sus bordes son escalonados y solo conoce los casos de carga que le diste.' },
],
explica: { q: 'Explica por qué una regla delgada comprimida por sus extremos se dobla de lado de repente, aunque no esté cerca de romperse.', claves: ['Al empujar en línea recta, cualquier curva mínima crea un brazo de palanca.', 'Ese brazo la curva más, y así sigue.', 'Hasta cierta carga la rigidez gana; después, pierde.', 'Depende de la rigidez y el largo, no de la resistencia del material.'] },
uso: R`
- **Vástagos y husillos:** se limitan por pandeo.
- **Brazos:** secciones cerradas y uniones rígidas.
- **Drones:** optimización con varios casos de carga, incluido el aterrizaje duro.
- **Bastidores:** triangular antes que engrosar.`,
ref: [['hibbelermat', 'Pandeo de columnas'], ['shigley', 'Rigidez y columnas'], ['bendsoe', 'Optimización topológica y método SIMP']],
};
