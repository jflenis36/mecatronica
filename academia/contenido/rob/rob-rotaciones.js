import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Toma un libro. Gíralo 90° hacia adelante y luego 90° a la derecha. Vuelve a empezar y hazlo **en el otro orden**. Termina distinto. Con posiciones eso no pasa: dos pasos al norte y tres al este da igual en qué orden.

Las rotaciones no se suman: se **componen**. Por eso necesitan su propia matemática.`,
teoria: R`
## La matriz de rotación
Sus columnas son los ejes del marco girado, vistos desde el fijo:
$$ R_z(\theta)=\begin{bmatrix}\cos\theta&-\sin\theta&0\\\sin\theta&\cos\theta&0\\0&0&1\end{bmatrix} $$
$$ R_x=\begin{bmatrix}1&0&0\\0&c&-s\\0&s&c\end{bmatrix},\qquad R_y=\begin{bmatrix}c&0&s\\0&1&0\\-s&0&c\end{bmatrix} $$
Propiedades: $R^TR=I$, $\det R=1$. Así, **invertir es trasponer**: $\,{}^BR_A=({}^AR_B)^T$.
Una misma matriz hace dos oficios: cambiar de marco un vector, $\,{}^A\mathbf p={}^AR_B\,{}^B\mathbf p$, o girarlo dentro del mismo marco.

## Componer
$$ {}^AR_C={}^AR_B\;{}^BR_C $$ # Los índices del medio se cancelan. No conmuta.
**Ejes móviles:** se multiplica por la derecha. **Ejes fijos:** por la izquierda.

## Ángulos de Euler y RPY
Tres giros bastan. El convenio de la robótica, alabeo–cabeceo–guiñada sobre ejes fijos x, y, z:
$$ R=R_z(\psi)R_y(\theta)R_x(\phi) $$
Se recuperan con $\theta=\operatorname{atan2}(-r_{31},\sqrt{r_{11}^2+r_{21}^2})$, $\psi=\operatorname{atan2}(r_{21},r_{11})$, $\phi=\operatorname{atan2}(r_{32},r_{33})$.
!ojo **Bloqueo de cardán:** con $\theta=\pm90^\circ$, alabeo y guiñada giran sobre el mismo eje. Se pierde un grado y las fórmulas se rompen. No es un defecto del robot: es de esa **descripción**. Cualquier conjunto de tres números lo tiene en algún sitio.

## Eje y ángulo
Teorema de Euler: toda orientación es **un** giro $\theta$ alrededor de **un** eje $\hat{\mathbf k}$. Fórmula de Rodrigues:
$$ R=I+\sin\theta\,[\hat{\mathbf k}]_\times+(1-\cos\theta)\,[\hat{\mathbf k}]_\times^2 $$ # [k]× es la matriz del producto vectorial.
$$ \cos\theta=\frac{\operatorname{tr}R-1}{2} $$ # Para saber cuánto difieren dos orientaciones: θ de R₁ᵀR₂.

## Cuaterniones unitarios
$$ q=\left(\cos\tfrac\theta2,\ \hat{\mathbf k}\sin\tfrac\theta2\right) $$ # Cuatro números con norma 1. q y −q son la misma orientación.
Sin bloqueos, se componen con 16 productos, se renormalizan fácil y se interpolan bien (**slerp**: velocidad angular constante). Es el formato de IMU, ROS y gráficos.
| | Números | Bloqueo | Para |
|-|-|-|-|
| Matriz | 9 | no | calcular |
| Euler | 3 | sí | mostrar a personas |
| Cuaternión | 4 | no | guardar, integrar, interpolar |

