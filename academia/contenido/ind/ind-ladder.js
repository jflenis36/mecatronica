const R = String.raw;
export default {
idea: R`
Dos líneas verticales, como los largueros de una escalera. Entre ellas, peldaños. En cada peldaño, una frase: "**si** esto está cerrado **y** aquello no, **entonces** enciende eso".

La escalera se inventó para que un electricista de 1970 no tuviera que aprender informática. Medio siglo después, sigue siendo el lenguaje que un técnico lee a las tres de la mañana, con la línea parada, y **entiende**.`,
teoria: R`
## El alfabeto
:::text
--| |--   contacto abierto (NO): pasa si el bit es 1
--|/|--   contacto cerrado (NC): pasa si el bit es 0
--( )--   bobina: copia el resultado al bit
--(S)--   enclava        --(R)--   desenclava
:::
En serie = **Y**. En paralelo = **O**.
!ojo El contacto del programa y el botón físico son cosas distintas. Un botón de parada cableado NC manda 1 en reposo; en el programa se pone un contacto **abierto**: deja pasar mientras nadie lo pulse. Aquí se equivoca todo el mundo la primera vez.

## Los cinco circuitos que hacen el 80 % del trabajo
**1. Marcha–parada con autorretención:**
:::text
 Marcha      Paro(NC)    Falla       Motor
--| |---+-----| |--------|/|---------( )--
        |
 Motor  |
--| |---+
:::
El motor se mantiene por su propio contacto. Si se va la luz, **no arranca solo** al volver.
**2. Enclavamiento mutuo:** subir y bajar jamás a la vez; un NC de cada uno en el peldaño del otro. Y también en el cableado de los contactores.
**3. Flanco:** actuar **una vez** por pulsación, no en cada ciclo (R_TRIG o un bit auxiliar).
**4. Temporizadores:** TON retarda el encendido; TOF, el apagado; TP da un pulso.
**5. Contadores:** CTU, CTD, con su reinicio.

## El orden importa
Se ejecuta de arriba a abajo. Una bobina escrita en **dos** peldaños: gana la última, y la primera parece "no funcionar". Regla: **una bobina, un solo lugar.**
Un cambio que baja por los peldaños se ve en el mismo ciclo; uno que sube, en el siguiente.

## Conjuntos S/R o autorretención
Autorretención: prioridad de parada evidente, y cae sola al reiniciar. S/R: útil en secuencias, peligrosa si nadie recuerda dónde está el R.

## Simplificar con Boole
$$ M=(A+M)\cdot\overline{P}\cdot\overline{F} $$ # La marcha–parada en una línea: marcha A, paro P, falla F.
De Morgan convierte una condición rara en una legible: $\overline{A+B}=\overline A\cdot\overline B$.

## Leer un peldaño en voz alta
Entrénate así: "si hay marcha **o** el motor ya estaba, **y** nadie pulsa el paro, **y** no hay falla, enciende el motor". Si no puedes decirlo en una frase, el peldaño hace demasiado: pártelo en dos con un bit auxiliar de nombre claro.

## Escribir para el de la noche
- Nombres con función: ¦Bomba_Agua_Marcha¦, no ¦M12.3¦.
- Un comentario por peldaño: **por qué**, no qué.
- Alarmas con texto útil: "Cilindro A no llegó en 3 s: revisar aire y sensor S4".
- Vigilar cada movimiento con un temporizador: si no llegó el sensor, para y avisa.`,
form: [[R`M=(A+M)\overline P\,\overline F`, 'Marcha–parada'], [R`\overline{A+B}=\overline A\,\overline B`, 'De Morgan'], [R`Q=IN\ \text{sostenida}\ge PT`, 'TON'], [R`n_{vueltas}=\lceil N/PV\rceil`, 'Contadores en cascada']],
ejemplo: { t: 'Un arranque estrella–triángulo, peldaño a peldaño', d: { P: 7.5, V: 380, fp: 0.85, ef: 0.88, k: 6.5, ty: 6, tm: 0.05, sc: 20 }, c: ({ P, V, fp, ef, k, ty, tm, sc }) => { const I = (P * 1000) / (Math.sqrt(3) * V * fp * ef); return { I, Id: k * I, Iy: (k * I) / 3, If: I / Math.sqrt(3), n: Math.round((ty * 1000) / sc), n2: (tm * 1000) / sc, Tq: 100 / 3 }; }, x: R`
**Problema.** Un motor de {{P}} kW a {{V}} V toma {{I:1}} A nominales y {{k}} veces eso al arrancar directo: {{Id:0}} A. La red no lo soporta. En **estrella**, corriente y par bajan a un tercio: {{Iy:0}} A y {{Tq:0}} % del par.
**Tres contactores:** KL (línea), KY (estrella), KD (triángulo). KY y KD **juntos** son un cortocircuito.
**La lógica:**
$$ KL=(Marcha+KL)\cdot Paro_{NC}\cdot\overline{Falla} $$
$$ T1:\ \text{TON},\ IN=KL,\ PT={{ty}}\ \text{s} $$
$$ KY=KL\cdot\overline{T1}\cdot\overline{KD} $$
$$ T2:\ \text{TON},\ IN=KL\cdot T1\cdot\overline{KY},\ PT=50\ \text{ms} $$
$$ KD=KL\cdot T2\cdot\overline{KY} $$
**¿Para qué T2?** Un contactor tarda 20–30 ms en abrir y apagar su arco. Sin pausa, por un instante conducen los dos. Con un ciclo de {{sc}} ms, 50 ms son {{n2:1}} ciclos: apenas suficientes.
**¿Y los $\overline{KD}$, $\overline{KY}$?** Enclavamiento en el programa. **No basta:** también se cablean contactos auxiliares NC de un contactor en la bobina del otro, porque un contactor soldado no obedece al programa.
**Comprobación mental.** ¿Paro en plena estrella? KL cae, T1 se reinicia, todo a cero. ✓ ¿Vuelve la luz? KL = 0: espera una nueva marcha. ✓
**El relé térmico** en triángulo ve corriente de fase: se ajusta a $I/\sqrt3={{If:1}}$ A.
**Interpretación.** Cinco peldaños. Cada negación está ahí porque alguna vez algo se quemó.` },
lab: ['plc', { pr: 'motor', I0: true, I1: false, I2: false, pv: 4, pt: 2, ca: 0, sc: 20 }, ['Sigue el camino de la corriente por el peldaño.', 'Suelta la marcha y observa la autorretención.', 'Activa la falla: ¿qué debe hacer el operario para volver a arrancar?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(0, 1), m: r.e(0, 1), p: r.e(0, 1), q: r.e(0, 1) }), x: 'Peldaño: $M=(A+M)\\cdot Paro\\cdot\\overline{Falla}$, con el paro cableado NC (1 en reposo). En este ciclo: A = {{a}}, M anterior = {{m}}, entrada de paro = {{p}}, falla = {{q}}. ¿Cómo queda M? ¿Y en el ciclo siguiente, si A pasa a 0 y lo demás no cambia?', p: [['x', 'Este ciclo', '', [['1', '1'], ['0', '0']]], ['y2', 'El siguiente', '', [['1', '1'], ['0', '0']]]], s: ({ a, m, p, q }) => { const x = (a | m) & p & (1 - q); return { x: String(x), y2: String(x & p & (1 - q)) }; }, h: ['Evalúa el paréntesis primero.', 'Paro = 1 significa que **nadie** lo pulsa.'], y: R`M = {{x}}; luego {{y2}}.`, m: [[({ a, m, p, q }) => { const x = (a | m) & (1 - p) & (1 - q); return { x: String(x), y2: String(x) }; }, 'El paro NC manda 1 en reposo: su contacto en el programa es normalmente abierto.']] },
{ n: 2, g: (r) => ({ PT: r.e(1, 10), a: r.e(1, 9), b: r.e(1, 9), g: r.e(1, 5) }), x: 'Un TON con PT = {{PT}} s recibe la entrada durante {{a}} s, se apaga {{g}} s, y vuelve a encenderse {{b}} s. ¿Cuántos segundos en total estuvo encendida su salida Q? ¿Y si fuera un TOF con el mismo PT (contando hasta que se apaga tras el segundo pulso)?', p: [['n', 'TON', 's', 0.001], ['f1', 'TOF', 's', 0.001]], piso: { n: 0.05, f1: 0.05 }, s: ({ PT, a, b, g }) => ({ n: Math.max(0, a - PT) + Math.max(0, b - PT), f1: a + Math.min(g, PT) + b + PT }), h: ['TON: solo cuenta lo que pase de PT, y se reinicia al apagarse.', 'TOF: se enciende enseguida y tarda PT en apagarse.'], y: R`{{n}} s y {{f1}} s.`, m: [[({ PT, a, b }) => ({ n: Math.max(0, a + b - PT) }), 'El TON se **reinicia** cuando la entrada cae: no acumula.']] },
{ n: 3, g: (r) => ({ N: r.e(1000, 90000, 1000), m: r.de([100, 255, 999]), v: r.e(1, 9), P: r.e(2, 15), V: r.de([220, 380, 440]) }), x: d => `a) Un contador llega como máximo a ${d.m}. ¿Cuántas veces debe llenarse por completo un primer contador para contar ${d.N} piezas (redondea hacia arriba)? b) Un motor de ${d.P} kW a ${d.V} V, cos φ = 0,85 y rendimiento 0,88: ¿qué corriente nominal tiene? ¿Y en qué valor se ajusta el térmico puesto en la rama de fase de un arranque estrella–triángulo?`, p: [['k', 'Llenados', '', 0.001], ['I', 'Nominal', 'A'], ['F', 'Térmico', 'A']], s: ({ N, m, P, V }) => { const I = (P * 1000) / (Math.sqrt(3) * V * 0.85 * 0.88); return { k: Math.ceil(N / m), I, F: I / Math.sqrt(3) }; }, h: ['$I=\\dfrac{P}{\\sqrt3\\,V\\cos\\varphi\\,\\eta}$.'], y: R`{{k}}; {{I:1}} A; {{F:1}} A.`, m: [[({ P, V }) => ({ I: (P * 1000) / (V * 0.85 * 0.88) }), 'Es trifásico: falta $\\sqrt3$.']] },
],
falla: { t: 'un peldaño correcto que no enciende nada', x: 'El peldaño 12 se ve "verde" de punta a punta en el monitor, pero la bobina ¦Valvula_3¦ sigue apagada. Alguien agregó código nuevo la semana pasada en el peldaño 87.', q: '¿Qué buscas?', l: ['Un módulo quemado', 'Otra bobina con el mismo nombre más abajo, que la sobrescribe', 'Un cable flojo', 'Ciclo muy largo'], ok: 1, si: 'Referencias cruzadas de la variable: aparecerá dos veces como bobina. Gana la última del ciclo.', no: ['El bit mismo está en 0, no solo la salida.', '', 'El bit en memoria no depende de cables.', 'No borra un bit.'] },
preg: [
{ q: 'La autorretención sirve para…', o: ['ahorrar cable', 'mantener el motor tras soltar el botón y no arrancar solo al volver la luz', 'contar', 'invertir el giro'], ok: 1, si: 'Por eso se prefiere a un interruptor.', no: '¿Qué pasa con M al reiniciar?' },
{ q: 'Dos contactores que no deben cerrar juntos se protegen…', o: ['solo en el programa', 'en el programa y en el cableado', 'con un cartel', 'con un temporizador'], ok: 1, si: 'Un contactor soldado no obedece a nadie.', no: '¿Y si el contactor se queda pegado?' },
{ q: 'Un contador suma varias piezas por cada una que pasa. Falta…', o: ['un filtro más lento', 'detectar el flanco', 'otro sensor', 'más memoria'], ok: 1, si: 'Suma en cada ciclo mientras el sensor está activo.', no: '¿Cuántos ciclos dura la pieza frente al sensor?' },
],
explica: { q: 'Explica el circuito de marcha–parada a alguien que nunca vio uno.', claves: ['Al pulsar marcha, el motor enciende.', 'El propio motor mantiene cerrado el camino.', 'El paro abre ese camino.', 'Si se corta la luz, el camino queda abierto: hay que volver a pulsar.'] },
uso: R`
- **Toda máquina industrial.**
- **Arranque de motores.**
- **Semáforos, portones, bombas.**
- **Mantenimiento:** leer el programa en línea para hallar la falla.`,
ref: [['petruzella', 'Programación en escalera, temporizadores y contadores'], ['iec61131', 'Bloques normalizados'], ['hughes', 'Arranque de motores de inducción']],
};
