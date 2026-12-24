import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Busca una moneda en tu bolsillo, sin mirar. La encuentras entre llaves y pelusa, la giras para tomarla de canto y la sacas. Un niño lo hace. El mejor robot del mundo, a duras penas.

Ajedrez, sí. Bolsillo, no. A eso se le llama **paradoja de Moravec**, y las manos son su mejor ejemplo.`,
teoria: R`
## Qué hace difícil una mano
- **Contacto que aparece y desaparece:** la dinámica cambia de golpe; las derivadas no existen justo ahí.
- **Muchas libertades** (16–24) y poca fuerza por dedo.
- **El objeto tapa** a la cámara justo cuando importa.
- Fricción desconocida, y objetos deformables.

## Cerradura de fuerza, con números
Cada contacto aporta un cono de fuerzas; juntos, un conjunto de fuerzas y momentos (*wrenches*) que el agarre puede resistir:
$$ G\,f=-w_{ext},\qquad f_i\in\text{cono}(\mu) $$ # G: matriz de agarre. Si el conjunto alcanzable contiene el origen en su interior, hay cerradura de fuerza.
**Calidad ε** (Ferrari–Canny): radio de la bola más grande, centrada en el origen, que cabe dentro. Es el peor empujón que aguanta.
Dos dedos con fricción (y contacto blando) cierran si la línea que los une cae dentro de ambos conos: $\lvert\alpha\rvert<\arctan\mu$.

## Mover dentro de la mano
|**Rodar**|la yema rueda sobre el objeto|
|**Deslizar**|controladamente, bajando la fuerza normal|
|**Gait de dedos**|soltar uno, recolocar, mientras los otros sostienen|
|**Pivotar**|apoyarse en la mesa: *destreza extrínseca*|
Relación de velocidades: $J_h\dot\theta=G^T\dot x_o$.

## Tacto
Matrices de presión, o cámaras que miran una goma por dentro (GelSight, DIGIT): geometría de contacto de décimas de milímetro, fuerza, y **deslizamiento incipiente** (los bordes resbalan antes que el centro). Corregir en menos de 50–100 ms evita la caída.

## Aprender
**Imitación.** Demostraciones teleoperadas → política que copia. Fallo típico: el **error se acumula**. Si en cada paso se equivoca con probabilidad ε, el costo crece como:
$$ J\sim\varepsilon\,T^2\ \ (\text{clonación simple})\qquad J\sim\varepsilon\,T\ \ (\text{con correcciones, DAgger}) $$ # Al salirse un poco, ve estados que nadie demostró.
Remedios: predecir **trozos** de acciones en vez de una por paso, políticas de difusión (representan varias maneras válidas en vez de promediarlas), y grabar recuperaciones.
**Refuerzo en simulación** con parámetros aleatorios (masa, fricción, retardo) y transferencia. Bueno para girar objetos en la mano.
**Modelos visión–lenguaje–acción:** preentrenados con muchos robots y texto; generalizan mejor las **instrucciones** que la destreza fina.
!abierto Datos (caros), evaluación comparable, tareas largas, objetos deformables y fiabilidad por encima del 99 %.

## Medir de verdad
Éxito por objeto **nuevo**, posición nueva, luz nueva. Número de intentos e intervalo. Tiempo por tarea. Intervenciones humanas por hora. Un video no es una medida.

