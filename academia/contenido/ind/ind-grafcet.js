import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
"Primero baja, luego sujeta, luego sube, luego gira, luego suelta." Una receta. Ahora intenta escribirla con peldaños de escalera: cada uno debe recordar qué pasó antes, y pronto tienes treinta condiciones cruzadas que nadie se atreve a tocar.

GRAFCET dibuja la receta **como receta**: una casilla por paso, y entre casillas, lo que hay que esperar para seguir.`,
teoria: R`
## Dos símbolos
**Etapa:** un cuadrado numerado, activo o no. Tiene **acciones** a la derecha.
**Transición:** una raya con una condición (**receptividad**).
La etapa inicial lleva doble borde.

## Las cinco reglas de evolución (IEC 60848)
1. Al arrancar se activan solo las etapas iniciales.
2. Una transición se **franquea** si está validada (todas sus etapas anteriores activas) **y** su condición es cierta.
3. Al franquearla se activan todas las siguientes y se desactivan todas las anteriores, a la vez.
4. Varias transiciones franqueables se franquean **simultáneamente**.
5. Si una etapa se activa y desactiva a la vez, queda activa.

## Bifurcaciones
|**O (divergencia simple)**|elige **un** camino; las condiciones deben excluirse entre sí|
|**Y (barra doble)**|varios caminos **a la vez**|
|**Sincronización (barra doble)**|sigue cuando **todos** terminaron|
!ojo Abrir en Y y cerrar en O (o al revés) produce bloqueos o etapas duplicadas. Es el error de estructura más común.

## Acciones
|Continua|activa mientras dure la etapa|
|Condicionada|solo si además se cumple algo|
|Memorizada (S/R)|se enciende aquí y se apaga en otra etapa|
|Retardada, limitada|con temporizador|
Prefiere las continuas: al salir de la etapa, todo se apaga solo.

## A escalera, mecánicamente
Un bit $X_i$ por etapa. En dos bloques: primero **transiciones**, luego **salidas**.
$$ X_i=\left(X_{i-1}\,t_{i-1}+X_i\right)\cdot\overline{X_{i+1}}+\text{Init} $$ # Se activa con la anterior y su condición; se mantiene; la apaga la siguiente.
$$ Salida=X_2+X_5+\dots $$ # Cada salida, un solo peldaño: el O de las etapas que la usan.
En SFC (IEC 61131-3) se programa directamente así.

## Modos y seguridad
La receta es solo el modo automático. Faltan **manual**, **paso a paso**, **puesta en origen** y **parada**. ¿Qué hace cada salida al pulsar emergencia? Con una pieza en la pinza, "todo a cero" puede dejarla caer.
La guía GEMMA lista todos los modos para no olvidar ninguno.

## Tiempo de ciclo
$$ T=\sum_{serie}t_i,\qquad T_{paralelo}=\max(t_a,t_b) $$ # Solo acelera la máquina reducir una etapa del camino crítico.

## Vigilancia por etapa
Cada etapa tiene un tiempo máximo razonable. Si se pasa: alarma con el **número de etapa**. De inmediato se sabe dónde mirar.`,
form: [[R`X_i=(X_{i-1}t_{i-1}+X_i)\overline{X_{i+1}}`, 'Etapa en escalera'], [R`T_{par}=\max(t_a,t_b)`, 'Ramas simultáneas'], [R`\text{cadencia}=3600/T`, 'Ciclos por hora']],
ejemplo: { t: 'Una estación de taladrado con dos tareas a la vez', d: { t1: 1.2, t2: 0.8, t3: 4.5, t4: 1.0, t5: 2.6, t6: 0.8, t7: 1.1 }, c: ({ t1, t2, t3, t4, t5, t6, t7 }) => { const s = t1 + t2 + t3 + t4 + t5 + t6 + t7, a = t3 + t4, b = t5, p = Math.max(a, b), T = t1 + t2 + p + t6 + t7, T2 = t1 + t2 + Math.max(a, b / 2) + t6 + t7, T3 = t1 + t2 + Math.max(t3 * 0.7 + t4, b) + t6 + t7; return { s, a, b, T, c0: 3600 / s, c: 3600 / T, T2, T3, c3: 3600 / T3, g: 100 * (s / T - 1), im: a - b }; }, x: R`
**La estación.** 1: entra la pieza ({{t1}} s). 2: sujetar ({{t2}}). Luego, **a la vez**: rama A, taladrar ({{t3}}) y subir ({{t4:1}}); rama B, soplar y leer código ({{t5}}). Después, soltar ({{t6}}) y sacar ({{t7}}).
**El dibujo:**
:::text
 ║0║ espera ── pieza·marcha
  │
 [1] entrar ── S1
 [2] sujetar ── S2
  ╪══════════════╪            (barra doble: Y)
 [3] taladrar   [5] leer
  ── abajo       ── código_ok
 [4] subir      [6] esperar
  ╪══════════════╪            (sincronización)
  ── arriba
 [7] soltar ── [8] sacar ── S1 libre → 0
