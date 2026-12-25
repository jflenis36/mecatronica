const R = String.raw;
export default {
idea: R`
Un paracaídas que abre perfecto… medio segundo tarde, no sirve. En tiempo real, **la respuesta correcta que llega tarde es una respuesta incorrecta**.

No se trata de ser rápido: se trata de ser **predecible**. Un sistema lento que siempre tarda 8 ms es mejor que uno veloz que a veces tarda 80.`,
teoria: R`
## Tres grados
|Duro|un plazo perdido es una catástrofe: airbag, control de vuelo|
|Firme|el resultado tardío ya no sirve, pero se tolera: un cuadro de video|
|Blando|tarde vale menos: una pantalla|

## El modelo
Cada tarea $i$: tiempo de cómputo en el **peor caso** $C_i$, periodo $T_i$, plazo $D_i$ (normalmente $D_i=T_i$).
$$ U=\sum_i\frac{C_i}{T_i} $$
Si $U>1$ es imposible. Si $U\le1$, depende de cómo se planifique.

## Prioridad fija: ritmo monótono (RM)
A menor periodo, mayor prioridad. Es la mejor asignación fija posible (Liu y Layland, 1973). Condición **suficiente**:
$$ U\le n\left(2^{1/n}-1\right) $$ # 1 tarea: 100 %; 2: 82,8 %; 3: 78,0 %; muchas: 69,3 %.
Superarla no significa fallar: significa que hay que hacer la cuenta exacta.

## Análisis de respuesta (exacto)
El instante crítico es cuando todas arrancan juntas:
$$ R_i=C_i+B_i+\sum_{j\in hp(i)}\left\lceil\frac{R_i}{T_j}\right\rceil C_j $$ # Se itera desde R = C hasta que no cambie. Cumple si R ≤ D. B es el bloqueo por secciones críticas de tareas de menor prioridad.

## Prioridad dinámica: EDF
Corre siempre la de plazo más próximo. Cumple si y solo si $U\le1$. Aprovecha todo, pero en **sobrecarga** se desploma en dominó; RM falla de manera ordenada, empezando por las tareas menos prioritarias.

## El peor caso (WCET)
Medir da un mínimo del máximo: nunca sabes si viste el peor. Se combina medición con datos extremos, conteo de ciclos y un margen de 20–50 %. Enemigos: caché, ¦malloc¦, lazos sin tope, impresión.

## Jitter: el enemigo del control
Un lazo diseñado para $T$ constante, con variación $\Delta$, equivale a añadir ruido y retraso. Regla: jitter < 5–10 % de $T$. Y el retardo resta fase:
$$ \Delta\varphi=360^\circ f_c\,t_{ret} $$ # Con cruce en 20 Hz, 5 ms cuestan 36° de margen de fase: puede volver inestable un lazo bueno.
Truco: lee y escribe en instantes fijos (por hardware) y deja que el cálculo varíe en medio.

## ¿Y Linux?
El Linux común es de promedio excelente y peor caso de milisegundos. Con **PREEMPT_RT** baja a 50–100 µs. Arquitectura típica: un computador con Linux planifica a 50 Hz y un micro cierra el lazo a 1 kHz.

## Diseñar para fallar bien
Vigila los plazos en marcha: si uno se pierde, cuéntalo; si se pierden varios, pasa a un estado seguro.`,
form: [[R`U\le n(2^{1/n}-1)`, 'Cota de ritmo monótono'], [R`R_i=C_i+\sum\lceil R_i/T_j\rceil C_j`, 'Respuesta exacta'], [R`U\le1`, 'EDF'], [R`\Delta\varphi=360f_ct`, 'Fase perdida por retardo']],
ejemplo: { t: '¿Cumplen las tres tareas?', d: { C1: 2, T1: 8, C2: 3, T2: 12, C3: 6, T3: 30 }, c: ({ C1, T1, C2, T2, C3, T3 }) => { const U = C1 / T1 + C2 / T2 + C3 / T3, it = [C3]; for (let i = 0; i < 20; i++) { const R = it.at(-1), n = C3 + Math.ceil(R / T1) * C1 + Math.ceil(R / T2) * C2; if (n === R) break; it.push(n); } return { U: U * 100, co: 100 * 3 * (2 ** (1 / 3) - 1), R2: C2 + C1, i1: it[1], i2: it[2] ?? it.at(-1), i3: it[3] ?? it.at(-1), R3: it.at(-1), mg: T3 - it.at(-1) }; }, x: R`
**Datos.** Cómputo/periodo en ms: {{C1}}/{{T1}}, {{C2}}/{{T2}} y {{C3}}/{{T3}}.
**Uso.** {{U:1}} %. Cota para tres tareas: {{co:1}} %. Está por debajo: **cumplen**, y ya podríamos parar. Hagamos la cuenta exacta para conocer el margen.
**Tarea 1.** $R_1=2$ ms.
**Tarea 2.** $R_2=3+\lceil R/8\rceil\cdot2={{R2}}$ ms ≤ 12 ✓.
**Tarea 3.** Se itera desde $R=6$:
$$ R=6+\left\lceil\tfrac{R}{8}\right\rceil2+\left\lceil\tfrac{R}{12}\right\rceil3 $$
6 → {{i1}} → {{i2}} → {{i3}}: se estabiliza en **{{R3}} ms**.
**Margen.** Quedan {{mg}} ms de los 30.
**Lectura física.** La tarea 3 necesita 6 ms de cálculo, pero termina mucho después porque es interrumpida varias veces.
**Interpretación.** Si ella leyera un sensor al empezar y moviera el motor al terminar, su retardo variaría entre 6 y {{R3}} ms: ese es el jitter que ve el control. Mejor que un temporizador escriba la salida al comienzo del siguiente periodo.` },
lab: ['rtos', { e: 'ind', m: 'fija', h: false, C1: 2, T1: 8, C2: 3, T2: 12, C3: 6, T3: 30 }, ['Comprueba en el diagrama la respuesta calculada para la tarea 3.', 'Sube su cómputo hasta que pierda un plazo con prioridad fija.', 'Con esos mismos valores pasa a EDF.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(1, 4), A: r.de([10, 12, 15]), b: r.e(2, 6), B: r.de([20, 25, 30]) }), x: 'Dos tareas: {{a}} ms cada {{A}} ms y {{b}} ms cada {{B}} ms. ¿Qué uso suman? ¿Se garantiza con la cota de ritmo monótono (82,8 %)?', p: [['u', 'Uso', '%'], ['s', '¿Garantizado?', '', [['s', 'Sí'], ['n', 'No concluye']]]], s: ({ a, A, b, B }) => { const u = 100 * (a / A + b / B); return { u, s: u <= 82.84 ? 's' : 'n' }; }, h: ['$\\sum C/T$.'], y: R`{{u:1}} %.`, m: [[({ a, A, b, B }) => ({ u: (100 * (a + b)) / (A + B) }), 'Suma las fracciones.']] },
{ n: 2, g: (r) => ({ a: r.e(1, 4), A: r.de([10, 12]), b: r.e(3, 8), B: r.de([25, 30, 40]) }), x: 'La tarea 1 usa {{a}} ms cada {{A}} ms (prioridad alta) y la 2 usa {{b}} ms cada {{B}} ms. ¿Cuál es la peor respuesta de la tarea 2? Itera la ecuación.', p: [['R', '$R_2$', 'ms', 0.005]], s: ({ a, A, b }) => { let R = b; for (let i = 0; i < 50; i++) R = b + Math.ceil(R / A) * a; return { R }; }, h: ['Empieza con $R={{b}}$.', '$R=C_2+\\lceil R/T_1\\rceil C_1$.'], y: R`$R_2={{R}}$ ms.`, m: [[({ b }) => ({ R: b }), 'La tarea 1 la interrumpe: suma esas veces.']] },
{ n: 3, g: (r) => ({ f: r.e(5, 40, 5), t: r.e(1, 8), m: r.e(45, 65, 5) }), x: 'Un lazo cruza ganancia 1 en {{f}} Hz con {{m}}° de margen de fase ideal. La implementación agrega {{t}} ms de retardo entre leer y actuar. ¿Cuántos grados se pierden? ¿Cuántos quedan? ¿Es aceptable (≥ 30°)?', p: [['p', 'Pierde', '°'], ['q', 'Queda', '°', 0.03], ['s', '¿Aceptable?', '', [['s', 'Sí'], ['n', 'No']]]], piso: { q: 0.5 }, s: ({ f, t, m }) => { const p = 0.36 * f * t; return { p, q: m - p, s: m - p >= 30 ? 's' : 'n' }; }, h: ['$\\Delta\\varphi=360\\,f\\,t$ con t en segundos.'], y: R`Pierde {{p:1}}°; quedan {{q:1}}°. Negativo significa inestable.`, m: [[({ f, t }) => ({ p: 0.18 * f * t }), 'Son 360° por periodo.']] },
],
falla: { t: 'un procesador medio vacío que a veces pierde plazos', x: 'Un equipo mide 45 % de uso medio de CPU y concluye que sobra capacidad. Agrega una tarea y, cada pocas horas, el control de motor pierde su plazo.', q: '¿Cuál fue el error de razonamiento?', l: ['Medir mal', 'Usar tiempos medios: los plazos dependen del peor caso y de cuándo coinciden las tareas', 'Pocas prioridades', 'El RTOS es malo'], ok: 1, si: 'Con peores casos el uso puede ser el doble. Se analiza la respuesta con los máximos.', no: ['La media estaba bien medida: no era la magnitud adecuada.', '', 'No se sabe.', 'Con otro ocurriría igual.'] },
preg: [
{ q: 'Tiempo real significa…', o: ['muy rápido', 'cumplir siempre el plazo', 'sin sistema operativo', 'en directo'], ok: 1, si: 'Predecible, no veloz.', no: 'Un control de invernadero puede ser de tiempo real con plazos de minutos.' },
{ q: 'Tres tareas con U = 85 % superan la cota de 78 %. Entonces…', o: ['fallan', 'puede que cumplan: hay que calcular la respuesta exacta', 'cumplen seguro', 'hay que usar Linux'], ok: 1, si: 'La cota es suficiente, no necesaria.', no: '¿Qué garantiza exactamente la cota?' },
{ q: 'En sobrecarga, EDF…', o: ['falla en cadena y sin orden claro', 'nunca falla', 'favorece a la más importante', 'baja la frecuencia'], ok: 0, si: 'Un retraso empuja a los siguientes.', no: '¿Qué plazo está más próximo cuando ya todos van tarde?' },
],
explica: { q: 'Explica por qué un sistema de tiempo real no es lo mismo que uno rápido, con el ejemplo del paracaídas.', claves: ['Lo que importa es cumplir el plazo siempre.', 'El promedio no sirve: basta una vez tarde.', 'Un sistema lento pero constante puede cumplir.', 'Se diseña con el peor caso, no con el habitual.'] },
uso: R`
- **Control de motores y vuelo.**
- **Frenos y airbags.**
- **Robots con Linux:** dividir entre computador y micro.
- **Audio en vivo:** un bloque tarde es un chasquido.`,
ref: [['buttazzo', 'Ritmo monótono, EDF y análisis de respuesta'], ['freertos', 'Medición de tiempos y tareas periódicas'], ['astrompid', 'Efecto del retardo en el lazo']],
};
