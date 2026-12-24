import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Pides un taxi en una ciudad desconocida. El conductor tiene un mapa, sabe dónde está, elige una ruta, esquiva un camión mal estacionado, y si la calle está cerrada **retrocede y busca otra**. Tú solo dijiste el destino.

Nav2 es ese conductor. Y como todo conductor, conviene saber cómo piensa, para entender por qué a veces se queda parado sin razón aparente.`,
teoria: R`
## Los servidores
|¦map_server¦|el mapa fijo|
|¦amcl¦|dónde estoy (¦map → odom¦)|
|¦planner_server¦|ruta global|
|¦controller_server¦|velocidades, 20 Hz|
|¦behavior_server¦|recuperaciones: girar, retroceder, esperar|
|¦bt_navigator¦|el árbol que decide a quién llamar|
|¦collision_monitor¦|última barrera antes de los motores|
Cada uno es un nodo con **ciclo de vida** y admite varios algoritmos como extensiones.

## Mapas de costo
Dos: **global** (todo el mapa) y **local** (ventana de 3–6 m que se mueve con el robot). Capas apiladas: estática, obstáculos, vóxeles, **inflado**.
$$ c(d)=252\,e^{-k(d-r_{ins})}\quad(d>r_{ins}) $$ # r_ins: radio inscrito. 254: choque seguro. 253: el centro del robot no puede estar ahí. k: cost_scaling_factor.
Radio de inflado generoso y $k$ pequeña: valles suaves, el robot va **por el centro**. Radio corto: roza las esquinas y se atasca.

## Planificadores
|NavFn, Smac 2D|robot circular u omnidireccional|
|Smac híbrido (Hybrid-A*)|forma de auto: respeta el radio de giro|
|Smac de retícula|cualquier forma, con maniobras precalculadas|

## Controladores
|**DWB**|ventana dinámica con críticos configurables|
|**Persecución pura regulada**|sigue la ruta fielmente; frena en curvas y cerca de obstáculos. Ideal para servicio e industria|
|**MPPI**|miles de trayectorias al azar; esquiva muy bien; más cálculo|
|**Rotation shim**|primero gira en el sitio, luego cede el control|

## El árbol
Calcular ruta (1 Hz) → seguirla → si falla: limpiar mapa local → girar → esperar → retroceder → rendirse. Se edita en XML, sin recompilar.

## Ponerlo a punto, en orden
1. **Odometría**: girar 10 vueltas y avanzar 5 m. Si falla aquí, nada más importa.
2. TF y huella del robot correctas.
3. Sensor: ¿aparecen los obstáculos donde están?
4. AMCL: ¿la nube de partículas se cierra?
5. Inflado.
6. Controlador: velocidades y aceleraciones **reales**, medidas.
!ojo Casi todo "Nav2 no funciona" es odometría, TF o aceleraciones optimistas.

## Leer lo que está pensando
En RViz muestra a la vez el mapa de costo global y el local, la ruta, la trayectoria elegida por el controlador y la nube de partículas. Con esas cinco cosas en pantalla, casi todo fallo se explica solo: una mancha de costo donde no hay nada es un sensor mal ubicado; una ruta que atraviesa una pared es un mapa viejo; una nube ancha es una localización perdida.

