import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Cierra los ojos y mete una llave en la cerradura. No lo haces por posición: **tanteas**, sientes que choca, cedes de lado, empujas suave. Si tu brazo fuera de hierro y solo supiera ir a coordenadas, romperías la llave.

Para tocar el mundo hay que controlar la relación entre **fuerza y movimiento**, no solo el movimiento.`,
teoria: R`
## Por qué la posición sola es peligrosa
Un robot rígido choca con una pared $x$ milímetros antes de lo previsto:
$$ F=K_{eq}\,\Delta x,\qquad\frac1{K_{eq}}=\frac1{K_{robot}}+\frac1{K_{pared}} $$ # Con K = 10⁶ N/m, un error de 1 mm son 1000 N.

## Impedancia: comportarse como un resorte
Se le da a la mano una masa, un amortiguador y un resorte virtuales:
$$ M_d\ddot{\mathbf e}+B_d\dot{\mathbf e}+K_d\mathbf e=\mathbf F_{ext} $$ # e = x − x_d. Se elige K_d: blando donde haya contacto, rígido donde haga falta precisión.
Implementación sin sensor de fuerza, para brazos que se dejan empujar:
$$ \boldsymbol\tau=J^T\left[K_d(\mathbf x_d-\mathbf x)-B_d\dot{\mathbf x}\right]+\mathbf g(\mathbf q) $$
La fuerza de contacto resulta $F=K_d(x_d-x)$: se regula **moviendo el punto de equilibrio** dentro de la pared.
**Admitancia:** lo contrario. Se mide $F$ y se calcula el movimiento. Para robots rígidos con reductores grandes. Va bien en contacto blando y mal en contacto duro; la impedancia, al revés.

## Control de fuerza directo
$$ F=F_d+K_f(F_d-F)+K_i\int(F_d-F)\,dt $$ # Un PI sobre la fuerza medida, más anticipación.
!ojo Si se pierde el contacto, el robot acelera buscando una fuerza que no existe: límite de velocidad siempre.

## Híbrido posición–fuerza
Al escribir en la pizarra: **posición** a lo largo, **fuerza** en perpendicular. El contacto impone una restricción por eje: donde no se puede mover, se controla fuerza; donde no hay fuerza, posición. Matriz de selección $S$ en el marco de la tarea (Raibert y Craig, 1981).

## Por qué oscila
Lazo de fuerza con rigidez del entorno $K_e$: la ganancia del lazo es proporcional a $K_e$. Estable en espuma, inestable en acero. El retardo lo empeora:
$$ K_{virtual}\lesssim\frac{2B}{T} $$ # Límite de una pared virtual muestreada cada T, con amortiguamiento físico B (Colgate).
Remedios: punta blanda, acercarse despacio, más frecuencia, amortiguar.

## El choque
Antes de que ningún control reaccione, llega el impacto:
$$ F_{pico}\approx v\sqrt{K\,m_{ef}} $$ # m_ef: masa aparente en la mano, con la inercia de los rotores reflejada (i²J). Solo se reduce con velocidad, masa o una cubierta blanda.
Por eso los colaborativos van despacio y son ligeros.

