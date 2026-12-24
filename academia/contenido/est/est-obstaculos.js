import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Caminas por una acera llena con un destino en mente. No recalculas la ruta a cada paso: **esquivas**. Te corres medio metro, aceleras, frenas, y sigues hacia donde ibas.

El planificador global es el mapa del metro; el local son tus pies. Un robot necesita los dos: uno piensa lejos y despacio, el otro cerca y rápido.`,
teoria: R`
## Dos niveles
| | Global | Local |
|-|-|-|
| Mira | todo el mapa | 2–5 m |
| Ritmo | 1 Hz o bajo pedido | 10–50 Hz |
| Usa | A*, RRT | DWA, TEB, MPPI |
| Sabe de | paredes | personas, inercia, límites |

## La cuenta que lo gobierna todo
$$ d_{frenado}=v\,t_{reac}+\frac{v^2}{2a} $$ # Debe ser menor que el alcance del sensor. Si no, todo lo demás es adorno.

## Campos potenciales (Khatib, 1986)
La meta atrae, los obstáculos repelen:
$$ \mathbf F_a=-k_a(\mathbf q-\mathbf q_m),\qquad\mathbf F_r=k_r\left(\frac1d-\frac1{d_0}\right)\frac1{d^2}\,\hat{\mathbf n}\quad(d<d_0) $$ # n̂: del obstáculo al robot. Más allá de d₀, nada.
Elegante, rapidísimo y con un defecto grave: **mínimos locales**. En una U, las fuerzas se cancelan y el robot se queda mirando la meta a través de la pared. También oscila en pasillos estrechos.

## Ventana dinámica, DWA (Fox, Burgard y Thrun, 1997)
Piensa en **velocidades**, no en posiciones:
1. Velocidades alcanzables en $\Delta t$: $v\pm a\Delta t$, $\omega\pm\alpha\Delta t$.
2. Descartar las que no permiten frenar a tiempo:
$$ v\le\sqrt{2\,a\,d_{libre}} $$
3. Simular cada par $(v,\omega)$ 1–3 s: un arco.
4. Elegir la mejor nota: $\alpha\,\text{rumbo}+\beta\,\text{distancia}+\gamma\,\text{velocidad}$.
Respeta la inercia: nunca ordena algo imposible.

## Más modernos
**TEB:** una banda elástica que se optimiza en tiempo y forma. **MPPI:** lanza miles de trayectorias al azar y promedia las buenas. **MPC:** optimiza con restricciones.

## Obstáculos que se mueven
**Tiempo hasta el choque:** con posición relativa $\mathbf p$ y velocidad relativa $\mathbf v$,
$$ t^*=-\frac{\mathbf p\cdot\mathbf v}{\lVert\mathbf v\rVert^2},\qquad d_{min}=\lVert\mathbf p+\mathbf v\,t^*\rVert $$ # Momento y distancia de máximo acercamiento. Si t* < 0, ya se alejan.
**Obstáculo de velocidad:** el conjunto de velocidades que llevan a chocar. Con otros robots, cada uno cede la mitad (ORCA).

## Personas
No basta no chocar: **1,2 m** de respeto, pasar por detrás, frenar con suavidad, moverse de forma predecible.

