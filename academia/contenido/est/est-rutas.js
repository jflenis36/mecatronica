import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Dejas caer una gota de tinta en un laberinto con agua. Se extiende por igual en todas direcciones; cuando toca la salida, el primer hilo que llegó es el camino **más corto**. Eso es Dijkstra.

Ahora imagina que la tinta supiera hacia dónde está la salida y se extendiera más de ese lado. Eso es A*. Mismo resultado, mucha menos tinta.`,
teoria: R`
## Del mundo a un grafo
**Espacio de configuración:** el robot se reduce a un punto y los obstáculos **engordan** lo que mide el robot. Planear para un punto es mucho más fácil.
Rejilla (4 u 8 vecinos), grafo de visibilidad, retícula de estados (con maniobras), o muestras al azar.

## Dijkstra (1959)
Expande siempre el nodo de menor costo acumulado $g(n)$. Óptimo con costos ≥ 0. $O((V+E)\log V)$ con montículo.

## A* (Hart, Nilsson y Raphael, 1968)
$$ f(n)=g(n)+h(n) $$ # g: lo ya recorrido. h: estimación de lo que falta.
- $h$ **admisible** (nunca exagera) → camino óptimo.
- $h$ **consistente** ($h(n)\le c(n,n')+h(n')$) → nunca reabre nodos.
- $h=0$: Dijkstra. $h$ perfecta: va directo.
| Movimiento | Heurística |
|-|-|
| 4 vecinos | Manhattan: $\lvert\Delta x\rvert+\lvert\Delta y\rvert$ |
| 8 vecinos | octil: $\max+(\sqrt2-1)\min$ |
| Cualquier dirección | euclidiana |
**A* ponderado:** $f=g+w\,h$ con $w>1$: muy rápido, y el camino cuesta **a lo sumo** $w$ veces el óptimo.

## Mapas de costo
No solo libre u ocupado: cerca de una pared cuesta más. Así el camino pasa **por el centro** de los pasillos en vez de rozar esquinas.

## Muchas dimensiones: muestreo
Un brazo de 6 ejes con 100 divisiones por eje tiene $10^{12}$ celdas. Imposible. En vez de llenar, **tantea**:
**PRM:** siembra puntos al azar, une vecinos sin choque; el mapa sirve para muchas consultas.
**RRT** (LaValle, 1998): un árbol crece hacia puntos al azar; explora solo. Rápido, camino feo.
**RRT*** (Karaman y Frazzoli, 2011): al agregar un nodo, elige el mejor padre y **reconecta** a los vecinos. Converge al óptimo con infinitas muestras. Radio:
$$ r_n=\gamma\left(\frac{\log n}{n}\right)^{1/d} $$
|**Completo en resolución**|A*: si hay camino en esa rejilla, lo halla; si no, lo dice|
|**Completo en probabilidad**|RRT: si hay camino, tarde o temprano lo halla; si no hay, **no se entera**|
Pasillos estrechos: la pesadilla del muestreo.

## Después: suavizar
Atajos al azar, splines, u optimización de trayectoria (CHOMP, TrajOpt). Para un auto, curvas factibles: Dubins (solo adelante) y Reeds–Shepp (con reversa).

