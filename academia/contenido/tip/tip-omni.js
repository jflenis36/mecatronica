import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un carrito de supermercado se atasca en pasillos angostos porque no puede ir de lado. Imagina que cada rueda tuviera, en vez de goma, **rodillos inclinados**. Al girar, cada rueda empuja en diagonal. Combinando cuatro diagonales, las partes que no quieres se cancelan y el carro se desliza hacia donde digas, girando a la vez si se te antoja.`,
teoria: R`
## Tres libertades con tres motores
Un robot plano tiene tres movimientos: $v_x,v_y,\omega$. Con ruedas normales controlas dos. Con ruedas **omni** (rodillos a 90°) o **mecanum** (a 45°) controlas los tres: es **holónomo**.

## Mecanum de cuatro ruedas
Con $\ell=(\text{largo}+\text{ancho})/2$ entre ruedas (medias distancias sumadas), rodillos en X vistos desde arriba, $x$ adelante, $y$ izquierda:
$$ \begin{bmatrix}\omega_{DI}\\\omega_{DD}\\\omega_{TI}\\\omega_{TD}\end{bmatrix}=\frac1r\begin{bmatrix}1&-1&-\ell\\1&1&\ell\\1&1&-\ell\\1&-1&\ell\end{bmatrix}\begin{bmatrix}v_x\\v_y\\\omega\end{bmatrix} $$ # DI: delantera izquierda. DD: delantera derecha. TI, TD: traseras.
|Adelante|las cuatro iguales|
|De lado (izquierda)|DI y TD atrás, DD y TI adelante|
|Girar|izquierdas atrás, derechas adelante|
La directa usa la **seudoinversa** (cuatro medidas, tres incógnitas):
$$ v_x=\tfrac r4\sum\omega_i,\quad v_y=\tfrac r4(-\omega_{DI}+\omega_{DD}+\omega_{TI}-\omega_{TD}),\quad\omega=\tfrac{r}{4\ell}(-\omega_{DI}+\omega_{DD}-\omega_{TI}+\omega_{TD}) $$
La cuarta combinación, $\omega_{DI}+\omega_{DD}-\omega_{TI}-\omega_{TD}$, debería valer **cero**. Si no, algo patina: un detector gratis.

## Omni de tres ruedas
Ruedas a ángulos $\beta_i$ (0°, 120°, 240°), a distancia $R$ del centro:
$$ \omega_i=\frac1r\left(-\sin\beta_i\,v_x+\cos\beta_i\,v_y+R\,\omega\right) $$
Tres ruedas siempre tocan el piso: no necesita suspensión.

## Mover respecto al mundo
El joystick manda en ejes del campo; las ruedas entienden ejes del robot:
$$ \begin{bmatrix}v_x\\v_y\end{bmatrix}_{robot}=R(-\theta)\begin{bmatrix}v_x\\v_y\end{bmatrix}_{mundo} $$ # "Control centrado en el campo". Exige conocer θ: giroscopio.

## El precio
- Empuje menor: los rodillos a 45° desperdician parte. Al ir de lado se pierde cerca de 30 % por rozamiento.
- Los rodillos **patinan**: odometría mala. Se agregan ruedas muertas o visión.
- Cuatro ruedas exigen **suspensión**: si una no toca, la dirección se desvía.
- Vibración, polvo, baches y rampas: mal.

## Alternativa: ruedas orientables (swerve)
Cada módulo gira y rueda: tracción completa y holonomía casi total, con 8 motores. Velocidad de cada rueda:
$$ \mathbf v_i=\mathbf v+\omega\,\hat{\mathbf z}\times\mathbf p_i $$ # Módulo → rapidez. Ángulo → orientación.
Truco: si debe girar más de 90°, mejor invierte el sentido y gira el complemento.

