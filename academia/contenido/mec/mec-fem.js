import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
¿Cuánto mide la costa de un país? Con tramos rectos de 100 km da un número; con tramos de 1 km, otro mejor. Dividir lo complicado en pedacitos simples y sumarlos es una idea viejísima. Los elementos finitos la aplican a un cuerpo sólido: cada trocito es un resorte sencillo, y la computadora arma miles.

El programa siempre entrega un dibujo bonito de colores. Tu trabajo es saber si es verdad.`,
teoria: R`
## Un elemento es un resorte
Una barra con dos nodos cumple:
$$ \begin{bmatrix}F_1\\F_2\end{bmatrix}=\frac{EA}{L}\begin{bmatrix}1&-1\\-1&1\end{bmatrix}\begin{bmatrix}u_1\\u_2\end{bmatrix} $$ # La fuerza depende de la diferencia de desplazamientos. Esa es la matriz de rigidez del elemento.

## Ensamblar
Donde dos elementos comparten un [[nodo]], se suman sus rigideces. Queda un sistema enorme pero casi vacío:
$$ \mathbf K\mathbf u=\mathbf f $$ # K es singular hasta que se fijan los apoyos: sin ellos el cuerpo puede moverse libre.
Resuelto $\mathbf u$, se calculan deformaciones y luego esfuerzos. **Los desplazamientos son lo más exacto; los esfuerzos, su derivada, lo son menos.**

## Para cualquier forma
Dentro del elemento el desplazamiento se interpola con **funciones de forma**, $\mathbf u=\mathbf N\mathbf u_e$, y la deformación es $\boldsymbol\varepsilon=\mathbf B\mathbf u_e$. El trabajo virtual da:
$$ \mathbf K_e=\int_{V_e}\mathbf B^T\mathbf D\mathbf B\,dV $$ # D es la ley de Hooke. La integral se hace con puntos de Gauss.
|Lineal (nodos en vértices)|rápido, pero demasiado rígido a flexión|
|Cuadrático (nodos también en las aristas)|se curva; bastan pocos|
!ojo Tetraedros lineales en una pieza a flexión pueden dar la mitad de la flecha real. Usa cuadráticos, y al menos dos a través del espesor.

## Convergencia
Refina la malla y mira si el resultado se estabiliza. Con tres mallas de tamaños $h$, $rh$, $r^2h$ se estima el orden real y el valor límite (**Richardson**):
$$ p=\frac{\ln\frac{f_3-f_2}{f_2-f_1}}{\ln r},\qquad f_0\approx f_1+\frac{f_1-f_2}{r^p-1} $$ # f₁ es la malla fina.
Si un valor **crece sin parar** al refinar, encontraste una [[singularidad]]: una esquina viva o una carga puntual. Ahí el modelo pide un esfuerzo infinito. No refines: modela el radio real, o lee a cierta distancia.

## Las condiciones de frontera deciden
Un apoyo "fijo" perfecto no existe. Empotrar una cara que en realidad está atornillada en cuatro puntos puede cambiar la flecha al doble. Es la fuente de error más común y la malla no la corrige.
!uso Aprovecha simetrías: modelar un cuarto de la pieza permite una malla mucho más fina.

## Cómo creerle a un FEM
1. Haz primero un cálculo a mano del orden de magnitud.
2. Suma las reacciones: deben igualar las cargas.
3. Mira la deformada exagerada: ¿se mueve como lo haría la pieza?
4. Estudia la convergencia del número que te importa.
5. Compara con una medida cuando se pueda.
Los primeros cuatro son **verificación** (resolví bien las ecuaciones); el quinto es **validación** (son las ecuaciones correctas).

## Más allá de lo lineal
Grandes desplazamientos, contacto y plasticidad hacen que $\mathbf K$ dependa de $\mathbf u$: se avanza en pasos con Newton–Raphson. Si la deformación pasa de unos pocos por ciento, el análisis lineal ya no vale.`,
form: [[R`\mathbf K\mathbf u=\mathbf f`, 'Sistema global'], [R`\mathbf K_e=\int\mathbf B^T\mathbf D\mathbf B\,dV`, 'Matriz de rigidez'], [R`f_0\approx f_1+\frac{f_1-f_2}{r^p-1}`, 'Extrapolación de Richardson']],
ejemplo: { t: 'Tres barras resueltas como lo haría un programa', d: { E: 200, A: 100, B: 50, L: 500, F: 10 }, c: ({ E, A, B, L, F }) => { const k1 = (E * 1000 * A) / L, k2 = (E * 1000 * B) / L, u2 = (F * 1000) / k1, u3 = u2 + (F * 1000) / k2; return { k1: k1 / 1000, k2: k2 / 1000, s: (k1 + k2) / 1000, u2, u3, s1: (F * 1000) / A, s2: (F * 1000) / B }; }, x: R`
**Datos.** Dos barras de acero ($E={{E}}$ GPa) en serie, de {{L}} mm cada una, con áreas de {{A}} y {{B}} mm². Fija en la izquierda; {{F}} kN tiran del extremo derecho.
**Incógnitas.** Desplazamientos y esfuerzos.

