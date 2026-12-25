import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Despiertas en un hotel, a oscuras. ¿En qué cuarto estás? Tocas una pared a la izquierda: podría ser cualquiera. Caminas tres pasos y tocas una ventana: quedan dos posibilidades. Otro paso, una mesa redonda: **ya sabes**.

Cada cosa que tocas elimina hipótesis. Moverte sin mirar las vuelve borrosas. Localizar un robot es ese juego, jugado con miles de hipótesis.`,
teoria: R`
## Tres problemas distintos
|**Seguimiento**|sé dónde empecé; corrijo la deriva. Fácil: EKF|
|**Global**|no sé dónde estoy; tengo el mapa|
|**Secuestro**|creo saber dónde estoy, y me equivoco. El más difícil|

## Filtro de Bayes
Todo se reduce a dos pasos sobre la creencia $bel(\mathbf x)$:
$$ \overline{bel}(\mathbf x)=\int p(\mathbf x\mid\mathbf u,\mathbf x')\,bel(\mathbf x')\,d\mathbf x' $$ # Moverse: la creencia se desplaza y se ensancha.
$$ bel(\mathbf x)=\eta\,p(\mathbf z\mid\mathbf x)\,\overline{bel}(\mathbf x) $$ # Medir: se multiplica por la verosimilitud y se normaliza. Se afila.
Kalman, EKF, rejillas y partículas son formas distintas de **guardar** esa creencia.

## Localización de Monte Carlo (AMCL)
1. $N$ partículas $(x,y,\theta)$.
2. **Mover** cada una con la odometría más ruido propio.
3. **Pesar:** ¿qué tan bien explica esa pose el barrido láser?
4. **Remuestrear** cuando $N_{ef}<N/2$: las buenas se copian, las malas desaparecen.
5. La pose es la media del grupo con más peso.
**KLD:** ajusta $N$ sola: miles al principio, cientos cuando ya está segura.
**Contra el secuestro:** agrega siempre un pequeño porcentaje de partículas al azar.

## El modelo del sensor
Un rayo real puede dar cuatro cosas: acierto, obstáculo inesperado (más corto), lectura máxima, o azar:
$$ p(z)=w_1p_{acierto}+w_2p_{corto}+w_3p_{max}+w_4p_{azar} $$
**Campo de distancias:** más rápido y suave. Se precalcula la distancia de cada celda al obstáculo más cercano, y cada punto del barrido pesa $e^{-d^2/2\sigma^2}$.
!ojo 360 rayos **no** son independientes. Multiplicarlos todos da una certeza absurda. Usa 30–60, o suaviza con un exponente.

## Con balizas
**Trilateración:** con distancias a tres puntos conocidos, al restar ecuaciones se cancelan los cuadrados y queda un sistema **lineal**:
$$ 2(x_2-x_1)x+2(y_2-y_1)y=r_1^2-r_2^2-x_1^2+x_2^2-y_1^2+y_2^2 $$
**Geometría:** si las balizas están casi en línea, el error se agranda. El factor (DOP) sale de $(H^TH)^{-1}$.
UWB: ±10 cm. Marcadores visuales: ±1 cm de cerca. GPS diferencial (RTK): ±2 cm a cielo abierto.