## Dónde no debe ir
Filtros de mapa: zonas prohibidas y de velocidad reducida, dibujadas sobre el plano.`,
form: [[R`c=252\,e^{-k(d-r)}`, 'Costo de inflado'], [R`r_{ins},\ r_{circ}`, 'Radios de la huella'], [R`v\,\Delta t+\frac{v^2}{2a}<\frac{L}2`, 'Ventana local suficiente']],
ejemplo: { t: 'Un robot que no quiere cruzar la puerta', d: { a: 0.5, b: 0.4, W: 0.9, res: 0.05, ki: 10, R: 0.35, k2: 3, v: 0.5, ac: 0.8, V: 3, T: 1.5 }, c: ({ a, b, W, res, ki, R, k2, v, ac, V, T }) => { const ri = b / 2, rc = Math.hypot(a, b) / 2, c = W / 2, C = (d, k) => 252 * Math.exp(-k * (d - ri)); return { ri, rc, c, lib: 100 * (c - ri), c1: C(c, ki), cm: C(0.3, ki), c2: C(c, k2), cm2: C(0.3, k2), h: 100 * (c - rc), fr: v * 0.05 + (v * v) / 2 / ac, me: V / 2, sm: v * T, n: Math.floor((2 * (c - ri)) / res) , w2: 100 * (W - 2 * 0.55)}; }, x: R`
**Datos.** Robot de {{a}}×{{b}} m; puerta de {{W}} m; celdas de {{res}} m.
**Radios de la huella.** Inscrito: {{ri:2}} m. Circunscrito: {{rc:2}} m.
**¿Cabe?** En el centro de la puerta hay {{c:2}} m a cada lado. Sobran {{lib:0}} cm respecto al radio inscrito y {{h:0}} cm respecto al circunscrito: **cabe incluso girando**.
**Entonces, ¿por qué no pasa?** Alguien puso un radio "seguro" de 0,55 m en vez de la huella real: para el planificador la puerta tiene {{w2:0}} cm de ancho libre. ¡Negativo! **No existe camino.**
**Con la huella correcta** y $k={{ki}}$: costo en el centro, {{c1:0}}; a 30 cm de un marco, {{cm:0}}. Hay un valle claro por el medio.
**Con $k={{k2}}$:** {{c2:0}} y {{cm2:0}}. El costo casi no baja: la puerta parece "cara" y, si hay otra ruta larga y despejada, la preferirá.
**La ventana local** de {{V}} m deja {{me:1}} m por delante. Para frenar desde {{v}} m/s bastan {{fr:2}} m. Simular {{T}} s son {{sm:2}} m: cabe.
**Interpretación.** El robot no es tonto: obedecía un número falso. Dale la geometría real y deja que el **costo**, no una mentira, produzca la prudencia.` },
lab: ['obstaculos', { m: 'dwa', e: 'pas', kr: 0.4, d0: 0.8, v: 0.6, T: 1.6, y0: 0 }, ['En el pasillo, cambia el horizonte T: ¿cuándo se vuelve torpe?', 'En la U, ¿qué haría un planificador global que aquí falta?', 'Escribe qué recuperación probarías primero.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(30, 90, 5), b: r.e(30, 90, 5), W: r.e(70, 120, 5) }), x: 'Un robot rectangular mide {{a}}×{{b}} cm. ¿Radio inscrito y circunscrito? Al pasar centrado por una puerta de {{W}} cm, ¿podría girar 360° ahí mismo sin tocar?', p: [['i', 'Inscrito', 'cm'], ['c', 'Circunscrito', 'cm'], ['q', '¿Gira?', '', [['s', 'Sí'], ['n', 'No']]]], s: ({ a, b, W }) => { const c = Math.hypot(a, b) / 2; return { i: Math.min(a, b) / 2, c, q: c < W / 2 ? 's' : 'n' }; }, h: ['Inscrito: medio lado corto. Circunscrito: media diagonal.'], y: R`{{i:1}} y {{c:1}} cm.`, m: [[({ a, b }) => ({ i: Math.max(a, b) / 2 }), 'El inscrito es el círculo más grande que cabe **dentro**.']] },
{ n: 2, g: (r) => ({ r: r.e(15, 40, 5), k: r.e(1, 10), d: r.e(5, 60, 5) }), x: d => `Radio inscrito ${d.r} cm y cost_scaling_factor ${d.k} (1/m). ¿Qué costo tiene una celda a ${d.r + d.d} cm del obstáculo? ¿A qué distancia del obstáculo el costo baja a 50?`, p: [['c', 'Costo', ''], ['x', 'Distancia', 'cm']], piso: { c: 0.6 }, s: ({ r, k, d }) => ({ c: 252 * Math.exp((-k * d) / 100), x: r + (100 * Math.log(252 / 50)) / k }), h: ['$252e^{-k(d-r)}$, en metros.'], y: R`{{c:0}}; {{x:0}} cm.`, m: [[({ r, k, d }) => ({ c: 252 * Math.exp((-k * (d + r)) / 100) }), 'La distancia se cuenta desde el radio inscrito.']] },
{ n: 3, g: (r) => ({ v: r.e(3, 15) / 10, a: r.e(3, 25) / 10, t: r.e(5, 30, 5) / 100, s: r.e(1, 3), L: r.e(3, 8), n: r.e(500, 2000, 500), q: r.e(20, 60, 4) }), x: d => `Un robot va a ${f(d.v, 1)} m/s, frena a ${f(d.a, 1)} m/s² y reacciona en ${f(d.t, 2)} s. La ventana local es de ${d.L} m y el controlador simula ${d.s} s. ¿Cuánto necesita para frenar? ¿Cuánto recorre la simulación? ¿Alcanza la ventana para ambas cosas? MPPI evalúa ${d.n} trayectorias de ${d.q} pasos a 20 Hz: ¿cuántos millones de estados por segundo?`, p: [['d2', 'Frenado', 'm'], ['h1', 'Horizonte', 'm'], ['w', '¿Alcanza?', '', [['s', 'Sí'], ['n', 'No']]], ['M', 'Estados', 'millones/s']], s: ({ v, a, t, s, L, n, q }) => { const d2 = v * t + (v * v) / 2 / a, h1 = v * s; return { d2, h1, w: Math.max(d2, h1) <= L / 2 ? 's' : 'n', M: (n * q * 20) / 1e6 }; }, h: ['El robot está en el **centro** de la ventana.'], y: R`{{d2:2}} m; {{h1:2}} m; {{M:2}} millones por segundo.`, m: [[({ v, a }) => ({ d2: (v * v) / 2 / a }), 'Falta el tiempo de reacción.']] },
],
falla: { t: 'un robot que se queda bailando junto a la meta', x: 'El robot llega a 5 cm del destino y empieza a girar a un lado y a otro sin terminar nunca. La tolerancia de meta es 1 cm y 0,5°.', q: '¿Qué ocurre?', l: ['El mapa está mal', 'Pide más precisión que la que dan localización y motores', 'Batería baja', 'El árbol está roto'], ok: 1, si: 'Si AMCL varía ±3 cm, nunca cumplirá 1 cm de forma estable. Tolerancia realista, o un acople fino con marcador o contacto.', no: ['Llegó al lugar correcto.', '', 'No bailaría.', 'Hace lo que debe: aún no llega.'] },
preg: [
{ q: 'Lo primero que se comprueba si Nav2 va mal es…', o: ['el árbol', 'la odometría', 'los colores del mapa', 'el planificador'], ok: 1, si: 'Todo lo demás se apoya en ella.', no: '¿Qué usa todo el resto?' },
{ q: 'Un auto con radio de giro mínimo necesita un planificador…', o: ['NavFn', 'Smac híbrido', 'cualquiera', 'ninguno'], ok: 1, si: 'Solo él produce curvas que el auto puede hacer.', no: '¿Puede un auto girar en el sitio?' },
{ q: 'El collision monitor existe porque…', o: ['reemplaza al planificador', 'es una barrera simple que actúa aunque el resto falle o se retrase', 'dibuja el mapa', 'ahorra batería'], ok: 1, si: 'Lee el sensor y frena, sin mapa ni plan. (No sustituye a la seguridad certificada.)', no: '¿Y si el controlador se atrasa?' },
],
explica: { q: 'Explica con el conductor de taxi las piezas de un sistema de navegación.', claves: ['Un mapa y saber dónde estás.', 'Una ruta general.', 'Esquivar lo que aparezca.', 'Un plan para cuando algo sale mal.'] },
uso: R`
- **Robots de reparto, limpieza e inspección.**
- **Almacenes.**
- **Tu proyecto de robot autónomo.**
- **Investigación:** cambiar solo el planificador y comparar.`,
ref: [['nav2', 'Conceptos, extensiones y puesta a punto'], ['siegwart', 'Planificación y navegación'], ['thrun', 'Localización']],
};