## Cuando se atasca
Recuperación por etapas: esperar, limpiar el mapa local, girar en el sitio, retroceder, pedir otra ruta global, pedir ayuda.
!ojo La parada de emergencia y el sensor de seguridad **no** pasan por este código: van por un circuito independiente.`,
form: [[R`d=vt_r+\dfrac{v^2}{2a}`, 'Distancia para detenerse'], [R`v\le\sqrt{2ad}`, 'Velocidad admisible'], [R`F_r=k_r\left(\frac1d-\frac1{d_0}\right)\frac1{d^2}`, 'Repulsión'], [R`t^*=-\dfrac{p\cdot v}{\lVert v\rVert^2}`, 'Máximo acercamiento']],
ejemplo: { t: 'Un robot de reparto y una persona', d: { v: 1.2, tr: 0.25, a: 0.8, s: 3, T: 0.1, al: 2, px: 4, py: -2, vx: -0.6, vy: 0.9, ka: 1, kr: 0.4, d0: 1.2, d: 0.6 }, c: ({ v, tr, a, s, T, al, px, py, vx, vy, ka, kr, d0, d }) => { const df = v * tr + (v * v) / 2 / a, t = -(px * (vx - v) + py * vy) / ((vx - v) ** 2 + vy ** 2), X = px + (vx - v) * t, Y = py + vy * t, v2 = 0.7, t2 = -(px * (vx - v2) + py * vy) / ((vx - v2) ** 2 + vy ** 2), Fr = kr * (1 / d - 1 / d0) / d / d; return { df, m: s - df, vm: -a * tr + Math.sqrt((a * tr) ** 2 + 2 * a * s), va: Math.sqrt(2 * a * 0.5), v1: v - a * T, v3: v + a * T, rx: vx - v, t, dm: Math.hypot(X, Y), t2, dm2: Math.hypot(px + (vx - v2) * t2, py + vy * t2), v2, Fr, F3: kr * (1 / 0.3 - 1 / d0) / 0.09 }; }, x: R`
**Datos.** El robot va a {{v}} m/s, reacciona en {{tr}} s, frena a {{a}} m/s² y ve a {{s}} m.
**¿Se detiene a tiempo?** $d=1{,}2(0{,}25)+\dfrac{1{,}44}{1{,}6}={{df:2}}$ m. Sobran {{m:1}} m. La velocidad máxima segura con ese sensor es {{vm:2}} m/s.
**Con un obstáculo a 0,5 m** en un arco candidato: $v\le\sqrt{2(0{,}8)(0{,}5)}={{va:2}}$ m/s. Ir por ahí a 1,2 queda **descartado**.
**Ventana en 0,1 s:** entre {{v1:2}} y {{v3:2}} m/s. No puede detenerse de golpe: por eso DWA solo examina lo posible.
**Una persona** a ({{px}}, {{py}}) m camina a ({{vx}}, {{vy}}) m/s. Velocidad relativa: ({{rx:1}}, {{vy}}).
$$ t^*={{t:2}}\ \text{s},\qquad d_{min}={{dm:2}}\ \text{m} $$
**Chocarían de frente.** Y ahora mismo están a cuatro metros y medio: a simple vista no parece urgente.
**Si el robot baja a {{v2}} m/s,** $d_{min}={{dm2:2}}$ m y ella pasa por delante, todavía demasiado cerca: hay que bajar otro poco o abrirse a un lado. Pero basta corregir **un poco y a tiempo**, no girar de golpe después.
**Con campos potenciales**, la repulsión a 0,6 m es {{Fr:2}} y a 0,3 m, {{F3:1}}: doce veces mayor. Esa subida brusca es la que hace temblar al robot junto a las paredes.
**Interpretación.** Anticipar convierte un problema de reflejos en uno de cortesía.` },
lab: ['obstaculos', { m: 'pot', e: 'u', kr: 0.4, d0: 0.8, v: 0.6, T: 1.6, y0: 0 }, ['En la U, mira dónde se cancelan las fuerzas.', 'Cambia a DWA en la misma escena.', 'En la escena con movimiento, sube el horizonte T: ¿esquiva antes?']],
ej: [
{ n: 1, g: (r) => ({ v: r.e(3, 30) / 10, t: r.e(5, 50, 5) / 100, a: r.e(5, 40, 5) / 10 }), x: d => `Un robot a ${f(d.v, 1)} m/s reacciona en ${f(d.t, 2)} s y frena a ${f(d.a, 1)} m/s². ¿Cuántos metros necesita para detenerse? ¿Y al doble de velocidad?`, p: [['d2', 'Distancia', 'm'], ['e', 'Al doble', 'm']], s: ({ v, t, a }) => ({ d2: v * t + (v * v) / 2 / a, e: 2 * v * t + (4 * v * v) / 2 / a }), h: ['$vt_r+v^2/2a$.'], y: R`{{d2:2}} m y {{e:2}} m.`, m: [[({ v, a }) => ({ d2: (v * v) / 2 / a }), 'Falta lo recorrido mientras reacciona.']] },
{ n: 2, g: (r) => ({ x: r.e(2, 8), y: r.e(-4, 4), u: r.e(-15, 0) / 10, w: r.e(-12, 12) / 10, v: r.e(4, 15) / 10 }), x: d => `Un robot avanza en +x a ${f(d.v, 1)} m/s. Una persona está a (${d.x}, ${d.y}) m y camina a (${f(d.u, 1)}, ${f(d.w, 1)}) m/s. ¿En cuánto tiempo estarán más cerca y a qué distancia?`, p: [['t', '$t^*$', 's'], ['m', 'Distancia', 'm']], piso: { t: 0.03, m: 0.02 }, s: ({ x, y, u, w, v }) => { const a = u - v, q = a * a + w * w, t = Math.max(0, -(x * a + y * w) / q); return { t, m: Math.hypot(x + a * t, y + w * t) }; }, h: ['Velocidad relativa = persona − robot.', '$t^*=-\\mathbf p\\cdot\\mathbf v/\\lVert\\mathbf v\\rVert^2$; si sale negativo, 0.'], y: R`{{t:2}} s; {{m:2}} m.`, m: [[({ x, y }) => ({ m: Math.hypot(x, y) }), 'Esa es la distancia de ahora.']] },
{ n: 3, g: (r) => ({ k: r.e(1, 10) / 10, d: r.e(2, 9) / 10, e: r.e(10, 20) / 10, X: r.e(1, 8), s: r.e(10, 50, 5) / 10, t: r.e(1, 5) / 10, a: r.e(5, 30, 5) / 10 }), x: d => `a) Un robot está a ${f(d.d, 1)} m de un obstáculo que queda en línea con la meta, a ${d.X} m. Con $k_a=1$, $k_r=${f(d.k, 1)}$ y $d_0=${f(d.e, 1)}$ m, ¿qué fuerza neta hacia la meta siente? b) Con sensor de ${f(d.s, 1)} m, reacción ${f(d.t, 1)} s y frenado ${f(d.a, 1)} m/s², ¿cuál es la velocidad máxima segura?`, p: [['F', 'Fuerza neta', ''], ['v', 'Velocidad', 'm/s']], piso: { F: 0.05 }, s: ({ k, d, e, X, s, t, a }) => ({ F: X - (k * (1 / d - 1 / e)) / d / d, v: -a * t + Math.sqrt(a * a * t * t + 2 * a * s) }), h: ['Atracción $k_aX$ menos repulsión.', 'Resuelve $vt+v^2/2a=s$.'], y: R`{{F:2}}; {{v:2}} m/s.`, m: [[({ s, a }) => ({ v: Math.sqrt(2 * a * s) }), 'Falta el tiempo de reacción.']] },
],
falla: { t: 'un robot hipnotizado frente a una mesa en U', x: 'Un robot con campos potenciales entra entre tres mesas y se queda oscilando sin salir, con la meta al otro lado. La fuerza total que calcula es casi cero.', q: '¿Cuál es la solución correcta?', l: ['Subir la atracción', 'Un planificador global que rodee, o detectar el atasco y pedir otra ruta', 'Subir la repulsión', 'Quitar los sensores'], ok: 1, si: 'Es un mínimo local: ningún ajuste de ganancias lo elimina en general.', no: ['Choca o se atasca más adelante.', '', 'Lo atasca más atrás.', 'No.'] },
preg: [
{ q: 'Si se duplica la velocidad, la distancia de frenado (sin reacción)…', o: ['se duplica', 'se cuadruplica', 'es igual', 'se reduce'], ok: 1, si: 'Va con v².', no: 'Mira la energía cinética.' },
{ q: 'DWA solo evalúa velocidades cercanas a la actual porque…', o: ['ahorra memoria', 'las demás no se alcanzan en un ciclo', 'son peligrosas', 'son feas'], ok: 1, si: 'La aceleración limita la ventana.', no: '¿Puede un robot pasar de 1 a 0 m/s en 0,1 s?' },
{ q: 'La parada de emergencia debe…', o: ['estar en el planificador local', 'ser independiente del programa de navegación', 'usar WiFi', 'ser opcional'], ok: 1, si: 'Si el programa falla, la seguridad no puede fallar con él.', no: '¿Qué pasa si se cuelga el computador?' },
],
explica: { q: 'Explica con la acera llena por qué un robot necesita dos planificadores.', claves: ['Uno sabe el destino y el camino general.', 'Otro esquiva lo que aparece ahora.', 'Recalcular todo a cada paso sería lento.', 'Esquivar sin plan puede dejarte encerrado.'] },
uso: R`
- **Robots de reparto y hospital.**
- **Drones en bosques.**
- **Autos:** frenado de emergencia.
- **Sillas de ruedas asistidas.**`,
ref: [['siegwart', 'Evitación de obstáculos'], ['lavalle', 'Planificación con realimentación'], ['nav2', 'Controladores locales']],
};
