import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Dos discos que ruedan uno contra otro transmiten giro, hasta que resbalan. Ponles dientes y no resbalan nunca. Pero hay un detalle fino: si los dientes tuvieran cualquier forma, la velocidad subiría y bajaría en cada diente. La forma correcta, la **involuta**, hace que empujen como si los discos lisos siguieran ahí.

En el libro calculaste relaciones y viste los planetarios. Aquí llegamos a la geometría, la resistencia y la eficiencia.`,
teoria: R`
## Geometría mínima
$$ d=mz,\qquad p=\pi m,\qquad a=\frac{m(z_1+z_2)}2 $$ # m es el módulo en mm. Dos engranajes solo engranan si tienen el mismo módulo y ángulo de presión.
La cabeza del diente sobresale $m$ y el pie baja $1{,}25m$.

## Por qué la involuta
La **ley del engrane** exige que la normal en el punto de contacto pase siempre por el mismo punto entre centros. La involuta, la curva que traza la punta de un hilo que se desenrolla de un círculo, lo cumple. Y aunque los ejes queden un poco más separados, la relación no cambia.
La fuerza actúa inclinada el **ángulo de presión** $\phi=20°$:
$$ F_t=\frac{2T}{d},\qquad F_r=F_t\tan\phi $$ # La tangencial mueve; la radial separa los ejes y carga los rodamientos.

## Continuidad e interferencia
La **relación de contacto** (dientes engranados en promedio) debe pasar de 1,2. Con pocos dientes la punta de uno excava la raíz del otro:
$$ z_{min}=\frac{2}{\sin^2\phi}\approx17 $$ # Contra una cremallera, a 20°. Con corrección de perfil se baja a 9–12.

## Trenes
$$ i=\frac{\omega_e}{\omega_s}=\frac{z_2}{z_1}\cdot\frac{z_4}{z_3}\cdots,\qquad T_s=T_e\,i\,\eta $$ # Un engranaje intermedio solo cambia el sentido.
Cada etapa de dientes rectos rinde 0,96–0,98. Para una relación total $i$, varias etapas parecidas dan menos inercia y tamaño que una enorme.

## Planetarios
Sol $S$, planetas $P$ en un portasatélites $C$ y corona $R$, con $z_R=z_S+2z_P$. Visto desde el portasatélites es un tren común:
$$ \frac{\omega_S-\omega_C}{\omega_R-\omega_C}=-\frac{z_R}{z_S} $$ # Willis. Con la corona fija: i = 1 + z_R/z_S.
La carga se reparte entre varios planetas: mucho par en poco espacio y ejes alineados. Condición de montaje: $(z_S+z_R)/N_{planetas}$ debe ser entero.

## Otras transmisiones de robot
| Tipo | Relación por etapa | Eficiencia | Juego |
|-|-|-|-|
| Rectos | 1–6 | 97 % | medio |
| Planetario | 3–10 | 95 % | bajo |
| Sinfín | 10–100 | 40–85 % | medio; puede ser autobloqueante |
| Armónico | 50–160 | 70–80 % | casi cero |
| Cicloidal | 30–120 | 80–90 % | muy bajo, resiste golpes |

## Que no se rompa
$$ \sigma_F=\frac{F_t}{b\,m\,Y}\,K_v $$ # Lewis: el diente es un voladizo. Y va de 0,29 (z = 17) a 0,40 (z = 60).
La superficie falla por **picadura**, según el esfuerzo de contacto de Hertz, que crece con la raíz de la carga. En acero casi siempre manda la picadura; en plástico, la flexión y la temperatura.`,
form: [[R`d=mz`, 'Diámetro primitivo'], [R`F_t=2T/d`, 'Fuerza tangencial'], [R`i=1+z_R/z_S`, 'Planetario, corona fija'], [R`\sigma_F=F_tK_v/(bmY)`, 'Lewis']],
ejemplo: { t: 'Un reductor planetario impreso para la muñeca de un robot', d: { s: 12, p: 18, m: 1, b: 10, T: 0.5, N: 3, n: 3000 }, c: ({ s, p, m, b, T, N, n }) => { const R = s + 2 * p, i = 1 + R / s, Ft = (2000 * T) / (m * s) / N, Y = 0.245; return { R, i, D: m * (R + 2.5), a: (m * (s + p)) / 2, To: T * i * 0.92, no: n / i, Ft, sF: (Ft * 1.3) / (b * m * Y), q: (s + R) / N, np: 45 / ((Ft * 1.3) / (b * m * Y)), nq: (n - n / i) * s / p }; }, x: R`
**Datos.** Sol de {{s}} dientes, {{N}} planetas de {{p}}, módulo {{m}}, ancho {{b}} mm. Entrada en el sol: {{T}} N·m a {{n}} rpm. Corona fija y salida por el portasatélites. PETG, $S_y\approx45$ MPa.
**Incógnitas.** Relación, par de salida, y si aguanta.

