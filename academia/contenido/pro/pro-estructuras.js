const R = String.raw;
export default {
idea: R`
En una cocina, los platos van apilados, los pedidos en fila, los condimentos en un estante con etiquetas y las urgencias primero. Nadie guarda todo en un cajón único. Elegir cómo guardar decide qué será fácil y qué será un suplicio.

Las estructuras de datos son los muebles de tu programa.`,
teoria: R`
## El catálogo y lo que cuesta
| Estructura | Buscar | Insertar | Para qué |
|-|-|-|-|
| Arreglo | $O(n)$; por índice $O(1)$ | $O(n)$ en medio | muestras, imágenes |
| Lista enlazada | $O(n)$ | $O(1)$ si ya estás ahí | poco usada en embebidos |
| Pila (LIFO) | – | $O(1)$ | llamadas, deshacer |
| Cola (FIFO) | – | $O(1)$ | mensajes entre tareas |
| Tabla hash | $O(1)$ promedio | $O(1)$ | nombre → valor |
| Árbol balanceado | $O(\log n)$ | $O(\log n)$ | datos ordenados que cambian |
| Montículo (heap) | mínimo $O(1)$ | $O(\log n)$ | cola de prioridad, A* |
| Grafo | según el recorrido | – | mapas, redes, dependencias |
!uso El arreglo gana más veces de lo que dice la teoría: los datos contiguos aprovechan la caché del procesador.

## La cola circular
La estructura más usada en firmware. Un arreglo fijo de tamaño $N$ y dos índices:
:::c
#define N 64                 // potencia de 2
static uint8_t q[N];
static volatile uint16_t ent = 0, sal = 0;
bool mete(uint8_t x) {
  uint16_t s = (ent + 1) & (N - 1);
  if (s == sal) return false;   // llena
  q[ent] = x; ent = s; return true;
}
bool saca(uint8_t *x) {
  if (ent == sal) return false; // vacía
  *x = q[sal]; sal = (sal + 1) & (N - 1); return true;
}
:::
Queda un hueco sin usar para distinguir llena de vacía. Con **un** productor y **un** consumidor funciona entre interrupción y programa sin bloquear nada.
Tamaño: si entran $\lambda_e$ por segundo durante una ráfaga $T$ y salen $\lambda_s$:
$$ N\ge(\lambda_e-\lambda_s)\,T+1 $$ # Y a largo plazo la salida debe superar a la entrada, o ninguna cola alcanza.

## Tablas hash
Una función convierte la clave en posición: $i=h(k)\bmod m$. Si dos coinciden hay **colisión**: se encadenan o se prueba la siguiente. Con factor de carga $\alpha=n/m$, buscar algo que no está con encadenamiento cuesta $1+\alpha$ en promedio. Por encima de 0,7 conviene agrandar.
!ojo Su peor caso es $O(n)$ y agrandarla cuesta $O(n)$ de golpe: cuidado en tiempo real.

## Montículo binario
Árbol guardado en un arreglo: los hijos de $i$ son $2i+1$ y $2i+2$. Cada padre es menor que sus hijos. Insertar es colgar al final y **subir**; sacar el mínimo es traer el último a la raíz y **bajar**: a lo sumo $\lfloor\log_2n\rfloor$ niveles.

## Grafos
Nodos y aristas. Con $V$ nodos y $E$ aristas:
|Matriz de adyacencia|$V^2$ celdas; consulta inmediata; para grafos densos|
|Lista de adyacencia|$V+E$; para casi todo: un mapa de carreteras tiene $E\approx3V$|
**BFS** (con cola) halla el camino con menos aristas; **DFS** (con pila) explora a fondo: ciclos, componentes, orden topológico. Con pesos: Dijkstra o A*, usando un montículo.

## Elegir
Pregunta en este orden: ¿qué operación hago más?, ¿cuántos datos como máximo?, ¿importa el orden?, ¿puedo pedir memoria mientras corro? En firmware, la última suele ser **no**.`,
form: [[R`N\ge(\lambda_e-\lambda_s)T+1`, 'Tamaño de una cola'], [R`\alpha=n/m`, 'Factor de carga de una hash'], [R`h=\lfloor\log_2n\rfloor`, 'Altura de un montículo'], [R`O((V+E)\log V)`, 'Dijkstra con montículo']],
ejemplo: { t: 'Dimensionar la cola de un GPS por puerto serie', d: { b: 115200, L: 600, T: 20, v: 10 }, c: ({ b, L, T, v }) => { const r = b / 10, dur = (L / r) * 1000, en = (r * T) / 1000; return { r, dur, en, N: 2 ** Math.ceil(Math.log2(en + 1)), us: 1e6 / r, avg: L * v, oc: (100 * L * v) / r }; }, x: R`
**Datos.** Un GPS envía {{v}} veces por segundo una ráfaga de {{L}} bytes a {{b}} baudios (10 bits por byte). El programa principal atiende la cola cada {{T}} ms como máximo.
**Incógnita.** Tamaño de la cola.

**Llegada.** $115200/10={{r:0}}$ bytes por segundo durante la ráfaga: uno cada {{us:0}} µs. La ráfaga dura {{dur:0}} ms.
**Peor caso.** Durante {{T}} ms nadie saca nada:
$$ N\ge{{r:0}}\times0{,}020={{en:0}}\ \text{bytes} $$
Potencia de 2 siguiente: **{{N}}**.
**Largo plazo.** Entran {{avg:0}} bytes/s en promedio; el enlace va al {{oc:0}} %. Cada visita debe vaciar **todo** lo acumulado, no sacar un solo byte.
**Interpretación.** Con una cola de 64 se perderían datos, pero solo cuando el programa estuviera ocupado: el clásico fallo "de vez en cuando". Por eso la función devuelve ¦false¦ al llenarse y conviene **contar** esas veces.` },
lab: ['rutas', { a: 'a*', d: true, inf: 0, n: 500, s: 4, v: 12 }, ['A* saca siempre el nodo más barato: es un montículo trabajando. Mira la frontera.', 'Cambia a Dijkstra: explora en todas direcciones. ¿Cuántos nodos más toca?', 'Prueba el voraz: ¿es óptimo?']],
ej: [
{ n: 1, g: (r) => ({ N: r.de([8, 16, 32]), e: r.e(5, 40), s: r.e(1, 4) }), x: 'Una cola circular de {{N}} posiciones empieza vacía (índices en 0). Entran {{s}} datos, salen {{s}}, y luego entran {{e}} más, pero solo caben {{N}} − 1. ¿Cuántos se rechazan? ¿En qué índice queda la entrada?', p: [['r', 'Rechazados', '', 0.001], ['i', 'Índice', '', 0.001]], piso: { r: 0.1, i: 0.1 }, s: ({ N, e, s }) => { const a = Math.min(e, N - 1); return { r: e - a, i: (s + a) % N }; }, h: ['Capacidad útil: $N-1$.', 'El índice avanza módulo $N$.'], y: R`Se rechazan {{r}}; la entrada queda en {{i}}.`, m: [[({ N, e }) => ({ r: Math.max(0, e - N) }), 'Un hueco queda libre siempre: caben N − 1.']] },
{ n: 2, g: (r) => ({ b: r.de([9600, 57600, 115200, 460800]), t: r.e(5, 100, 5) }), x: 'Por UART a {{b}} baudios (10 bits por byte) puede llegar una ráfaga continua. El programa puede tardar hasta {{t}} ms en atender. ¿Cuántos bytes debe guardar la cola? ¿Qué potencia de 2 eliges?', p: [['n', 'Bytes', ''], ['p', 'Tamaño', '', 0.001]], s: ({ b, t }) => { const n = (b / 10) * t / 1000; return { n, p: 2 ** Math.ceil(Math.log2(n + 1)) }; }, h: ['Bytes por segundo: baudios/10.', 'Recuerda el hueco libre.'], y: R`{{n:0}} bytes, así que {{p}}.`, m: [[({ b, t }) => ({ n: ((b / 8) * t) / 1000 }), 'Cada byte lleva bits de inicio y parada: 10 en total.']] },
{ n: 3, g: (r) => ({ w: r.e(50, 400, 10), h: r.e(50, 400, 10) }), x: 'Un mapa de celdas de {{w}}×{{h}} con 8 vecinos se guarda como grafo. ¿Cuántos nodos tiene? ¿Cuántos millones de celdas tendría la matriz de adyacencia? ¿Cuántas aristas dirigidas hay en la lista (ignora los bordes)?', p: [['v', 'Nodos', ''], ['m', 'Matriz', 'millones'], ['e', 'Aristas', '']], s: ({ w, h }) => ({ v: w * h, m: (w * h) ** 2 / 1e6, e: 8 * w * h }), h: ['Matriz: $V^2$.', 'Cada nodo, 8 salidas.'], y: R`$V={{v:0}}$; matriz de {{m:0}} millones de celdas; {{e:0}} aristas. En la práctica ni se guardan: los vecinos se calculan por índice.`, m: [[({ w, h }) => ({ e: 4 * w * h }), 'Dirigidas: cada una cuenta desde los dos lados.']] },
],
falla: { t: 'un A* que se vuelve lento', x: 'Un robot planea en un mapa de 100×100 en 5 ms. Con uno de 1000×1000 tarda 40 segundos. El programador guarda la frontera en una lista y busca el mínimo recorriéndola.', q: '¿Dónde está el cuello?', l: ['El mapa no cabe en memoria', 'Buscar el mínimo es O(n) en cada paso: hace falta un montículo', 'La heurística está mal', 'El procesador se calienta'], ok: 1, si: 'La frontera crece con el mapa y cada extracción la recorre entera. Con montículo pasa de miles de comparaciones a unas doce.', no: ['Si no cupiera, fallaría.', '', 'Encontraba bien el camino.', '8000 veces no es térmico.'] },
preg: [
{ q: 'Mensajes que deben atenderse en orden de llegada:', o: ['Pila', 'Cola', 'Montículo', 'Hash'], ok: 1, si: 'Primero en entrar, primero en salir.', no: '¿Cómo funciona la fila del banco?' },
{ q: '¿Por qué se evita la lista enlazada en firmware pequeño?', o: ['No funciona', 'Pide memoria en marcha y desperdicia en punteros', 'Es ilegal', 'Es muy rápida'], ok: 1, si: 'Además salta por toda la memoria.', no: '¿De dónde sale cada nodo nuevo?' },
{ q: 'Una tabla hash con α = 3 y encadenamiento…', o: ['falla', 'funciona, pero cada búsqueda recorre unas 3 entradas', 'es óptima', 'pierde datos'], ok: 1, si: 'Conviene agrandarla.', no: 'Hay más datos que casillas: ¿cuántos por casilla?' },
],
explica: { q: 'Explica con objetos de una cocina la diferencia entre pila, cola y cola de prioridad.', claves: ['Pila: los platos; sale el último que pusiste.', 'Cola: los pedidos; sale el primero que llegó.', 'Prioridad: sale el más urgente, sin importar cuándo llegó.', 'Se elige según qué necesitas sacar después.'] },
uso: R`
- **Puertos serie:** cola circular entre interrupción y programa.
- **Planificadores:** montículo en A* y en el RTOS.
- **ROS:** colas de mensajes con profundidad definida.
- **Configuración:** tabla de nombre a parámetro.
Para verlas llenarse y desbordarse: [Pila, cola circular y árbol](#/lab/estructura).`,
ref: [['cormen', 'Pilas, colas, tablas hash, montículos y grafos']],
};
