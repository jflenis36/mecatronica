import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Enciende un fósforo. Lo sacas de la caja empujando con la uña, lo ruedas entre dos dedos, lo giras, presionas contra el costado y lo deslizas. En tres segundos usaste empuje, rodadura, pivoteo y fricción controlada.

Agarrar y soltar es apenas la primera página de la manipulación. El resto usa el entorno, el deslizamiento y la gravedad como **dedos extra**.`,
teoria: R`
## Contactos
| Tipo | Transmite | Fuerzas |
|-|-|-|
| Punto sin fricción | normal | 1 |
| Punto con fricción | normal y tangencial | 3 |
| Dedo blando | además, giro sobre la normal | 4 |
Cada fuerza vive en su **cono de fricción**. Para calcular se aproxima con una pirámide de 4–8 aristas.

## ¿Es bueno este agarre?
Matriz de agarre $G$: junta fuerzas de contacto y llave (fuerza + momento) sobre el objeto:
$$ \mathbf w=G\,\mathbf f,\qquad\mathbf f\in\text{conos} $$
**Cierre de fuerza:** los contactos pueden generar llaves en **todas** las direcciones. En el plano, dos con fricción pueden bastar; en el espacio, tres dedos con fricción o dos blandos.
**Calidad** (Ferrari y Canny, 1992): la mayor perturbación, en la peor dirección, que resiste con fuerza de dedos unitaria. Es el radio de la bola más grande centrada en el origen dentro del conjunto de llaves posibles. Cero: algún empujón lo suelta.

## Fuerza interna
$$ \mathbf f=G^{+}\mathbf w+\mathbf f_N,\qquad G\,\mathbf f_N=0 $$ # G⁺w sostiene el objeto. f_N aprieta sin moverlo: es la que mantiene los dedos dentro de sus conos.

## Empujar: física del deslizamiento
Un objeto que se desliza despacio (cuasiestático) sigue la **superficie límite**. ¿Hacia dónde gira al empujarlo? **Regla de Mason:** votan tres líneas (los dos bordes del cono de fricción y la dirección de empuje) según de qué lado dejan el centro de fricción; gana la mayoría.
Empujar es útil: **centra** piezas sin sensores. Una barra en ángulo sobre una cinta las alinea todas.

## Destreza sin dedos
- **Rodar** entre los dedos.
- **Pivotear** usando la gravedad y soltando un poco.
- **Apoyar** contra la mesa o la pared (destreza extrínseca).
- **Dinámica:** lanzar, voltear como una tortilla.

## Dónde agarrar: percepción
**Clásico:** modelo 3D del objeto, estimar su pose, usar agarres precalculados.
**Aprendido:** una red mira la imagen de profundidad y puntúa candidatos. Entrenada con millones de agarres simulados alcanza 90–95 % en objetos nuevos y separados.
Representación usual: centro, ángulo y apertura en la imagen.

## Dos brazos
Al sostener lo mismo, los movimientos deben respetar una cadena cerrada: un error de 0,5 mm entre brazos rígidos genera fuerzas enormes. Solución: uno en posición y el otro en **impedancia**.

## Tacto
Sensores ópticos (una cámara mira la deformación de un gel) miden forma, fuerza y **deslizamiento incipiente**: los bordes del contacto resbalan antes que el centro. Detectarlo da decenas de milisegundos para apretar.

