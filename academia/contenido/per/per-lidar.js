import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Entras a un cuarto oscuro con un puntero láser y un cronómetro imposiblemente rápido. Disparas en cada dirección, mides cuánto tarda la luz en volver, y dibujas un punto. Tras una vuelta completa tienes el contorno del cuarto.

Eso es un LiDAR. Y si marcas también **por dónde pasó la luz sin chocar**, obtienes algo todavía más valioso: el espacio libre.`,
teoria: R`
## Cómo mide
**Tiempo de vuelo:** $r=\tfrac12c\,\Delta t$. Un centímetro son 67 picosegundos.
**Triangulación** (económicos): el punto reflejado cae en un sensor lineal, $r=fB/x$. Como en estéreo, el error crece con $r^2$.
**Fase** y **FMCW:** más precisos; el último también mide velocidad.
Datos típicos 2D: 0,1–12 m, resolución 0,25–1°, 5–15 vueltas por segundo.

## Del barrido al plano
$$ x_i=r_i\cos\alpha_i,\quad y_i=r_i\operatorname{sen}\alpha_i $$ # α_i = α_min + i·Δα, en ejes del sensor. Luego T_robot^sensor y T_mundo^robot.
Separación entre puntos vecinos: $r\,\Delta\alpha$. A 10 m con 1°, 17 cm: una pata de silla cabe entre dos rayos.
**Deformación por movimiento:** en una vuelta de 0,1 s a 1 m/s el robot avanza 10 cm; cada rayo salió de un lugar distinto. Se corrige con odometría.

## Rejilla de ocupación
Se divide el piso en celdas; cada una guarda la probabilidad de estar ocupada. En **log-odds**, Bayes se vuelve una suma:
$$ l=\log\frac p{1-p},\qquad l\leftarrow l+l_{medida} $$ # l = 0: desconocido (p = 0,5). Positivo: ocupado. Negativo: libre.
$$ p=\frac{1}{1+e^{-l}} $$
Para cada rayo: las celdas que atraviesa reciben $l_{libre}$ (por ejemplo −0,4) y la última, $l_{ocup}$ (+0,85). El recorrido se traza con **Bresenham**.
**Saturar** entre ±5 o así: si no, una celda vista libre mil veces tardaría otras mil en aceptar que alguien puso una caja.
!aprox Se suponen celdas independientes y mundo quieto. Falso en ambos casos, y aun así funciona.

## Extraer rectas y objetos
**Dividir y unir:** une los extremos; si algún punto queda lejos, corta ahí y repite. **Grupos:** nuevo objeto cuando el salto entre vecinos supera un umbral que crece con $r$.
Tramos rectos → paredes. Dos arcos de 10–15 cm a la altura correcta → piernas de una persona.

## Emparejar barridos
Dos barridos seguidos deben coincidir tras mover el robot: **ICP** o correlación sobre una rejilla. Da odometría láser, mucho mejor que las ruedas.
**Pasillo degenerado:** entre dos paredes paralelas lisas, avanzar no cambia nada. Ningún algoritmo lo arregla: falta información.

