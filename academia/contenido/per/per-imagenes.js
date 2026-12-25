import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Una foto es una tabla de números. Donde tú ves una taza, el computador ve 200, 198, 35, 34… Tu cerebro busca **cambios**: donde el brillo salta, hay un borde; donde hay borde cerrado, un objeto.

El procesamiento de imágenes hace ese camino paso a paso: limpiar, encontrar bordes, separar regiones, medir. Sin redes neuronales, sin misterio, y en milisegundos.`,
teoria: R`
## La imagen
$I[y,x]$ (fila, columna) con el origen **arriba a la izquierda**. Gris: 0–255. Color en OpenCV: **BGR**, no RGB.
**HSV** separa el tono de la iluminación: para buscar "lo naranja", mejor que RGB. Ojo: el rojo está partido (0 y 180).

## Convolución
$$ I'(x,y)=\sum_{i,j}K(i,j)\,I(x-i,y-j) $$ # Un núcleo K que se desliza. El mismo cálculo que un filtro FIR, en dos dimensiones.
| Núcleo | Efecto |
|-|-|
| Gaussiano $\sigma$ | suaviza; es **separable**: dos pasadas de $n$ en vez de $n^2$ |
| Sobel | derivada en x o y |
| Laplaciano | segunda derivada: bordes y desenfoque |
La **mediana** no es convolución: quita ruido de sal y pimienta conservando bordes.

## Bordes
$$ G=\sqrt{G_x^2+G_y^2},\qquad\theta=\operatorname{atan2}(G_y,G_x) $$ # Magnitud: qué tan fuerte. Dirección: perpendicular al borde.
**Canny (1986):** suavizar, gradiente, adelgazar al máximo local, y **dos umbrales**: los fuertes entran; los débiles, solo si tocan a uno fuerte.

## Separar objeto de fondo
**Umbral fijo:** si controlas la luz. **Otsu:** elige solo el umbral que mejor separa dos grupos del histograma. **Adaptativo:** compara cada pixel con su vecindario; resiste sombras.

## Morfología
|Erosión|encoge: quita puntos sueltos|
|Dilatación|agranda: tapa huecos|
|Apertura|erosión + dilatación: limpia motas|
|Cierre|al revés: rellena agujeros|

## Medir regiones
Con los momentos $m_{pq}=\sum x^py^q$ del objeto:
$$ \bar x=\frac{m_{10}}{m_{00}},\qquad\theta=\tfrac12\operatorname{atan2}\left(2\mu_{11},\ \mu_{20}-\mu_{02}\right) $$ # Centro y orientación: lo que un robot necesita para agarrar. μ: momentos centrados y normalizados.
**Circularidad** $4\pi A/P^2$: 1 para un círculo, 0,785 para un cuadrado.
**Hough:** cada borde vota por todas las rectas que pasan por él, $\rho=x\cos\theta+y\sin\theta$. Los picos son rectas, aunque estén interrumpidas.