**Rigideces.** $k_1=EA/L={{k1:0}}$ kN/mm y $k_2={{k2:0}}$ kN/mm.
**Ensamble.** El nodo 2 recibe la suma de las dos:
$$ \begin{bmatrix}{{k1:0}}&-{{k1:0}}&0\\-{{k1:0}}&{{s:0}}&-{{k2:0}}\\0&-{{k2:0}}&{{k2:0}}\end{bmatrix}\begin{bmatrix}0\\u_2\\u_3\end{bmatrix}=\begin{bmatrix}R\\0\\{{F}}\end{bmatrix} $$
**Resolver.** Tachamos la fila y la columna del nodo fijo. De las otras dos: $u_2={{u2:3}}$ mm y $u_3={{u3:3}}$ mm.
**Reacción.** Primera fila: $R=-{{k1:0}}\cdot{{u2:3}}=-{{F}}$ kN. Equilibra la carga: buena señal.
**Esfuerzos.** {{s1:0}} y {{s2:0}} MPa.
**Interpretación.** Aquí el resultado es exacto porque dentro de cada barra el desplazamiento es realmente lineal. En una pieza real no lo es, y por eso hace falta refinar.` },
lab: ['fem', { a: 12, H: 60, s: 50, n: 4, ver: 'vm' }, ['Con malla gruesa anota el esfuerzo máximo junto al agujero.', 'Refina hasta que deje de cambiar. ¿A qué factor respecto al esfuerzo lejano llega?', 'Activa la deformada y comprueba que se mueve como esperabas.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(20, 100, 10), b: r.e(20, 100, 10), F: r.e(1, 20) }), x: 'Dos elementos en serie tienen rigideces de {{a}} y {{b}} kN/mm. ¿Cuánto vale el término central $K_{22}$ de la matriz ensamblada? Con {{F}} kN en el extremo libre, ¿cuánto se desplaza ese extremo?', p: [['k', '$K_{22}$', 'kN/mm'], ['u', '$u_3$', 'mm']], s: ({ a, b, F }) => ({ k: a + b, u: F / a + F / b }), h: ['El nodo central recibe a los dos elementos.'], y: R`$K_{22}=k_1+k_2={{k}}$. $u_3=F/k_1+F/k_2={{u:3}}$ mm.`, m: [[({ a, b, F }) => ({ u: F / (a + b) }), 'Están en serie, no en paralelo.']] },
{ n: 2, g: (r) => { const f = r.e(80, 200, 10), c = r.e(8, 30, 2), p = r.de([1, 1.5, 2]); return { a: f - c, b: f - c * 2 ** p, c: f - c * 4 ** p }; }, x: d => `Tres mallas, cada una con elementos de la mitad de tamaño que la anterior, dan ${f(d.c, 2)}, ${f(d.b, 2)} y ${f(d.a, 2)} MPa (de gruesa a fina). Estima el orden de convergencia y el valor límite.`, p: [['p', 'Orden $p$', ''], ['f', 'Límite', 'MPa']], s: ({ a, b, c }) => { const p = Math.log2((b - c) / (a - b)); return { p, f: a + (a - b) / (2 ** p - 1) }; }, h: ['$p=\\log_2\\frac{f_2-f_3}{f_1-f_2}$ con $f_1$ la fina.', '$f_0=f_1+\\frac{f_1-f_2}{2^p-1}$.'], y: R`$p={{p:2}}$ y $f_0={{f:1}}$ MPa.`, m: [[({ a, b }) => ({ f: a + (a - b) }), 'La corrección se divide entre $2^p-1$.']] },
{ n: 3, g: (r) => ({ L: r.e(80, 200, 20), b: r.e(10, 30, 5), h: r.e(6, 15), P: r.e(50, 300, 50), k: r.de([0.55, 0.6, 0.97, 1.02, 2]) }), x: d => `Un FEM de un voladizo de acero ($E=205$ GPa) de ${d.L} × ${d.b} × ${d.h} mm con ${d.P} N en la punta da una flecha de ${f(d.k * ((4 * d.P * d.L ** 3) / (205000 * d.b * d.h ** 3)), 4)} mm. Calcula la flecha teórica y el cociente FEM/teoría. ¿Qué sospechas?`, p: [['t', 'Teórica', 'mm'], ['q', 'Cociente', ''], ['s', 'Diagnóstico', '', [['b', 'Coincide: diferencia razonable'], ['r', 'Demasiado rígido: elementos lineales o pocos en el espesor'], ['a', 'Demasiado flexible: revisa apoyos, sección o unidades']]]], s: ({ L, b, h, P, k }) => ({ t: (4 * P * L ** 3) / (205000 * b * h ** 3), q: k, s: k < 0.9 ? 'r' : k > 1.1 ? 'a' : 'b' }), h: ['$\\delta=4PL^3/(Ebh^3)$.'], y: R`$\delta={{t:4}}$ mm, cociente {{q:2}}. Hasta un 5 % es normal.`, m: [[({ L, b, h, P }) => ({ t: (P * L ** 3) / (205000 * b * h ** 3) }), 'Falta el 4: $\\delta=PL^3/3EI$ con $I=bh^3/12$.']] },
],
falla: { t: 'un esfuerzo que nunca converge', x: 'En una esquina interior sin radio, la malla de 4 mm da 180 MPa; la de 2 mm, 255; la de 1 mm, 361; la de 0,5 mm, 510. El equipo quiere seguir refinando "hasta que se estabilice".', q: '¿Qué les dirías?', l: ['Que usen una malla de 0,1 mm', 'Que es una singularidad: hay que modelar el radio real', 'Que promedien los valores', 'Que cambien de programa'], ok: 1, si: 'Crece un factor constante de 1,41 en cada paso: nunca se detendrá. Con un radio de 1 mm sí converge, y ese radio existirá en la pieza.', no: ['Dará cerca de 1100 MPa, y así sin fin.', '', 'Promediar números sin límite no significa nada.', 'Todos darán lo mismo: es la teoría elástica.'] },
preg: [
{ q: 'El programa dice "matriz singular". Lo más probable es que…', o: ['la malla sea muy fina', 'falten apoyos y el cuerpo pueda moverse libremente', 'el material sea muy rígido', 'haya demasiada carga'], ok: 1, si: 'Hacen falta al menos seis restricciones bien puestas en 3D.', no: 'Sin apoyos hay infinitas soluciones: la pieza puede estar en cualquier lugar.' },
{ q: '¿Qué resultado de un FEM es más exacto con la misma malla?', o: ['Los esfuerzos', 'Los desplazamientos', 'Los dos por igual', 'Ninguno'], ok: 1, si: 'Los esfuerzos salen de derivarlos y pierden un orden.', no: 'Derivar amplifica el error.' },
{ q: 'Tu FEM coincide con otro programa y con una malla más fina. ¿Eso prueba que la pieza real resistirá?', o: ['Sí', 'No: es verificación. Falta validar cargas, apoyos y material contra la realidad', 'Sí, si el factor es mayor que 1', 'Solo en metales'], ok: 1, si: 'Dos programas pueden resolver igual de bien el problema equivocado.', no: 'Los dos comparten las mismas suposiciones.' },
],
explica: { q: 'Explica cómo una computadora calcula una pieza complicada dividiéndola en pedazos, y por qué no se debe creer ciegamente el resultado.', claves: ['Cada pedazo se comporta como un resorte sencillo.', 'Donde se tocan, se mueven juntos, y de ahí sale un gran sistema de ecuaciones.', 'Con pedazos más pequeños el resultado mejora hasta estabilizarse.', 'Si los apoyos o las cargas están mal puestos, el resultado es exacto pero falso.'] },
uso: R`
- **Comprobar diseños** antes de fabricar, con cálculo a mano al lado.
- **Comparar variantes:** los errores comunes se cancelan y la comparación es fiable.
- **Análisis modal** de brazos y bastidores.
- **Térmico y electromagnético:** el mismo método con otras ecuaciones.`,
ref: [['bathe', 'Formulación, elementos isoparamétricos y convergencia'], ['logan', 'Método de rigidez y elementos de barra'], ['oberkampf', 'Verificación y validación']],
};
