import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Para dibujar un mapa necesitas saber dónde estás. Para saber dónde estás necesitas un mapa. ¿Por dónde se empieza? Los exploradores antiguos hacían ambas cosas: dibujaban la costa, calculaban su posición con ella, y el dibujo se torcía poco a poco… hasta que **volvían a ver un puerto conocido** y todo el mapa se enderezaba de golpe.

Ese instante se llama cierre de lazo, y es el corazón del SLAM.`,
teoria: R`
## El problema
Estimar a la vez trayectoria y mapa: $p(\mathbf x_{0:k},\,\mathbf m\mid\mathbf z_{1:k},\mathbf u_{1:k})$.
Por qué se puede: aunque la posición absoluta sea dudosa, las **relaciones** entre puntos vistos a la vez son buenas. Los errores están correlacionados, y esa correlación es oro.

## Primera solución: EKF-SLAM
El estado contiene robot y balizas: $[x,y,\theta,m_{1x},m_{1y},\dots]$. Al volver a ver **una**, se corrigen **todas**.
Costo: $P$ es llena, $O(n^2)$ por paso. Con cientos de puntos, inviable. Además es inconsistente a la larga por linealizar una sola vez.

## Solución moderna: grafos
Nodos: poses del robot. Aristas: medidas relativas (odometría entre poses seguidas, cierres entre poses lejanas). Se busca la disposición que menos contradiga a todas:
$$ \min_{\mathbf x}\sum_{ij}\mathbf e_{ij}^T\,\Omega_{ij}\,\mathbf e_{ij} $$ # e_ij: diferencia entre lo medido y lo que dicen las poses. Ω: información (1/σ²). Mínimos cuadrados, resorte por resorte.
Imagina **resortes** entre las poses: rígidos donde la medida es buena. Se suelta y el conjunto se acomoda.
Gauss–Newton: $H\,\Delta\mathbf x=-\mathbf b$, con $H=\sum J^T\Omega J$ **dispersa**: por eso miles de poses se resuelven en milisegundos.
**Fijar una pose**: si no, todo el mapa puede moverse como un bloque y $H$ no tiene inversa.

## Cierre de lazo
1. **Reconocer** el lugar: bolsa de palabras visuales, emparejar submapas.
2. **Verificar** la geometría con RANSAC o ICP.
3. Agregar la arista y optimizar.
Error de deriva típico antes de cerrar: 1 % del recorrido. Después: centímetros.
!ojo Un cierre **falso** es mucho peor que uno perdido: dobla el mapa entero. Se usan costos robustos (Huber) que limitan la voz de una medida disparatada.
$$ \rho(e)=\begin{cases}\tfrac12e^2&\lvert e\rvert\le\delta\\\delta\lvert e\rvert-\tfrac12\delta^2&\text{si no}\end{cases} $$

## Frente y fondo
|**Frontal**|convierte sensores en aristas: emparejar barridos, seguir puntos|
|**Trasero**|optimiza el grafo|
|**Ventana deslizante**|solo las últimas poses en tiempo real; el resto, en otro hilo|

## Sistemas que puedes usar
¦slam_toolbox¦ y Cartographer (LiDAR 2D), ORB-SLAM3 (cámara), LIO-SAM (LiDAR + IMU), RTAB-Map (profundidad). Bibliotecas: GTSAM, g2o, Ceres.

