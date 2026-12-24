import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
En una foto, los rieles del tren se juntan en el horizonte. En la realidad no se tocan jamás. Una cámara **pierde la profundidad**: un gigante lejano y un enano cercano ocupan los mismos pixeles.

Pero esa pérdida sigue una regla exacta, geometría pura. Conociendo la regla, un robot usa un pixel para saber **en qué dirección** está el objeto, y con un dato más, exactamente dónde.`,
teoria: R`
## El modelo de agujero
Un punto $(X,Y,Z)$ en ejes de cámara ($Z$ hacia adelante, $Y$ hacia abajo) cae en
$$ u=f_x\frac XZ+c_x,\qquad v=f_y\frac YZ+c_y $$ # f en pixeles = f(mm)/tamaño de pixel. (c_x, c_y): centro óptico, cerca del centro de la imagen.
$$ s\begin{bmatrix}u\\v\\1\end{bmatrix}=\underbrace{\begin{bmatrix}f_x&0&c_x\\0&f_y&c_y\\0&0&1\end{bmatrix}}_{K}\,[R\ \ \mathbf t]\begin{bmatrix}X_w\\Y_w\\Z_w\\1\end{bmatrix} $$ # K: intrínsecos, de la cámara. [R t]: extrínsecos, dónde está. s = Z: la profundidad perdida.
Campo de visión: $\text{FOV}=2\arctan\dfrac{W}{2f}$.

## Al revés: un pixel es un rayo
$$ \mathbf d=K^{-1}[u,v,1]^T $$ # Todos los puntos λd dan el mismo pixel. Falta un dato: tamaño conocido, un plano, otra cámara.
**Si el objeto está sobre una mesa conocida,** se corta el rayo con el plano y se tiene la posición exacta. Es el truco más usado en celdas robóticas.

## Homografía
Entre dos vistas de un **plano** hay una matriz 3×3:
$$ s\,\mathbf x'=H\,\mathbf x $$ # 8 incógnitas: 4 puntos bastan (2 ecuaciones por punto). Endereza una foto tomada de lado.
Para puntos con $Z_w=0$: $H=K[\mathbf r_1\ \mathbf r_2\ \mathbf t]$.

## Distorsión
Las lentes doblan las rectas:
$$ x_d=x\,(1+k_1r^2+k_2r^4) $$ # x = X/Z. k₁ < 0: barril (gran angular). k₁ > 0: cojín.
Se corrige **antes** de cualquier geometría.

## Calibración de Zhang (2000)
1. Fotografía un tablero de ajedrez en 15–20 posturas, inclinadas y por toda la imagen.
2. Cada foto da una homografía, y cada homografía dos ecuaciones sobre $K$.
3. Refina todo (K, distorsión, posturas) minimizando el **error de reproyección**:
$$ \sum\lVert\mathbf u_{med}-\mathbf u(K,k,R,\mathbf t)\rVert^2 $$ # Bueno: < 0,3 px. Aceptable: < 0,5. Más de 1: algo está mal.
:::python
ok, K, dist, rv, tv = cv2.calibrateCamera(obj, img, (1280, 720), None, None)
:::
Desactiva el autofoco: al cambiar el foco cambia $f$.