## La receta típica
:::python
import cv2, numpy as np
img = cv2.imread("pieza.png")
g = cv2.GaussianBlur(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY), (5, 5), 0)
_, b = cv2.threshold(g, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
b = cv2.morphologyEx(b, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
cont, _ = cv2.findContours(b, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
for c in cont:
    if cv2.contourArea(c) < 200: continue
    (cx, cy), (w, h), ang = cv2.minAreaRect(c)
:::

## La ley número uno
**La iluminación decide.** Contraluz, luz difusa o lateral bien elegida ahorra semanas de código. Arreglar una mala imagen por programa casi nunca compensa.`,
form: [[R`I'=K*I`, 'Filtrado'], [R`G=\sqrt{G_x^2+G_y^2}`, 'Gradiente'], [R`\bar x=m_{10}/m_{00}`, 'Centro'], [R`4\pi A/P^2`, 'Circularidad']],
ejemplo: { t: 'De nueve pixeles a una pieza medida', d: { a: 40, b: 40, c: 200, mm: 0.12, A: 5200, P: 262, N: 1280, M: 720, k: 9 }, c: ({ a, b, c, mm, A, P, N, M, k }) => { const gx = 4 * (c - a), gm = 1; return { gx, gy: 0, gn: (100 * (c - b)) / 255, Am: A * mm * mm, D: 2 * Math.sqrt(A / Math.PI) * mm, C: (4 * Math.PI * A) / P / P, n2: (N * M * k * k) / 1e6, ns: (N * M * 2 * k) / 1e6, r: (k * k) / (2 * k), pre: mm, sub: mm / 10, x: 418.6 * mm }; }, x: R`
**Un borde vertical.** Vecindad de 3×3 con columnas {{a}}, {{b}}, {{c}}:
$$ G_x=\begin{bmatrix}-1&0&1\\-2&0&2\\-1&0&1\end{bmatrix}\cdot I=4(200-40)={{gx}},\qquad G_y=0 $$
Dirección: atan2(0, 640) = 0°. El gradiente apunta de oscuro a claro, **perpendicular** al borde.
**La pieza.** Tras umbral y limpieza: área {{A}} px, perímetro {{P}} px, escala {{mm}} mm/px.
- Área: {{Am:1}} mm². Diámetro equivalente: {{D:2}} mm.
- Circularidad: $4\pi A/P^2={{C:2}}$: redonda (un cuadrado daría 0,785).
- Centro en 418,6 px → {{x:2}} mm. El promedio de miles de pixeles da **décimas de pixel**: unos {{sub:3}} mm.
**Costo.** Un gaussiano de {{k}}×{{k}} en HD: {{n2:0}} millones de productos. Separado en dos pasadas: {{ns:0}} millones, {{r:1}} veces menos.
**Interpretación.** De la imagen salen cuatro números: dónde, cuánto, qué ángulo, qué forma. Eso es todo lo que el robot necesita.` },
lab: ['imagen', { v: 'ori', r: 0.06, sp: 0, il: 0.15, s: 1, med: false, ba: 0.06, al: 0.15, uo: true, u: 0.5 }, ['Pasa por todas las vistas: original, suave, gradiente, Canny, umbral.', 'Agrega sal y pimienta: ¿ayuda más el gaussiano o la mediana?', 'Sube la iluminación desigual hasta que Otsu falle.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(0, 255), b: r.e(0, 255), c: r.e(0, 255), d: r.e(0, 255) }), x: 'Una vecindad de 3×3 tiene las filas [{{a}}, {{a}}, {{b}}], [{{a}}, {{a}}, {{b}}], [{{c}}, {{c}}, {{d}}]. Con Sobel (derecha menos izquierda, abajo menos arriba), ¿$G_x$, $G_y$ y magnitud?', p: [['x', '$G_x$', '', 0.002], ['y', '$G_y$', '', 0.002], ['G', 'Magnitud', '']], piso: { x: 0.5, y: 0.5 }, s: ({ a, b, c, d }) => { const x = b + 2 * b + d - (a + 2 * a + c), y = c + 2 * c + d - (a + 2 * a + b); return { x, y, G: Math.hypot(x, y) }; }, h: ['Pesos 1, 2, 1 en cada lado.'], y: R`{{x}}, {{y}}; {{G:1}}.`, m: [[({ a, b, c, d }) => ({ x: b + b + d - a - a - c }), 'La fila del medio pesa 2.']] },
{ n: 2, g: (r) => ({ d: r.e(20, 80, 2), s: r.e(5, 30) / 100, e: r.e(0, 3) }), x: d => `Un cuadrado de ${d.d} pixeles de lado se mide con escala ${f(d.s)} mm/px. ¿Área en mm²? ¿Circularidad ideal? Si se erosiona ${d.e} veces con un núcleo de 3×3, ¿qué lado queda, en pixeles?`, p: [['A', 'Área', 'mm²'], ['C', 'Circularidad', ''], ['L', 'Lado', 'px', 0.001]], s: ({ d, s, e }) => ({ A: d * d * s * s, C: Math.PI / 4, L: d - 2 * e }), h: ['La escala va al cuadrado.', '$4\\pi L^2/(4L)^2$.', 'Cada erosión quita un pixel por lado.'], y: R`{{A:2}} mm²; {{C:3}}; {{L}} px.`, m: [[({ d, s }) => ({ A: d * d * s }), 'El área se escala con el cuadrado.']] },
{ n: 3, g: (r) => ({ a: r.e(20, 90), b: r.e(130, 240), p: r.e(10, 60, 5), x: r.e(0, 30), y: r.e(0, 30), t: r.e(0, 90, 15) }), x: d => `a) Un histograma tiene dos picos limpios: fondo en ${d.a} y objeto en ${d.b}, este con el ${d.p} % de los pixeles. ¿Cuál es el brillo medio y qué varianza entre clases logra un umbral entre los dos? b) En Hough, ¿qué ρ da el punto (${d.x}, ${d.y}) para θ = ${d.t}°?`, p: [['m', 'Media', ''], ['v', 'Varianza entre clases', ''], ['r', '$\\rho$', 'px']], piso: { r: 0.05 }, s: ({ a, b, p, x, y, t }) => { const w = p / 100, D = (t * Math.PI) / 180; return { m: a * (1 - w) + b * w, v: w * (1 - w) * (b - a) ** 2, r: x * Math.cos(D) + y * Math.sin(D) }; }, h: ['$\\omega_0\\omega_1(\\mu_1-\\mu_0)^2$.', '$\\rho=x\\cos\\theta+y\\sin\\theta$.'], y: R`{{m:1}}; {{v:0}}; {{r:2}} px.`, m: [[({ a, b }) => ({ m: (a + b) / 2 }), 'Pondera por la cantidad de pixeles de cada grupo.']] },
],
falla: { t: 'un detector que falla cada tarde', x: 'Un sistema con umbral fijo de 120 cuenta tornillos perfectamente por la mañana. Desde las 4 p. m. cuenta la mitad. Entra sol por una ventana.', q: '¿Cuál es la mejor corrección?', l: ['Cambiar el umbral a las 4', 'Controlar la luz: cubrir y poner iluminación propia; además, umbral adaptativo', 'Una red neuronal', 'Más megapixeles'], ok: 1, si: 'Primero la física, después el código. La luz propia, fuerte y difusa, hace irrelevante el sol.', no: ['¿Y si está nublado?', '', 'Aprendería también la mala imagen; caro e innecesario.', 'No es resolución.'] },
preg: [
{ q: 'La mediana es mejor que el gaussiano contra…', o: ['ruido uniforme suave', 'pixeles muertos aislados (sal y pimienta)', 'sombras', 'desenfoque'], ok: 1, si: 'Descarta el valor extremo en vez de repartirlo.', no: '¿Qué hace el promedio con un 255 suelto?' },
{ q: 'Canny usa dos umbrales para…', o: ['ir más rápido', 'conservar bordes débiles solo si están conectados a fuertes', 'detectar colores', 'medir áreas'], ok: 1, si: 'Histéresis: bordes continuos sin ruido.', no: '¿Qué pasa con un solo umbral alto? ¿Y bajo?' },
{ q: 'Buscar un objeto naranja bajo luz variable es más fácil en…', o: ['BGR', 'HSV', 'gris', 'binario'], ok: 1, si: 'El tono cambia poco con la intensidad.', no: '¿Qué canal cambia si bajas la luz?' },
],
explica: { q: 'Explica cómo pasa un computador de una tabla de números a "hay una tuerca aquí, girada 30°".', claves: ['Suaviza para quitar ruido.', 'Busca dónde el brillo cambia de golpe.', 'Separa el objeto del fondo.', 'Con los pixeles del objeto calcula centro, tamaño y ángulo.'] },
uso: R`
- **Inspección de calidad.**
- **Guiado de robots.**
- **Conteo y lectura de códigos.**
- **Seguimiento de línea** con cámara.`,
ref: [['gonzalez', 'Filtrado espacial, bordes y segmentación'], ['opencv', 'Umbral, contornos y morfología'], ['szeliski', 'Procesamiento de imágenes']],
};