## ¿Cuándo creerle?
Publica la covarianza **y úsala**: si la dispersión crece, que el robot frene o gire para mirar más. Un lugar simétrico (pasillos iguales) mantiene dos grupos vivos, y hay que **moverse** para romper el empate.`,
form: [[R`bel=\eta\,p(z\mid x)\,\overline{bel}`, 'Corrección de Bayes'], [R`N_{ef}=1/\sum w^2`, 'Cuándo remuestrear'], [R`w\propto e^{-d^2/2\sigma^2}`, 'Campo de distancias'], [R`(H^TH)^{-1}`, 'Efecto de la geometría']],
ejemplo: { t: 'Un pasillo con tres puertas', d: { ph: 0.8, pf: 0.1, pm: 0.8 }, c: ({ ph, pf, pm }) => { const n = 10, D = [0, 1, 0, 0, 1, 0, 1, 0, 0, 0], nor = (v) => { const s = v.reduce((a, b) => a + b, 0); return v.map((x) => x / s); }, ve = (b, puerta) => nor(b.map((v, i) => v * (D[i] === (puerta ? 1 : 0) ? ph : pf))), mo = (b, k) => b.map((_, i) => pm * (b[(i - k + n) % n]) + ((1 - pm) / 2) * (b[(i - k + 1 + n) % n] + b[(i - k - 1 + n) % n])), b0 = Array(n).fill(1 / n), sh = (b) => { const z = b.map((v, i) => v * (D[i] ? ph : 1 - ph)); return nor(z); }, b1 = nor(b0.map((v, i) => v * (D[i] ? ph : pf))), b2 = mo(b1, 3), b3 = nor(b2.map((v, i) => v * (D[i] ? ph : pf))), b4 = mo(b3, 2), b5 = nor(b4.map((v, i) => v * (D[i] ? ph : pf))), H = (b) => -b.reduce((s, v) => s + (v > 0 ? v * Math.log2(v) : 0), 0); return { p1: b1[1], q1: b1[0], m4: b2[4], m9: b2[9], m7: b2[7], c4: b3[4], c1: b3[1], c6: b3[6], e6: b5[6], e4: b5[4], e1: b5[1], h0: H(b0), h1: H(b1), h2: H(b2), h3: H(b3), h5: H(b5) }; }, x: R`
**Mundo.** Pasillo circular de 10 casillas con puertas en 1, 4 y 6. El sensor ve "puerta" con probabilidad {{ph}} si la hay, {{pf}} si no. Cada avance sale exacto el 80 % de las veces y se pasa o se queda corto una casilla el resto.
**Inicio.** Todas valen 0,1. Incertidumbre (entropía): {{h0:2}} bits.
**1. Ve una puerta.** Puertas: {{p1:3}} cada una; las demás, {{q1:3}}. Tres hipótesis iguales. {{h1:2}} bits.
**2. Avanza 3 casillas.** Todo se desplaza y se difumina: los tres picos pasan a las casillas 4, 7 y 9, con {{m4:3}} cada uno. {{h2:2}} bits: **moverse aumenta la duda**.
**3. Ve otra puerta.** Se multiplica y normaliza: casilla 4 → **{{c4:2}}**; la 1 → {{c1:2}}; la 6 → {{c6:2}}. {{h3:2}} bits. Solo la pareja 1→4 explica dos puertas a tres casillas.
**4. Avanza 2 y ve puerta.** Casilla 6 → **{{e6:2}}**; las otras puertas, {{e4:3}} y {{e1:3}}. {{h5:2}} bits.
**Interpretación.** Ninguna medida identificó el lugar: todas las puertas son iguales. Lo identificó la **secuencia** de medidas y movimientos.` },
lab: ['localiza', { n: 1000, ini: 'glo', k: 10, sz: 0.5, sm: 15, sec: false, ra: 3 }, ['Localiza desde cero: ¿cuántos metros hacen falta?', 'Secuestra el robot con 0 % de partículas al azar. Luego con 5 %.', 'Usa σ del sensor muy pequeña: ¿qué les pasa a las partículas?']],
ej: [
{ n: 1, g: (r) => ({ p: r.e(10, 60, 5), h: r.e(60, 95, 5), q: r.e(5, 30, 5) }), x: 'El robot cree que está en la cocina con {{p}} % de probabilidad. Ve una nevera: la detecta el {{h}} % de las veces en la cocina y el {{q}} % en otro lado (falsos). ¿Cuál es la nueva creencia?', p: [['b', 'Creencia', '%']], s: ({ p, h, q }) => ({ b: (100 * p * h) / (p * h + (100 - p) * q) }), h: ['Bayes: $\\dfrac{ph}{ph+(1-p)q}$.'], y: R`{{b:1}} %.`, m: [[({ h }) => ({ b: h }), 'Ignora lo que creías antes y los falsos positivos.']] },
{ n: 2, g: (r) => ({ x: r.e(1, 9), y: r.e(1, 9) }), x: d => { const a = Math.hypot(d.x, d.y), b = Math.hypot(d.x - 10, d.y), c = Math.hypot(d.x, d.y - 10); return `Balizas en (0, 0), (10, 0) y (0, 10) m. Se miden distancias de ${f(a, 3)}, ${f(b, 3)} y ${f(c, 3)} m. ¿Dónde está el robot?`; }, p: [['a', '$x$', 'm'], ['b', '$y$', 'm']], s: ({ x, y }) => ({ a: x, b: y }), h: ['Resta la primera ecuación de las otras.', '$r_1^2-r_2^2=20x-100$.'], y: R`({{a}}, {{b}}) m.`, m: [[({ x, y }) => ({ a: y, b: x }), 'Los ejes están intercambiados.']] },
{ n: 3, g: (r) => ({ a: r.e(20, 160, 10), s: r.e(5, 20, 5), w: r.e(1, 8), u: r.e(1, 30), n: r.de([500, 1000, 2000]), d: r.e(2, 20), g: r.e(5, 20) }), x: d => `a) Dos balizas se ven con ${d.a}° de separación; cada distancia tiene ±${d.s} cm. ¿Qué desviación total de posición resulta ($\\sigma_{tot}=\\sqrt2\\,\\sigma/\\operatorname{sen}\\gamma$)? b) Una partícula tiene puntos del barrido a ${d.d} cm del mapa y otra a ${d.d + d.g} cm (un rayo, σ = 10 cm). ¿Cuántas veces más pesa la primera?`, p: [['t', 'Desviación', 'cm'], ['k', 'Razón', '', 0.03]], s: ({ a, s, d, g }) => ({ t: (Math.SQRT2 * s) / Math.sin((a * Math.PI) / 180), k: Math.exp(((d + g) ** 2 - d * d) / 200) }), h: ['El peor caso es cuando están casi alineadas.', '$e^{(d_2^2-d_1^2)/2\\sigma^2}$.'], y: R`{{t:1}} cm; {{k:2}} veces.`, m: [[({ g }) => ({ k: Math.exp((g * g) / 200) }), 'Es la diferencia de **cuadrados**, no el cuadrado de la diferencia.']] },
],
falla: { t: 'un robot convencidísimo de estar en otro pasillo', x: 'En un hotel de pasillos idénticos, un robot con AMCL navega perfectamente… por el pasillo de al lado. La covarianza que publica es mínima.', q: '¿Qué ayuda más?', l: ['Más rayos por barrido', 'Romper la simetría: marcadores, WiFi o una pose inicial; y partículas al azar', 'Menos partículas', 'Subir la velocidad'], ok: 1, si: 'Los datos del láser son iguales en los dos pasillos: falta **información**, no cálculo.', no: ['Verían lo mismo.', '', 'Pierde hipótesis aún más pronto.', 'No.'] },
preg: [
{ q: 'Moverse sin medir hace que la creencia…', o: ['se afile', 'se ensanche', 'no cambie', 'desaparezca'], ok: 1, si: 'Cada movimiento agrega duda.', no: 'Piensa en caminar a ciegas.' },
{ q: 'Las partículas al azar sirven para…', o: ['ahorrar cálculo', 'recuperarse de un secuestro', 'suavizar', 'adornar'], ok: 1, si: 'Si todas están en el lugar equivocado, alguna debe poder nacer en el correcto.', no: '¿De dónde saldría una partícula buena si no hay ninguna cerca?' },
{ q: 'Tratar 360 rayos como independientes…', o: ['es exacto', 'da una seguridad exagerada', 'es más lento', 'no cambia nada'], ok: 1, si: 'Un mismo mueble movido afecta a decenas de rayos.', no: '¿Dan información distinta dos rayos vecinos?' },
],
explica: { q: 'Explica con el hotel a oscuras cómo se localiza un robot con un mapa.', claves: ['Al principio, todos los lugares son posibles.', 'Cada cosa que percibe descarta algunos.', 'Moverse y volver a percibir descarta más.', 'Si dos lugares son idénticos, hay que seguir caminando.'] },
uso: R`
- **Robots de limpieza y reparto.**
- **Almacenes:** con marcadores en el piso.
- **Autos autónomos** sobre mapas previos.
- **Realidad aumentada.**`,
ref: [['thrun', 'Localización de Markov y Monte Carlo'], ['siegwart', 'Localización de robots móviles'], ['nav2', 'Localización con AMCL']],
};
