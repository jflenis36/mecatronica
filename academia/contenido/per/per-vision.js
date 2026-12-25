import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Reconoces la torre Eiffel de lejos, de cerca, de noche o de lado. No comparas pixel por pixel: te fijas en **detalles que sobreviven** al cambio: una esquina, un remate, un cruce de vigas.

La visión artificial clásica buscó esos detalles a mano. La moderna deja que una red los descubra con ejemplos. Un robot usa las dos, según el problema.`,
teoria: R`
## Puntos que se reconocen
Un buen punto cambia si te mueves en **cualquier** dirección: una esquina, no una pared ni un borde. Harris mide eso con
$$ M=\sum\begin{bmatrix}I_x^2&I_xI_y\\I_xI_y&I_y^2\end{bmatrix},\qquad R=\det M-0{,}05\,(\operatorname{tr}M)^2 $$ # Dos valores propios grandes: esquina. Uno: borde. Ninguno: liso.
**Descriptor:** una firma del vecindario que resista giro, escala y luz. SIFT (128 números), ORB (256 bits: comparar es contar bits distintos; rapidísimo).

## Emparejar sin dejarse engañar
Acepta una pareja solo si la mejor es claramente mejor que la segunda (razón < 0,75; Lowe). Aun así, muchas serán falsas.
**RANSAC** (Fischler y Bolles, 1981): toma al azar el mínimo de puntos, ajusta un modelo, cuenta cuántos lo apoyan, repite y quédate con el más votado.
$$ N=\frac{\log(1-p)}{\log\left(1-w^s\right)} $$ # p: confianza. w: fracción de datos buenos. s: puntos por modelo. Con w = 0,5, s = 4 y p = 0,99: 72 intentos.
Es la idea más útil de toda la visión: **estimar a pesar de las mentiras**.

## Dos vistas
Un punto en una imagen debe estar sobre una recta en la otra (**epipolar**):
$$ \mathbf x'^TF\,\mathbf x=0,\qquad E=[\mathbf t]_\times R $$ # De E salen R y la dirección de t. La escala, jamás: una cámara no sabe si es maqueta.

## Movimiento
**Flujo óptico:** supone que el brillo de un punto no cambia al moverse:
$$ I_xu+I_yv+I_t=0 $$ # Una ecuación, dos incógnitas: el problema de la apertura. Lucas–Kanade lo resuelve sumando un vecindario.

## Aprendizaje profundo
Redes **convolucionales**: capas de núcleos aprendidos; las primeras hallan bordes, las siguientes partes, las últimas objetos.
| Tarea | Entrega | Familias |
|-|-|-|
| Clasificar | una etiqueta | ResNet, ViT |
| Detectar | cajas | YOLO, DETR |
| Segmentar | máscara por pixel | U-Net, Mask R-CNN, SAM |
| Pose | puntos o 6 grados | varios |

## Medir un detector
$$ IoU=\frac{\text{intersección}}{\text{unión}},\quad P=\frac{VP}{VP+FP},\quad R=\frac{VP}{VP+FN} $$ # Precisión: cuánto acierta cuando avisa. Exhaustividad: cuánto encuentra.
Subir el umbral mejora P y empeora R. **AP** es el área bajo la curva; mAP, el promedio por clases.