:::
La etapa 6 no hace nada: es donde B **espera** a A. Sin ella, la sincronización no tiene dónde apoyarse.
**Todo en serie:** {{s:1}} s, {{c0:0}} piezas por hora.
**En paralelo:** A dura {{a:1}} s; B, {{b:1}}. Manda A: $T={{T:1}}$ s, **{{c:0}} por hora** (+{{g:0}} %).
**¿Qué mejorar ahora?**
- Leer el código al doble de velocidad: {{T2:1}} s. **Nada.** B tenía {{im:1}} s de sobra.
- Taladrar 30 % más rápido: {{T3:2}} s, {{c3:0}} por hora.
**El peldaño de la etapa 7** exige las dos ramas: $X_7=(X_4\,X_6\,arriba+X_7)\,\overline{X_8}$.
**Interpretación.** El dibujo muestra de un vistazo qué puede ir a la vez y dónde se pierde tiempo. En la escalera, eso es invisible.` },
lab: ['grafcet', { S: true, te: 1, vi: 30, par: false, fc: false }, ['Sigue la etapa activa y di en voz alta qué espera cada transición.', 'Activa la rama paralela: ¿cuál espera a cuál?', 'Provoca el fallo de sensor: ¿en qué etapa se queda?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(5, 40) / 10, b: r.e(5, 60) / 10, c: r.e(5, 60) / 10, d: r.e(5, 40) / 10 }), x: d => `Un ciclo: etapa inicial de ${f(d.a, 1)} s; dos ramas simultáneas de ${f(d.b, 1)} y ${f(d.c, 1)} s; etapa final de ${f(d.d, 1)} s. ¿Tiempo de ciclo? ¿Piezas por hora?`, p: [['T', 'Ciclo', 's'], ['n', 'Cadencia', '1/h']], s: ({ a, b, c, d }) => { const T = a + Math.max(b, c) + d; return { T, n: 3600 / T }; }, h: ['En paralelo cuenta la más larga.'], y: R`{{T:1}} s; {{n:0}} por hora.`, m: [[({ a, b, c, d }) => ({ T: a + b + c + d, n: 3600 / (a + b + c + d) }), 'Las ramas simultáneas no se suman.']] },
{ n: 2, g: (r) => ({ x3: r.e(0, 1), x4: r.e(0, 1), t: r.e(0, 1), k: r.e(3, 9) }), x: 'Una sincronización cierra dos ramas: necesita activas las etapas 3 y 4 y la condición $t$. Ahora X3 = {{x3}}, X4 = {{x4}}, t = {{t}}. ¿Se franquea? Si se franquea, ¿queda activa la etapa 3? ¿Cuántas etapas activas hay entonces entre la 3, la 4 y la siguiente?', p: [['q', '¿Se franquea?', '', [['s', 'Sí'], ['n', 'No']]], ['a', 'Etapa 3 después', '', [['1', 'Activa'], ['0', 'Inactiva']]], ['n', 'Activas', '', 0.001]], piso: { n: 0.1 }, s: ({ x3, x4, t }) => { const q = x3 && x4 && t; return { q: q ? 's' : 'n', a: q ? '0' : String(x3), n: q ? 1 : x3 + x4 }; }, h: ['Validada = **todas** las anteriores activas.', 'Al franquear, todas las anteriores se apagan.'], y: R`Etapas activas: {{n}}.`, m: [[({ x3, x4, t }) => { const q = (x3 || x4) && t; return { q: q ? 's' : 'n', a: q ? '0' : String(x3), n: q ? 1 : x3 + x4 }; }, 'Es una Y: hacen falta las dos ramas.']] },
{ n: 3, g: (r) => ({ a: r.e(10, 40) / 10, b: r.e(20, 60) / 10, c: r.e(10, 50) / 10, d: r.e(10, 40) / 10, p: r.e(10, 50, 5), m: r.e(300, 900, 50) }), x: d => `Ciclo: ${f(d.a, 1)} s, luego en paralelo ${f(d.b, 1)} y ${f(d.c, 1)} s, luego ${f(d.d, 1)} s. Se reduce la primera rama (${f(d.b, 1)} s) un ${d.p} %. ¿Nuevo ciclo? ¿Cuántos segundos se ganaron? ¿Alcanza ahora ${d.m} piezas por hora?`, p: [['T', 'Ciclo', 's'], ['g2', 'Ganancia', 's'], ['q', '¿Alcanza?', '', [['s', 'Sí'], ['n', 'No']]]], piso: { g2: 0.03 }, s: ({ a, b, c, d, p, m }) => { const T0 = a + Math.max(b, c) + d, T = a + Math.max(b * (1 - p / 100), c) + d; return { T, g2: T0 - T, q: 3600 / T >= m ? 's' : 'n' }; }, h: ['Si la otra rama pasa a ser la larga, no se gana todo.'], y: R`{{T:2}} s; se ganan {{g2:2}} s.`, m: [[({ b, p }) => ({ g2: (b * p) / 100 }), 'Solo se gana mientras esa rama sea la **más larga**.']] },
],
falla: { t: 'una estación que se detiene cada pocas horas en la etapa 6', x: 'Dos ramas se abren con barra doble (Y) y se cierran con transiciones simples (O). Casi siempre funciona. A veces quedan dos etapas activas y el ciclo se corrompe.', q: '¿Cuál es el error?', l: ['El sensor es malo', 'La estructura: una apertura en Y debe cerrarse con sincronización en Y', 'El ciclo del PLC', 'Falta presión'], ok: 1, si: 'La primera rama en terminar sigue adelante y la otra queda viva. Solo se nota cuando el orden de llegada cambia.', no: ['Fallaría siempre en la misma condición.', '', 'No crea etapas dobles.', 'No.'] },
preg: [
{ q: 'Una transición validada es la que…', o: ['tiene condición cierta', 'tiene activas todas sus etapas anteriores', 'ya se franqueó', 'está al inicio'], ok: 1, si: 'Para franquearla falta además la condición.', no: 'Relee la regla 2.' },
{ q: 'Mejorar la rama corta de dos simultáneas…', o: ['acorta el ciclo', 'no cambia el ciclo', 'lo alarga', 'lo duplica'], ok: 1, si: 'Espera más, nada más.', no: '¿Quién manda en el tiempo?' },
{ q: 'Al pasar a escalera, cada salida debe escribirse…', o: ['en cada etapa', 'en un solo peldaño con el O de sus etapas', 'dos veces', 'en la etapa inicial'], ok: 1, si: 'Evita la doble bobina.', no: '¿Qué pasa con una bobina repetida?' },
],
explica: { q: 'Explica la diferencia entre escribir una receta y escribir treinta condiciones, para una máquina que hace pasos en orden.', claves: ['La receta dice en qué paso vas.', 'Cada paso solo espera su propia señal.', 'Algunas cosas se hacen a la vez y luego se esperan.', 'Si se detiene, sabes exactamente en qué paso.'] },
uso: R`
- **Máquinas secuenciales:** ensamblar, envasar.
- **Recetas por lotes** en química y alimentos.
- **Lavadoras y autolavados.**
- **Robots:** cualquier máquina de estados.`,
ref: [['iec60848', 'Símbolos y reglas de evolución'], ['iec61131', 'Gráfico funcional secuencial'], ['petruzella', 'Control secuencial']],
};
