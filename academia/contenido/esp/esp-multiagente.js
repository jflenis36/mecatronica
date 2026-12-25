import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Diez mil estorninos giran a la vez y ninguno da la orden. Una colonia de hormigas encuentra el camino más corto y ninguna lo conoce.

Cada individuo sigue dos o tres reglas mirando solo a sus vecinos. La inteligencia no está **en** ninguno: está **entre** ellos. Lo difícil es el camino inverso: quieres un comportamiento del grupo, ¿qué regla le das a cada uno?`,
teoria: R`
## Tres reglas, una bandada
Reynolds (1987): **separación**, **alineación**, **cohesión**. Vicsek lo redujo a una: copia el rumbo promedio de tus vecinos, con ruido. Al bajar el ruido o subir la densidad, el grupo pasa de golpe del desorden al orden.
$$ \Phi=\frac1n\left\lvert\sum_i\frac{v_i}{\lvert v_i\rvert}\right\rvert $$ # Parámetro de orden: 0, cada quien por su lado; 1, todos a una.

## Consenso: la base matemática
$$ \dot x=-L\,x,\qquad L=D-A $$ # L: laplaciano del grafo. Converge al promedio si está conectado; velocidad fijada por λ₂, la conectividad algebraica.
| Red de n | λ₂ |
|-|-|
| Todos con todos | $n$ |
| Estrella | $1$ |
| Anillo | $2-2\cos(2\pi/n)$ |
| Línea | $2-2\cos(\pi/n)$ |
**Retardo máximo** común a todos: $\tau<\dfrac{\pi}{2\lambda_{max}}$. Más conexiones aceleran, y a la vez **toleran menos retardo**.

## Formaciones
|Por posición|cada uno conoce su lugar global; necesita GPS|
|Por desplazamiento|consenso sobre $x_i-d_i$; basta un norte común|
|Por **distancia**|solo mide distancias; exige grafo **rígido**|
Rígido en el plano: al menos $2n-3$ enlaces, bien repartidos. Con menos, la formación se deforma sin que nadie lo note.

## Cubrir un área
Algoritmo de Lloyd: cada robot calcula su celda de **Voronoi** y se mueve a su centro de masa ponderado:
$$ \dot p_i=-k\,(p_i-c_{V_i}) $$ # Baja un costo global usando solo a los vecinos. Llega a un mínimo local.

## Repartir trabajo
Óptimo central (húngaro, $O(n^3)$) o **subastas** entre vecinos: cada uno ofrece según su costo; el mejor postor gana. La subasta es rápida, no necesita jefe y en la práctica queda cerca del óptimo, aunque sin garantía de alcanzarlo.
Escalabilidad real: el **rendimiento por robot** sube, se estanca y baja, porque se estorban:
$$ S(n)=\frac{n}{1+\alpha(n-1)+\beta n(n-1)} $$ # Ley universal de escalabilidad (Gunther). Máximo en n* = √((1−α)/β).

## Estigmergia
Coordinarse **a través del entorno**: feromonas, marcas, un mapa compartido. No hace falta hablarse.

## Diseñar de arriba abajo
Del comportamiento global a la regla local no hay receta general. Vías: funciones de potencial, evolución de controladores, aprendizaje por refuerzo multiagente, y mucha simulación.
!abierto Garantías con fallos y mentirosos, heterogeneidad, y enjambres que un solo humano pueda **entender y mandar**.

## Seguridad colectiva
Barreras de control (CBF) para no chocar: se modifica lo mínimo posible la orden deseada para que la distancia jamás baje de la segura. Y un robot averiado no debe arrastrar al resto.