**Corona.** $z_R=z_S+2z_P={{R}}$. Montaje: $({{s}}+{{R}})/{{N}}={{q:0}}$, entero ✓.
**Relación.** $i=1+z_R/z_S={{i:2}}$. Salida: {{no:0}} rpm y $T\,i\,\eta={{To:2}}$ N·m con $\eta=0{,}92$.
**Diente.** La fuerza se reparte: $F_t=\dfrac{2T}{d_SN}={{Ft:1}}$ N por planeta. Con $Y\approx0{,}245$ (12 dientes) y $K_v=1{,}3$:
$$ \sigma_F=\frac{ {{Ft:1}}\times1{,}3}{ {{b}}\times{{m}}\times0{,}245}={{sF:1}}\ \text{MPa} $$
**Interpretación.** Factor {{np:1}} estático, justo para plástico con carga repetida: el sol de 12 dientes conviene de metal. Además, el reparto entre tres planetas nunca es perfecto si la pieza es rígida; deja que el sol **flote** un poco y se centrará solo.` },
lab: ['engranes', { t: 'par', z1: 12, z2: 48, m: 1.5, b: 12, T: 1, n: 60, fijo: 'corona' }, ['Mira la línea de acción: el punto de contacto siempre viaja sobre ella.', 'Cambia al planetario y compara fijar la corona con fijar el portasatélites.', 'Reduce el módulo sin cambiar los dientes: ¿qué pasa con el esfuerzo en la raíz?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(12, 24), b: r.e(30, 90, 2), m: r.de([0.5, 0.8, 1, 1.5, 2]), n: r.e(500, 6000, 100), T: r.e(0.05, 1, 0.05) }), x: d => `Un piñón de ${d.a} dientes mueve una rueda de ${d.b}, módulo ${f(d.m)}. Entra a ${d.n} rpm con ${f(d.T)} N·m. Con 97 % de eficiencia, halla la distancia entre centros, la velocidad y el par de salida.`, p: [['c', 'Centros', 'mm'], ['n', 'Velocidad', 'rpm'], ['T', 'Par', 'N·m']], s: ({ a, b, m, n, T }) => ({ c: (m * (a + b)) / 2, n: (n * a) / b, T: (T * 0.97 * b) / a }), h: ['$a=m(z_1+z_2)/2$.'], y: R`{{c:2}} mm, {{n:0}} rpm y {{T:3}} N·m.`, m: [[({ a, b, T }) => ({ T: (T * 0.97 * a) / b }), 'Al bajar la velocidad, el par sube: multiplica por la relación.']] },
{ n: 2, g: (r) => ({ s: r.e(12, 30, 2), p: r.e(12, 36, 2), n: r.e(1000, 6000, 500) }), x: 'Un planetario tiene sol de {{s}} y planetas de {{p}} dientes. ¿Cuántos tiene la corona? Con el sol a {{n}} rpm, halla la velocidad del portasatélites con la corona fija y la de la corona con el portasatélites fijo (con signo).', p: [['R', '$z_R$', ''], ['c', 'Portasatélites', 'rpm'], ['r', 'Corona', 'rpm']], s: ({ s, p, n }) => { const R = s + 2 * p; return { R, c: n / (1 + R / s), r: (-n * s) / R }; }, h: ['$z_R=z_S+2z_P$.', 'Usa Willis con el elemento fijo en cero.'], y: R`$z_R={{R}}$. $\omega_C=\frac{\omega_S}{1+z_R/z_S}={{c:1}}$ rpm. Con el portasatélites fijo gira al revés: {{r:1}} rpm.`, m: [[({ s, p, n }) => ({ c: (n * s) / (s + 2 * p) }), 'Falta el 1: el portasatélites también arrastra a los planetas.']] },
{ n: 3, g: (r) => ({ T: r.e(1, 20), z: r.de([[18, 0.309], [20, 0.322], [25, 0.340], [30, 0.359]]), b: r.e(8, 25), S: r.de([[30, 'nylon'], [140, 'acero sin tratar'], [250, 'acero templado']]), K: r.e(1.1, 1.5, 0.1) }), x: d => `Un piñón de ${d.z[0]} dientes ($Y=${f(d.z[1])}$) y ${d.b} mm de ancho transmite ${d.T} N·m. Es de ${d.S[1]}, admisible ${d.S[0]} MPa, y $K_v=${f(d.K)}$. Con Lewis, ¿cuál es el módulo mínimo? (recuerda que $d=mz$)`, p: [['m', '$m$', 'mm']], s: ({ T, z, b, S, K }) => ({ m: Math.sqrt((2000 * T * K) / (z[0] * b * z[1] * S[0])) }), h: ['$F_t=2T/(mz)$: el módulo aparece dos veces.', '$m^2=\\frac{2TK_v}{zbYS}$.'], y: R`$m\ge\sqrt{\frac{2TK_v}{z\,b\,Y\,S}}={{m:2}}$ mm. Elige el siguiente módulo normalizado.`, m: [[({ T, z, b, S, K }) => ({ m: (2000 * T * K) / (z[0] * b * z[1] * S[0]) }), 'Falta la raíz: $F_t$ también depende de $m$.']] },
],
falla: { t: 'un brazo con sinfín que se traba al bajar', x: 'Un brazo usa un sinfín de una entrada con 45 % de eficiencia. Sube bien, sostiene la carga sin motor, pero al bajar la carga el motor consume casi lo mismo que al subir y da tirones.', q: '¿Es normal?', l: ['No, el motor está dañado', 'Sí: con menos del 50 % es autobloqueante; el motor debe empujar también para bajar, y la fricción da tirones', 'No, falta aceite', 'Sí, porque la carga pesa más al bajar'], ok: 1, si: 'Es el precio de sostener sin freno. Para movimiento suave se usa planetario o armónico con freno aparte.', no: ['El consumo parejo delata fricción, no avería.', '', 'Ayudaría algo, sin cambiar el fondo.', 'El peso no cambia.'] },
preg: [
{ q: '¿Qué hace un engranaje intermedio entre otros dos?', o: ['Duplica la relación', 'Cambia el sentido y salva distancia, sin cambiar la relación', 'Aumenta el par', 'Reduce el ruido'], ok: 1, si: 'Su número de dientes se cancela.', no: 'Escribe $\\frac{z_2}{z_1}\\cdot\\frac{z_3}{z_2}$.' },
{ q: '¿Por qué se usan planetarios en muñecas de robot?', o: ['Son más baratos', 'Mucho par en poco volumen y con ejes alineados', 'No necesitan lubricación', 'Son autobloqueantes'], ok: 1, si: 'Varios planetas reparten la carga.', no: 'Compara cuántos dientes trabajan a la vez.' },
{ q: 'El juego de un reductor afecta sobre todo a…', o: ['la velocidad máxima', 'la precisión al cambiar de sentido y la estabilidad del control', 'el color', 'el consumo en vacío'], ok: 1, si: 'Al invertir, el motor gira un poco sin mover la salida. El control lo ve como un retardo.', no: 'Piensa qué ocurre cuando el diente debe cruzar la holgura.' },
],
explica: { q: 'Explica cómo un engranaje pequeño logra mover una carga pesada con uno grande y qué se pierde.', claves: ['El grande gira menos vueltas que el pequeño.', 'La misma fuerza en el diente actúa con más radio en el grande.', 'Se gana par en la misma proporción en que se pierde velocidad.', 'Una parte pequeña se va en roce.'] },
uso: R`
- **Articulaciones:** armónico o cicloidal si importa la precisión; planetario si importa el costo.
- **Impresión 3D:** módulo ≥ 1, dientes helicoidales o en V, y piñón metálico.
- **Rodamientos:** calcula $F_t$ y $F_r$ para dimensionarlos.
- **Control:** la relación entra al cuadrado en la inercia reflejada.`,
ref: [['shigley', 'Engranajes: geometría, fuerzas, Lewis y AGMA'], ['norton', 'Trenes planetarios y método de Willis']],
};
