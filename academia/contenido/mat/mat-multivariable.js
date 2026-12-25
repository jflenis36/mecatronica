const R = String.raw;
export default {
idea: R`
Estás en una montaña con niebla. No ves la cima, pero sientes la inclinación bajo tus pies. Si das un paso al este subes 20 cm; si lo das al norte, bajas 10 cm. Con esos dos números sabes hacia dónde es la subida más empinada.

Esos dos números son las **derivadas parciales**, y juntos forman el **gradiente**: una flecha que siempre apunta cuesta arriba.`,
teoria: R`
## Cambiar una cosa a la vez
Una función de varias variables se estudia moviendo una y dejando quietas las demás:
$$ \frac{\partial f}{\partial x}=\lim_{h\to0}\frac{f(x+h,y)-f(x,y)}{h} $$ # Es una derivada común en la que y se trata como constante.
Para $P=V^2/R$: $\partial P/\partial V=2V/R$ y $\partial P/\partial R=-V^2/R^2$. Cada una dice cuán sensible es la potencia a ese dato.

## Diferencial total
Cuando todas cambian un poco, los efectos se suman:
$$ df=\frac{\partial f}{\partial x}dx+\frac{\partial f}{\partial y}dy $$ # La superficie se reemplaza por su plano tangente.
Es la fórmula que hay detrás de la propagación de incertidumbre y de casi toda linealización.

## Gradiente y derivada direccional
$$ \nabla f=\begin{bmatrix}\partial f/\partial x\\\partial f/\partial y\end{bmatrix},\qquad D_{\hat u}f=\nabla f\cdot\hat{\mathbf u} $$ # Dividiendo df entre la longitud del paso. El producto escalar es máximo cuando u apunta como el gradiente.
De aquí salen tres hechos: el gradiente apunta hacia la **subida más rápida**, su magnitud es esa pendiente y es **perpendicular a las curvas de nivel**, porque sobre ellas $f$ no cambia. Entrenar una red neuronal es caminar en contra del gradiente.

## La cadena en varias variables y el jacobiano
Si $x$ e $y$ dependen del tiempo, $\dot f=\frac{\partial f}{\partial x}\dot x+\frac{\partial f}{\partial y}\dot y$. Cuando hay varias salidas, se apilan los gradientes en una matriz:
$$ \mathbf y=\mathbf f(\mathbf x)\;\Rightarrow\;\dot{\mathbf y}=J\dot{\mathbf x},\qquad J_{ij}=\frac{\partial f_i}{\partial x_j} $$ # Cada fila es el gradiente de una salida.
|$J$|jacobiano: traduce ritmos de entrada en ritmos de salida|salida / entrada|
En un brazo, $\mathbf x$ son los ángulos e $\mathbf y$ la posición de la mano.

## Segunda derivada: la hessiana
$$ H=\begin{bmatrix}f_{xx}&f_{xy}\\f_{xy}&f_{yy}\end{bmatrix},\qquad f(\mathbf x+\mathbf p)\approx f+\nabla f\cdot\mathbf p+\tfrac12\mathbf p^TH\mathbf p $$ # Taylor de segundo orden. Es simétrica porque las derivadas cruzadas coinciden cuando son continuas.
En un punto con $\nabla f=0$, los autovalores de $H$ deciden: los dos positivos, un **valle**; los dos negativos, una **cima**; signos distintos, un **punto de silla**, que sube en una dirección y baja en otra.
!ojo Que $f$ sea mínima al mover $x$ sola y al mover $y$ sola no garantiza un mínimo: puede bajar en diagonal. Por eso se mira la hessiana completa.

## Restricciones: multiplicadores de Lagrange
Si solo puedes moverte sobre una curva $g=0$, en el óptimo no queda ninguna bajada a lo largo de ella. Eso ocurre cuando los dos gradientes son paralelos:
$$ \nabla f=\lambda\nabla g,\qquad g=0 $$ # λ dice cuánto mejoraría f si se aflojara un poco la restricción.`,
form: [[R`df=\frac{\partial f}{\partial x}dx+\frac{\partial f}{\partial y}dy`, 'Diferencial total'], [R`D_{\hat u}f=\nabla f\cdot\hat{\mathbf u}`, 'Derivada direccional'], [R`J_{ij}=\partial f_i/\partial x_j`, 'Jacobiano'], [R`\nabla f=\lambda\nabla g`, 'Óptimo con restricción']],
ejemplo: { t: 'La viga rectangular más rígida que sale de un tronco', d: { D: 200 }, c: ({ D }) => ({ b: D / 2, h: (D * Math.sqrt(3)) / 2, I: ((D / 2) * ((D * Math.sqrt(3)) / 2) ** 3) / 12 / 1e6, q: (D / Math.SQRT2) ** 4 / 12 / 1e6, r: Math.sqrt(3), mej: (((D / 2) * ((D * Math.sqrt(3)) / 2) ** 3) / (D / Math.SQRT2) ** 4 - 1) * 100 }), x: R`
**Datos.** Un tronco de {{D}} mm de diámetro.
**Incógnitas.** Base $b$ y altura $h$ de la viga más rígida que cabe dentro.

**Análisis.** La rigidez va con $I=bh^3/12$. La restricción es que las esquinas toquen el círculo: $b^2+h^2=D^2$.
$$ \nabla(bh^3)=\lambda\nabla(b^2+h^2)\;\Rightarrow\;h^3=2\lambda b,\quad 3bh^2=2\lambda h $$ # Una ecuación por variable.
Al dividir una entre la otra: $\dfrac{h}{3b}=\dfrac bh$, es decir, $h^2=3b^2$ y $h=\sqrt3\,b$.
**Resultado.** Con la restricción, $4b^2=D^2$: $b={{b:0}}$ mm y $h={{h:1}}$ mm.
**Interpretación.** $I={{I:1}}\times10^6$ mm⁴, frente a $ {{q:1}}\times10^6$ mm⁴ de la viga cuadrada del mismo tronco: {{mej:0}} % más rígida. Si buscaras **resistencia** en vez de rigidez, el objetivo sería $bh^2$ y la proporción cambiaría a $\sqrt2$.` },
lab: ['superficie', { f: 'silla', x: 2, y: 0.6, met: 'grad', n: 8 }, ['Pon la superficie en silla y coloca el punto cerca del centro. El gradiente casi se anula, pero no es un mínimo.', 'Cambia al valle y mira cómo la flecha del gradiente cruza las curvas de nivel en ángulo recto.', 'Compara el recorrido con momento y sin él en el valle: ¿cuál zigzaguea más?']],
ej: [
{ n: 1, g: (r) => ({ V: r.e(5, 24), R: r.e(2, 20), u: r.e(0.1, 0.5, 0.1), w: r.e(0.1, 0.5, 0.1) }), x: 'Con $P=V^2/R$, $V={{V}}$ V y $R={{R}}$ Ω. Si $V$ sube {{u}} V y $R$ sube {{w}} Ω, ¿cuánto cambia la potencia según el diferencial total?', p: [['d', '$dP$', 'W', 0.02]], piso: { d: 0.01 }, s: ({ V, R, u, w }) => ({ d: ((2 * V) / R) * u - ((V * V) / (R * R)) * w, a: (2 * V) / R, b: (V * V) / (R * R) }), h: ['$\\partial P/\\partial V=2V/R$ y $\\partial P/\\partial R=-V^2/R^2$.'], y: R`Las derivadas valen {{a:3}} W/V y −{{b:3}} W/Ω. Entonces $dP={{a:3}}\times{{u}}-{{b:3}}\times{{w}}={{d:3}}$ W.`, m: [[({ V, R, u, w }) => ({ d: ((2 * V) / R) * u + ((V * V) / (R * R)) * w }), 'Al subir la resistencia la potencia baja: esa derivada es negativa.']] },
{ n: 2, g: (r) => ({ a: r.e(1, 4), b: r.e(1, 4), x: r.e(1, 3), y: r.e(-3, -1), t: r.e(0, 90, 15) }), x: 'La temperatura de una placa es $T={{a}}x^2+{{b}}y^2$ (°C, cm). En $({{x}};{{y}})$, ¿cuál es la mayor pendiente posible y cuál la pendiente en la dirección a {{t}}° del eje $x$?', p: [['m', 'Máxima', '°C/cm'], ['d', 'En esa dirección', '°C/cm']], piso: { d: 0.03 }, s: ({ a, b, x, y, t }) => { const gx = 2 * a * x, gy = 2 * b * y, q = t / 57.29578; return { m: Math.hypot(gx, gy), d: gx * Math.cos(q) + gy * Math.sin(q), gx, gy }; }, h: ['Calcula el gradiente en ese punto.', 'La pendiente en una dirección es $\\nabla T\\cdot\\hat{\\mathbf u}$ con $\\hat{\\mathbf u}=(\\cos,\\sin)$.'], y: R`$\nabla T=({{gx}};{{gy}})$ °C/cm. Su magnitud es {{m:2}}. En la dirección pedida: $ {{gx}}\cos{{t}}^\circ+({{gy}})\sin{{t}}^\circ={{d:2}}$ °C/cm.` },
{ n: 3, g: (r) => ({ L: r.e(200, 400, 20), M: r.e(150, 300, 10), p: r.e(20, 70, 5), q: r.e(30, 100, 5), w: r.e(0.2, 1.2, 0.1), v: r.e(-1, -0.2, 0.1) }), x: 'La mano de un brazo está en $x=L_1\\cos\\theta_1+L_2\\cos(\\theta_1+\\theta_2)$, con $L_1={{L}}$ y $L_2={{M}}$ mm. Con $\\theta_1={{p}}^\\circ$, $\\theta_2={{q}}^\\circ$, $\\dot\\theta_1={{w}}$ rad/s y $\\dot\\theta_2={{v}}$ rad/s, halla $\\dot x$.', p: [['x', '$\\dot x$', 'mm/s', 0.02]], piso: { x: 0.5 }, s: ({ L, M, p, q, w, v }) => { const a = p / 57.29578, b = (p + q) / 57.29578, j1 = -L * Math.sin(a) - M * Math.sin(b), j2 = -M * Math.sin(b); return { x: j1 * w + j2 * v, j1, j2 }; }, h: ['Halla $\\partial x/\\partial\\theta_1$ y $\\partial x/\\partial\\theta_2$: es una fila del jacobiano.', '$\\theta_1$ aparece en los dos términos.'], y: R`$\partial x/\partial\theta_1=-L_1\sin\theta_1-L_2\sin(\theta_1+\theta_2)={{j1:1}}$ mm y $\partial x/\partial\theta_2={{j2:1}}$ mm. Entonces $\dot x={{j1:1}}\times{{w}}+({{j2:1}})\times({{v}})={{x:1}}$ mm/s.`, m: [[({ L, M, p, q, w, v }) => ({ x: -L * Math.sin(p / 57.29578) * w - M * Math.sin((p + q) / 57.29578) * v }), 'Al girar el hombro también se mueve el segundo eslabón: falta ese término.']] },
],
falla: { t: 'un ajuste de parámetros que se atasca lejos del óptimo', x: 'Un estudiante ajusta $K_p$ y $K_d$ de un control. Mueve $K_p$ hasta el mejor valor, luego $K_d$, y cuando mover cualquiera de los dos por separado empeora, declara que llegó al óptimo. Un compañero mueve los dos a la vez y mejora 30 %.', q: '¿Qué error de razonamiento hubo?', l: ['Debió empezar por $K_d$', 'Que cada parámetro sea óptimo por separado no implica que lo sean juntos: faltó mirar las direcciones diagonales', 'La función no tiene mínimo', 'El ruido de los ensayos lo engañó'], ok: 1, si: 'Los parámetros interactúan: el término $f_{xy}$ de la hessiana no es cero. Con pasos grandes o un valle estrecho en diagonal, mover uno a la vez se atasca. Hay que seguir el gradiente o variar los dos a la vez.', no: ['El orden no cambia el problema de fondo.', '', 'Sí lo tiene: el compañero encontró un valor mejor.', 'Una mejora de 30 % repetible no es ruido.'] },
preg: [
{ q: 'Sobre una curva de nivel de un mapa de alturas, ¿hacia dónde apunta el gradiente?', o: ['A lo largo de la curva', 'Hacia abajo de la montaña', 'Perpendicular a la curva, hacia donde sube', 'Hacia el norte'], ok: 2, si: 'A lo largo de la curva la altura no cambia, así que esa componente es cero. Queda la perpendicular, en el sentido de subida.', no: 'El agua corre en sentido contrario al gradiente. Este siempre señala la subida más rápida.' },
{ q: 'En un punto, $\\nabla f=0$ y los autovalores de la hessiana son 4 y −1. ¿Qué es?', o: ['Un mínimo', 'Un máximo', 'Un punto de silla', 'Falta información'], ok: 2, si: 'Sube en una dirección y baja en la otra.', no: 'Para ser mínimo los dos tendrían que ser positivos.' },
{ q: 'Un jacobiano de 6×7, ¿qué describe?', o: ['Un robot de 7 articulaciones y las 6 velocidades de su mano', 'Un robot de 6 articulaciones en 7 dimensiones', '42 robots distintos', 'Un robot que no puede moverse'], ok: 0, si: 'Las filas son salidas (3 de traslación y 3 de giro) y las columnas, articulaciones. Sobra una: es redundante.', no: 'Fila por columna: salidas por entradas.' },
],
explica: { q: 'Explica qué es el gradiente a alguien que está en una montaña con niebla, y cómo se usa para que una máquina aprenda.', claves: ['Son las inclinaciones en cada dirección, juntadas en una sola flecha.', 'La flecha apunta hacia la subida más rápida y su largo dice qué tan empinada es.', 'Para bajar se camina en sentido contrario, paso a paso.', 'Una máquina hace lo mismo con su error: cambia sus números cuesta abajo.'] },
uso: R`
- **Aprendizaje automático:** el gradiente del error respecto a millones de pesos.
- **Robots:** el jacobiano traduce velocidades de motores en velocidad de la mano.
- **Diseño:** los multiplicadores de Lagrange reparten material con un límite de peso.
- **Medición:** el diferencial total dice qué dato conviene medir mejor.`,
ref: [['stewart', 'Derivadas parciales, gradiente y multiplicadores de Lagrange'], ['nocedal', 'Condiciones de optimalidad de primer y segundo orden']],
};
