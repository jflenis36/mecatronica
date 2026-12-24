const R = String.raw;
export default {
idea: R`
Un faro barre la costa con un haz. Si estás en un punto fijo, ver el destello te dice cuándo pasó; contar destellos, cuántas vueltas dio. Y si dos observadores separados anotan **quién lo vio primero**, saben hacia qué lado gira.

Eso es un encoder: luz, un disco con ranuras y dos ojos un poco corridos.`,
teoria: R`
## Los componentes
|Fotodiodo|corriente proporcional a la luz; nanosegundos a microsegundos|
|Fototransistor|amplifica 100 veces; unos 10 µs|
|LDR|lento (ms); solo para luz ambiente|
|LED IR + receptor|850–950 nm, invisible|
Para distinguir tu luz del sol, **modúlala**: emite a 38 kHz y filtra esa frecuencia; o mide con el LED encendido y apagado, y resta.

## Fotoeléctricos industriales
| Tipo | Alcance | Nota |
|-|-|-|
| Barrera (emisor y receptor) | 10–50 m | el más fiable |
| Réflex (con espejo) | 5 m | con filtro polarizador para objetos brillantes |
| Difuso | 0,1–1 m | depende del **color** del objeto |
| Con supresión de fondo | 0,1–0,5 m | por triangulación |

## Triangulación
Un punto de luz y un detector separados $b$; a mayor distancia, la imagen se corre menos:
$$ Z=\frac{f\,b}{x}\ \Rightarrow\ \Delta Z=\frac{Z^2}{f\,b}\,\Delta x $$ # El error crece con el cuadrado de la distancia. Es la misma fórmula de la visión estéreo.

## Tiempo de vuelo
$$ d=\frac{c\,t}{2} $$ # 1 mm son 6,7 picosegundos. Por fase: d = c φ / (4π f), ambigua cada c/2f.

## Encoder incremental
$N$ ranuras y dos canales A y B desfasados 90° **eléctricos**. Contando todos los flancos (×4):
$$ \Delta\theta=\frac{360^\circ}{4N},\qquad d=\frac{\pi D}{4N\,i} $$ # Desplazamiento por cuenta con rueda D y reducción i, si el encoder va en el motor.
Sentido: si A adelanta a B gira a un lado; si B adelanta, al otro. Al encender no sabe dónde está: necesita **referencia** (canal Z o final de carrera).

## Encoder absoluto
Cada posición tiene un código. Se usa **Gray**: entre vecinos cambia un solo bit, así que el error máximo al leer en el límite es de un paso.
$$ g=b\oplus(b\gg1) $$
Multivuelta: agrega engranajes o batería para contar vueltas.

## Medir velocidad con un encoder
|Contar en una ventana $T$|$\omega=\dfrac{2\pi n}{4N\,T}$; error relativo $1/n$: bueno **rápido**|
|Medir el tiempo entre flancos|$\omega=\dfrac{2\pi}{4N\,\Delta t}$; error $t_{clk}/\Delta t$: bueno **lento**|
La cuantización a baja velocidad es ruido puro para el término derivativo: filtra, combina los dos métodos o usa un observador.

## Dónde montarlo
En el **motor**: resolución multiplicada por la reducción, pero no ve el juego. En la **salida**: ve la verdad, con menos resolución. Los buenos robots llevan los dos.`,
form: [[R`\Delta\theta=360^\circ/4N`, 'Resolución en cuadratura'], [R`\omega=\dfrac{2\pi n}{4NT}`, 'Velocidad por conteo'], [R`d=ct/2`, 'Tiempo de vuelo'], [R`\Delta Z=Z^2\Delta x/(fb)`, 'Error por triangulación']],
ejemplo: { t: 'Odometría de una rueda con motorreductor', d: { N: 11, i: 34, D: 65, v: 0.5, T: 10 }, c: ({ N, i, D, v, T }) => { const c = 4 * N * i, mm = (Math.PI * D) / c, n = (v * T) / mm, n2 = (0.05 * T) / mm; return { c, mm, n, e: 100 / n, n2, e2: 100 / n2, ang: 360 / c, dt: (mm / 0.05), et: 100 * 1 / ((mm / 0.05) * 1000), b: 1.5, db: (Math.PI * D * 1.5) / 360, k: ((Math.PI * D * 1.5) / 360) / mm }; }, x: R`
**Datos.** Encoder magnético de {{N}} pulsos en el eje del motor, reducción {{i}}:1, rueda de {{D}} mm. El lazo mide cada {{T}} ms.
**Cuentas por vuelta de rueda.** $4\times11\times34={{c}}$.
**Desplazamiento por cuenta.** $\pi\times65/{{c}}={{mm:3}}$ mm. ({{ang:2}}°.)
**A {{v}} m/s.** En {{T}} ms pasan {{n:1}} cuentas: la velocidad tiene escalones del {{e:0}} %.
**A 0,05 m/s.** Solo {{n2:1}} cuentas: escalones del {{e2:0}} %. Inservible para controlar.
**Cambio de método.** A esa velocidad, entre flancos pasan {{dt:1}} ms. Midiéndolos con un reloj de 1 µs, el error baja a {{et:3}} %.
**El juego del reductor.** Son unos {{b}}° en la salida: {{db:2}} mm de rueda, {{k:0}} cuentas que el encoder ve y la rueda no.
**Interpretación.** Resolución no es exactitud. La odometría de este robot estará limitada por el juego, el diámetro real de la rueda y el deslizamiento, no por el encoder.` },
lab: ['encoder', { N: 12, rpm: 40, x: '4', Tm: 50, reb: 90 }, ['Invierte el giro y mira cuál canal adelanta.', 'Baja a 5 rpm: ¿por qué la velocidad medida se vuelve una escalera?', 'Pasa de ×1 a ×4 y luego alarga la ventana: ¿qué ganas y qué pierdes?']],
ej: [
{ n: 1, g: (r) => ({ N: r.de([11, 20, 100, 256, 500, 1024]), i: r.de([1, 10, 20, 34, 50, 100]), D: r.e(40, 200, 5) }), x: 'Un encoder de {{N}} pulsos va en el motor, con reducción {{i}}:1 y rueda de {{D}} mm. En cuadratura completa, ¿cuántas cuentas da por vuelta de rueda y cuántos mm avanza por cuenta?', p: [['c', 'Cuentas', ''], ['d', 'Avance', 'mm']], s: ({ N, i, D }) => ({ c: 4 * N * i, d: (Math.PI * D) / (4 * N * i) }), h: ['$4Ni$.', 'Perímetro entre cuentas.'], y: R`{{c:0}} cuentas; {{d:4}} mm.`, m: [[({ N, i }) => ({ c: N * i }), 'Son cuatro flancos por pulso.']] },
{ n: 2, g: (r) => ({ N: r.de([100, 256, 500, 1024]), n: r.e(5, 80), T: r.de([1, 5, 10, 20]) }), x: 'En {{T}} ms se contaron {{n}} flancos de un encoder de {{N}} pulsos (×4). ¿A cuántas rpm gira? ¿Qué error relativo produce una cuenta de más o de menos?', p: [['w', 'Velocidad', 'rpm'], ['e', 'Error', '%']], s: ({ N, n, T }) => ({ w: (n / (4 * N) / (T / 1000)) * 60, e: 100 / n }), h: ['Vueltas = $n/4N$.', '$1/n$.'], y: R`{{w:1}} rpm ± {{e:1}} %.`, m: [[({ N, n, T }) => ({ w: (n / N / (T / 1000)) * 60 }), 'Divide entre 4N.']] },
{ n: 3, g: (r) => ({ Z: r.e(20, 300, 10), f: r.e(5, 20), b: r.e(20, 80, 5), q: r.de([1, 2, 5, 10]) }), x: 'Un sensor por triangulación tiene lente de {{f}} mm, base de {{b}} mm y resuelve {{q}} µm en el detector. ¿Qué error de distancia tiene a {{Z}} cm? ¿Y al doble de distancia?', p: [['a', 'Error', 'mm'], ['b2', 'Al doble', 'mm']], s: ({ Z, f, b, q }) => { const a = ((Z * 10) ** 2 * q * 1e-3) / (f * b); return { a, b2: 4 * a }; }, h: ['Todo en mm.', '$\\Delta Z=Z^2\\Delta x/fb$.'], y: R`{{a:2}} mm y {{b2:2}} mm: el cuadrado manda.`, m: [[(d, s) => ({ b2: 2 * s.a }), 'Crece con el cuadrado de la distancia.']] },
],
falla: { t: 'un sensor que ignora lo negro', x: 'Un robot evita obstáculos con un sensor infrarrojo difuso que compara la intensidad reflejada con un umbral. Esquiva cajas blancas a 40 cm y choca contra una maleta negra.', q: '¿Cuál es el error de principio?', l: ['El umbral es alto', 'Medir intensidad confunde distancia con reflectividad', 'La maleta es blanda', 'Hay sol'], ok: 1, si: 'Un objeto negro refleja 10 veces menos. Triangulación, tiempo de vuelo o ultrasonido no dependen (tanto) del color.', no: ['Bajarlo hará que vea lejos todo lo blanco.', '', 'Se refleja igual.', 'Pasaría con todos.'] },
preg: [
{ q: 'En un encoder absoluto se usa código Gray porque…', o: ['cifra', 'entre posiciones vecinas cambia un solo bit', 'usa menos bits', 'es más antiguo'], ok: 1, si: 'De 7 (0111) a 8 (1000) en binario podría leerse cualquier número.', no: '¿Qué se lee justo en la frontera?' },
{ q: 'El encoder en el motor y no en la salida…', o: ['no ve el juego del reductor', 'tiene menos resolución', 'es siempre mejor', 'mide el par'], ok: 0, si: 'Mucha resolución de algo que no es la carga.', no: '¿Qué hay entre el motor y la carga?' },
{ q: 'A velocidad muy baja conviene…', o: ['contar pulsos por ventana', 'medir el tiempo entre pulsos', 'apagar el encoder', 'usar más tensión'], ok: 1, si: 'Pocos pulsos, pero cada intervalo se mide con miles de cuentas de reloj.', no: '¿Cuántos pulsos caben en la ventana?' },
],
explica: { q: 'Explica cómo dos ojos y un disco con ranuras saben cuánto y hacia dónde giró un eje.', claves: ['Cada ranura que pasa es un destello: contar da el ángulo.', 'Un solo ojo no sabe el sentido.', 'El segundo está corrido un cuarto de ranura.', 'Cuál ve primero dice hacia dónde gira.'] },
uso: R`
- **Odometría** de robots móviles.
- **Servos** industriales, con encoders de 17–24 bits.
- **Barreras de seguridad** en prensas.
- **ToF y lidar** para obstáculos.`,
ref: [['fraden', 'Detectores de luz, posición y distancia'], ['hecht', 'Fuentes, detectores y fibras']],
};