## Medir la fuerza
|Sensor en la muñeca (6 ejes)|preciso; ve solo lo que pasa después de él|
|Sensor de par en cada unión|ve todo el brazo; caro|
|Corriente del motor|gratis; la fricción del reductor lo ensucia|
|Actuador elástico en serie|mide un resorte: excelente fuerza, poca velocidad|
Antes de usarlo, resta el **peso de la herramienta**, que cambia con la orientación.`,
form: [[R`M\ddot e+B\dot e+Ke=F`, 'Impedancia'], [R`F=K_d(x_d-x)`, 'Fuerza en régimen'], [R`F_{pico}\approx v\sqrt{Km_{ef}}`, 'Impacto'], [R`K\lesssim2B/T`, 'Pared virtual estable']],
ejemplo: { t: 'Pulir una superficie con 20 N', d: { Fd: 20, K: 500, m: 4, z: 1, ke: 50000, v: 0.05, i: 100, J: 0.4, r: 0.5 }, c: ({ Fd, K, m, z, ke, v, i, J, r }) => { const B = 2 * z * Math.sqrt(K * m), mr = (i * i * J * 1e-4) / (r * r); return { dx: (Fd / K) * 1000, B, w: Math.sqrt(K / m), e1: K * 0.002, p1: (100 * K * 0.002) / Fd, kr: 100000, e2: (1 / (1 / 100000 + 1 / ke)) * 0.002, mr, mt: m + mr, Fp: v * Math.sqrt(ke * (m + mr)), Fp2: v * Math.sqrt(5000 * (m + mr)), Fp3: (v / 5) * Math.sqrt(ke * (m + mr)) }; }, x: R`
**Tarea.** Presionar con {{Fd}} N una pieza cuya posición solo se conoce a ±2 mm.
**Con control de posición rígido** ($K=10^5$ N/m, pieza de {{ke}} N/m): un error de 2 mm son {{e2:0}} N. O no toca, o aplasta.
**Con impedancia** $K_d={{K}}$ N/m: se coloca el equilibrio $20/500={{dx:0}}$ mm **dentro** de la pieza. Los mismos 2 mm de error cambian la fuerza solo {{e1:0}} N ({{p1:0}} %).
**Amortiguamiento.** Con masa de {{m}} kg y ζ = {{z}}: $B=2\sqrt{Km}={{B:0}}$ N·s/m.
**El primer contacto.** Los rotores ({{J}} kg·cm², reducción {{i}}) reflejan $\dfrac{i^2J}{r^2}={{mr:1}}$ kg a {{r}} m. Masa aparente: {{mt:1}} kg.
$$ F_{pico}=0{,}05\sqrt{50000\times{{mt:1}}}={{Fp:0}}\ \text{N} $$
Más que la fuerza deseada, a solo 5 cm/s y con el control más suave del mundo. Con una almohadilla de 5000 N/m bajaría a {{Fp2:0}} N; acercándose a 1 cm/s, a {{Fp3:0}} N.
**Interpretación.** El control decide la fuerza sostenida. El golpe lo deciden la velocidad, la masa y la blandura: diseño mecánico.` },
lab: ['impedancia', { ct: 'pos', xd: 20, K: 1000, z: 1, Fd: 20, ke: 50, M: 2, ret: 0 }, ['Con control de posición, endurece la pared: ¿qué fuerza aparece?', 'Cambia a impedancia y ajusta la rigidez.', 'En control de fuerza, agrega retardo hasta que rebote.']],
ej: [
{ n: 1, g: (r) => ({ F: r.e(5, 60, 5), K: r.e(200, 3000, 100), e: r.e(1, 5) }), x: 'Se quiere apretar con {{F}} N usando impedancia de {{K}} N/m. ¿Cuántos mm dentro de la superficie se pone el equilibrio? Si la superficie está {{e}} mm más cerca de lo previsto, ¿qué fuerza resulta?', p: [['x', 'Profundidad', 'mm'], ['f2', 'Fuerza', 'N']], s: ({ F, K, e }) => ({ x: (F / K) * 1000, f2: F + (K * e) / 1000 }), h: ['$F=K_d\\Delta x$.'], y: R`{{x:1}} mm; {{f2:1}} N.`, m: [[({ F, K, e }) => ({ f2: F + K * e }), 'Pasa los milímetros a metros.']] },
{ n: 2, g: (r) => ({ v: r.e(5, 50, 5), m: r.e(2, 20), k: r.de([5, 25, 75, 150, 1000]) }), x: 'Una mano con masa aparente de {{m}} kg choca a {{v}} cm/s contra algo de rigidez {{k}} kN/m. ¿Qué fuerza de pico aproximada aparece? ¿A qué velocidad habría que ir para no pasar de 140 N?', p: [['F', 'Pico', 'N'], ['u', 'Velocidad', 'cm/s']], s: ({ v, m, k }) => ({ F: (v / 100) * Math.sqrt(k * 1000 * m), u: (14000) / Math.sqrt(k * 1000 * m) }), h: ['$\\tfrac12mv^2=\\tfrac12F^2/K$.'], y: R`{{F:0}} N; {{u:1}} cm/s.`, m: [[({ v, m, k }) => ({ F: (v / 100) * k * m }), 'Sale de igualar energías: hay una raíz.']] },
{ n: 3, g: (r) => ({ m: r.e(1, 10), k: r.e(200, 4000, 100), z: r.de([0.7, 1]), i: r.de([10, 50, 100, 160]), J: r.e(1, 10), r: r.e(4, 10), T: r.de([0.5, 1, 2, 5]) }), x: d => `a) ¿Qué amortiguamiento da ζ = ${f(d.z, 1)} con masa deseada de ${d.m} kg y K = ${d.k} N/m? b) Un rotor de ${f(d.J / 10, 1)} kg·cm² con reducción ${d.i}:1, ¿qué masa aparente produce a ${f(d.r / 10, 1)} m? c) Con el amortiguamiento de (a) y muestreo de ${f(d.T, 1)} ms, ¿cuál es la mayor rigidez de pared virtual estable?`, p: [['B', '$B$', 'N·s/m'], ['M', 'Masa', 'kg'], ['K', 'Límite', 'kN/m']], s: ({ m, k, z, i, J, r, T }) => { const B = 2 * z * Math.sqrt(k * m); return { B, M: (i * i * J * 1e-5) / (r / 10) ** 2, K: (2 * B) / T }; }, h: ['$2\\zeta\\sqrt{Km}$.', '$i^2J/r^2$ (1 kg·cm² = 10⁻⁴ kg·m²).', '$2B/T$.'], y: R`{{B:1}} N·s/m; {{M:2}} kg; {{K:0}} kN/m.`, m: [[({ i, J, r }) => ({ M: (i * J * 1e-5) / (r / 10) ** 2 }), 'La inercia se refleja con $i^2$.']] },
],
falla: { t: 'un robot que martilla al tocar', x: 'Un control de fuerza funciona bien sobre goma. Sobre acero el robot rebota: toca, se separa, toca, cada vez más fuerte.', q: '¿Por qué cambia al cambiar de material?', l: ['El sensor se descalibra', 'La rigidez del entorno multiplica la ganancia del lazo', 'El acero es más pesado', 'La goma frena el motor'], ok: 1, si: 'De 10⁴ a 10⁷ N/m hay mil veces más ganancia. Punta elástica, menos ganancia o amortiguamiento adicional.', no: ['Es el mismo sensor.', '', 'El peso de la mesa no participa.', 'No llega al motor.'] },
preg: [
{ q: 'Para insertar un eje en un agujero, en la dirección del eje conviene…', o: ['posición rígida', 'fuerza limitada (o blando)', 'velocidad máxima', 'nada'], ok: 1, si: 'Y también blando de lado, para que se acomode solo.', no: '¿Qué pasa si el agujero está 0,2 mm corrido?' },
{ q: 'Un robot industrial con reductores rígidos y sensor de fuerza suele usar…', o: ['impedancia pura', 'admitancia', 'nada', 'solo posición'], ok: 1, si: 'No se deja empujar: mide y se mueve.', no: '¿Se mueve si empujas a mano un eje con reductor 160:1?' },
{ q: 'El pico de impacto se reduce con…', o: ['más ganancia', 'menos velocidad, menos masa o una cubierta blanda', 'un control más rápido', 'más par'], ok: 1, si: 'Ocurre antes de que el control reaccione.', no: 'Mira de qué depende la fórmula.' },
],
explica: { q: 'Explica con la llave y la cerradura por qué un robot que solo sabe de posiciones no puede ensamblar.', claves: ['Nunca sabe la posición exacta del agujero.', 'Si es rígido, un error pequeño produce una fuerza enorme.', 'Tú cedes de lado y empujas suave.', 'Hay que decidir cuánto ceder en cada dirección.'] },
uso: R`
- **Ensamblaje, pulido y desbarbado.**
- **Rehabilitación y exoesqueletos.**
- **Robots colaborativos:** límites de ISO/TS 15066.
- **Patas:** pisar es controlar fuerza.`,
ref: [['siciliano', 'Control de interacción y fuerza'], ['lynch', 'Control de fuerza e híbrido'], ['iso15066', 'Límites de contacto con personas']],
};