## Tres dimensiones
16–128 haces, millones de puntos por segundo. Para ahorrar: quitar el suelo, **octomapas** (árbol de cubos) o mapas de altura.
Vidrio, espejo, negro mate, lluvia y polvo: los enemigos de siempre.`,
form: [[R`r=c\,\Delta t/2`, 'Tiempo de vuelo'], [R`l=\log\frac{p}{1-p}`, 'Log-odds'], [R`l\leftarrow l+l_{med}`, 'Bayes como suma'], [R`s=r\,\Delta\alpha`, 'Separación entre puntos']],
ejemplo: { t: 'Tres disparos sobre la misma celda', d: { r: 3.2, a: 40, xr: 1, yr: 2, th: 30, lo: 0.85, li: -0.4, res: 0.05, da: 0.5, v: 0.8, T: 0.1 }, c: ({ r, a, xr, yr, th, lo, li, res, da, v, T }) => { const D = Math.PI / 180, w = (a + th) * D, x = xr + r * Math.cos(w), y = yr + r * Math.sin(w), p = (l) => 1 / (1 + Math.exp(-l)); return { x, y, i: Math.floor(x / res), j: Math.floor(y / res), dt: ((2 * r) / 299792458) * 1e9, p1: p(lo), l2: 2 * lo, p2: p(2 * lo), l3: 2 * lo + li, p3: p(2 * lo + li), pl: p(li), n: Math.round(r / res), s: r * da * D * 100, ps: ((40 * li)).toFixed(0) * 1, up: Math.ceil(16 / lo), up2: Math.ceil(5 / lo), dm: v * T * 100 }; }, x: R`
**Situación.** Robot en ({{xr}}, {{yr}}) m mirando a {{th}}°. Un rayo a {{a}}° mide {{r}} m. Celdas de {{res}} m.
**Tiempo de vuelo:** {{dt:1}} ns.
**El punto:** $x=1+3{,}2\cos70^\circ={{x:2}}$, $y=2+3{,}2\operatorname{sen}70^\circ={{y:2}}$ m → celda ({{i}}, {{j}}). Antes, el rayo cruzó unas {{n}} celdas: todas suman evidencia de **libre**.
**La celda del impacto**, partiendo de 0:
| Medida | log-odds | Probabilidad |
|-|-|-|
| Choque | {{lo}} | {{p1:2}} |
| Choque | {{l2:2}} | {{p2:2}} |
| Paso libre | {{l3:2}} | {{p3:2}} |
Una medida contradictoria la hace dudar, pero no la borra.
**Por qué saturar.** Una celda vista libre 40 veces acumula {{ps}}. Si ponen una caja ahí, harían falta {{up:0}} impactos para llegar a 0,5. Con límite en −5, solo {{up2:0}}.
**Resolución angular.** Con {{da}}° entre rayos, a {{r}} m los puntos quedan a {{s:1}} cm.
**En movimiento.** A {{v}} m/s y {{T}} s por vuelta, el barrido se deforma {{dm:0}} cm si no se corrige.
**Interpretación.** El mapa no es una foto: es una **opinión** que se actualiza con cada rayo.` },
lab: ['lidar', { n: 90, R: 5, sg: 2, sp: 0, cr: false, res: 8 }, ['Haz clic en varios lugares: ¿qué zonas siguen desconocidas?', 'Baja a 24 rayos y busca huecos entre puntos.', 'Activa la puerta de cristal: ¿qué cree el mapa?']],
ej: [
{ n: 1, g: (r) => ({ r: r.e(10, 100, 5) / 10, a: r.e(-90, 90, 10), d: r.de([0.25, 0.33, 0.5, 1]) }), x: d => `Un rayo a ${d.a}° mide ${f(d.r, 1)} m. ¿Dónde está el punto, en ejes del sensor? ¿Cuántos cm lo separan del rayo vecino, con ${f(d.d, 2)}° de resolución?`, p: [['x', '$x$', 'm'], ['y', '$y$', 'm'], ['s', 'Separación', 'cm']], piso: { x: 0.02, y: 0.02 }, s: ({ r, a, d }) => { const D = Math.PI / 180; return { x: r * Math.cos(a * D), y: r * Math.sin(a * D), s: r * d * D * 100 }; }, h: ['Polar a cartesiano.', '$r\\,\\Delta\\alpha$ en radianes.'], y: R`({{x:2}}, {{y:2}}) m; {{s:1}} cm.`, m: [[({ r, a }) => { const D = Math.PI / 180; return { x: r * Math.sin(a * D), y: r * Math.cos(a * D) }; }, 'El ángulo se mide desde $x$: coseno para $x$.']] },
{ n: 2, g: (r) => ({ o: r.e(5, 12) / 10, l: r.e(2, 7) / 10, n: r.e(1, 5), m: r.e(1, 8) }), x: d => `Una celda desconocida recibe ${d.n} impactos (+${f(d.o, 1)}) y ${d.m} pasos libres (−${f(d.l, 1)}). ¿Log-odds final? ¿Probabilidad de estar ocupada?`, p: [['L', 'Log-odds', ''], ['p', 'Probabilidad', '']], piso: { L: 0.02, p: 0.004 }, s: ({ o, l, n, m }) => { const L = n * o - m * l; return { L, p: 1 / (1 + Math.exp(-L)) }; }, h: ['Se suman.', '$p=1/(1+e^{-l})$.'], y: R`{{L:2}} → {{p:3}}.`, m: [[({ n, m }) => ({ p: n / (n + m) }), 'No es una proporción de votos: cada medida pesa según su confianza.']] },
{ n: 3, g: (r) => ({ x: r.e(-3, 3), y: r.e(-3, 3), t: r.e(-150, 150, 15), r: r.e(10, 60, 5) / 10, a: r.e(-90, 90, 15), e: r.de([5, 10]), v: r.e(2, 20) / 10, h: r.de([5, 10, 15]) }), x: d => `Un robot en (${d.x}, ${d.y}) m mira a ${d.t}°. Un rayo a ${d.a}° mide ${f(d.r, 1)} m. ¿Dónde está el obstáculo en el mundo? ¿En qué columna de una rejilla de ${d.e} cm con origen en (−10, −10) m? A ${f(d.v, 1)} m/s y ${d.h} vueltas por segundo, ¿cuántos cm se deforma el barrido?`, p: [['X', '$x$', 'm'], ['Y', '$y$', 'm'], ['i', 'Columna', '', 0.012], ['d2', 'Deformación', 'cm']], piso: { X: 0.02, Y: 0.02, i: 1.01 }, s: ({ x, y, t, r, a, e, v, h }) => { const w = ((t + a) * Math.PI) / 180, X = x + r * Math.cos(w), Y = y + r * Math.sin(w); return { X, Y, i: Math.floor(((X + 10) * 100) / e + 1e-9), d2: (100 * v) / h }; }, h: ['Suma los ángulos.', '$\\lfloor(x-x_0)/res\\rfloor$.'], y: R`({{X:2}}, {{Y:2}}) m; columna {{i}}; {{d2:1}} cm.`, m: [[({ x, y, r, a }) => { const w = (a * Math.PI) / 180; return { X: x + r * Math.cos(w), Y: y + r * Math.sin(w) }; }, 'Falta sumar la orientación del robot.']] },
],
falla: { t: 'un mapa con paredes dobles', x: 'Al mapear, las paredes salen dobles y en abanico cada vez que el robot gira rápido. En línea recta el mapa es perfecto.', q: '¿Cuál es la causa más probable?', l: ['El láser está sucio', 'Desfase de tiempo entre barrido y orientación (o deformación por giro sin corregir)', 'Celdas muy grandes', 'Pared irregular'], ok: 1, si: 'A 90°/s, 50 ms de desfase son 4,5°: a 5 m, 40 cm. Sellos de tiempo correctos y corrección del barrido.', no: ['Fallaría también en recta.', '', 'Daría paredes gruesas, no dobles.', 'No depende del giro.'] },
preg: [
{ q: 'Un log-odds de 0 significa…', o: ['libre', 'ocupado', 'no se sabe', 'error'], ok: 2, si: 'p = 0,5.', no: 'Calcula p con l = 0.' },
{ q: 'Se limita el log-odds para que…', o: ['ahorre memoria', 'el mapa pueda cambiar de opinión', 'sea exacto', 'no haya negativos'], ok: 1, si: 'El mundo cambia; una certeza infinita no.', no: '¿Qué pasa si mueven un mueble?' },
{ q: 'En un pasillo largo y liso, emparejar barridos no detecta…', o: ['el giro', 'el avance a lo largo', 'la distancia a las paredes', 'nada'], ok: 1, si: 'Todo se ve igual tras avanzar.', no: '¿Qué cambia en el barrido si avanzas un metro?' },
],
explica: { q: 'Explica por qué un mapa hecho con láser guarda probabilidades y no simplemente "hay" o "no hay".', claves: ['Cada medida puede equivocarse.', 'Varias medidas iguales dan confianza.', 'Una contraria hace dudar, no borra.', 'Hay tres estados: libre, ocupado y todavía no sé.'] },
uso: R`
- **Aspiradoras y robots de almacén.**
- **Vehículos autónomos.**
- **Cortinas de seguridad** en fábricas.
- **Topografía** desde drones.`,
ref: [['thrun', 'Mapas de rejilla de ocupación'], ['siegwart', 'Sensores láser y extracción de rasgos'], ['fraden', 'Medición de distancia con luz']],
};