## Consejos para mapear bien
Despacio, girando poco, cerrando lazos pronto, pasando dos veces por el mismo sitio y sin gente. Guarda los datos crudos para repetir sin caminar otra vez.`,
form: [[R`\min\sum e^T\Omega e`, 'Optimización del grafo'], [R`H\,\Delta x=-b`, 'Paso de Gauss–Newton'], [R`\Omega=\Sigma^{-1}`, 'Información'], [R`e_{ij}=z_{ij}-(x_j\ominus x_i)`, 'Error de una arista']],
ejemplo: { t: 'Un grafo que se resuelve con lápiz', d: { u1: 5.2, u2: 5.3, u3: -10.0, s: 0.2, sc: 0.05 }, c: ({ u1, u2, u3, s, sc }) => { const a = 1 / s / s, c = 1 / sc / sc; const sol = (cl) => { const H = [[2 * a, -a, 0], [-a, 2 * a, -a], [0, -a, a + cl]], b = [a * u1 - a * u2, a * u2 - a * u3, a * u3], M = H.map((f, i) => [...f, b[i]]); for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const k = M[j][i] / M[i][i]; for (let q = i; q < 4; q++) M[j][q] -= k * M[i][q]; } const x = [0, 0, 0]; for (let i = 2; i >= 0; i--) x[i] = (M[i][3] - [0, 1, 2].reduce((t, q) => t + (q > i ? M[i][q] * x[q] : 0), 0)) / M[i][i]; return x; }, x = sol(c), e = u1 + u2 + u3, w = sol(0); return { o1: u1, o2: u1 + u2, o3: e, x1: x[0], x2: x[1], x3: x[2], a, c, e1: x[0] - u1, e2: x[1] - x[0] - u2, e3: x[2] - x[1] - u3, k: 100 * (1 - x[2] / e), sa: s * Math.sqrt(3), w3: w[2], ant: (0.5 * a * 0) + 0.5 * c * e * e, des: 0.5 * a * ((x[0] - u1) ** 2 + (x[1] - x[0] - u2) ** 2 + (x[2] - x[1] - u3) ** 2) + 0.5 * c * x[2] ** 2 }; }, x: R`
**Situación.** Un robot en una recta sale de la pose 0, avanza {{u1}}, luego {{u2}}, y vuelve {{u3}} m. Odometría: ±{{s}} m por tramo. Al final **reconoce el punto de partida**: está a 0 m de él, ±{{sc}} m.
**Solo odometría:** poses 0; {{o1:2}}; {{o2:2}}; {{o3:2}}. El final debería ser 0 y sobra medio metro.
**El grafo.** Tres aristas de odometría con peso $1/0{,}2^2={{a:0}}$ y un cierre con peso {{c:0}}. Ecuaciones (derivar e igualar a cero):
$$ \begin{bmatrix}2a&-a&0\\-a&2a&-a\\0&-a&a+c\end{bmatrix}\begin{bmatrix}x_1\\x_2\\x_3\end{bmatrix}=\begin{bmatrix}a(u_1-u_2)\\a(u_2-u_3)\\a\,u_3\end{bmatrix} $$
**Solución:** $x_1={{x1:3}}$, $x_2={{x2:3}}$, $x_3={{x3:3}}$ m.
**¿Qué hizo?** Corrigió cada tramo {{e1:3}}, {{e2:3}} y {{e3:3}} m: **repartió el error por igual** entre los tres, porque los tres eran igual de dudosos. El cierre absorbió casi nada: era 16 veces más confiable.
**El costo** bajó de {{ant:0}} a {{des:1}}.
**Interpretación.** Las poses 1 y 2, que nadie volvió a visitar, también mejoraron. El cierre viajó hacia atrás por los resortes.` },
lab: ['slam', { a: 1.8, sr: 8, sb: 3, so: 12, se: 5, co: true }, ['Observa las elipses justo antes y después del cierre de lazo.', 'Quita las correlaciones (co): ¿qué deja de corregirse?', 'Aumenta el sesgo del giroscopio y mira la forma del error.']],
ej: [
{ n: 1, g: (r) => ({ D: r.e(50, 500, 25), p: r.e(5, 30, 5) / 10, n: r.e(20, 200, 20) }), x: d => `Un robot recorre un lazo de ${d.D} m con deriva de ${f(d.p, 1)} %. ¿Cuánto falta para cerrar? Si el cierre reparte ese error por igual entre ${d.n} aristas, ¿cuántos cm corrige cada una?`, p: [['e', 'Error', 'm'], ['c', 'Por arista', 'cm']], s: ({ D, p, n }) => ({ e: (D * p) / 100, c: (D * p) / n }), h: ['Porcentaje del recorrido.'], y: R`{{e:2}} m; {{c:2}} cm.`, m: [[({ D, p }) => ({ e: D * p }), 'Es un porcentaje: divide entre 100.']] },
{ n: 2, g: (r) => ({ u: r.e(20, 80) / 10, v: r.e(1, 9) / 10, s: r.e(1, 5) / 10, t: r.e(1, 5) / 10 }), x: d => `Entre dos poses hay dos medidas: la odometría dice ${f(d.u, 1)} ± ${f(d.s, 1)} m y un emparejamiento láser, ${f(d.u + d.v, 1)} ± ${f(d.t, 1)} m. ¿Qué distancia minimiza el costo? ¿Cuánto vale el costo mínimo $\\tfrac12\\sum e^2/\\sigma^2$?`, p: [['x', 'Distancia', 'm', 0.005], ['c', 'Costo', '']], s: ({ u, v, s, t }) => { const a = 1 / s / s, b = 1 / t / t, x = u + (b * v) / (a + b); return { x, c: 0.5 * ((a * b) / (a + b)) * v * v }; }, h: ['Promedio pesado por $1/\\sigma^2$.'], y: R`{{x:3}} m; costo {{c:3}}.`, m: [[({ u, v }) => ({ x: u + v / 2 }), 'Solo si las dos fueran igual de confiables.']] },
{ n: 3, g: (r) => ({ a: r.e(20, 60) / 10, b: r.e(20, 60) / 10, e: r.de([-6, -5, -4, 4, 5, 6, 8]) / 10, s: r.e(1, 4) / 10, c: r.e(5, 20, 5) / 100, d: r.e(2, 10) / 10, k: r.e(15, 60, 5) / 10 }), x: d => `a) Un robot en una recta avanza ${f(d.a, 1)}, avanza ${f(d.b, 1)} y vuelve ${f(-(d.a + d.b - d.e), 1)} m (±${f(d.s, 1)} cada tramo). Reconoce la salida con ±${f(d.c, 2)} m. ¿Dónde queda la última pose tras optimizar? ¿Cuánto se corrige cada tramo? b) Con Huber de δ = ${f(d.d, 1)}, ¿cuánto cuesta un residuo de ${f(d.k, 1)}?`, p: [['x', 'Última pose', 'm'], ['q', 'Corrección por tramo', 'm'], ['h1', 'Costo de Huber', '']], piso: { x: 0.002, q: 0.002 }, s: ({ e, s, c, d, k }) => { const V = 3 * s * s, K = V / (V + c * c); return { x: e * (1 - K), q: (-e * K) / 3, h1: k <= d ? 0.5 * k * k : d * k - 0.5 * d * d }; }, h: ['Los tres tramos equivalen a uno con varianza $3\\sigma^2$.', 'Luego se combina con el cierre y se reparte.'], y: R`{{x:4}} m; {{q:4}} m por tramo; costo {{h1:3}}.`, m: [[({ e }) => ({ q: -e / 3 }), 'El cierre también tiene incertidumbre: se queda con una parte.'], [({ k }) => ({ h1: 0.5 * k * k }), 'Pasado δ, el costo crece en línea recta.']] },
],
falla: { t: 'un mapa que de pronto se dobla sobre sí mismo', x: 'Un mapeo de oficinas va perfecto. Al pasar por el tercer piso, el mapa entero se pliega: el sistema creyó haber vuelto al segundo.', q: '¿Qué ocurrió y cómo se evita?', l: ['Falló el láser', 'Un cierre de lazo falso entre pisos idénticos: verificación más estricta y costo robusto', 'Pocas poses', 'Batería baja'], ok: 1, si: 'Un barómetro o un marcador por piso lo resuelve de raíz.', no: ['Los datos eran buenos.', '', 'No dobla el mapa.', 'No.'] },
preg: [
{ q: 'Al ver de nuevo una baliza antigua, en EKF-SLAM…', o: ['solo mejora esa', 'mejoran robot y todas las balizas correlacionadas', 'nada cambia', 'se borra'], ok: 1, si: 'Es lo que viaja por fuera de la diagonal.', no: '¿Para qué sirven las correlaciones?' },
{ q: 'En un grafo de poses hay que fijar una porque…', o: ['es costumbre', 'solo hay medidas relativas: todo podría trasladarse sin cambiar el costo', 'ahorra memoria', 'evita ruido'], ok: 1, si: 'Sin eso H es singular.', no: '¿Cambia algún error si mueves todo el mapa un metro?' },
{ q: 'Es peor…', o: ['perder un cierre de lazo', 'aceptar uno falso', 'ambos igual', 'ninguno'], ok: 1, si: 'El primero deja deriva; el segundo destruye el mapa.', no: '¿Qué hace un resorte rígido entre dos lugares distintos?' },
],
explica: { q: 'Explica con los exploradores y el puerto conocido qué es el cierre de lazo.', claves: ['Al avanzar, los errores se acumulan y el mapa se tuerce.', 'Al reconocer un lugar ya visto, se sabe cuánto sobra o falta.', 'Ese error se reparte por todo el camino.', 'Reconocer mal un lugar arruina el mapa entero.'] },
uso: R`
- **Aspiradoras que mapean la casa.**
- **Minas y túneles** sin GPS.
- **Realidad aumentada.**
- **Drones de inspección.**`,
ref: [['thrun', 'SLAM con EKF y con grafos'], ['barfoot', 'Estimación por lotes y poses'], ['siegwart', 'Mapeo y SLAM']],
};
