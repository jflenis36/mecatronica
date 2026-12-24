import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Una matriz es una tabla de números que **hace** algo: toma un vector y lo convierte en otro. Gira, estira, aplasta o refleja el espacio entero de una sola vez.

Si dibujas una cuadrícula en una hoja de goma y la estiras, la matriz es la descripción completa de esa deformación. Basta saber a dónde van las dos flechas de los ejes: todo lo demás las sigue.`,
teoria: R`
## Las columnas cuentan a dónde van los ejes
Multiplicar una matriz por un vector es combinar sus columnas:
$$ \begin{bmatrix}a&b\\c&d\end{bmatrix}\begin{bmatrix}x\\y\end{bmatrix}=x\begin{bmatrix}a\\c\end{bmatrix}+y\begin{bmatrix}b\\d\end{bmatrix} $$ # Si pones (1,0) sale la primera columna: ahí cae el eje x. Con (0,1) sale la segunda.
Leer así una matriz permite **construirla sin memorizar**. ¿Rotación de $\theta$? El eje $x$ cae en $(\cos\theta,\sin\theta)$ y el eje $y$ en $(-\sin\theta,\cos\theta)$:
$$ R(\theta)=\begin{bmatrix}\cos\theta&-\sin\theta\\ \sin\theta&\cos\theta\end{bmatrix} $$ # Cada columna es la imagen de un eje.

## Multiplicar es encadenar
El producto $AB$ es "primero $B$, después $A$". Cada elemento es el producto escalar de una fila por una columna.
$$ (AB)_{ij}=\sum_k a_{ik}b_{kj} $$ # Sale de exigir (AB)x = A(Bx) para todo x.
Solo se puede si el número de columnas de $A$ coincide con el de filas de $B$. El orden importa: estirar y luego girar no da lo mismo que girar y luego estirar. En cambio, sí es asociativo: $(AB)C=A(BC)$.

## Determinante: cuánto cambia el área
$$ \det\begin{bmatrix}a&b\\c&d\end{bmatrix}=ad-bc $$ # Área del paralelogramo que forman las dos columnas (su producto vectorial).
Si vale 3, toda figura triplica su área. Si es negativo, además la refleja. Si es **cero**, aplasta el plano sobre una recta: muchos puntos distintos caen en el mismo sitio y es imposible volver atrás. En 3×3 es el volumen del producto mixto de sus columnas. Como los factores de área se encadenan, $\det(AB)=\det A\,\det B$.

## La inversa
Si $\det A\neq0$, existe $A^{-1}$, que deshace la transformación: $A^{-1}A=I$.
$$ A^{-1}=\frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix},\qquad (AB)^{-1}=B^{-1}A^{-1} $$ # Para deshacer calcetín y zapato, primero sale el zapato.
Una rotación es especial: sus columnas son perpendiculares y de longitud uno, así que $R^{-1}=R^{T}$. Invertirla no cuesta nada.

## Resolver sistemas: eliminación de Gauss
Un sistema de $n$ ecuaciones se escribe $A\mathbf x=\mathbf b$. Se restan múltiplos de una fila a las de abajo hasta dejar ceros bajo la diagonal y luego se sustituye de abajo hacia arriba. Cuesta del orden de $n^3/3$ operaciones.
!uso Nunca calcules la inversa para resolver un sistema. Es más lento y pierde más cifras que eliminar.
!ojo Antes de dividir entre un pivote, se intercambian filas para usar el de mayor valor absoluto (**pivoteo parcial**). Un pivote casi cero destruye la precisión.

## Buen o mal condicionamiento
Dos rectas casi paralelas se cruzan en un punto, pero un error mínimo en una medida lo mueve muchísimo. El número de condición $\kappa(A)$ mide ese aumento: con $\kappa=10^4$ puedes perder hasta cuatro cifras. Un determinante pequeño **no** es la medida correcta, porque depende de las unidades; $\kappa$ no.`,
form: [[R`(AB)_{ij}=\sum_k a_{ik}b_{kj}`, 'Producto de matrices'], [R`\det=ad-bc`, 'Determinante 2×2'], [R`A^{-1}=\frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}`, 'Inversa 2×2'], [R`R^{-1}=R^{T}`, 'Inversa de una rotación']],
ejemplo: { t: 'Corrientes en un circuito de dos mallas', d: { R1: 100, R2: 220, R3: 150, V1: 9, V2: 5 }, c: ({ R1, R2, R3, V1, V2 }) => { const a = R1 + R3, d = R2 + R3, D = a * d - R3 * R3; return { a, d, D, i1: ((V1 * d - R3 * V2) / D) * 1000, i2: ((a * V2 - R3 * V1) / D) * 1000, i3: ((V1 * d - R3 * V2 + a * V2 - R3 * V1) / D) * 1000 }; }, x: R`
**Datos.** Dos mallas comparten $R_3={{R3}}$ Ω. La primera tiene $V_1={{V1}}$ V y $R_1={{R1}}$ Ω; la segunda, $V_2={{V2}}$ V y $R_2={{R2}}$ Ω. Las dos corrientes bajan juntas por $R_3$.
**Incógnitas.** $I_1$ e $I_2$.