## Mapa que cambia
**D* Lite** reaprovecha el cálculo anterior: solo recalcula lo afectado.`,
form: [[R`f=g+h`, 'A*'], [R`h=\max+(\sqrt2-1)\min`, 'Heurística octil'], [R`C\le w\,C^*`, 'Garantía de A* ponderado'], [R`r_n=\gamma(\log n/n)^{1/d}`, 'Radio de RRT*']],
ejemplo: { t: 'A* con una pared de por medio', d: { W: 5, H: 4 }, c: ({ W, H }) => { const mu = new Set(['2,1', '2,2', '2,3']), ini = [0, 2], fin = [4, 2], corre = (hf) => { const g = { [ini]: 0 }, ab = [[hf(ini), hf(ini), ini]], ce = new Set(), pa = {}, or = []; while (ab.length) { ab.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const [, , n] = ab.shift(); if (ce.has(`${n}`)) continue; ce.add(`${n}`); or.push(n); if (`${n}` === `${fin}`) break; for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const m = [n[0] + dx, n[1] + dy]; if (m[0] < 0 || m[1] < 0 || m[0] >= W || m[1] >= H || mu.has(`${m}`)) continue; const c = g[n] + 1; if (!(m in g) || c < g[m]) { g[m] = c; pa[m] = n; ab.push([c + hf(m), hf(m), m]); } } } return { g: g[fin], n: ce.size }; }, h = (n) => Math.abs(n[0] - 4) + Math.abs(n[1] - 2), A = corre(h), D = corre(() => 0), V = 2; return { h0: h(ini), g: A.g, na: A.n, nd: D.n, tot: W * H - 3, oc: 3 + (Math.SQRT2 - 1) * 2, eu: Math.hypot(3, 2), ma: 5, cel: 1e12, inf: 0.35 / 0.05, V }; }, x: R`
**Mundo.** Rejilla de {{W}}×{{H}}. Salida (0, 2), meta (4, 2). Pared en la columna 2, filas 1, 2 y 3; solo la fila 0 está libre. Cuatro vecinos, costo 1.
**Heurística** de Manhattan en la salida: $h={{h0}}$. Es optimista: ignora la pared.
**Expansión.** A* avanza recto, choca con la pared en (1, 2) y va probando casillas con $f=4$, luego $f=6$, luego $f=8$. Rodea por la fila 0.
**Costo final:** $g={{g}}$: el doble de lo que prometía $h$, y es óptimo.
**Casillas expandidas:** A*, {{na}}; Dijkstra, {{nd}}, de {{tot}} libres. En un mundo tan chico y tan tapado, la ventaja es poca. **Un obstáculo cóncavo es el peor caso de A***.
**Comparar heurísticas** de (0,0) a (3,2): Manhattan {{ma}}; octil {{oc:2}}; euclidiana {{eu:2}}. Si se permiten diagonales, Manhattan **exagera** y A* deja de ser óptimo.
**Engordar obstáculos.** Un robot de 0,35 m de radio en celdas de 5 cm: {{inf:0}} celdas de margen.
**Interpretación.** La heurística es conocimiento. Cuanto mejor sea, menos se busca; si miente por exceso, se pierde la garantía.` },
lab: ['rutas', { a: 'a*', d: true, inf: 0, n: 500, s: 4, v: 12 }, ['Compara cuántas celdas expanden Dijkstra, A* y el voraz.', 'Con RRT, repite con otra semilla: ¿sale el mismo camino?', 'Pasa a RRT* y sube n: ¿cómo cambia la longitud?']],
ej: [
{ n: 1, g: (r) => ({ x: r.e(1, 20), y: r.e(1, 20), g: r.e(0, 30) }), x: 'Un nodo tiene $g={{g}}$ y está a {{x}} columnas y {{y}} filas de la meta. ¿Cuánto vale $f$ con Manhattan? ¿Y con octil?', p: [['a', 'Manhattan', '', 0.001], ['b', 'Octil', '', 0.005]], s: ({ x, y, g }) => ({ a: g + x + y, b: g + Math.max(x, y) + (Math.SQRT2 - 1) * Math.min(x, y) }), h: ['$f=g+h$.'], y: R`{{a}} y {{b:2}}.`, m: [[({ x, y }) => ({ a: x + y }), 'Falta sumar $g$.']] },
{ n: 2, g: (r) => ({ a: r.e(1, 9), b: r.e(1, 9), c: r.e(1, 9), d: r.e(1, 9), e: r.e(1, 9), k: r.e(1, 9), w: r.de([1.5, 2, 3]) }), x: d => `Grafo: S–A cuesta ${d.a}, S–B ${d.b}, A–B ${d.c}, A–M ${d.d}, B–M ${d.e}. ¿Cuánto cuesta el camino más corto de S a M? Con A* ponderado $w=${f(d.w, 1)}$, ¿cuál es el peor costo que podría devolver?`, p: [['C', 'Óptimo', '', 0.001], ['P', 'Peor caso', '', 0.001]], s: ({ a, b, c, d, e, w }) => { const A = Math.min(a, b + c), B = Math.min(b, a + c), C = Math.min(A + d, B + e); return { C, P: w * C }; }, h: ['Primero, la mejor forma de llegar a A y a B.'], y: R`{{C}}; a lo sumo {{P:1}}.`, m: [[({ a, b, c, d, e }) => ({ C: Math.max(a + d, b + e) + c }), 'Prueba todos los caminos, también los que cruzan A–B, y toma el menor.']] },
{ n: 3, g: (r) => ({ n: r.e(3, 7), k: r.de([10, 20, 50, 100]), R: r.e(10, 60, 5), e: r.de([2.5, 5, 10]), p: r.e(1, 10), q: r.e(100, 1000, 100) }), x: d => `a) Un brazo de ${d.n} ejes con ${d.k} divisiones por eje: ¿cuántas celdas tiene su rejilla (da el exponente de 10)? b) Un robot de ${d.R} cm de radio en celdas de ${f(d.e, 1)} cm: ¿cuántas celdas engordan los obstáculos? c) Un pasillo ocupa el ${d.p} por mil del espacio: ¿qué probabilidad hay de que ${d.q} muestras uniformes no caigan nunca en él?`, p: [['E', 'Exponente', '', 0.005], ['I', 'Celdas', '', 0.001], ['P', 'Probabilidad', '%', 0.03]], piso: { P: 0.02 }, s: ({ n, k, R, e, p, q }) => ({ E: n * Math.log10(k), I: Math.ceil(R / e - 1e-9), P: 100 * (1 - p / 1000) ** q }), h: ['$k^n$; redondeo hacia arriba; $(1-p)^N$.'], y: R`10^{{E:1}}; {{I}}; {{P:2}} %.`, m: [[({ n, k }) => ({ E: Math.log10(n * k) }), 'Los ejes se multiplican entre sí: $k^n$.']] },
],
falla: { t: 'un A* que da caminos más largos de lo necesario', x: 'En una rejilla con diagonales, A* devuelve rutas 8 % más largas que Dijkstra. La heurística usada es Manhattan.', q: '¿Por qué?', l: ['Dijkstra está mal', 'Manhattan exagera cuando hay diagonales: no es admisible', 'La rejilla es pequeña', 'Falta memoria'], ok: 1, si: 'Un paso diagonal cuesta 1,41 y Manhattan lo cuenta como 2. Usa octil.', no: ['Dijkstra es óptimo con costos positivos.', '', 'No afecta la optimalidad.', 'No.'] },
preg: [
{ q: 'A* con h = 0 es…', o: ['voraz', 'Dijkstra', 'RRT', 'aleatorio'], ok: 1, si: 'Sin pista, se extiende igual a todos lados.', no: '¿Qué queda de f?' },
{ q: 'Si RRT lleva un minuto sin hallar camino…', o: ['no existe', 'no se puede concluir nada', 'hay un error', 'el robot es grande'], ok: 1, si: 'Solo es completo en probabilidad.', no: '¿Puede demostrar que no hay?' },
{ q: 'Engordar los obstáculos sirve para…', o: ['verlos mejor', 'tratar al robot como un punto', 'ir más rápido', 'ahorrar memoria'], ok: 1, si: 'Así basta comprobar un punto.', no: '¿Qué forma tiene el robot en el espacio de configuración?' },
],
explica: { q: 'Explica con la tinta en el laberinto la diferencia entre Dijkstra y A*.', claves: ['La tinta se extiende igual en todas direcciones.', 'El primer hilo que llega es el camino más corto.', 'A* empuja la tinta hacia la meta.', 'Si la pista no exagera, el resultado es igual de corto.'] },
uso: R`
- **GPS del auto.**
- **Robots móviles:** planificador global.
- **Brazos:** RRT en MoveIt.
- **Videojuegos.**`,
ref: [['lavalle', 'Búsqueda y planificación por muestreo'], ['russell', 'Búsqueda informada'], ['cormen', 'Caminos mínimos']],
};