## Velocidad angular
$$ \dot R=[\boldsymbol\omega]_\times R $$ # ω en el marco fijo. No es la derivada de los ángulos de Euler: hay una matriz de por medio.
Al integrar numéricamente, $R$ deja de ser ortogonal: renormaliza.`,
form: [[R`R^{-1}=R^T`, 'Inversa de una rotación'], [R`{}^AR_C={}^AR_B{}^BR_C`, 'Composición'], [R`\cos\theta=(\operatorname{tr}R-1)/2`, 'Ángulo de una rotación'], [R`q=(\cos\frac\theta2,\hat k\sin\frac\theta2)`, 'Cuaternión unitario']],
ejemplo: { t: 'Orientar una cámara montada en un robot', d: { psi: 30, cab: 40 }, c: ({ psi, cab }) => { const a = (psi * Math.PI) / 180, b = (cab * Math.PI) / 180, c = Math.cos, s = Math.sin, x = c(a) * c(b), y = s(a) * c(b), z = -s(b), tr = c(a) * c(b) + c(a) + c(b), th = Math.acos((tr - 1) / 2), qw = c(a / 2) * c(b / 2); return { x, y, z, tr, th: (th * 180) / Math.PI, d: 1.2 / s(b) * c(b), qw, qx: -s(a / 2) * s(b / 2), qy: c(a / 2) * s(b / 2), qz: s(a / 2) * c(b / 2), th2: (2 * Math.acos(qw) * 180) / Math.PI }; }, x: R`
**Situación.** El robot está girado {{psi}}° (guiñada). Su cámara mira {{cab}}° hacia abajo (cabeceo positivo con y a la izquierda).
**Pregunta 1.** ¿Hacia dónde apunta la cámara en el mundo?
La cámara mira por su eje x: la primera columna de $R=R_z(30)R_y(40)$:
$$ \begin{bmatrix}\cos\psi\cos\theta\\\sin\psi\cos\theta\\-\sin\theta\end{bmatrix}=\begin{bmatrix}{{x:3}}\\{{y:3}}\\{{z:3}}\end{bmatrix} $$
Baja, como debía.
**Pregunta 2.** Con la cámara a 1,2 m del piso, ¿qué punto ve en el centro? A una distancia horizontal $1{,}2/\tan40^\circ={{d:2}}$ m, en dirección 30°.
**Pregunta 3.** ¿A qué giro único equivale? $\operatorname{tr}R={{tr:3}}$ ⇒ $\theta={{th:1}}^\circ$. No son 70: los giros no se suman.
**En cuaternión.** $q=({{qw:3}},\ {{qx:3}},\ {{qy:3}},\ {{qz:3}})$; $2\arccos({{qw:3}})={{th2:1}}^\circ$ ✓.
**Interpretación.** Las tres descripciones coinciden. Comprobar una con otra es la forma más barata de cazar un signo equivocado.` },
lab: ['rotacion', { m: 'rpy', a: 30, b: 40, g: 60, int: 'slerp' }, ['Pon el cabeceo en 90° y mueve alabeo y guiñada: hacen lo mismo.', 'Pasa a eje y ángulo: ¿qué giro único produce la misma orientación?', 'Compara la interpolación de Euler con slerp.']],
ej: [
{ n: 1, g: (r) => ({ t: r.e(-170, 170, 10), x: r.e(-5, 5), y: r.e(-5, 5) }), x: 'Un punto está en ({{x}}, {{y}}) en el marco del robot, que está girado {{t}}° respecto al mundo (mismo origen). ¿Qué coordenadas tiene en el mundo?', p: [['a', '$x$', ''], ['b', '$y$', '']], piso: { a: 0.03, b: 0.03 }, s: ({ t, x, y }) => { const T = (t * Math.PI) / 180; return { a: x * Math.cos(T) - y * Math.sin(T), b: x * Math.sin(T) + y * Math.cos(T) }; }, h: ['$\\,{}^W\\mathbf p=R_z(\\theta)\\,{}^R\\mathbf p$.'], y: R`({{a:2}}, {{b:2}}).`, m: [[({ t, x, y }) => { const T = (t * Math.PI) / 180; return { a: x * Math.cos(T) + y * Math.sin(T), b: -x * Math.sin(T) + y * Math.cos(T) }; }, 'Usaste la traspuesta: eso va del mundo al robot.']] },
{ n: 2, g: (r) => ({ a: r.e(-80, 80, 10), b: r.e(-60, 60, 10), g: r.e(-170, 170, 10) }), x: d => { const D = Math.PI / 180, [a, b, g] = [d.a * D, d.b * D, d.g * D], c = Math.cos, s = Math.sin; return `Una matriz de rotación tiene $r_{11}=${f(c(g) * c(b), 3)}$, $r_{21}=${f(s(g) * c(b), 3)}$, $r_{31}=${f(-s(b), 3)}$, $r_{32}=${f(c(b) * s(a), 3)}$ y $r_{33}=${f(c(b) * c(a), 3)}$. ¿Qué alabeo, cabeceo y guiñada (RPY) representa?`; }, p: [['a2', 'Alabeo', '°'], ['b2', 'Cabeceo', '°'], ['g2', 'Guiñada', '°']], piso: { a2: 0.6, b2: 0.6, g2: 0.6 }, s: ({ a, b, g }) => ({ a2: a, b2: b, g2: g }), h: ['$\\psi=\\operatorname{atan2}(r_{21},r_{11})$.', '$\\theta=\\operatorname{atan2}(-r_{31},\\sqrt{r_{11}^2+r_{21}^2})$.'], y: R`{{a2}}°, {{b2}}° y {{g2}}°.`, m: [[({ b }) => ({ b2: -b }), 'Signo: es $-r_{31}$.']] },
{ n: 3, g: (r) => ({ a: r.e(20, 160, 10), b: r.e(20, 160, 10) }), x: 'Se gira {{a}}° alrededor de z y después {{b}}° alrededor del **nuevo** eje x. ¿A qué giro único equivale? (La traza del producto es $\\cos a+\\cos a\\cos b+\\cos b$.) ¿Cuánto vale la parte escalar del cuaternión?', p: [['t', 'Ángulo', '°'], ['w', '$q_w$', '']], piso: { w: 0.005 }, s: ({ a, b }) => { const A = (a * Math.PI) / 360, B = (b * Math.PI) / 360, w = Math.cos(A) * Math.cos(B); return { t: (2 * Math.acos(w) * 180) / Math.PI, w }; }, h: ['$\\cos\\theta=(\\text{tr}-1)/2$.', '$q_w=\\cos(\\theta/2)$; también es $\\cos\\frac a2\\cos\\frac b2$.'], y: R`{{t:1}}° y $q_w={{w:4}}$.`, m: [[({ a, b }) => ({ t: a + b }), 'Solo se suman si comparten eje.'], [({ a, b }) => ({ t: Math.hypot(a, b) }), 'Eso es una aproximación para ángulos pequeños.']] },
],
falla: { t: 'un dron que gira loco al apuntar al cielo', x: 'Un dron controla su orientación con tres PID sobre alabeo, cabeceo y guiñada. En una maniobra vertical (cabeceo de 88°) alabeo y guiñada saltan cientos de grados entre lecturas y el dron se descontrola.', q: '¿Cuál es la causa de fondo?', l: ['La IMU falla en vertical', 'Bloqueo de cardán: la descripción por ángulos es singular ahí', 'Los motores no alcanzan', 'Falta derivada'], ok: 1, si: 'El dron está bien orientado; los números, no. Se controla con el error de rotación (cuaternión o matriz).', no: ['Mide velocidad angular sin problema.', '', 'No haría saltar los ángulos.', 'Amplificaría los saltos.'] },
preg: [
{ q: 'La inversa de una matriz de rotación es…', o: ['su opuesta', 'su traspuesta', 'su cuadrado', 'no existe'], ok: 1, si: 'Sus columnas son ortonormales.', no: 'Calcula $R^TR$.' },
{ q: 'q = (0,707; 0; 0; 0,707) representa…', o: ['45° sobre z', '90° sobre z', '180° sobre z', '90° sobre x'], ok: 1, si: '$\\cos(\\theta/2)=0{,}707$ ⇒ θ = 90°.', no: 'El ángulo aparece dividido entre dos.' },
{ q: 'Para mostrar la inclinación a un piloto conviene…', o: ['la matriz', 'alabeo, cabeceo y guiñada', 'el cuaternión', 'la traza'], ok: 1, si: 'Se entienden de inmediato.', no: '¿Quién va a leerlo?' },
],
explica: { q: 'Explica con un libro por qué las rotaciones no se pueden sumar como los desplazamientos.', claves: ['Girar primero de un modo y luego de otro no es lo mismo que al revés.', 'Cada giro cambia los ejes del siguiente.', 'Caminar al norte y al este da igual en cualquier orden.', 'Por eso se componen con matrices, y no se suman ángulos.'] },
uso: R`
- **Drones y satélites:** cuaterniones.
- **Brazos:** orientación de la herramienta.
- **Animación y videojuegos:** slerp.
- **Fusión de sensores:** integrar la velocidad angular.`,
ref: [['craig', 'Descripciones espaciales y transformaciones'], ['lynch', 'Movimientos de cuerpo rígido'], ['siciliano', 'Representaciones de la orientación']],
};
