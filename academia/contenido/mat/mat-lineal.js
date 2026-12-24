import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Golpea una mesa y sonará siempre con el mismo tono. Empuja un columpio y se moverá en su dirección natural. Todo sistema lineal tiene **direcciones favoritas**: si lo empujas justo por ahí, responde sin torcerse, solo se estira o se encoge.

El álgebra lineal encuentra esas direcciones. Una vez que las usas como ejes, un problema con muchas variables mezcladas se convierte en varios problemas simples e independientes.`,
teoria: R`
## Espacio, base y dimensión
Un conjunto de vectores es **independiente** si ninguno se puede armar con los otros. Una base es un conjunto independiente que alcanza todo el espacio, y su número de vectores es la dimensión. Elegir una buena base es elegir desde dónde mirar el problema.

## Rango y espacio nulo
El **rango** de una matriz es cuántas columnas independientes tiene: cuántas direcciones puede producir. El **espacio nulo** son las entradas que no producen nada.
$$ \text{rango}(A)+\dim N(A)=n $$ # Toda dirección de entrada, o produce salida, o se pierde.
En un robot de siete articulaciones y seis grados de libertad en la mano, el espacio nulo del jacobiano tiene al menos dimensión uno: el codo puede moverse con la mano quieta.

## Autovalores y autovectores
Buscamos las direcciones que $A$ no tuerce:
$$ A\mathbf v=\lambda\mathbf v\;\Rightarrow\;\det(A-\lambda I)=0 $$ # Para que exista v distinto de cero, A − λI debe aplastar el espacio.
En 2×2 queda $\lambda^2-\text{tr}(A)\lambda+\det A=0$. De ahí dos comprobaciones rápidas: los autovalores **suman la traza** y **multiplican el determinante**.
|$\lambda$|factor de estiramiento en esa dirección|según A|
|$\mathbf v$|dirección que se conserva|sin unidad|
Una matriz simétrica (esfuerzos, inercias, rigideces) siempre tiene autovalores reales y autovectores **perpendiculares**. Sus nombres cambian según el tema: esfuerzos principales, ejes principales de inercia, modos de vibración.

## Diagonalizar: desacoplar
Con los autovectores como columnas de $V$, $A=V\Lambda V^{-1}$. En esos ejes la matriz es diagonal y cada variable va por su cuenta. Las potencias se vuelven triviales:
$$ A^k=V\Lambda^kV^{-1} $$ # Los V⁻¹V intermedios se cancelan.
Si $\mathbf x_{k+1}=A\mathbf x_k$, el sistema se apaga solo cuando todos los $|\lambda|<1$. Es la definición de estabilidad en tiempo discreto.

## Valores singulares: la descomposición universal
Toda matriz, aunque no sea cuadrada, hace tres cosas en orden: gira, estira a lo largo de ejes perpendiculares y vuelve a girar.
$$ A=U\Sigma V^{T},\qquad \kappa(A)=\frac{\sigma_{max}}{\sigma_{min}} $$ # Los σ son las raíces de los autovalores de AᵀA. Convierten un círculo en una elipse de semiejes σ.
Si un $\sigma$ es cero, esa dirección se perdió. En el jacobiano de un robot, eso es una singularidad.

## Mínimos cuadrados
Con más medidas que incógnitas no hay solución exacta. Se busca la $\mathbf x$ que deja el residuo más corto, y el más corto es el **perpendicular** al espacio que $A$ puede alcanzar:
$$ A^T(\mathbf b-A\hat{\mathbf x})=0\;\Rightarrow\;A^TA\,\hat{\mathbf x}=A^T\mathbf b $$ # Ecuaciones normales. Es la misma geometría de la distancia de un punto a un plano.
Es la base de calibrar sensores, identificar motores y ajustar cámaras.
!ojo $A^TA$ eleva al cuadrado el número de condición. En cálculos delicados se usa QR o SVD en su lugar.`,
form: [[R`A\mathbf v=\lambda\mathbf v`, 'Autovalores y autovectores'], [R`\lambda^2-\text{tr}(A)\lambda+\det A=0`, 'Autovalores 2×2'], [R`A^TA\hat{\mathbf x}=A^T\mathbf b`, 'Mínimos cuadrados'], [R`\kappa=\sigma_{max}/\sigma_{min}`, 'Número de condición']],
ejemplo: { t: 'La recta que mejor explica cuatro medidas de un resorte', d: { x1: 5, x2: 10, x3: 15, x4: 20, F1: 11.2, F2: 19.6, F3: 31.1, F4: 39.5 }, c: (d) => { const X = [d.x1, d.x2, d.x3, d.x4], F = [d.F1, d.F2, d.F3, d.F4], sx = X.reduce((a, b) => a + b), sy = F.reduce((a, b) => a + b), xx = X.reduce((a, b) => a + b * b, 0), xy = X.reduce((a, b, i) => a + b * F[i], 0), D = 4 * xx - sx * sx, k = (4 * xy - sx * sy) / D, f0 = (sy - k * sx) / 4; return { sx, sy, xx, xy, D, k, f0, e: Math.sqrt(X.reduce((s, x, i) => s + (F[i] - k * x - f0) ** 2, 0) / 2) }; }, x: R`
**Datos.** Deformaciones de {{x1}}, {{x2}}, {{x3}} y {{x4}} mm con fuerzas de {{F1}}, {{F2}}, {{F3}} y {{F4}} N.
**Incógnitas.** Rigidez $k$ y precarga $F_0$ en $F=kx+F_0$.