## ¿Cuándo?
Espacios estrechos con piso liso: almacenes, hospitales, competencias. Si el piso es malo o importa la eficiencia, diferencial.`,
form: [[R`\omega_i=\frac1r(v_x\pm v_y\pm\ell\omega)`, 'Mecanum, inversa'], [R`v_x=\frac r4\sum\omega_i`, 'Mecanum, directa'], [R`\omega_i=\frac1r(-s_\beta v_x+c_\beta v_y+R\omega)`, 'Omni de tres ruedas'], [R`v_i=v+\omega\times p_i`, 'Rueda orientable']],
ejemplo: { t: 'Un carro mecanum que va en diagonal mientras gira', d: { r: 50, a: 200, b: 180, vx: 0.4, vy: 0.3, w: 0.5, th: 30, wm: 20 }, c: ({ r, a, b, vx, vy, w, th, wm }) => { const l = (a + b) / 1000, D = (th * Math.PI) / 180, R = r / 1000, k = (x, y, q) => [(x - y - l * q) / R, (x + y + l * q) / R, (x + y - l * q) / R, (x - y + l * q) / R], A = k(vx, vy, w), X = vx * Math.cos(D) + vy * Math.sin(D), Y = -vx * Math.sin(D) + vy * Math.cos(D), B = k(X, Y, w), sl = A.slice(); sl[1] *= 0.9; return { l, a1: A[0], a2: A[1], a3: A[2], a4: A[3], b1: B[0], b2: B[1], b3: B[2], b4: B[3], X, Y, sx: (R / 4) * A.reduce((t, v) => t + v, 0), sy: (R / 4) * (-A[0] + A[1] + A[2] - A[3]), sw: (R / 4 / l) * (-A[0] + A[1] - A[2] + A[3]), ch: A[0] + A[1] - A[2] - A[3], cp: sl[0] + sl[1] - sl[2] - sl[3], mx: Math.max(...A.map(Math.abs)) }; }, x: R`
**Datos.** Ruedas de {{r}} mm; medias distancias {{a}} y {{b}} mm, $\ell={{l:2}}$ m. Se pide $v_x={{vx}}$, $v_y={{vy}}$ m/s, $\omega={{w}}$ rad/s.
**Ruedas (rad/s):**
| DI | DD | TI | TD |
|-|-|-|-|
| {{a1:1}} | {{a2:1}} | {{a3:1}} | {{a4:1}} |
Una casi no se mueve y otra va a {{mx:1}}: en diagonal, dos ruedas hacen casi todo.
**Comprobación.** Con la directa: $v_x={{sx:2}}$, $v_y={{sy:2}}$, $\omega={{sw:2}}$. ✓ Suma de control: {{ch:1}}.
**Si la DD patina 10 %** y mide menos, la suma de control vale {{cp:1}} rad/s: alarma de patinaje sin ningún sensor extra.
**Respecto al mundo.** Si el robot mira a {{th}}° y el usuario pide lo mismo **en ejes del campo**, primero se rota: $({{X:2}},\ {{Y:2}})$ m/s. Las ruedas pasan a {{b1:1}}, {{b2:1}}, {{b3:1}} y {{b4:1}}.
**Interpretación.** Una matriz fija convierte deseos en ruedas. La trigonometría está solo en girar los ejes.` },
lab: ['movil', { t: 'mec', m: 'man', v: 0, w: 0, vy: 0.5, ld: 0.4, wm: 20, de: 30 }, ['Solo vy: ¿qué signo tiene cada rueda?', 'Combina v, vy y w: ¿cuál llega primero al límite?', 'Pasa a diferencial con la misma orden: ¿qué se pierde?']],
ej: [
{ n: 1, g: (r) => ({ r: r.e(30, 100, 10), l: r.e(20, 60, 5), x: r.e(-10, 10), y: r.e(-10, 10), w: r.e(-20, 20, 5) }), x: d => `Mecanum con r = ${d.r} mm y ℓ = ${d.l} cm. Se pide $v_x=${f(d.x / 10, 1)}$, $v_y=${f(d.y / 10, 1)}$ m/s y ω = ${f(d.w / 10, 1)} rad/s. ¿Qué velocidad llevan las dos ruedas delanteras?`, p: [['a', 'Delantera izquierda', 'rad/s'], ['b', 'Delantera derecha', 'rad/s']], piso: { a: 0.05, b: 0.05 }, s: ({ r, l, x, y, w }) => { const q = (l / 100) * (w / 10); return { a: (x / 10 - y / 10 - q) / (r / 1000), b: (x / 10 + y / 10 + q) / (r / 1000) }; }, h: ['DI: $v_x-v_y-\\ell\\omega$. DD: $v_x+v_y+\\ell\\omega$.'], y: R`{{a:2}} y {{b:2}} rad/s.`, m: [[({ r, l, x, y, w }) => { const q = (l / 100) * (w / 10); return { a: (x / 10 + y / 10 + q) / (r / 1000), b: (x / 10 - y / 10 - q) / (r / 1000) }; }, 'Las dos ruedas están intercambiadas.']] },
{ n: 2, g: (r) => ({ r: r.e(30, 80, 10), R: r.e(10, 30, 5), x: r.e(-8, 8), y: r.e(-8, 8), w: r.e(-20, 20, 5) }), x: d => `Omni de tres ruedas a 0°, 120° y 240°, r = ${d.r} mm, a ${d.R} cm del centro. Se pide (${f(d.x / 10, 1)}, ${f(d.y / 10, 1)}) m/s y ω = ${f(d.w / 10, 1)} rad/s. ¿Velocidad de cada rueda?`, p: [['a', 'Rueda 0°', 'rad/s'], ['b', 'Rueda 120°', 'rad/s'], ['c', 'Rueda 240°', 'rad/s']], piso: { a: 0.05, b: 0.05, c: 0.05 }, s: ({ r, R, x, y, w }) => { const k = (q) => (-Math.sin(q) * (x / 10) + Math.cos(q) * (y / 10) + (R / 100) * (w / 10)) / (r / 1000); return { a: k(0), b: k((2 * Math.PI) / 3), c: k((4 * Math.PI) / 3) }; }, h: ['$\\omega_i=(-\\sin\\beta v_x+\\cos\\beta v_y+R\\omega)/r$.'], y: R`{{a:2}}, {{b:2}} y {{c:2}} rad/s.`, m: [[({ r, R, x, y, w }) => { const k = (q) => (Math.cos(q) * (x / 10) + Math.sin(q) * (y / 10) + (R / 100) * (w / 10)) / (r / 1000); return { a: k(0), b: k((2 * Math.PI) / 3), c: k((4 * Math.PI) / 3) }; }, 'La rueda empuja en **tangente**, no hacia afuera: $(-\\sin\\beta,\\cos\\beta)$.']] },
{ n: 3, g: (r) => ({ x: r.e(-10, 10), y: r.e(-10, 10), t: r.e(-150, 150, 15), px: r.de([-3, -2, 2, 3]), py: r.de([-3, -2, 2, 3]), w: r.e(-20, 20, 4) }), x: d => `Un robot mira a ${d.t}° y debe moverse a (${f(d.x / 10, 1)}, ${f(d.y / 10, 1)}) m/s **en ejes del mundo**, girando a ${f(d.w / 10, 1)} rad/s. Usa ruedas orientables; una está en (${f(d.px / 10, 1)}, ${f(d.py / 10, 1)}) m respecto al centro. ¿Qué velocidad pide el cuerpo en sus ejes? ¿Qué rapidez debe tener esa rueda?`, p: [['a', '$v_x$ del robot', 'm/s'], ['b', '$v_y$ del robot', 'm/s'], ['V', 'Rapidez de la rueda', 'm/s']], piso: { a: 0.008, b: 0.008, V: 0.01 }, s: ({ x, y, t, px, py, w }) => { const D = (t * Math.PI) / 180, a = (x * Math.cos(D) + y * Math.sin(D)) / 10, b = (-x * Math.sin(D) + y * Math.cos(D)) / 10, X = a - (w * py) / 100, Y = b + (w * px) / 100; return { a, b, V: Math.hypot(X, Y), X, Y }; }, h: ['Rota con $R(-\\theta)$.', '$\\mathbf v+\\omega(-p_y,\\ p_x)$.'], y: R`Cuerpo: ({{a:3}}, {{b:3}}). Rueda: ({{X:3}}, {{Y:3}}), {{V:3}} m/s.`, m: [[({ x, y, t }) => { const D = (t * Math.PI) / 180; return { a: (x * Math.cos(D) - y * Math.sin(D)) / 10, b: (x * Math.sin(D) + y * Math.cos(D)) / 10 }; }, 'Se rota con el ángulo **opuesto**: del mundo al robot.']] },
],
falla: { t: 'un mecanum que gira cuando debía ir de lado', x: 'Un carro mecanum recién armado avanza bien. Al pedir movimiento lateral, gira sobre sí mismo.', q: '¿Cuál es la causa más probable?', l: ['Batería baja', 'Dos ruedas montadas en el sitio equivocado: los rodillos no forman la X', 'Falta giroscopio', 'Exceso de peso'], ok: 1, si: 'Hay ruedas izquierdas y derechas. Vistos desde arriba, los rodillos deben formar una X.', no: ['Iría lento.', '', 'No produce giro.', 'Costaría moverse.'] },
preg: [
{ q: 'Ir recto hacia adelante con mecanum requiere…', o: ['dos ruedas', 'las cuatro a igual velocidad', 'ruedas opuestas', 'girar los rodillos'], ok: 1, si: 'Las componentes laterales se cancelan por pares.', no: 'Mira la primera columna de la matriz.' },
{ q: 'La odometría de un mecanum es mala porque…', o: ['usa cuatro encoders', 'los rodillos patinan', 'es holónomo', 'no tiene motores'], ok: 1, si: 'La cuenta de vueltas no coincide con lo avanzado.', no: '¿Qué supone la odometría sobre el contacto?' },
{ q: 'Tres ruedas omni tienen la ventaja de que…', o: ['empujan más', 'siempre tocan las tres el piso', 'son más rápidas', 'no patinan'], ok: 1, si: 'Tres puntos definen un plano.', no: 'Piensa en un banco de tres patas.' },
],
explica: { q: 'Explica cómo cuatro ruedas que empujan en diagonal pueden mover un carro de lado.', claves: ['Cada rueda empuja en su diagonal.', 'Si dos van hacia adelante y dos hacia atrás, lo de adelante y atrás se cancela.', 'Queda solo la parte de lado.', 'Cambiando las proporciones sale cualquier dirección.'] },
uso: R`
- **Montacargas de pasillo angosto.**
- **Robots de competencia.**
- **Plataformas para manipulador móvil.**
- **Aeronáutica:** mover alas enteras en planta.`,
ref: [['lynch', 'Robots omnidireccionales con ruedas'], ['siegwart', 'Ruedas suecas y maniobrabilidad'], ['siciliano', 'Robots móviles']],
};
