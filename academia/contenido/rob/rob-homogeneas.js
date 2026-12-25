import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
"La llave está en la caja, la caja está sobre la mesa, la mesa está en la cocina." Para saber dónde está la llave en la casa, encadenas las tres frases. Cada una dice **dónde y cómo** está una cosa respecto a otra.

Una transformación homogénea es una de esas frases escrita como matriz. Encadenar es multiplicar.`,
teoria: R`
## Rotar y trasladar en una sola multiplicación
$$ {}^A\mathbf p={}^AR_B\,{}^B\mathbf p+{}^A\mathbf t_B\quad\Longleftrightarrow\quad\begin{bmatrix}{}^A\mathbf p\\1\end{bmatrix}=\underbrace{\begin{bmatrix}{}^AR_B&{}^A\mathbf t_B\\\mathbf0&1\end{bmatrix}}_{ {}^AT_B}\begin{bmatrix}{}^B\mathbf p\\1\end{bmatrix} $$ # t: origen de B visto desde A.
El 1 final es un truco: hace que sumar un vector sea parte del producto. Para **direcciones** (que no se trasladan) se pone 0.

## Encadenar
$$ {}^WT_O={}^WT_B\;{}^BT_C\;{}^CT_O $$ # Mundo ← base ← cámara ← objeto. Los índices vecinos deben coincidir.
Si coinciden, está bien; si no, hay un error. Es un detector de fallos gratis.

## Invertir
$$ T^{-1}=\begin{bmatrix}R^T&-R^T\mathbf t\\\mathbf0&1\end{bmatrix} $$ # No es cambiar el signo de t: hay que girarlo.

## Cerrar un ciclo
Si conoces todos los lados de un lazo menos uno, lo despejas. Un objeto visto por la cámara y que debe tomar la pinza:
$$ {}^BT_O={}^BT_C\,{}^CT_O,\qquad{}^BT_G={}^BT_O\,{}^OT_G $$ # ᴼT_G: cómo se agarra el objeto. No depende de dónde esté.
Escribe el grafo de marcos en papel, con una flecha por cada transformación conocida. Cualquier camino entre dos nodos da lo mismo. Eso es lo que automatiza ¦tf2¦ en ROS.

## Mover por la izquierda o por la derecha
|$T_{mov}\,T$|mueve respecto al marco **fijo**|
|$T\,T_{mov}$|mueve respecto al **propio** marco|
"Avanza 10 cm en la dirección de la herramienta" es por la derecha.

## Tornillos y exponencial
Todo movimiento rígido es un giro más un avance por un mismo eje (Chasles). Un **giro instantáneo** (*twist*) $\mathcal V=(\boldsymbol\omega,\mathbf v)$ genera
$$ T=e^{[\mathcal S]\theta} $$ # Forma compacta de toda articulación: base de la cinemática moderna.
Para llevar un twist o una fuerza de un marco a otro se usa la matriz **adjunta**. Una fuerza de 10 N en la herramienta, a 30 cm del sensor, le produce además un par de 3 N·m.