!abierto Objetos deformables, transparentes o apilados, y tareas largas con contacto, siguen siendo investigación activa.`,
form: [[R`w=Gf`, 'Matriz de agarre'], [R`f=G^+w+f_N`, 'Sostener más apretar'], [R`\lvert f_t\rvert\le\mu f_n`, 'Cono de fricción'], [R`\varepsilon=\min_{\lVert w\rVert=1}\dots`, 'Calidad del peor caso']],
ejemplo: { t: 'Dos dedos que sostienen y resisten un tirón', d: { m: 0.6, mu: 0.5, Fx: 3, w: 40, f: 12, e: 12 }, c: ({ m, mu, Fx, w, f: F, e }) => { const W = m * 9.81, nR = F + Fx / 2, nL = F - Fx / 2, t = W / 2, fm = W / 2 / mu + Fx / 2, M = W * e / 1000, dt = M / (w / 1000), tR = t + dt, tL = t - dt, fm2 = tR / mu + Fx / 2; return { W, nR, nL, t, uL: (100 * t) / (mu * nL), uR: (100 * t) / (mu * nR), fm, M, dt, tR, tL, need: tR / mu, u2: (100 * tR) / (mu * nL), fm2, ph: (Math.atan(mu) * 180) / Math.PI }; }, x: R`
**Datos.** Caja de {{m}} kg y {{w}} mm de ancho entre dos dedos, μ = {{mu}}. Alguien tira de lado con {{Fx}} N. Apriete interno: {{f}} N.
**Sostener.** El peso, {{W:2}} N, se reparte: {{t:2}} N tangenciales por dedo.
**El tirón** cambia las normales: un dedo queda en {{nR:1}} N y el otro en **{{nL:1}} N**.
**¿Quién resbala primero?** El menos cargado. Usa el {{uL:0}} % de su cono; el otro, el {{uR:0}} %.
**Apriete mínimo.** $\dfrac{W}{2\mu}+\dfrac{F_x}2={{fm:1}}$ N.
**Ahora el centro de masa está {{e}} mm corrido.** Aparece un momento de {{M:3}} N·m. Con dedos puntuales, solo lo equilibran tangenciales distintas: ±{{dt:2}} N.
Un dedo pasa a {{tR:2}} N y necesita $f_n\ge{{need:1}}$ N: con {{nL:1}} está al {{u2:0}} % de su cono, y el apriete mínimo sube a {{fm2:1}} N.
**Interpretación.** El apriete que sobraba queda casi sin margen por 12 mm de descuido. Por eso los planificadores buscan agarrar cerca del centro de masa antes que apretar más.` },
lab: ['agarre', { m: 0.6, mu: 0.5, F: 12, a: 0, in: 8, d: 12, ra: 6, S: 1 }, ['Lee qué parte del cono usa cada dedo.', 'Acerca el agarre al centro de masa y baja la fuerza.', 'Inclina 25°: ¿con qué μ vuelve a ser posible?']],
ej: [
{ n: 1, g: (r) => ({ n: r.e(5, 40), t: r.e(1, 30), mu: r.e(2, 9) / 10 }), x: d => `Un dedo aprieta con ${d.n} N normales y soporta ${d.t} N tangenciales, μ = ${f(d.mu, 1)}. ¿Resbala? ¿Qué ángulo forma la fuerza con la normal y cuánto abre el cono?`, p: [['q', '¿Resbala?', '', [['s', 'Sí'], ['n', 'No']]], ['a', 'Fuerza', '°'], ['c', 'Cono', '°']], s: ({ n, t, mu }) => ({ q: t > mu * n ? 's' : 'n', a: (Math.atan2(t, n) * 180) / Math.PI, c: (Math.atan(mu) * 180) / Math.PI }), h: ['$\\arctan(f_t/f_n)$ contra $\\arctan\\mu$.'], y: R`{{a:1}}° contra {{c:1}}°.`, m: [[({ n, t }) => ({ a: (Math.atan2(n, t) * 180) / Math.PI }), 'Ese es el ángulo con la superficie.']] },
{ n: 2, g: (r) => ({ m: r.e(2, 20) / 10, mu: r.e(3, 9) / 10, F: r.e(1, 10) }), x: d => `Dos dedos opuestos sostienen ${f(d.m, 1)} kg con μ = ${f(d.mu, 1)}. De lado, en la dirección de los dedos, tiran con ${d.F} N. ¿Qué apriete interno mínimo evita que resbale? Con ese apriete, ¿qué normal tiene el dedo más cargado?`, p: [['f1', 'Apriete', 'N'], ['N', 'Dedo cargado', 'N']], s: ({ m, mu, F }) => { const f1 = (m * 9.81) / 2 / mu + F / 2; return { f1, N: f1 + F / 2 }; }, h: ['El dedo descargado tiene $f-F/2$ y necesita $\\mu(f-F/2)\\ge mg/2$.'], y: R`{{f1:2}} N y {{N:2}} N.`, m: [[({ m, mu }) => ({ f1: (m * 9.81) / 2 / mu }), 'El tirón descarga uno de los dedos: súmale $F/2$.']] },
{ n: 3, g: (r) => ({ k: r.e(5, 200, 5), e: r.e(1, 20) / 10, m: r.e(5, 80, 5) / 10, i: r.e(200, 3000, 100), T: r.e(10, 60, 5), v: r.e(2, 20) }), x: d => `a) Dos brazos en posición, de ${d.k} N/mm cada uno, sostienen una viga rígida con ${f(d.e, 1)} mm de error entre ellos. ¿Qué fuerza interna aparece? b) ¿Y si uno pasa a impedancia de ${d.i} N/m? c) Un sensor táctil detecta deslizamiento incipiente ${d.T} ms antes; si luego resbalaría a ${d.v} mm/s, ¿cuántos mm se evitan reaccionando a tiempo durante esos ms?`, p: [['A', 'Rígidos', 'N'], ['B', 'Con impedancia', 'N'], ['x', 'Evitado', 'mm']], s: ({ k, e, i, T, v }) => { const q = i / 1000; return { A: (k / 2) * e, B: ((k * q) / (k + q)) * e, x: (v * T) / 1000 }; }, h: ['Dos resortes en serie.'], y: R`{{A:1}} N contra {{B:2}} N; {{x:2}} mm.`, m: [[({ k, e }) => ({ A: k * e }), 'Los dos brazos ceden: están en serie, $k/2$.']] },
],
falla: { t: 'una red que agarra bien en simulación y mal en la mesa', x: 'Una red para elegir agarres logra 95 % en simulación. En la mesa real, 60 %: falla sobre todo con objetos brillantes y negros.', q: '¿Dónde está la diferencia?', l: ['La pinza es débil', 'La imagen de profundidad real tiene huecos y ruido que la simulación no mostró', 'La red es pequeña', 'La mesa es alta'], ok: 1, si: 'El brillo y el negro engañan al sensor. Se simulan esos defectos (aleatorización) y se ajusta con datos reales.', no: ['Fallaría por peso, no por color.', '', 'En simulación acertaba.', 'No depende del color.'] },
preg: [
{ q: 'La fuerza interna de un agarre…', o: ['mueve el objeto', 'aprieta sin producir movimiento', 'es el peso', 'siempre es cero'], ok: 1, si: 'Está en el espacio nulo de G.', no: '¿Qué pasa si aprietas igual de los dos lados?' },
{ q: 'Empujar una pieza contra una barra inclinada sobre una cinta sirve para…', o: ['frenarla', 'alinearla sin sensores', 'pesarla', 'levantarla'], ok: 1, si: 'La mecánica reduce la incertidumbre por sí sola.', no: '¿Qué orientación tiene al final?' },
{ q: 'El deslizamiento incipiente se detecta porque…', o: ['suena', 'los bordes del contacto resbalan antes que el centro', 'cambia el color', 'sube la temperatura'], ok: 1, si: 'La presión es menor en el borde.', no: '¿Dónde es menor la fuerza normal?' },
],
explica: { q: 'Explica con el fósforo que manipular es mucho más que agarrar.', claves: ['Se empuja, se rueda, se gira y se apoya.', 'La mesa y la gravedad ayudan como dedos extra.', 'A veces conviene dejar que resbale un poco.', 'El tacto avisa cuándo apretar.'] },
uso: R`
- **Logística:** vaciar cajas con objetos mezclados.
- **Ensamblaje con dos brazos.**
- **Cocina y hogar.**
- **Prótesis con tacto.**`,
ref: [['mason', 'Mecánica de la manipulación robótica'], ['murray', 'Agarre, llaves y cierre de fuerza'], ['lynch', 'Agarre y manipulación']],
};
