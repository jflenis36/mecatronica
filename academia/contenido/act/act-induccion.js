import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Pon un disco de aluminio sobre una mesa y pasa un imán por encima, sin tocarlo: el disco **empieza a seguirlo**. El imán que se mueve induce corrientes en el aluminio, y esas corrientes sienten la fuerza del propio imán.

Nadie alimenta el rotor. Así funciona el motor que mueve más de la mitad de la electricidad industrial del mundo.`,
teoria: R`
## El campo giratorio
Tres bobinas a 120° con corrientes desfasadas 120° producen un campo de magnitud constante que gira:
$$ n_s=\frac{60f}{p} $$ # p = pares de polos. A 60 Hz: 3600, 1800, 1200 rpm.
Si el rotor girara igual de rápido no cortaría líneas de campo: ni corriente ni par. Tiene que ir **más lento**:
$$ s=\frac{n_s-n}{n_s} $$ # Deslizamiento: 2–5 % a plena carga; 1 (100 %) en el arranque. La frecuencia en el rotor es s·f.

## El circuito equivalente
Es un transformador cuyo secundario gira. Lo interesante queda en una resistencia $R_2/s$:
$$ P_{ag}=3I_2^2\frac{R_2}{s},\qquad P_{cu2}=s\,P_{ag},\qquad P_{mec}=(1-s)P_{ag} $$ # La potencia del entrehierro se reparte. Eficiencia nunca mejor que 1 − s.
Par, con reactancia total $X$:
$$ T=\frac{3}{\omega_s}\frac{V^2R_2/s}{(R_1+R_2/s)^2+X^2} $$
De ahí salen tres hechos:
|$T\propto V^2$|con 80 % del voltaje queda 64 % del par|
|Par máximo en $s\approx R_2/X$|su **valor** no depende de $R_2$|
|Más $R_2$|más par de arranque y más pérdidas en marcha|
Los rotores de **doble jaula** consiguen las dos cosas: al arrancar, la frecuencia alta en el rotor empuja la corriente a la barra exterior, de más resistencia.

## Leer la placa
$n=1745$ rpm a 60 Hz ⇒ 4 polos, $s=3{,}1$ %. $P$ es la potencia **en el eje**.
$$ P_{eje}=\sqrt3\,V_LI_L\cos\varphi\,\eta,\qquad T\,[\text{N·m}]=\frac{9550\,P\,[\text{kW}]}{n} $$
Código de arranque: 5 a 8 veces la corriente nominal.

## Variar la velocidad
Con frecuencia variable manteniendo $V/f$, el flujo es constante y la curva se **desliza** sin deformarse. Por encima de la nominal el voltaje ya no sube: el flujo cae, el par baja como $1/f$ y la potencia queda constante.
A baja frecuencia pesa la caída en $R_1$: se agrega un refuerzo (*boost*).
**Control vectorial:** separa la corriente que magnetiza de la que hace par, como en FOC, pero estimando el flujo del rotor. Da par completo a velocidad cero (con encoder).

## Bombas y ventiladores
$$ Q\propto n,\qquad p\propto n^2,\qquad P\propto n^3 $$ # Al 80 % de velocidad, la mitad de potencia. El mejor negocio de la automatización.