**Análisis.** Cuatro ecuaciones y dos incógnitas: mínimos cuadrados con $A=[x\ \ 1]$.
$$ \begin{bmatrix}\sum x^2&\sum x\\\sum x&n\end{bmatrix}\begin{bmatrix}k\\F_0\end{bmatrix}=\begin{bmatrix}\sum xF\\\sum F\end{bmatrix} $$
**Sustitución.** $\sum x^2={{xx}}$, $\sum x={{sx}}$, $\sum xF={{xy}}$, $\sum F={{sy:1}}$, con determinante {{D}}.
**Resultado.** $k={{k:3}}$ N/mm y $F_0={{f0:2}}$ N.
**Interpretación.** El residuo típico es de {{e:2}} N: esa es la dispersión de tus medidas. Si el resorte fuera ideal, $F_0$ sería cero; un valor pequeño frente al residuo no demuestra que haya precarga.` },
lab: ['matriz', { a: 1.5, b: 0.5, c: 0.5, d: 1, k: 100 }, ['La matriz es simétrica. Gira el vector de prueba hasta que su imagen quede en la misma línea: encontraste un autovector.', 'Suma 90° al ángulo. ¿También es autovector? En las simétricas siempre lo es.', 'Rompe la simetría con $b=-0{,}5$ y busca de nuevo. Con una rotación pura no hay ninguna dirección real que se conserve.']],
ej: [
{ n: 1, g: (r) => { const p = r.e(2, 9), q = r.e(-4, 1), t = r.e(1, 3); return { a: p + q - t, d: t, b: 1, c: (p + q - t) * t - p * q, p, q }; }, x: R`Halla los autovalores de $\begin{bmatrix}{{a}}&{{b}}\\{{c}}&{{d}}\end{bmatrix}$.`, p: [['mayor', 'El mayor', ''], ['menor', 'El menor', '']], piso: { menor: 0.02 }, s: ({ p, q }) => ({ mayor: p, menor: q }), h: ['Escribe $\\lambda^2-\\text{tr}\\,\\lambda+\\det=0$.', 'Busca dos números que sumen la traza y cuyo producto sea el determinante.'], y: R`La traza es {{a}} + {{d}} y el determinante es {{a}}·{{d}} − {{b}}·({{c}}). La cuadrática da {{mayor}} y {{menor}}.`, m: [[(d) => ({ mayor: Math.max(d.a, d.d) + 0.001 }), 'Los elementos de la diagonal solo son autovalores si la matriz es triangular.']] },
{ n: 2, g: (r) => ({ k: r.e(1, 6, 0.5), a: r.e(1, 3), b: r.e(4, 6), c: r.e(7, 9), e: r.e(-0.6, 0.6, 0.1), g: r.e(-0.6, 0.6, 0.1) }), x: d => `Un motor sin carga cumple $\\omega=k\\,V$ (sin término constante). Con ${d.a}, ${d.b} y ${d.c} V se midieron ${f(d.k * d.a + d.e, 2)}, ${f(d.k * d.b + d.g, 2)} y ${f(d.k * d.c, 2)} rad/s. ¿Cuál es el $k$ de mínimos cuadrados?`, p: [['k', '$k$', 'rad/s/V', 0.01]], s: (d) => ({ k: (d.a * (d.k * d.a + d.e) + d.b * (d.k * d.b + d.g) + d.c * d.k * d.c) / (d.a ** 2 + d.b ** 2 + d.c ** 2) }), h: ['Con una sola columna, $A^TA=\\sum V^2$ y $A^Tb=\\sum V\\omega$.'], y: R`$k=\dfrac{\sum V\omega}{\sum V^2}={{k:3}}$ rad/s/V. Las medidas con más voltaje pesan más, porque ahí el error relativo es menor.` },
{ n: 3, g: (r) => ({ k: r.e(200, 1200, 100), m: r.e(0.5, 3, 0.5) }), x: 'Dos masas iguales de {{m}} kg están unidas entre sí y a dos paredes con tres resortes iguales de {{k}} N/m. La matriz de rigidez es $K=k\\begin{bmatrix}2&-1\\\\-1&2\\end{bmatrix}$. Halla las dos frecuencias naturales.', p: [['f1', 'La menor', 'Hz'], ['f2', 'La mayor', 'Hz']], s: ({ k, m }) => ({ f1: Math.sqrt(k / m) / (2 * Math.PI), f2: Math.sqrt((3 * k) / m) / (2 * Math.PI) }), h: ['$\\omega^2$ son los autovalores de $K/m$.', 'Los autovalores de $\\begin{bmatrix}2&-1\\\\-1&2\\end{bmatrix}$ suman 4 y multiplican 3.'], y: R`Los autovalores son 1 y 3, con direcciones $(1,1)$ (se mueven juntas) y $(1,-1)$ (opuestas). Entonces $f_1=\frac{1}{2\pi}\sqrt{k/m}={{f1:2}}$ Hz y $f_2=\frac{1}{2\pi}\sqrt{3k/m}={{f2:2}}$ Hz.`, m: [[({ k, m }) => ({ f1: Math.sqrt(k / m), f2: Math.sqrt((3 * k) / m) }), 'Eso es ω en rad/s. Divide entre $2\\pi$ para tener Hz.'], [({ k, m }) => ({ f2: (3 * Math.sqrt(k / m)) / (2 * Math.PI) }), 'El autovalor es $\\omega^2$: falta la raíz del 3.']] },
],
falla: { t: 'una calibración que cambia por completo cada vez que se repite', x: 'Para calibrar un sensor de fuerza de tres ejes se aplican 20 cargas, todas en direcciones muy parecidas. La matriz obtenida ajusta esos datos muy bien, pero cambia mucho al repetir el ensayo y falla en otras direcciones.', q: '¿Qué ocurre?', l: ['El sensor es no lineal', 'Hacen falta más de 20 cargas en la misma dirección', 'Las cargas casi no aportan direcciones independientes: el problema está mal condicionado', 'Se debe usar una inversa en vez de mínimos cuadrados'], ok: 2, si: 'Las columnas de $A$ son casi paralelas, así que un $\\sigma$ es casi cero y el ruido se amplifica en esa dirección. Se arregla repartiendo las cargas en los tres ejes, no repitiendo más de lo mismo.', no: ['Si fuera no lineal, tampoco ajustaría bien los datos usados.', 'Repetir la misma dirección no agrega información nueva.', '', 'Con más ecuaciones que incógnitas no hay inversa, y además amplificaría igual el ruido.'] },
preg: [
{ q: 'Los autovalores de una matriz 2×2 son 0,5 y −0,9. ¿Qué hace $A^k\\mathbf x$ cuando $k$ crece?', o: ['Crece sin límite', 'Tiende a cero, alternando de signo en una dirección', 'Se queda girando con tamaño constante', 'Depende de $\\mathbf x$: puede crecer'], ok: 1, si: 'Los dos valores absolutos son menores que 1. El negativo cambia de signo en cada paso, pero también se apaga.', no: 'El tamaño depende de $|\\lambda|^k$. Con $|\\lambda|<1$ en todas las direcciones, cualquier vector se apaga.' },
{ q: '¿Por qué el residuo de mínimos cuadrados es perpendicular a las columnas de $A$?', o: ['Porque las columnas de $A$ siempre son perpendiculares entre sí', 'Porque la suma de los errores debe ser máxima', 'Porque el punto más cercano de un plano a otro punto se halla trazando la perpendicular', 'Es una convención para simplificar cuentas'], ok: 2, si: 'Si el residuo tuviera una parte a lo largo del plano, moverse hacia allí lo acortaría todavía más.', no: 'No hace falta que las columnas sean perpendiculares. Piensa en la distancia más corta de un punto al piso.' },
{ q: 'El jacobiano de un robot tiene valores singulares 0,8; 0,5 y 0. ¿Qué significa el cero?', o: ['Que el robot está apagado', 'Que hay una dirección en la que la punta no puede moverse en esa postura', 'Que los motores están al máximo', 'Que el cálculo falló'], ok: 1, si: 'La elipse de velocidades quedó aplastada en una dirección. Es una singularidad.', no: 'Cada valor singular es el alcance de velocidad en una dirección. Cero significa que esa dirección desapareció.' },
],
explica: { q: 'Explica qué es un autovector sin fórmulas y por qué sirve para estudiar cómo vibra una máquina.', claves: ['Es una dirección que la transformación no tuerce, solo estira o encoge.', 'El autovalor dice cuánto la estira.', 'En una máquina que vibra, cada autovector es una forma de moverse en la que todas las partes van al mismo ritmo.', 'Cualquier vibración es la suma de esas formas, y cada una se puede estudiar por separado.'] },
uso: R`
- **Resistencia de materiales:** los esfuerzos principales son los autovalores del tensor de esfuerzos.
- **Control:** los autovalores de la matriz del sistema dicen si es estable y qué tan rápido responde.
- **Percepción:** ajustar un plano a una nube de puntos es buscar el autovector del menor autovalor.
- **Calibración:** casi toda calibración es un problema de mínimos cuadrados. Mira siempre su número de condición.`,
ref: [['strang', 'Independencia, mínimos cuadrados, autovalores y SVD'], ['kreyszig', 'Problemas de autovalores en ingeniería']],
};