**Análisis.** Kirchhoff en cada malla da un sistema simétrico:
$$ \begin{bmatrix}R_1+R_3&R_3\\R_3&R_2+R_3\end{bmatrix}\begin{bmatrix}I_1\\I_2\end{bmatrix}=\begin{bmatrix}V_1\\V_2\end{bmatrix} $$
**Sustitución.** $\det A={{a}}\times{{d}}-{{R3}}^2={{D}}\ \Omega^2$. No es cero: hay una sola solución.
$$ I_1=\frac{V_1(R_2+R_3)-R_3V_2}{\det A}={{i1:2}}\ \text{mA},\qquad I_2=\frac{(R_1+R_3)V_2-R_3V_1}{\det A}={{i2:2}}\ \text{mA} $$
**Unidades.** V·Ω/Ω² = A, correcto.
**Interpretación.** $I_2$ sale {{i2:2}} mA: un signo negativo significaría que la corriente real va al revés de como la dibujaste, no que el cálculo esté mal. Por $R_3$ pasan {{i3:2}} mA.` },
lab: ['matriz', { a: 1, b: 0.6, c: 0, d: 1, k: 100 }, ['La primera columna es $(1,0)$: el eje $x$ no se mueve. La segunda es $(0{,}6;1)$: el eje $y$ se inclina. Es un corte, y su determinante es 1.', 'Haz que las dos columnas apunten en la misma dirección. ¿En qué se convierte el cuadrado y cuánto vale el determinante?', 'Mueve el avance de 0 a 100 % para ver la transformación como un movimiento y no como un salto.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(-4, 5), b: r.e(-4, 5), c: r.e(-4, 5), d: r.e(-4, 5), x: r.e(1, 6), y: r.e(-5, -1) }), x: R`Calcula $\begin{bmatrix}{{a}}&{{b}}\\{{c}}&{{d}}\end{bmatrix}\begin{bmatrix}{{x}}\\{{y}}\end{bmatrix}$.`, p: [['u', 'Primera componente', ''], ['v', 'Segunda componente', '']], piso: { u: 0.01, v: 0.01 }, s: ({ a, b, c, d, x, y }) => ({ u: a * x + b * y, v: c * x + d * y }), h: ['Cada componente es una fila por el vector.', 'O suma {{x}} veces la primera columna y {{y}} veces la segunda.'], y: R`Primera fila: {{a}}·{{x}} + ({{b}})·({{y}}) = {{u}}. Segunda fila: {{c}}·{{x}} + ({{d}})·({{y}}) = {{v}}.`, m: [[({ a, b, c, d, x, y }) => ({ u: a * x + c * y, v: b * x + d * y }), 'Multiplicaste por columnas en lugar de por filas: usaste la transpuesta.']] },
{ n: 2, g: (r) => ({ k: r.e(1.5, 4, 0.5), t: r.e(20, 70, 5) }), x: 'Una pieza se estira {{k}} veces en $x$ y **luego** se gira {{t}}° en sentido antihorario. ¿A dónde va el punto $(1;1)$?', p: [['x', '$x$', ''], ['y', '$y$', '']], piso: { x: 0.01, y: 0.01 }, s: ({ k, t }) => { const c = Math.cos(t / 57.29578), s = Math.sin(t / 57.29578); return { x: k * c - s, y: k * s + c }; }, h: ['Primero actúa el estiramiento: el punto pasa a ({{k}}; 1).', 'La matriz total es $R\\,S$, con la que actúa primero a la derecha.'], y: R`Tras estirar, el punto es ({{k}}; 1). Al girarlo: $x={{k}}\cos{{t}}^\circ-\sin{{t}}^\circ={{x:3}}$ e $y={{k}}\sin{{t}}^\circ+\cos{{t}}^\circ={{y:3}}$.`, m: [[({ k, t }) => { const c = Math.cos(t / 57.29578), s = Math.sin(t / 57.29578); return { x: k * (c - s), y: s + c }; }, 'Aplicaste primero el giro. El orden cambia el resultado.']] },
{ n: 3, g: (r) => ({ I1: r.e(4, 30, 2), I2: r.e(4, 30, 2), R1: r.e(100, 470, 10), R2: r.e(100, 470, 10), R3: r.e(50, 220, 10) }), x: d => `En un circuito de dos mallas que comparten $R_3=${d.R3}$ Ω, con $R_1=${d.R1}$ Ω y $R_2=${d.R2}$ Ω, las fuentes valen ${f(((d.R1 + d.R3) * d.I1 + d.R3 * d.I2) / 1000, 3)} V y ${f((d.R3 * d.I1 + (d.R2 + d.R3) * d.I2) / 1000, 3)} V. Las dos corrientes atraviesan $R_3$ en el mismo sentido. Halla ambas.`, p: [['I1', '$I_1$', 'mA', 0.02], ['I2', '$I_2$', 'mA', 0.02]], s: ({ I1, I2 }) => ({ I1, I2 }), h: ['Matriz: en la diagonal, la suma de resistencias de cada malla; fuera de ella, la compartida.', 'Usa la inversa 2×2 o Cramer. Trabaja en kΩ y obtendrás mA.'], y: R`Con las resistencias en kΩ, el sistema tiene diagonal $R_1+R_3$ y $R_2+R_3$, y $R_3$ fuera de ella. Su solución es $I_1={{I1}}$ mA e $I_2={{I2}}$ mA. Sustituye en la primera malla para comprobar.`, m: [[({ I1, I2 }) => ({ I1: I1 / 1000, I2: I2 / 1000 }), 'El número es correcto en amperios; se pide en miliamperios.']] },
],
falla: { t: 'un robot que gira alrededor del punto equivocado', x: 'Para mover una pieza se debe girar 90° sobre su propio centro y luego llevarla a la posición $P$. El programa escribe la transformación total así, y la pieza termina en un lugar absurdo.', q: '¿Qué está mal?', cod: true, l: ['T = matriz de llevar a P', 'R = matriz de girar 90°', 'M = R · T', 'puntos_nuevos = M · puntos'], ok: 2, si: 'Con vectores columna actúa primero la matriz de la derecha. $R\\cdot T$ traslada y después gira **alrededor del origen**, lo que arrastra la pieza por un arco. Lo correcto es $M=T\\cdot R$.', no: ['La traslación está bien definida; el problema es cuándo se aplica.', 'El giro por sí solo es correcto.', '', 'Multiplicar la matriz por los puntos en columna es lo correcto.'] },
preg: [
{ q: 'Una matriz tiene determinante −2. ¿Qué le hace a una figura?', o: ['La reduce a la mitad', 'Duplica su área y la refleja', 'Le resta dos a cada coordenada', 'La gira 180° y la reduce'], ok: 1, si: 'El valor absoluto es el factor de área y el signo negativo indica que cambió de mano, como en un espejo.', no: 'El determinante mide área con signo, no desplazamiento. Un giro de 180° tiene determinante +1.' },
{ q: '¿Por qué $(AB)^{-1}=B^{-1}A^{-1}$?', o: ['Porque el producto de matrices es conmutativo', 'Porque la inversa cambia el signo del orden', 'Porque para deshacer dos pasos se deshace primero el último', 'Solo vale para rotaciones'], ok: 2, si: 'Comprueba: $B^{-1}A^{-1}AB=B^{-1}B=I$.', no: 'Vale para toda pareja de matrices invertibles, justamente porque el producto **no** conmuta.' },
{ q: 'Un sistema tiene número de condición $10^6$ y mides los datos con 4 cifras buenas. ¿Qué puedes esperar?', o: ['Una solución con unas 4 cifras buenas', 'Una solución sin cifras confiables, aunque la computadora dé un número', 'Que la computadora avise con un error', 'Que no exista solución'], ok: 1, si: 'El error relativo puede crecer hasta un millón de veces. Hay que cambiar el experimento, no el algoritmo.', no: 'La solución existe y el programa la entrega sin quejarse. El problema es que responde al ruido de tus datos.' },
],
explica: { q: 'Explica qué hace una matriz 2×2 a un dibujo, qué cuentan sus columnas y qué significa que su determinante sea cero.', claves: ['Cada columna dice a dónde va uno de los ejes; lo demás se deforma con ellos.', 'El determinante es el factor por el que cambia el área.', 'Si es cero, el dibujo queda aplastado en una línea y no se puede recuperar.', 'Encadenar dos transformaciones es multiplicarlas, y el orden importa.'] },
uso: R`
- **Robots:** cada articulación es una matriz; la posición de la punta es el producto de todas.
- **Circuitos y estructuras:** nodos, mallas y elementos finitos terminan en $A\mathbf x=\mathbf b$.
- **Ruedas mecanum:** una matriz 4×3 convierte velocidad del robot en velocidad de cada rueda.
- **Cámaras:** una matriz 3×3 lleva de metros a píxeles, y su inversa hace el camino contrario.`,
ref: [['strang', 'Multiplicación, eliminación, inversas y determinantes'], ['chapra', 'Eliminación de Gauss, pivoteo y condición de un sistema']],
};