## Precisión numérica
Tras miles de productos, $R$ se deforma. Renormaliza cada cierto tiempo (Gram–Schmidt o cuaternión). Y no guardes transformaciones acumuladas si puedes guardar las originales.
!uso Un error de orientación crece con la distancia: 1° a 1 m son 17 mm. Por eso importa más calibrar ángulos que posiciones.`,
form: [[R`T=\begin{bmatrix}R&t\\0&1\end{bmatrix}`, 'Transformación homogénea'], [R`T^{-1}=\begin{bmatrix}R^T&-R^Tt\\0&1\end{bmatrix}`, 'Inversa'], [R`{}^WT_O={}^WT_B{}^BT_C{}^CT_O`, 'Cadena de marcos'], [R`e\approx d\,\theta`, 'Error por orientación']],
ejemplo: { t: 'De la cámara a la pinza', d: { xb: 2, yb: 1, tb: 90, xc: 0.3, yc: 0, tc: -30, d: 1.5 }, c: ({ xb, yb, tb, xc, yc, tc, d }) => { const D = Math.PI / 180, a = tb * D, b = tc * D, ox = d, oy = 0.2, rx = xc + ox * Math.cos(b) - oy * Math.sin(b), ry = yc + ox * Math.sin(b) + oy * Math.cos(b), wx = xb + rx * Math.cos(a) - ry * Math.sin(a), wy = yb + rx * Math.sin(a) + ry * Math.cos(a), ix = -(xb * Math.cos(a) + yb * Math.sin(a)), iy = -(-xb * Math.sin(a) + yb * Math.cos(a)); return { oy, rx, ry, wx, wy, ix, iy, tg: (Math.atan2(ry, rx)) / D, dd: Math.hypot(rx, ry), e: d * 2 * D * 1000 }; }, x: R`
**Datos (plano).** El robot está en ({{xb}}, {{yb}}) mirando a {{tb}}°. Su cámara está {{xc}} m adelante y girada {{tc}}°. La cámara ve un objeto a {{d}} m al frente y {{oy}} m a su izquierda.
**Paso 1: cámara → robot.**
$$ {}^R\mathbf p=\begin{bmatrix}0{,}3\\0\end{bmatrix}+R(-30^\circ)\begin{bmatrix}1{,}5\\0{,}2\end{bmatrix}=\begin{bmatrix}{{rx:3}}\\{{ry:3}}\end{bmatrix} $$
**Paso 2: robot → mundo.**
$$ {}^W\mathbf p=\begin{bmatrix}2\\1\end{bmatrix}+R(90^\circ)\begin{bmatrix}{{rx:3}}\\{{ry:3}}\end{bmatrix}=\begin{bmatrix}{{wx:3}}\\{{wy:3}}\end{bmatrix} $$
**Para ir hacia él,** el robot no necesita el mundo: gira {{tg:1}}° y avanza {{dd:2}} m.
**Inversa.** El origen del mundo, visto desde el robot: $-R^T\mathbf t=({{ix:1}},\ {{iy:1}})$.
**Sensibilidad.** Si la cámara está montada con 2° de error, el objeto se cree {{e:0}} mm corrido.
**Interpretación.** Tres marcos y dos productos. Un brazo de seis ejes con cámara no es más difícil: solo más largo.` },
lab: ['rotacion', { m: 'eje', ex: 0, ey: 0, ez: 1, an: 90, int: 'slerp' }, ['Lee las columnas de la matriz: son los ejes del marco girado.', 'Traspón mentalmente la matriz: ¿qué giro es?', 'Compara girar 90° en z y luego 90° en x con el orden inverso.']],
ej: [
{ n: 1, g: (r) => ({ x: r.e(-5, 5), y: r.e(-5, 5), t: r.de([90, -90, 180, 45, 30, 60]), a: r.e(1, 5), b: r.e(-4, 4) }), x: 'Un robot está en ({{x}}, {{y}}) m mirando a {{t}}°. Su sensor detecta un objeto {{a}} m adelante y {{b}} m a su izquierda. ¿Dónde está el objeto en el mundo?', p: [['X', '$x$', 'm'], ['Y', '$y$', 'm']], piso: { X: 0.03, Y: 0.03 }, s: ({ x, y, t, a, b }) => { const T = (t * Math.PI) / 180; return { X: x + a * Math.cos(T) - b * Math.sin(T), Y: y + a * Math.sin(T) + b * Math.cos(T) }; }, h: ['$\\,{}^W\\mathbf p=\\mathbf t+R(\\theta)\\,{}^R\\mathbf p$.'], y: R`({{X:2}}, {{Y:2}}) m.`, m: [[({ x, y, a, b }) => ({ X: x + a, Y: y + b }), 'Falta girar el vector con la orientación del robot.']] },
{ n: 2, g: (r) => ({ x: r.e(-5, 5) || 2, y: r.e(-5, 5) || 1, t: r.e(-150, 150, 30) }), x: 'La pose del robot en el mundo es ({{x}}, {{y}}, {{t}}°). ¿Cuál es la pose del mundo vista desde el robot (posición de su origen y ángulo)?', p: [['X', '$x$', ''], ['Y', '$y$', ''], ['T', 'Ángulo', '°']], piso: { X: 0.03, Y: 0.03, T: 0.2 }, s: ({ x, y, t }) => { const T = (t * Math.PI) / 180; return { X: -(x * Math.cos(T) + y * Math.sin(T)), Y: x * Math.sin(T) - y * Math.cos(T), T: -t }; }, h: ['$-R^T\\mathbf t$ y $-\\theta$.'], y: R`({{X:2}}, {{Y:2}}, {{T}}°).`, m: [[({ x, y }) => ({ X: -x, Y: -y }), 'No basta cambiar el signo: hay que girar con $R^T$.']] },
{ n: 3, g: (r) => ({ F: r.e(5, 60, 5), L: r.e(5, 40, 5), e: r.e(5, 30, 5) / 10, d: r.e(3, 20) / 10, m: r.e(2, 20) / 10 }), x: d => `a) Una herramienta empuja con ${d.F} N perpendiculares, a ${d.L} cm del sensor de fuerza de la muñeca. ¿Qué par mide el sensor? b) Una cámara tiene ${f(d.e, 1)}° de error de montaje. ¿Cuántos mm falla a ${f(d.d, 1)} m? c) ¿Qué error angular permitiría para fallar solo ${f(d.m, 1)} mm?`, p: [['T', 'Par', 'N·m'], ['q', 'Error', 'mm'], ['a', 'Permitido', '°']], s: ({ F, L, e, d, m }) => ({ T: (F * L) / 100, q: d * 1000 * Math.tan((e * Math.PI) / 180), a: (Math.atan(m / (d * 1000)) * 180) / Math.PI }), h: ['$\\boldsymbol\\tau=\\mathbf r\\times\\mathbf F$.', '$e=d\\tan\\theta$.'], y: R`{{T:2}} N·m; {{q:1}} mm; {{a:3}}°.`, m: [[({ e, d }) => ({ q: e * d }), 'El ángulo debe ir en radianes (y la distancia en mm).']] },
],
falla: { t: 'un robot que toma la pieza en espejo', x: 'La cámara ubica bien la pieza en su imagen, pero el brazo va al lado contrario. Alguien usó `T_camara_base` donde se necesitaba `T_base_camara`.', q: '¿Cómo se previene esta clase de error?', l: ['Con más cuidado', 'Nombrando las matrices con sus dos marcos y verificando que los índices vecinos coincidan', 'Usando cuaterniones', 'Midiendo dos veces'], ok: 1, si: '`p_base = T_base_cam @ p_cam`: los "cam" se tocan. Si no se tocan, está mal.', no: ['La intención no es un método.', '', 'Tienen el mismo problema.', 'La medida era correcta.'] },
preg: [
{ q: 'La cuarta componente de un vector **dirección** es…', o: ['1', '0', '−1', 'su módulo'], ok: 1, si: 'Así la traslación no lo afecta.', no: '¿Cambia "hacia el norte" si te mudas?' },
{ q: 'Para avanzar en la dirección de la propia herramienta se multiplica…', o: ['por la izquierda', 'por la derecha', 'por la inversa', 'da igual'], ok: 1, si: 'El movimiento se expresa en el marco actual.', no: '¿En qué marco está dicho "hacia adelante"?' },
{ q: '$\\,{}^AT_B\\,{}^CT_B$ es…', o: ['$\\,{}^AT_C$', 'un producto sin sentido', '$\\,{}^CT_A$', 'la identidad'], ok: 1, si: 'Los índices B y C no se tocan. Hay que invertir la segunda.', no: 'Revisa los índices vecinos.' },
],
explica: { q: 'Explica con la llave, la caja y la mesa cómo sabe un robot dónde está un objeto que solo ve su cámara.', claves: ['Cada cosa se describe respecto a otra.', 'La cámara conoce el objeto; el robot conoce su cámara; el mapa conoce al robot.', 'Se encadenan en orden.', 'Si una frase está mal o al revés, todo lo que sigue sale mal.'] },
uso: R`
- **Ojo en mano:** cámara sobre el brazo.
- **ROS tf2:** todos los marcos con su hora.
- **CNC:** ceros de máquina y de pieza.
- **Realidad aumentada.**`,
ref: [['craig', 'Transformaciones homogéneas'], ['lynch', 'Tornillos y exponencial de matrices'], ['spong', 'Movimientos rígidos']],
};