## Ruta para seguir
Consenso y Voronoi en simulación → 3–5 robots pequeños con cámara cenital → quitarle uno al grupo a mitad de tarea → ROS 2 con espacios de nombres.`,
form: [[R`\dot x=-Lx`, 'Consenso'], [R`\tau_{max}=\frac{\pi}{2\lambda_{max}}`, 'Retardo tolerable'], [R`2n-3`, 'Enlaces mínimos de una formación rígida'], [R`n^*=\sqrt{(1-\alpha)/\beta}`, 'Tamaño óptimo del equipo'], [R`t\approx\frac{\ln(1/\epsilon)}{k\lambda_2}`, 'Tiempo de consenso']],
ejemplo: { t: '¿Cuántos robots conviene meter en el almacén?', d: { n: 12, k: 0.5, al: 0.05, be: 0.004, q: 30, R: 20 }, c: ({ n, k, al, be, q }) => { const S = (m) => m / (1 + al * (m - 1) + be * m * (m - 1)), l2 = 2 - 2 * Math.cos((2 * Math.PI) / n), ns = Math.sqrt((1 - al) / be), lx = 4; return { l2, t: Math.log(20) / (k * l2), t2: Math.log(20) / (k * n), tm: Math.PI / (2 * k * lx), tm2: Math.PI / (2 * k * n), e: 2 * n - 3, ns, S5: q * S(5), S10: q * S(10), S15: q * S(15), S25: q * S(25), p5: q * S(5) / 5, p15: q * S(15) / 15, enl: (n * (n - 1)) / 2, S16: q * S(16) }; }, x: R`
**Parte 1: ponerse de acuerdo.** {{n}} robots promedian una medida con ganancia {{k}} s⁻¹.
| Red | λ₂ | Tiempo al 95 % | Retardo máximo |
|-|-|-|-|
| Anillo ({{n}} enlaces) | {{l2:2}} | **{{t:0}} s** | {{tm:2}} s |
| Todos con todos ({{enl}}) | {{n}} | **{{t2:1}} s** | {{tm2:2}} s |
Cuarenta y cinco veces más rápido… y con un tercio de la tolerancia al retardo. En una red inalámbrica saturada, 260 ms no es mucho.
Punto medio: anillo con unos pocos **atajos** al azar. Cinco atajos bastan para acercar mucho los extremos ("mundo pequeño").
**Parte 2: la formación.** Para mantener la forma midiendo solo distancias: $2(12)-3={{e}}$ enlaces bien repartidos. El anillo tiene {{n}}: se aplastaría como una cadena.
**Parte 3: ¿cuántos en el almacén?** Uno solo hace {{q}} pedidos/h. Medido: 5 % de trabajo que no se reparte y 0,4 % de estorbo por pareja.
| Robots | Total | Por robot |
|-|-|-|
| 5 | {{S5:0}} | {{p5:0}} |
| 10 | {{S10:0}} | |
| **15** | **{{S15:0}}** | {{p15:0}} |
| 25 | {{S25:0}} | |
Máximo en $n^*=\sqrt{0{,}95/0{,}004}={{ns:0}}$. El robot 16 **resta**. De 10 a 15 se gana muy poco: probablemente 10 sean la buena compra.
**¿Cómo subir el techo?** Bajar β: pasillos de un solo sentido, zonas, reservas de cruces. Vale más que comprar robots.
**Interpretación.** Un enjambre no es "más robots". Es una red, y las redes se atascan.` },
lab: ['enjambre', { m: 'ban', n: 14, R: 2.2, f: 'cir', k: 0.4, per: 0 }, ['Baja el alcance hasta que la bandada se parta.', 'Pierde mensajes a propósito: ¿cuánto tarda más el consenso?', 'Pasa a formación en V y quita conexiones.']],
ej: [
{ n: 1, g: (r) => ({ n: r.e(4, 30), k: r.e(1, 20) / 10 }), x: d => `Un anillo de ${d.n} robots hace consenso con ganancia ${f(d.k, 1)} s⁻¹. ¿λ₂? ¿Cuánto tarda en reducir el desacuerdo al 5 %? ¿Cuántos enlaces pediría una formación rígida por distancias en el plano?`, p: [['l', '$\\lambda_2$', ''], ['t', 'Tiempo', 's'], ['e', 'Enlaces', '', 0.001]], piso: { l: 0.0005 }, s: ({ n, k }) => { const l = 2 - 2 * Math.cos((2 * Math.PI) / n); return { l, t: Math.log(20) / (k * l), e: 2 * n - 3 }; }, h: ['$2-2\\cos(2\\pi/n)$.', '$\\ln20/(k\\lambda_2)$.'], y: R`λ₂ = {{l:3}}; {{t:1}} s; {{e}} enlaces.`, m: [[({ n, k }) => { const l = 2 - 2 * Math.cos(Math.PI / n); return { l, t: Math.log(20) / (k * l) }; }, 'Esa es la fórmula de una línea abierta, no de un anillo.']] },
{ n: 2, g: (r) => ({ a: r.e(1, 15) / 100, b: r.e(1, 20) / 1000, n: r.e(3, 30), q: r.e(10, 60, 5) }), x: d => `Equipo con α = ${f(d.a, 2)} y β = ${f(d.b, 3)}; un robot hace ${d.q} tareas/h. ¿Cuántas hacen ${d.n} robots? ¿Con cuántos se alcanza el máximo? ¿Conviene agregar otro más?`, p: [['T', 'Producción', '1/h'], ['m', '$n^*$', ''], ['c', '¿Agregar uno?', '', [['s', 'Sí, todavía suma'], ['n', 'No, resta']]]], s: ({ a, b, n, q }) => { const S = (m) => m / (1 + a * (m - 1) + b * m * (m - 1)); return { T: q * S(n), m: Math.sqrt((1 - a) / b), c: S(n + 1) > S(n) ? 's' : 'n' }; }, h: ['$S=n/(1+\\alpha(n-1)+\\beta n(n-1))$.'], y: R`{{T:0}} por hora; máximo cerca de {{m:1}} robots.`, m: [[({ n, q }) => ({ T: n * q }), 'Así sería sin nada compartido ni estorbos.'], [({ a, b, n, q }) => ({ T: (q * n) / (1 + a * (n - 1)) }), 'Falta el estorbo entre parejas, β.']] },
{ n: 3, g: (r) => ({ a: r.e(0, 9), b: r.e(0, 9), c: r.e(10, 20), k: r.e(1, 9) / 10, n: r.e(4, 12), t: r.e(5, 80, 5) / 100 }), x: d => `a) Tres robots en un pasillo de 0 a 20 m están en ${d.a}, ${d.a + 1 + d.b / 2 < d.c ? f(d.a + 1 + d.b / 2 - 0, 1) : f(d.a + 1, 1)} y ${d.c + 1} m. Con Lloyd, ¿a qué punto tiende el **primero** en este paso (centro de su celda de Voronoi)? b) ${d.n} robots, todos conectados con todos, ganancia ${f(d.k, 1)} s⁻¹: ¿qué retardo máximo toleran? ¿Son estables con ${f(d.t, 2)} s?`, p: [['c1', 'Centro', 'm'], ['m', 'Máximo', 's'], ['q', '¿Estables?', '', [['s', 'Sí'], ['n', 'No']]]], piso: { c1: 0.03 }, s: ({ a, b, c, k, n, t }) => { const y = a + 1 + b / 2 < c ? a + 1 + b / 2 : a + 1, m = Math.PI / (2 * k * n); return { c1: (a + y) / 4, m, q: t < m ? 's' : 'n' }; }, h: ['La celda del primero va de 0 al punto medio con su vecino.', 'Todos con todos: $\\lambda_{max}=n$.'], y: R`Centro en {{c1:2}} m; hasta {{m:3}} s.`, m: [[({ a, b, c }) => { const y = a + 1 + b / 2 < c ? a + 1 + b / 2 : a + 1; return { c1: (a + y) / 2 }; }, 'Ese es el **borde** de la celda; el centro está a la mitad, desde 0.']] },
],
falla: { t: 'un enjambre que colapsa al agregar robots', x: 'Con 8 robots en el almacén todo fluye. Con 20, se forman nudos en los cruces, la red WiFi se satura y la producción cae por debajo de la de 8.', q: '¿Qué haces?', l: ['Comprar 10 más', 'Medir α y β, separar zonas y reservar cruces antes de tocar la cantidad', 'Subir la velocidad', 'Quitar el control de choques'], ok: 1, si: 'El estorbo crece con el cuadrado. Se ataca su coeficiente, no se le echan más robots.', no: ['Empeora: ya pasaste n*.', '', 'Los cruces se atascan igual.', '¡Chocarían!'] },
preg: [
{ q: 'Más enlaces en la red de consenso…', o: ['solo mejoran', 'aceleran, pero toleran menos retardo', 'no cambian nada', 'la hacen más lenta'], ok: 1, si: 'λ₂ sube, y también λ_max.', no: 'Mira las dos columnas de la tabla.' },
{ q: 'Coordinarse dejando marcas en el entorno se llama…', o: ['consenso', 'estigmergia', 'subasta', 'Voronoi'], ok: 1, si: 'Como las hormigas.', no: '¿Quién habla con quién?' },
{ q: 'En un enjambre bien diseñado, perder un robot…', o: ['detiene todo', 'degrada un poco el resultado', 'no se nota nunca', 'crea caos'], ok: 1, si: 'Sin jefe no hay punto único de fallo.', no: '¿Había alguno imprescindible?' },
],
explica: { q: 'Explica cómo una bandada puede girar toda junta si ningún pájaro da la orden.', claves: ['Cada uno solo mira a sus vecinos.', 'Copia su dirección, se acerca y no choca.', 'El giro pasa de vecino en vecino, como una ola.', 'Con muy pocos vecinos o mucho ruido, se rompe.'] },
uso: R`
- **Almacenes** con cientos de robots.
- **Mapeo y búsqueda** en desastres.
- **Agricultura:** muchos pequeños en vez de uno grande.
- **Constelaciones de satélites y espectáculos de drones.**`,
ref: [['handbook', 'Sistemas multirrobot'], ['astrom', 'Consenso en redes'], ['lavalle', 'Planificación de varios robots']],
};