## PnP: ¿dónde estoy?
Con 4 o más puntos conocidos del objeto y sus pixeles se obtienen $R,\mathbf t$ (¦solvePnP¦). Así funcionan los marcadores ArUco y AprilTag.
**Precisión de distancia** con un objeto de tamaño $S$ que ocupa $s$ pixeles:
$$ Z=\frac{fS}{s},\qquad\frac{\delta Z}{Z}=\frac{\delta s}{s} $$ # El error crece con Z². De lado, en cambio, es excelente: Zδu/f.`,
form: [[R`u=f_xX/Z+c_x`, 'Proyección'], [R`d=K^{-1}[u,v,1]^T`, 'Rayo de un pixel'], [R`sx'=Hx`, 'Homografía'], [R`Z=fS/s`, 'Distancia por tamaño']],
ejemplo: { t: 'Del pixel a la mesa', d: { f: 800, cx: 640, cy: 360, h: 0.7, th: 30, u: 840, v: 460, S: 0.05, s: 53 }, c: ({ f, cx, cy, h, th, u, v, S, s }) => { const D = Math.PI / 180, x = (u - cx) / f, y = (v - cy) / f, b = (90 - th) * D, dz = -Math.sin(b) - y * Math.cos(b), dy = Math.cos(b) - y * Math.sin(b), k = h / -dz, Z = (f * S) / s; return { x, y, dz: -dz, dy, k, X: k * x, Y: k * dy, Z, e: (100 * Z) / s, l: (Z / f) * 1000, fov: (2 * Math.atan(cx / f)) / D, b: 90 - th, sb: Math.sin(b), cb: Math.cos(b) }; }, x: R`
**Datos.** Cámara con $f={{f}}$ px, centro ({{cx}}, {{cy}}), a {{h}} m sobre la mesa, inclinada {{th}}° respecto a la vertical (mira {{b}}° hacia abajo desde la horizontal). La pieza aparece en ({{u}}, {{v}}).
**Campo de visión:** {{fov:0}}°.
**El rayo en ejes de cámara:**
$$ \mathbf d=\left(\tfrac{840-640}{800},\ \tfrac{460-360}{800},\ 1\right)=({{x:3}},\ {{y:3}},\ 1) $$
**Al mundo** ($y$ hacia adelante, $z$ arriba). El eje óptico apunta a $(0,\ {{cb:3}},\ -{{sb:3}})$ y el eje $v$ de la imagen a $(0,\ -{{sb:3}},\ -{{cb:3}})$:
$$ \mathbf d_w=({{x:3}},\ {{dy:3}},\ -{{dz:3}}) $$
**Cortar con la mesa.** Hay que bajar {{h}} m: $\lambda=0{,}7/{{dz:3}}={{k:3}}$.
$$ (X,Y)=({{X:3}},\ {{Y:3}})\ \text{m desde el punto bajo la cámara} $$
**Sin saber de la mesa.** Si la pieza mide {{S}} m y ocupa {{s}} px: $Z=800\times0{,}05/53={{Z:3}}$ m. Un pixel de error en el tamaño son {{e:1}} cm; un pixel de lado, {{l:1}} mm. **La profundidad es, por mucho, lo peor medido.**
**Interpretación.** El plano conocido convirtió una cámara barata en un sensor de posición milimétrico. Busca siempre qué sabes de antemano de la escena.` },
lab: ['camara', { f: 600, Z: 0.5, a: 25, b: 15, X: 0, k1: 0, cub: true, rec: false }, ['Duplica f y duplica Z: ¿qué cambia y qué no?', 'Pon k1 = −0,3: ¿qué les pasa a las rectas?', 'Activa la corrección y mira el error que queda.']],
ej: [
{ n: 1, g: (r) => ({ f: r.e(400, 1400, 50), X: r.e(-50, 50, 5), Y: r.e(-30, 30, 5), Z: r.e(50, 300, 10) }), x: 'Cámara con $f={{f}}$ px y centro (640, 360). ¿En qué pixel cae el punto ({{X}}, {{Y}}, {{Z}}) cm?', p: [['u', '$u$', 'px'], ['v', '$v$', 'px']], piso: { u: 1, v: 1 }, s: ({ f, X, Y, Z }) => ({ u: 640 + (f * X) / Z, v: 360 + (f * Y) / Z }), h: ['$u=fX/Z+c_x$.'], y: R`({{u:1}}, {{v:1}}).`, m: [[({ f, X, Y, Z }) => ({ u: (f * X) / Z, v: (f * Y) / Z }), 'Falta sumar el centro óptico.']] },
{ n: 2, g: (r) => ({ f: r.e(400, 1400, 50), u: r.e(100, 1200, 20), v: r.e(50, 700, 10), h: r.e(40, 200, 5) }), x: 'Una cámara mira recto hacia abajo desde {{h}} cm, con $f={{f}}$ px y centro (640, 360). Un objeto plano en el suelo aparece en ({{u}}, {{v}}). ¿A qué distancia horizontal está del pie de la cámara? ¿Cuántos mm mide un pixel en el suelo?', p: [['x', '$X$', 'cm'], ['y', '$Y$', 'cm'], ['m', 'Pixel', 'mm']], piso: { x: 0.1, y: 0.1 }, s: ({ f, u, v, h }) => ({ x: (h * (u - 640)) / f, y: (h * (v - 360)) / f, m: (10 * h) / f }), h: ['$X=Z(u-c_x)/f$.'], y: R`({{x:1}}, {{y:1}}) cm; {{m:2}} mm por pixel.`, m: [[({ f, u, v, h }) => ({ x: (h * u) / f, y: (h * v) / f }), 'Resta el centro óptico.']] },
{ n: 3, g: (r) => ({ f: r.e(500, 1200, 50), k: r.e(-30, 30, 2) / 100, x: r.e(20, 60, 2) / 100, S: r.e(5, 30), s: r.e(20, 200, 5) }), x: d => `Con $f=${d.f}$ px: a) un punto a $X/Z=${f(d.x, 2)}$ (sobre el eje $x$) y $k_1=${f(d.k, 2)}$, ¿cuántos pixeles se desplaza por la distorsión? b) Un marcador de ${d.S} cm ocupa ${d.s} px: ¿a qué distancia está? c) ¿Cuánto cambia esa distancia si el tamaño se mide con 1 px de error?`, p: [['a', 'Desplazamiento', 'px'], ['Z', 'Distancia', 'm'], ['e', 'Error', 'cm']], piso: { a: 0.1 }, s: ({ f: F, k, x, S, s }) => ({ a: F * k * x ** 3, Z: (F * S) / 100 / s, e: (F * S) / s / s }), h: ['$f\\,k_1x^3$.', '$Z=fS/s$; $\\delta Z=Z/s$.'], y: R`{{a:1}} px; {{Z:2}} m; {{e:2}} cm.`, m: [[({ f: F, k, x }) => ({ a: F * k * x * x }), 'El desplazamiento es $x\\cdot k_1r^2$: va con el cubo.']] },
],
falla: { t: 'un robot que acierta en el centro y falla en las esquinas', x: 'Un robot toma piezas guiado por cámara con una escala fija de mm por pixel. En el centro acierta a 0,5 mm; en las esquinas falla 6 mm, siempre hacia afuera.', q: '¿Qué no se corrigió?', l: ['La velocidad del robot', 'La distorsión de la lente (y la perspectiva, si la cámara no es perpendicular)', 'El brillo', 'El peso de la pieza'], ok: 1, si: 'Un error radial, simétrico y creciente es la firma de la lente. Calibrar, corregir y usar una homografía en vez de una escala.', no: ['No depende del lugar en la imagen.', '', 'No desplaza el objeto.', 'No.'] },
preg: [
{ q: 'Un pixel, por sí solo, define…', o: ['un punto', 'un rayo', 'un plano', 'un tamaño'], ok: 1, si: 'Falta la profundidad.', no: '¿Cuántos puntos del mundo caen en él?' },
{ q: 'Para hallar una homografía hacen falta al menos…', o: ['2 puntos', '3', '4, sin tres alineados', '8'], ok: 2, si: '8 incógnitas, 2 ecuaciones por punto.', no: '¿Cuántas ecuaciones da cada punto?' },
{ q: 'Si el autofoco actúa después de calibrar…', o: ['no importa', 'cambia f y la calibración deja de valer', 'mejora', 'solo cambia el brillo'], ok: 1, si: 'Foco fijo siempre.', no: '¿Qué parámetro de K depende del foco?' },
],
explica: { q: 'Explica por qué una sola foto no dice a qué distancia está algo, y qué dato extra lo resuelve.', claves: ['Un objeto chico cerca y uno grande lejos se ven iguales.', 'El pixel solo dice la dirección.', 'Si sé el tamaño, puedo calcular la distancia.', 'O si sé que está sobre una mesa, corto la dirección con ella.'] },
uso: R`
- **Pick and place con cámara fija.**
- **Marcadores ArUco** para localizar robots.
- **Realidad aumentada.**
- **Fotogrametría:** del dron al mapa.`,
ref: [['hartley', 'Modelo de cámara y homografías'], ['zhang', 'Calibración con un patrón plano'], ['opencv', 'Calibración y solvePnP']],
};