## ¿Cuál usar?
Escena controlada y medir con exactitud → **clásica**. Variedad de aspecto, fondo o clases → **profunda**. Lo más sólido: la red dice *qué y dónde*, la geometría dice *cuánto*.
!ojo Una red no avisa cuando ve algo ajeno a su entrenamiento: responde igual de segura.`,
form: [[R`R=\det M-k\,(\operatorname{tr}M)^2`, 'Esquinas de Harris'], [R`N=\dfrac{\log(1-p)}{\log(1-w^s)}`, 'Intentos de RANSAC'], [R`x'^TFx=0`, 'Restricción epipolar'], [R`IoU=\cap/\cup`, 'Acierto de una caja']],
ejemplo: { t: 'RANSAC y métricas con números', d: { w: 0.4, p: 0.99, VP: 84, FP: 6, FN: 16, x1: 100, y1: 100, x2: 200, y2: 180, X1: 120, Y1: 110, X2: 215, Y2: 190 }, c: ({ w, p, VP, FP, FN, x1, y1, x2, y2, X1, Y1, X2, Y2 }) => { const N = (s, q = w) => Math.ceil(Math.log(1 - p) / Math.log(1 - q ** s)), iw = Math.min(x2, X2) - Math.max(x1, X1), ih = Math.min(y2, Y2) - Math.max(y1, Y1), I = iw * ih, A = (x2 - x1) * (y2 - y1), B = (X2 - X1) * (Y2 - Y1), P = VP / (VP + FP), R = VP / (VP + FN); return { n2: N(2), n4: N(4), n8: N(8), n47: N(4, 0.7), g4: 100 * w ** 4, iw, ih, I, A, B, U: A + B - I, io: I / (A + B - I), P: 100 * P, R: 100 * R, F1: (200 * P * R) / (P + R) }; }, x: R`
**RANSAC.** Solo {{w}} de las parejas son buenas, y se quiere {{p}} de confianza.
| Modelo | Puntos | Intentos |
|-|-|-|
| Recta | 2 | {{n2}} |
| Homografía | 4 | {{n4}} |
| Matriz fundamental | 8 | {{n8}} |
Con cuatro puntos, la probabilidad de que **todos** sean buenos es solo {{g4:1}} %. Filtrar antes para llegar a 70 % de buenos reduce los intentos de {{n4}} a {{n47}}.
**Una caja.** Real: (100,100)–(200,180). Detectada: (120,110)–(215,190).
Intersección: {{iw}}×{{ih}} = {{I}}. Unión: {{A}} + {{B}} − {{I}} = {{U}}.
$$ IoU={{I}}/{{U}}={{io:2}} $$
Pasa el umbral usual de 0,5. **Para agarrar no basta:** el centro está corrido 20 pixeles.
**El detector completo.** De 100 piezas reales: {{VP}} aciertos, {{FN}} perdidas, {{FP}} falsas alarmas. Precisión {{P:0}} %, exhaustividad {{R:0}} %, F1 = {{F1:0}} %.
**Interpretación.** ¿Qué error cuesta más? Si una falsa alarma detiene la línea, sube el umbral. Si una pieza perdida es un defecto que llega al cliente, bájalo.` },
lab: ['imagen', { v: 'gra', r: 0.06, sp: 0, il: 0.15, s: 1, med: false, ba: 0.06, al: 0.15, uo: true, u: 0.5 }, ['Busca en el gradiente las esquinas: ¿qué tienen de especial?', 'Compara el Canny con distintos umbrales: ¿qué detalles sobreviven?', 'Sube el ruido: ¿qué detector dejaría de funcionar primero?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(40, 400), b: r.e(1, 80), c: r.e(1, 80) }), x: 'Un detector acierta {{a}} objetos, da {{b}} falsas alarmas y se pierde {{c}}. ¿Precisión, exhaustividad y F1?', p: [['P', 'Precisión', '%'], ['R', 'Exhaustividad', '%'], ['F', 'F1', '%']], s: ({ a, b, c }) => ({ P: (100 * a) / (a + b), R: (100 * a) / (a + c), F: (200 * a) / (2 * a + b + c) }), h: ['$F1=2PR/(P+R)$.'], y: R`{{P:1}} %, {{R:1}} %, {{F:1}} %.`, m: [[({ a, b, c }) => ({ P: (100 * a) / (a + c), R: (100 * a) / (a + b) }), 'Están intercambiadas: la precisión castiga falsas alarmas.']] },
{ n: 2, g: (r) => ({ w: r.e(30, 80, 5), s: r.de([2, 3, 4, 5, 8]), p: r.de([95, 99, 99.9]) }), x: d => `RANSAC con ${d.w} % de datos buenos y ${d.s} puntos por modelo. ¿Qué probabilidad tiene un intento de salir limpio? ¿Cuántos intentos dan ${f(d.p, 1)} % de confianza?`, p: [['q', 'Limpio', '%', 0.03], ['N', 'Intentos', '', 0.03]], piso: { N: 1 }, s: ({ w, s, p }) => { const q = (w / 100) ** s; return { q: 100 * q, N: Math.ceil(Math.log(1 - p / 100) / Math.log(1 - q)) }; }, h: ['$w^s$.', '$\\log(1-p)/\\log(1-w^s)$.'], y: R`{{q:2}} %; {{N}} intentos.`, m: [[({ w, s }) => ({ N: Math.ceil(1 / (w / 100) ** s) }), 'Ese es el número **medio** hasta el primero limpio, no el que da la confianza pedida.']] },
{ n: 3, g: (r) => ({ a: r.e(50, 150, 5), b: r.e(50, 150, 5), x: r.e(5, 40), y: r.e(5, 40), p: r.e(1, 9), q: r.e(1, 9), s: r.e(-6, 6) }), x: 'a) Dos cajas iguales de {{a}}×{{b}} px están corridas {{x}} px en horizontal y {{y}} en vertical. ¿IoU? b) Una ventana tiene $\\sum I_x^2={{p}}$, $\\sum I_y^2={{q}}$, $\\sum I_xI_y={{s}}/2$. ¿Cuánto vale la respuesta de Harris con $k=0{,}05$?', p: [['i', 'IoU', ''], ['R', 'Harris', '']], piso: { R: 0.05 }, s: ({ a, b, x, y, p, q, s }) => { const I = (a - x) * (b - y); return { i: I / (2 * a * b - I), R: p * q - (s * s) / 4 - 0.05 * (p + q) ** 2 }; }, h: ['Intersección $(a-x)(b-y)$.', '$\\det M-k\\operatorname{tr}^2M$.'], y: R`IoU = {{i:3}}; R = {{R:2}}.`, m: [[({ a, b, x, y }) => ({ i: ((a - x) * (b - y)) / (a * b) }), 'Se divide entre la **unión**, no entre una caja.']] },
],
falla: { t: 'un detector perfecto en el laboratorio e inútil en la planta', x: 'Una red detecta defectos con 99 % en las pruebas. En la planta acierta 60 %. Las fotos de entrenamiento y de prueba se tomaron el mismo día, y muchas eran cuadros seguidos del mismo video.', q: '¿Dónde estuvo el engaño?', l: ['La red es muy chica', 'El conjunto de prueba era casi copia del de entrenamiento, con una sola condición de luz', 'Falta de memoria', 'Demasiadas clases'], ok: 1, si: 'Se separa por **video, día y lugar**, no por foto suelta. Y se prueba en la planta antes de creer en un número.', no: ['Con una mayor pasaría igual.', '', 'No explica la diferencia.', 'No.'] },
preg: [
{ q: 'Una esquina es buen punto de referencia porque…', o: ['es oscura', 'cambia al moverse en cualquier dirección', 'es grande', 'es recta'], ok: 1, si: 'A lo largo de un borde, en cambio, todo se ve igual.', no: '¿Sabrías dónde estás sobre una pared lisa?' },
{ q: 'Con dos fotos de una sola cámara no se recupera…', o: ['la rotación', 'la dirección del avance', 'la escala', 'nada'], ok: 2, si: 'Hace falta una medida conocida, una IMU o encoders.', no: '¿Se distingue una maqueta de la realidad?' },
{ q: 'RANSAC resiste datos falsos porque…', o: ['los promedia', 'busca el modelo con más apoyo, ignorando el resto', 'los borra a mano', 'usa más puntos'], ok: 1, si: 'Mínimos cuadrados, en cambio, se deja arrastrar.', no: '¿Qué hace un valor absurdo en un promedio?' },
],
explica: { q: 'Explica la idea de RANSAC con un grupo de testigos donde varios mienten.', claves: ['Se elige a unos pocos al azar y se arma una versión.', 'Se cuenta cuántos otros coinciden con ella.', 'Se repite muchas veces.', 'Gana la versión con más apoyo: los mentirosos no coinciden entre sí.'] },
uso: R`
- **Robots en agricultura:** fruta madura.
- **Inspección visual.**
- **Odometría visual.**
- **Vehículos:** peatones, señales, carriles.`,
ref: [['szeliski', 'Características, RANSAC y reconocimiento'], ['hartley', 'Geometría epipolar'], ['goodfellow', 'Redes convolucionales']],
};