## Ruta para seguir
Mason (fricción, empuje) → Murray (agarres) → una pinza con sensor táctil casero → imitación con 50 demostraciones en una tarea → mano de 3 dedos.`,
form: [[R`Gf=-w`, 'Equilibrio del agarre'], [R`\lvert\alpha\rvert<\arctan\mu`, 'Dos dedos: cerradura'], [R`J\sim\varepsilon T^2`, 'Error de la clonación simple'], [R`P=p^n`, 'Éxito de una tarea de n pasos'], [R`F_n\ge\frac{S\,m(g+a)}{n\mu}`, 'Apretar sin que resbale']],
ejemplo: { t: '¿Por qué una tarea «al 95 %» casi nunca termina?', d: { p: 0.95, n: 12, r: 0.8, T: 200, e: 0.002, N: 50, k: 46, ca: 10, m: 0.35, mu: 0.5, F: 6, tl: 60 }, c: ({ p, n, r, T, e, N, k, ca, m, mu, F, tl }) => { const P = p ** n, p2 = p + (1 - p) * r, q = k / N, z = 1.96, c = (q + (z * z) / (2 * N)) / (1 + (z * z) / N), h = (z * Math.sqrt((q * (1 - q)) / N + (z * z) / (4 * N * N))) / (1 + (z * z) / N), g = 9.81, W = m * g, cap = 2 * mu * F, t = tl / 1000; return { P: 100 * P, p2: 100 * p2, P2: 100 * p2 ** n, u: 100 * 0.99 ** n, ed: e * T, e2: e * T * T / 2, e3: e * (T / ca) ** 2 / 2 , q: 100 * q, lo: 100 * (c - h), hi: 100 * (c + h), W, cap, S: cap / W, al: (Math.atan(mu) * 180) / Math.PI, d: 1000 * 0.5 * g * t * t, dv: g * t * 1000, w: mu * F * 2 - W }; }, x: R`
**Tarea.** Preparar una taza: {{n}} pasos (abrir, tomar, verter…), cada uno con 95 % de éxito.
$$ P=0{,}95^{12}={{P:0}}\ \% $$
Con un 99 % por paso: {{u:0}} %. **La fiabilidad se multiplica.**
**¿Y si detecta su fallo y reintenta?** Con recuperación que resuelve el {{r}} de los casos, cada paso sube a {{p2:0}} %, y la tarea a **{{P2:0}} %**. Saber que fallaste vale más que fallar menos.
**El error que se acumula.** Una política clonada se desvía con probabilidad {{e}} por paso, {{T}} pasos por episodio. Cota lineal: {{ed:1}} desvíos. Cuadrática: $\varepsilon T^2/2={{e2:0}}$: se va del camino. Decidiendo por trozos de {{ca}} acciones, el horizonte efectivo baja a 20 decisiones: {{e3:1}}.
**«92 % de éxito»,** dice el artículo: {{k}} de {{N}}. Intervalo de 95 % (Wilson): de {{lo:0}} a {{hi:0}} %. Podría ser peor que el rival de 85 %.
**Sostener.** Objeto de {{m}} kg ({{W:1}} N), dos dedos, μ = {{mu}}, {{F}} N: aguantan {{cap:1}} N. Seguridad {{S:1}}. Los dedos pueden desalinearse hasta {{al:0}}° cada uno.
**Si resbala** y el sistema tarda {{tl}} ms en reaccionar, cae {{d:0}} mm y ya lleva {{dv:0}} mm/s. Alcanza a salvarlo. Con 200 ms serían 20 cm: no.
**Interpretación.** Tres números deciden: fiabilidad **por paso**, capacidad de notar el fallo, y milisegundos de tacto.` },
lab: ['agarre', { m: 0.35, mu: 0.5, F: 6, a: 0, in: 0, d: 0, ra: 6, S: 2 }, ['Inclina los dedos hasta salir del cono de fricción.', 'Descentra el agarre: ¿resbala o gira primero?', 'Sube la aceleración como si el brazo se moviera rápido.']],
ej: [
{ n: 1, g: (r) => ({ p: r.e(85, 99), n: r.e(3, 20), q: r.de([50, 70, 80, 90]) }), x: 'Una tarea tiene {{n}} pasos con {{p}} % de éxito cada uno. ¿Éxito total? Si se detecta el fallo y un reintento lo corrige el {{q}} % de las veces, ¿éxito por paso y total?', p: [['a', 'Sin recuperación', '%'], ['b', 'Por paso', '%', 0.002], ['c', 'Con recuperación', '%']], s: ({ p, n, q }) => { const b = p / 100 + (1 - p / 100) * (q / 100); return { a: 100 * (p / 100) ** n, b: 100 * b, c: 100 * b ** n }; }, h: ['Pasos en serie: se multiplican.'], y: R`{{a:1}} %; {{b:2}} %; {{c:1}} %.`, m: [[({ p, n }) => ({ a: Math.max(0, 100 - n * (100 - p)) }), 'Restar solo aproxima cuando los fallos son muy pocos: multiplica.']] },
{ n: 2, g: (r) => ({ m: r.e(5, 200, 5) / 100, u: r.e(2, 10) / 10, a: r.e(0, 10), S: r.e(15, 30) / 10, t: r.e(20, 200, 10) }), x: d => `Pinza de dos dedos, objeto de ${f(d.m, 2)} kg, μ = ${f(d.u, 1)}, aceleración vertical ${d.a} m/s², seguridad ${f(d.S, 1)}. ¿Fuerza por dedo? ¿Ángulo máximo de desalineación? Si empieza a resbalar en caída libre y se reacciona en ${d.t} ms, ¿cuántos mm cae?`, p: [['F', 'Por dedo', 'N'], ['g1', 'Ángulo', '°'], ['c', 'Caída', 'mm']], piso: { F: 0.02, c: 0.06 }, s: ({ m, u, a, S, t }) => ({ F: (S * m * (9.81 + a)) / (2 * u), g1: (Math.atan(u) * 180) / Math.PI, c: 4905 * (t / 1000) ** 2 }), h: ['Dos contactos con fricción.', '$\\frac12gt^2$.'], y: R`{{F:2}} N; {{g1:1}}°; {{c:1}} mm.`, m: [[({ m, u, a, S }) => ({ F: (S * m * (9.81 + a)) / u }), 'Hay **dos** dedos que frenan el deslizamiento.']] },
{ n: 3, g: (r) => ({ e: r.de([0.0005, 0.001, 0.002, 0.005]), T: r.e(100, 600, 50), h: r.de([5, 10, 20, 25]), N: r.e(20, 100, 10), f0: r.e(1, 6) }), x: d => `a) ε = ${f(d.e, 4)} por decisión y T = ${d.T} pasos. ¿Costo con clonación simple ($\\varepsilon T^2/2$)? ¿Y decidiendo por trozos de ${d.h} pasos (horizonte T/${d.h})? b) En ${d.N} pruebas hubo ${d.f0} fallos. ¿Tasa de éxito y límite inferior de Wilson al 95 %?`, p: [['a', 'Simple', ''], ['b', 'Por trozos', ''], ['s', 'Éxito', '%'], ['l', 'Límite inferior', '%', 0.01]], piso: { b: 0.0005 }, s: ({ e, T, h, N, f0 }) => { const q = 1 - f0 / N, z = 1.96, z2 = z * z; return { a: (e * T * T) / 2, b: (e * (T / h) ** 2) / 2, s: 100 * q, l: (100 * (q + z2 / (2 * N) - z * Math.sqrt((q * (1 - q)) / N + z2 / (4 * N * N)))) / (1 + z2 / N) }; }, h: ['Wilson: $\\dfrac{\\hat p+\\frac{z^2}{2N}\\pm z\\sqrt{\\frac{\\hat p(1-\\hat p)}{N}+\\frac{z^2}{4N^2}}}{1+z^2/N}$.'], y: R`{{a:1}} contra {{b:2}}; éxito {{s:1}} %, pero solo se asegura {{l:1}} %.`, m: [[({ e, T, h, N, f0 }) => ({ a: e * T, b: (e * T) / h, l: 100 * (1 - f0 / N) }), 'La clonación simple acumula con el **cuadrado** del horizonte; y una tasa medida no es una tasa asegurada.']] },
],
falla: { t: 'una política perfecta que tiembla y se congela', x: 'Un robot entrenado con 100 demostraciones esquiva un vaso. La mitad de las demostraciones pasaban por la izquierda y la otra mitad por la derecha. El robot va **directo al vaso**.', q: '¿Por qué?', l: ['Faltan datos', 'Promedió dos soluciones válidas: el promedio de izquierda y derecha es el centro', 'La cámara falla', 'El motor es débil'], ok: 1, si: 'Los datos son multimodales. Un modelo que representa la distribución (difusión, mezcla) elige **una**.', no: ['Con más datos iguales, promediaría mejor.', '', 'Lo ve perfectamente.', 'Va con toda decisión… al sitio equivocado.'] },
preg: [
{ q: 'La calidad ε de un agarre mide…', o: ['la fuerza máxima', 'el peor empujón que resiste', 'el peso', 'la velocidad'], ok: 1, si: 'Es el radio de la bola inscrita.', no: '¿Qué dirección te preocupa más?' },
{ q: 'Usar el borde de la mesa para girar un objeto es…', o: ['trampa', 'destreza extrínseca', 'un error', 'cerradura de forma'], ok: 1, si: 'El entorno es un dedo más.', no: '¿Quién aporta la fuerza que falta?' },
{ q: 'En clonación, el error se dispara porque…', o: ['la red es pequeña', 'al desviarse un poco ve situaciones que nadie demostró', 'hay ruido', 'faltan sensores'], ok: 1, si: 'Por eso ayuda grabar recuperaciones.', no: '¿Qué datos vio y cuáles no?' },
],
explica: { q: 'Explica por qué a un robot le resulta más fácil ganar al ajedrez que atarte un zapato.', claves: ['El tablero se conoce exacto; el cordón cambia de forma.', 'Cada contacto cambia las reglas.', 'La mano tapa lo que hace falta ver.', 'Son muchos pasos y basta con fallar uno.'] },
uso: R`
- **Almacenes:** tomar cualquier cosa.
- **Ensamblaje** de cables y conectores.
- **Hogar y asistencia.**
- **Prótesis de mano.**`,
ref: [['mason', 'Fricción, empuje y contacto'], ['murray', 'Agarres y manos multidedo'], ['sutton', 'Aprendizaje de políticas']],
};