## Contra el motor de imanes
Inducción: robusto, barato, sin imanes, algo menos eficiente, difícil de controlar parado. Imán permanente: más par por kilo, más caro. Los trenes y las grúas usan el primero; los robots, el segundo.`,
form: [[R`n_s=60f/p`, 'Velocidad síncrona'], [R`s=(n_s-n)/n_s`, 'Deslizamiento'], [R`T=9550P/n`, 'Par en el eje'], [R`P\propto n^3`, 'Leyes de afinidad']],
ejemplo: { t: 'Un ventilador que ahorra con un variador', d: { P: 7.5, n: 1750, f: 60, V: 460, fp: 0.84, ef: 91, h: 6000, q: 70, c: 0.12 }, c: ({ P, n, f, V, fp, ef, h, q, c }) => { const ns = 1800, s = (100 * (ns - n)) / ns, Pe = P / (ef / 100), I = (Pe * 1000) / (Math.sqrt(3) * V * fp), r = q / 100, pv = (P * r ** 3) / 0.88, pd = Pe * 0.88, eh = (pd - pv) * h; return { ns, s, T: (9550 * P) / n, Pe, I, Ia: 6.5 * I, pv, pd, eh, d: eh * c, T7: ((9550 * P) / n) * r * r, m: 900 / (eh * c) * 12, cu: (P / (1 - s / 100)) * (s / 100) * 1000 }; }, x: R`
**Placa.** {{P}} kW, {{V}} V, {{f}} Hz, {{n}} rpm, cos φ = {{fp}}, η = {{ef}} %.
**Polos y deslizamiento.** $n_s=1800$: 4 polos. $s={{s:2}}$ %.
**Par nominal.** $9550\times7{,}5/1750={{T:1}}$ N·m.
**Corriente.** Eléctrica: {{Pe:2}} kW ⇒ $I={{I:1}}$ A; al arrancar directo, unos {{Ia:0}} A.
**Pérdida en el rotor.** $sP_{ag}\approx{{cu:0}}$ W: inevitable con ese deslizamiento.

