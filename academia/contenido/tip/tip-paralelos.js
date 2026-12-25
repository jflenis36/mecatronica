import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Sostén una bandeja con una mano estirada: pesa y tiembla. Ahora con tres personas, una en cada borde: firme como una mesa. Nadie carga a nadie; todos empujan **a la vez** lo mismo.

Eso es un robot paralelo: varias cadenas unidas a una sola plataforma. Rápido, rígido y exacto, pero con un espacio de trabajo pequeño: las tres personas se estorban.`,
teoria: R`
## Serial contra paralelo
| | Serial | Paralelo |
|-|-|-|
| Motores | van montados en el brazo | quietos, en la base |
| Masa móvil | grande | muy pequeña: 15 g–100 g |
| Rigidez | suman **flexibilidades** | suman **rigideces** |
| Error | se acumula | se promedia |
| Espacio de trabajo | grande | pequeño |
| Directa | fácil | **difícil**, varias soluciones |
| Inversa | difícil | **fácil** |
Lo fácil y lo difícil se intercambian. Hay una dualidad de fondo entre velocidades y fuerzas.

## Delta (Clavel, 1985)
Tres brazos con **paralelogramos**: impiden que la plataforma gire; solo se traslada en $x,y,z$. Cada paralelogramo quita rotaciones: por eso el cálculo se reduce a esferas.
**Inversa.** Para cada brazo, en su plano, el antebrazo $l$ debe llegar desde el codo a la mano:
$$ (x'-\rho-L\cos\theta)^2+(z+L\sin\theta)^2+y'^2=l^2 $$ # ρ = R_base − r_plataforma; L brazo, l antebrazo; ejes girados 0°, 120° y 240°.
queda $E\sin\theta+F\cos\theta+G=0$, que se resuelve con $t=\tan(\theta/2)$. Dos soluciones por brazo: se toma la de codos hacia afuera.
**Directa.** Intersección de **tres esferas**: dos puntos; se usa el de abajo.
**Impresora delta:** mismas ideas con carros verticales:
$$ h_i=z+\sqrt{l^2-(x-x_i)^2-(y-y_i)^2} $$ # Una raíz por torre. Se calcula miles de veces por segundo.

## Plataforma de Stewart (Gough)
Seis actuadores lineales, seis grados de libertad. Inversa en una línea:
$$ \ell_i=\lVert\mathbf t+R\,\mathbf b_i-\mathbf a_i\rVert $$ # a_i: anclaje en la base. b_i: anclaje en la plataforma.
Directa: hasta **40 soluciones** reales posibles. En la práctica se itera desde la posición anterior.

## Dos tipos de singularidad
$$ A\,\dot{\mathbf x}=B\,\dot{\mathbf q} $$
|$\det B=0$|brazo estirado: **pierde** movimiento (como un serial)|
|$\det A=0$|**gana** un movimiento que ningún motor controla: la plataforma cae o se tuerce|
La segunda es exclusiva de los paralelos y peligrosa. Se diseña para que quede fuera del espacio de trabajo.

## Movilidad
Grübler: Stewart 6-UPS: 14 cuerpos, 18 uniones con 36 libertades: $6(14-1-18)+36=6$. ✓

## Paralelos con cables
Los cables solo **tiran**: hacen falta al menos $n+1$ para $n$ libertades. Cámaras de estadio.

## Dónde brillan
Empaque a 150–300 ciclos por minuto, simuladores de vuelo, telescopios, micrometría. Aceleraciones de 100 m/s² son normales en un delta.`,
form: [[R`\ell_i=\lVert t+Rb_i-a_i\rVert`, 'Inversa de Stewart'], [R`h_i=z+\sqrt{l^2-d_i^2}`, 'Inversa de impresora delta'], [R`A\dot x=B\dot q`, 'Dos matrices, dos singularidades']],
ejemplo: { t: 'Inversa de una impresora delta', d: { l: 220, R: 110, x: 40, y: 30, z: 5, dx: 0.1 }, c: ({ l, R, x, y, z, dx }) => { const A = [90, 210, 330].map((a) => [R * Math.cos((a * Math.PI) / 180), R * Math.sin((a * Math.PI) / 180)]), h = (X, Y, Z, k, L = l) => Z + Math.sqrt(L * L - (X - A[k][0]) ** 2 - (Y - A[k][1]) ** 2), H = [0, 1, 2].map((k) => h(x, y, z, k)), H2 = [0, 1, 2].map((k) => h(x + dx, y, z, k)), H0 = h(0, 0, z, 0), D = [0, 1, 2].map((k) => Math.hypot(x - A[k][0], y - A[k][1])); return { ax: A[0][0], ay: A[0][1], bx: A[1][0], by: A[1][1], cx: A[2][0], cy: A[2][1], d0: D[0], d1: D[1], d2: D[2], h0: H[0], h1: H[1], h2: H[2], e0: (H2[0] - H[0]) * 1000, e1: (H2[1] - H[1]) * 1000, e2: (H2[2] - H[2]) * 1000, H0, an: (Math.acos(D[1] / l) * 180) / Math.PI, r: 100 * (H2[1] - H[1]) / dx, er: h(0, 0, z, 0, l + 0.2) - H0, eb: h(x, y, z, 1, l + 0.2) - H[1] }; }, x: R`
**Datos.** Varillas de {{l}} mm; torres sobre un círculo efectivo de {{R}} mm a 90°, 210° y 330°. Punto: ({{x}}, {{y}}, {{z}}) mm.
**Torres.** A(0, {{ay:0}}), B({{bx:1}}, {{by:0}}), C({{cx:1}}, {{cy:0}}).
**Distancias en planta:** {{d0:1}}, {{d1:1}} y {{d2:1}} mm.
**Alturas de los carros:** $h=z+\sqrt{l^2-d^2}$:
$$ h_A={{h0:2}},\quad h_B={{h1:2}},\quad h_C={{h2:2}}\ \text{mm} $$
En el centro las tres valen {{H0:2}}: es la referencia para calibrar.
**Un paso de 0,1 mm en x** pide {{e0:0}}, {{e1:0}} y {{e2:0}} µm en cada torre. Tres motores para una línea recta, y nunca en la misma proporción.
**Inclinación de la varilla B:** {{an:0}}°. Por debajo de 20° el movimiento se vuelve impreciso y se acerca a la singularidad.
**Error de varilla.** Si las tres miden 0,2 mm más, el centro sube {{er:3}} mm y en este punto la torre B pide {{eb:3}} mm: la cama plana "se vuelve cóncava". Típico síntoma de delta mal calibrada.
**Interpretación.** Una raíz por torre: mínima matemática. La exactitud, en cambio, depende de conocer la geometría real.` },
lab: ['delta', { m: 'pp', f: 30, r: 0.12, x: 0, y: 0, z: -0.4, l: 0.16, a: 0.38, B: 0.13, P: 0.05 }, ['Sube la cadencia: ¿a qué ritmo crece la aceleración?', 'En modo manual lleva la mano al borde: ¿qué ángulo tienen los brazos?', 'Alarga el antebrazo y compara el volumen alcanzable.']],
ej: [
{ n: 1, g: (r) => ({ l: r.e(200, 320, 10), R: r.e(90, 130, 5), z: r.e(0, 100, 10) }), x: 'Impresora delta: varillas de {{l}} mm y radio efectivo {{R}} mm. ¿A qué altura están los carros con la boquilla en el centro y z = {{z}} mm? ¿Qué ángulo forman las varillas con la horizontal?', p: [['h1', 'Altura', 'mm'], ['a', 'Ángulo', '°']], s: ({ l, R, z }) => ({ h1: z + Math.sqrt(l * l - R * R), a: (Math.acos(R / l) * 180) / Math.PI }), h: ['Pitágoras.'], y: R`{{h1:2}} mm y {{a:1}}°.`, m: [[({ l, R }) => ({ a: (Math.asin(R / l) * 180) / Math.PI }), 'Ese es el ángulo con la vertical.']] },
{ n: 2, g: (r) => ({ A: r.e(2, 6), h1: r.e(3, 8), x: r.e(-10, 10), y: r.e(-10, 10), p: r.e(5, 15), q: r.e(20, 40), s2: r.e(-20, 20) }), x: d => `Una pata de Stewart va del anclaje de base a = (${d.q}, ${d.s2}, 0) cm al de plataforma. La plataforma no gira; su centro está en t = (${d.x}, ${d.y}, ${d.h1 * 10}) cm, y el anclaje está en b = (${d.p}, ${d.A}, 0) cm respecto a ese centro. ¿Qué longitud debe tener el actuador?`, p: [['l', 'Longitud', 'cm']], s: ({ A, h1, x, y, p, q, s2 }) => ({ l: Math.hypot(x + p - q, y + A - s2, h1 * 10) }), h: ['$\\ell=\\lVert\\mathbf t+R\\mathbf b-\\mathbf a\\rVert$ con $R=I$.'], y: R`{{l:2}} cm.`, m: [[({ A, h1, x, y, p, q, s2 }) => ({ l: Math.abs(x + p - q) + Math.abs(y + A - s2) + h1 * 10 }), 'La longitud es la raíz de la suma de cuadrados.']] },
{ n: 3, g: (r) => ({ d: r.e(100, 400, 25), c: r.e(60, 200, 10), m: r.e(5, 30) / 100, M: r.e(2, 6), n: r.e(3, 6) }), x: d => `Un delta recorre ${d.d} mm de ida y ${d.d} de vuelta, ${d.c} ciclos por minuto, con ley triangular (acelera la mitad, frena la otra). a) ¿Qué aceleración necesita? b) ¿Qué fuerza con ${f(d.m)} kg móviles? c) ¿Y un serial con ${d.M} kg móviles?`, p: [['a', 'Aceleración', 'm/s²'], ['F', 'Delta', 'N'], ['G', 'Serial', 'N']], s: ({ d, c, m, M }) => { const T = 30 / c, a = (4 * d) / 1000 / (T * T); return { a, F: m * a, G: M * a }; }, h: ['Cada viaje dura $30/c$ segundos.', 'Triangular: $a=4d/T^2$.'], y: R`{{a:1}} m/s²; {{F:1}} N contra {{G:0}} N.`, m: [[({ d, c }) => ({ a: (4 * d) / 1000 / (60 / c) ** 2 }), 'En un ciclo hay dos viajes: ida y vuelta.']] },
],
falla: { t: 'una delta que hace la primera capa cóncava', x: 'En una impresora delta, la boquilla queda bien en el centro, pero a 80 mm del centro está 0,25 mm más arriba en todas las direcciones por igual.', q: '¿Qué parámetro está mal?', l: ['El nivel de la cama', 'El radio efectivo (o el largo de varilla)', 'La temperatura', 'Un solo motor'], ok: 1, si: 'Un error **simétrico** que crece con el radio viene de un parámetro común a las tres torres.', no: ['Daría inclinación hacia un lado.', '', 'No depende del radio.', 'Rompería la simetría.'] },
preg: [
{ q: 'En un robot paralelo, la cinemática…', o: ['directa es fácil', 'inversa es fácil', 'no existe', 'es igual que en un serial'], ok: 1, si: 'Conocida la plataforma, cada pata es un problema aparte.', no: '¿Qué sabes si conoces la plataforma?' },
{ q: 'En una singularidad paralela (det A = 0), la plataforma…', o: ['no puede moverse', 'puede moverse con los motores frenados', 'gira sola siempre', 'se calienta'], ok: 1, si: 'Gana una libertad: pierde rigidez.', no: 'Compara con la serial, que pierde libertad.' },
{ q: 'El delta es rapidísimo sobre todo porque…', o: ['tiene motores potentes', 'los motores no se mueven y la masa móvil es mínima', 'usa aire', 'es pequeño'], ok: 1, si: 'F = ma, con m de gramos.', no: '¿Dónde están los motores?' },
],
explica: { q: 'Explica con la bandeja sostenida por tres personas las ventajas y la desventaja de un robot paralelo.', claves: ['Todos empujan lo mismo a la vez: es firme.', 'Nadie carga a otro: lo que se mueve pesa poco.', 'Los errores no se acumulan.', 'Se estorban: el espacio en que pueden moverla es pequeño.'] },
uso: R`
- **Empaque de alimentos.**
- **Simuladores de vuelo.**
- **Impresoras delta.**
- **Posicionamiento óptico:** hexápodos micrométricos.`,
ref: [['merlet', 'Robots paralelos: cinemática y singularidades'], ['siciliano', 'Mecanismos de cadena cerrada'], ['lynch', 'Cinemática de cadenas cerradas']],
};
