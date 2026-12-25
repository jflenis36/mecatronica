const R = String.raw;
export default {
idea: R`
¿Cuántos números hacen falta para decir **exactamente** cómo está una silla en una habitación? Tres para dónde está y tres para cómo está girada: seis. Ni más ni menos. Tu brazo tiene siete articulaciones, y por eso puedes mover el codo sin mover la mano.

Contar esos números, los **grados de libertad**, es lo primero que se hace en robótica. En el libro los contaste en mecanismos planos; ahora, en el espacio.`,
teoria: R`
## Espacios distintos, nombres distintos
|**Espacio de configuración**|todas las posturas del robot; una coordenada por articulación|
|**Espacio de tarea**|lo que importa hacer: posición, orientación, o ambas|
|**Espacio de trabajo**|puntos que la herramienta alcanza|
|Espacio de trabajo **diestro**|puntos que alcanza con cualquier orientación|
Un cuerpo libre: 3 en el plano, 6 en el espacio.

## Contar: Grübler–Kutzbach
$$ M=\lambda\,(N-1-J)+\sum_{i=1}^{J}f_i $$ # λ = 3 plano, 6 espacial. N eslabones con el suelo, J articulaciones, fᵢ libertades de cada una.
| Articulación | $f$ |
|-|-|
| Giratoria (R), deslizante (P), helicoidal (H) | 1 |
| Cilíndrica (C), universal (U) | 2 |
| Esférica (S) | 3 |
Una cadena serie abierta de articulaciones simples tiene tantos GDL como motores. En las cerradas hay que contar.
!val La fórmula ignora geometrías especiales: un paralelogramo o el mecanismo de Bennett se mueven aunque dé 0. Da un **mínimo** cuando las restricciones se repiten.

## Suficiente, justo, sobrado
|$n<m$|no puede cumplir la tarea completa|
|$n=m$|un número **finito** de soluciones|
|$n>m$|**redundante**: infinitas; se usan para esquivar obstáculos o evitar singularidades|
Soldar en arco necesita 5 (girar el alambre sobre sí mismo no importa): un brazo de 6 es redundante para eso.

## Restricciones holonómicas y no holonómicas
**Holonómica:** quita posiciones, $h(\mathbf q)=0$. Un tren en su vía.
**No holonómica:** quita **velocidades** sin quitar posiciones. Un auto no puede ir de lado, y aun así puede estacionarse en cualquier lugar maniobrando:
$$ \dot x\sin\theta-\dot y\cos\theta=0 $$ # No se puede integrar para dar una relación entre posiciones.
Esa diferencia define cómo se planifica: [Robots diferenciales](#/leccion/tip-diferenciales).

## Marcos de referencia
Se pega un sistema de coordenadas a cada cosa: mundo $\{W\}$, base $\{B\}$, herramienta $\{T\}$, cámara $\{C\}$, objeto $\{O\}$. Regla de la mano derecha siempre. En robots móviles, por convención: **x adelante, y izquierda, z arriba**, en metros y radianes.
!uso El error más caro de la robótica no es de cálculo: es un vector expresado en un marco y usado en otro. Escribe siempre el marco en el nombre: ¦p_objeto_en_base¦.

## La topología importa
Una articulación giratoria no vive en una recta, sino en un círculo: 359° y 1° son vecinos. La diferencia correcta:
$$ \Delta=\operatorname{atan2}\big(\sin(a-b),\cos(a-b)\big) $$ # Siempre entre −180° y 180°.`,
form: [[R`M=\lambda(N-1-J)+\sum f_i`, 'Grübler–Kutzbach'], [R`r=n-m`, 'Grado de redundancia'], [R`\Delta=\operatorname{atan2}(\sin,\cos)`, 'Diferencia de ángulos']],
ejemplo: { t: 'Los grados de libertad de una plataforma Stewart y de un Delta', d: { N: 14, J: 18 }, c: ({ N, J }) => { const f = 6 * 1 + 6 * 2 + 6 * 3; return { f, M: 6 * (N - 1 - J) + f, M2: 6 * (N - 1 - J) + 6 + 36, Nd: 11, Jd: 15, Md: 3 * (8 - 1 - 9) + 0, fd: 3 + 12 * 3, Mt: 6 * (11 - 1 - 15) + 39, br: 7 - 6 }; }, x: R`
**Stewart (simulador de vuelo).** Una base, una plataforma y seis patas, cada una un cilindro (dos piezas). Unión U abajo, deslizante en medio, S arriba.
**Eslabones.** 2 + 6×2 = {{N}}. **Articulaciones.** 6×3 = {{J}}.
**Libertades.** Seis U (2), seis P (1) y seis S (3): {{f}}.
$$ M=6(14-1-18)+36={{M}} $$
Exactamente seis: posición y orientación completas, con seis motores.
**¿Y con S en los dos extremos?** Suma 42: $M=6(14-1-18)+42={{M2}}$. Las seis de más son cada pata girando sobre su propio eje: **libertades ociosas**, que no estorban.
**Delta.** Base, plataforma, 3 brazos y 6 barras: {{Nd}} eslabones; 3 giratorias y 12 esféricas: {{Jd}} uniones y {{fd}} libertades.
$$ M=6(11-1-15)+39={{Mt}} $$
Seis de ellas son otra vez barras girando sobre sí mismas: quedan **3**, y son traslaciones puras.
**Tu brazo.** 7 articulaciones para una tarea de 6: redundancia {{br}}. Es el codo que se mueve con la mano quieta.
**Interpretación.** Contar antes de dibujar avisa si faltan motores… o si el mecanismo se trabará.` },
lab: ['manipulador', { m: 'inv', x: 0.5, y: 0.15, z: 0.35, pit: 180, ma: true }, ['Cambia de solución: la misma pose de la mano con dos codos.', 'Lleva la herramienta al borde del espacio de trabajo: ¿qué orientaciones pierdes?', 'Pide la misma posición mirando arriba: ¿pertenece al espacio diestro?']],
ej: [
{ n: 1, g: (r) => ({ N: r.e(3, 8), j: r.e(2, 9) }), x: 'Un mecanismo **plano** tiene {{N}} eslabones (con el suelo) y {{j}} articulaciones de un grado. ¿Cuántos grados de libertad da la fórmula?', p: [['M', '$M$', '', 0.001]], piso: { M: 0.1 }, s: ({ N, j }) => ({ M: 3 * (N - 1) - 2 * j }), h: ['$M=3(N-1-J)+J$.'], y: R`$M={{M}}$. Cero: estructura. Negativo: hiperestática.`, m: [[({ N, j }) => ({ M: 3 * N - 2 * j }), 'El suelo no se mueve: usa N − 1.']] },
{ n: 2, g: (r) => { const s = r.de([1, -1]); return { a: -s * r.e(100, 178), b: s * r.e(100, 178) }; }, x: 'El robot mira a {{b}}° y debe mirar a {{a}}°. ¿Cuánto debe girar por el camino corto (con signo)?', p: [['d', 'Giro', '°', 0.005]], piso: { d: 0.3 }, s: ({ a, b }) => { let d = a - b; while (d > 180) d -= 360; while (d <= -180) d += 360; return { d }; }, h: ['Resta y lleva el resultado a (−180, 180].'], y: R`{{d}}°.`, m: [[({ a, b }) => ({ d: a - b }), 'Si pasa de 180°, conviene girar hacia el otro lado.'], [({ a, b }) => ({ d: b - a }), 'Es destino menos actual.']] },
{ n: 3, g: (r) => ({ k: r.e(3, 6), t: r.de([['UPS', 6, 2], ['RSS', 7, 2], ['RUS', 6, 2]]) }), x: d => `Un robot paralelo tiene ${d.k} patas de tipo ${d.t[0]} (cada pata: dos piezas y tres uniones) entre la base y la plataforma. ¿Cuántos eslabones y uniones hay? ¿Cuántos GDL da la fórmula espacial? Si cada pata RSS tiene una rotación ociosa, ¿cuántos son útiles?`, p: [['N', 'Eslabones', '', 0.001], ['J', 'Uniones', '', 0.001], ['M', 'Fórmula', '', 0.001], ['u', 'Útiles', '', 0.001]], piso: { M: 0.1, u: 0.1 }, s: ({ k, t }) => { const N = 2 + 2 * k, J = 3 * k, M = 6 * (N - 1 - J) + k * t[1]; return { N, J, M, u: M - (t[0] === 'RSS' ? k : 0) }; }, h: ['$N=2+2k$, $J=3k$.', 'Libertades por pata: U = 2, S = 3, P = R = 1.'], y: R`{{N}} eslabones, {{J}} uniones; $M={{M}}$; útiles: {{u}}.`, m: [[({ k, t }) => ({ M: k * t[1] }), 'Falta restar las restricciones: $6(N-1-J)$.']] },
],
falla: { t: 'un robot que gira casi una vuelta para moverse 10°', x: 'Un robot móvil mira a 175°. Se le pide ir a −175° y da 350° de vuelta por el lado largo.', cod: 'float error = objetivo - actual;   // -175 - 175\nw = Kp * error;', q: '¿Qué falta?', l: ['Más Kp', 'Normalizar la diferencia: los ángulos viven en un círculo', 'Un acelerómetro', 'Integral'], ok: 1, si: '`error = atan2(sin(e), cos(e))` da +10°.', no: ['Giraría mal más rápido.', '', 'El ángulo se conoce bien.', 'No cambia el signo.'] },
preg: [
{ q: 'Un brazo de 7 ejes para una tarea de 6 dimensiones es…', o: ['defectuoso', 'redundante', 'subactuado', 'plano'], ok: 1, si: 'Puede mover el codo sin mover la mano.', no: 'Compara $n$ y $m$.' },
{ q: 'Un auto puede llegar a cualquier posición y orientación, pero no moverse de lado. Su restricción es…', o: ['holonómica', 'no holonómica', 'inexistente', 'elástica'], ok: 1, si: 'Limita velocidades, no posiciones.', no: '¿Qué le está prohibido: un lugar o una dirección instantánea?' },
{ q: 'Grübler da M = 0 para un paralelogramo de tres barras paralelas iguales, y se mueve. ¿Por qué?', o: ['La fórmula está mal copiada', 'Una restricción se repite por la geometría especial', 'Tiene juego', 'Es espacial'], ok: 1, si: 'La fórmula solo cuenta, no mide.', no: '¿Aporta algo nuevo la tercera barra?' },
],
explica: { q: 'Explica qué es un grado de libertad con una silla y con tu brazo.', claves: ['Cada número independiente que hace falta para describir cómo está algo.', 'Una silla: tres para el lugar y tres para el giro.', 'Tu brazo tiene siete: uno de sobra.', 'Ese de sobra permite mover el codo con la mano quieta.'] },
uso: R`
- **Elegir** cuántos motores necesita un robot.
- **Detectar** mecanismos trabados en CAD.
- **Planificar** en el espacio de configuración.
- **Definir marcos** antes de programar nada.`,
ref: [['lynch', 'Espacio de configuración'], ['craig', 'Descripción espacial'], ['norton', 'Movilidad de mecanismos']],
};