**Uso real.** El proceso necesita el {{q}} % del caudal, {{h}} h al año.
- **Con compuerta** (estrangulando): el motor sigue tomando cerca de {{pd:1}} kW.
- **Con variador al 70 %:** $P\propto n^3$: $7{,}5\times0{,}343/0{,}88={{pv:1}}$ kW.
**Ahorro.** {{eh:0}} kWh al año, unos {{d:0}} dólares a {{c}} por kWh. Un variador de 900 dólares se paga en {{m:1}} meses.
**Interpretación.** Regular con compuerta es conducir con el acelerador a fondo y controlar con el freno. Y al 70 % de velocidad el par pedido es la mitad: el motor va holgado, aunque su ventilador propio también gire más lento.` },
lab: ['induccion', { f: 50, vf: 'cte', pp: 2, TL: 8, tc: 'cte', R2: 1.5, J: 0.02 }, ['Aumenta la carga: el motor se frena un poco y desliza más. ¿Cuándo se cae?', 'Sube la resistencia del rotor: el máximo se corre, pero no cambia de altura.', 'Baja la frecuencia con V/f constante y luego con voltaje fijo: compara.']],
ej: [
{ n: 1, g: (r) => ({ f: r.de([50, 60]), p: r.e(1, 4), s: r.e(15, 60, 5) / 10, P: r.de([0.75, 1.5, 2.2, 4, 7.5, 11]) }), x: d => { const ns = (60 * d.f) / d.p; return `La placa dice ${f(d.P)} kW, ${d.f} Hz, ${f(ns * (1 - d.s / 100), 0)} rpm. ¿Cuántos polos tiene, cuál es su deslizamiento y qué par nominal da?`; }, p: [['q', 'Polos', '', 0.001], ['s2', 'Deslizamiento', '%', 0.03], ['T', 'Par', 'N·m']], piso: { s2: 0.06 }, s: ({ f, p, s, P }) => { const ns = (60 * f) / p, n = Math.round(ns * (1 - s / 100)); return { q: 2 * p, s2: (100 * (ns - n)) / ns, T: (9550 * P) / n }; }, h: ['La síncrona es la más cercana por arriba.', '$T=9550P/n$.'], y: R`{{q}} polos, {{s2:1}} % y {{T:1}} N·m.`, m: [[({ p }) => ({ q: p }), 'Esos son pares de polos.']] },
{ n: 2, g: (r) => ({ T: r.e(10, 100, 5), k: r.e(200, 300, 10), v: r.e(70, 95, 5), c: r.e(50, 130, 10) }), x: 'Un motor de {{T}} N·m nominales tiene un par máximo de {{k}} % del nominal. La red cae al {{v}} % del voltaje. ¿Cuál es ahora su par máximo? Con una carga del {{c}} % del nominal, ¿se detiene?', p: [['m', 'Par máximo', 'N·m'], ['s', '¿Se detiene?', '', [['s', 'Sí'], ['n', 'No']]]], s: ({ T, k, v, c }) => { const m = (T * k * v * v) / 1e6; return { m, s: m < (T * c) / 100 ? 's' : 'n', L: (T * c) / 100 }; }, h: ['$T\\propto V^2$.'], y: R`{{m:1}} N·m contra {{L:1}} N·m de carga. Aunque no se detenga, desliza más y se calienta.`, m: [[({ T, k, v }) => ({ m: (T * k * v) / 1e4 }), 'El par depende del cuadrado del voltaje.']] },
{ n: 3, g: (r) => ({ P: r.e(3, 30), q: r.e(50, 90, 5), h: r.e(2000, 8000, 500), c: r.e(8, 25) }), x: d => `Una bomba de ${d.P} kW (eléctricos, a plena velocidad) trabaja ${d.h} h al año y solo hace falta el ${d.q} % del caudal. Con variador $P\\propto n^3$; con válvula el consumo casi no baja (90 %). ¿Cuánto consume con variador y cuánto se ahorra al año a ${f(d.c / 100)} dólares/kWh?`, p: [['p', 'Con variador', 'kW'], ['a', 'Ahorro', 'dólares/año']], s: ({ P, q, h, c }) => { const p = P * (q / 100) ** 3; return { p, a: ((0.9 * P - p) * h * c) / 100 }; }, h: ['$P\\,(q)^3$.', 'Resta, por horas, por precio.'], y: R`{{p:2}} kW; {{a:0}} dólares al año.`, m: [[({ P, q }) => ({ p: (P * q) / 100 }), 'La potencia va con el cubo de la velocidad.']] },
],
falla: { t: 'un motor que se quema a baja velocidad', x: 'Con un variador, una banda transportadora (par constante) trabaja a 10 Hz durante horas. El motor, elegido justo para su par nominal, se quema aunque la corriente nunca superó la de placa.', q: '¿Por qué?', l: ['El variador da mala energía', 'Su ventilador gira cinco o seis veces más lento y no evacua el calor', 'Se saturó por exceso de frecuencia', 'Faltó tierra'], ok: 1, si: 'Ventilación forzada independiente, un motor mayor o una reducción distinta para trabajar cerca de 50 Hz.', no: ['A plena velocidad funcionaría.', '', 'La frecuencia era baja, con V/f correcto.', 'No calienta.'] },
preg: [
{ q: 'Si el rotor alcanzara la velocidad síncrona, el par sería…', o: ['máximo', 'cero', 'nominal', 'infinito'], ok: 1, si: 'Sin movimiento relativo no se induce corriente.', no: '¿Quién induce corriente en el rotor?' },
{ q: 'Aumentar R₂ del rotor…', o: ['sube el par máximo', 'mueve el par máximo hacia velocidades bajas sin cambiar su valor', 'mejora la eficiencia', 'no hace nada'], ok: 1, si: 'Útil para arrancar, malo para trabajar.', no: '¿En qué deslizamiento ocurre el máximo?' },
{ q: 'Reducir a la mitad la velocidad de un ventilador reduce su potencia…', o: ['a la mitad', 'a la cuarta parte', 'a la octava parte', 'nada'], ok: 2, si: 'El cubo.', no: 'Ley de afinidad de la potencia.' },
],
explica: { q: 'Explica cómo puede girar un rotor que no está conectado a nada, y por qué nunca alcanza al campo.', claves: ['Las bobinas crean un campo que da vueltas.', 'Al pasar sobre el rotor, le induce corrientes.', 'Esas corrientes y el campo se empujan: el rotor lo sigue.', 'Si lo alcanzara, dejaría de haber corriente y de haber fuerza.'] },
uso: R`
- **Bombas, ventiladores y compresores.**
- **Bandas y elevadores.**
- **Máquinas herramienta:** husillos.
- **Tableros** que ya viste en el libro, ahora con sus ecuaciones.`,
ref: [['hughes', 'Motores de inducción y variadores'], ['krause', 'Máquina de inducción'], ['mohan', 'Accionamientos de velocidad variable']],
};
