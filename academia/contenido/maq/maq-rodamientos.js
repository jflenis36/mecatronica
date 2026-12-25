import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Empuja una caja pesada por el piso: difícil. Ponla sobre lápices y se desliza sola. Un rodamiento es esa idea cerrada en círculo: cambiar **deslizar** por **rodar**.

Es una de las piezas más baratas y precisas de una máquina. Y tiene fecha de vencimiento, que se puede calcular.`,
teoria: R`
## Por qué duran lo que duran
La bola toca la pista en un punto diminuto, con presiones de 1000 a 4000 MPa. Cada pasada fatiga el metal bajo la superficie hasta que se desprende una escama. Es **fatiga**, y la fatiga tiene dispersión: rodamientos idénticos duran distinto.
$$ L_{10}=\left(\frac CP\right)^p\times10^6\ \text{vueltas},\qquad p=3\ \text{(bolas)},\ \tfrac{10}3\ \text{(rodillos)} $$ # El 90 % supera esta vida. C es la carga dinámica del catálogo.
$$ L_{10h}=\frac{10^6}{60\,n}\left(\frac CP\right)^p $$ # En horas, con n en rpm.
Duplicar la carga divide la vida entre **8**.

## Carga equivalente
Si hay carga radial y axial:
$$ P=XF_r+YF_a $$ # Bolas de ranura profunda: si F_a/F_r > e, X = 0,56 e Y de 1,0 a 2,3; si no, P = F_r.
Con carga que varía por tramos: $P_{eq}=\left(\sum q_iP_i^3\right)^{1/3}$, donde $q_i$ es la fracción de vueltas.

## Confiabilidad
La vida sigue una distribución de Weibull. Para pedir más seguridad que 90 %, se multiplica $L_{10}$ por $a_1$: 0,64 (95 %), 0,37 (98 %), 0,25 (99 %). Con cinco rodamientos en serie al 90 %, la máquina entera solo llega al $0{,}9^5=59\,\%$.

## Tipos
| Tipo | Radial | Axial | Uso |
|-|-|-|-|
| Bolas de ranura | bien | algo, ambos lados | uso general |
| Contacto angular | bien | mucho, un lado | husillos, en pareja |
| Rodillos cilíndricos | mucho | nada | cargas altas |
| Cónicos | mucho | mucho, un lado | ruedas, en pareja |
| Rodillos cruzados | bien | bien, y momento | bases y muñecas de robot |
| Buje | medio | poco | lento, barato, silencioso |

## Montaje: fijo y libre
Un eje se calienta y crece. Si los dos rodamientos lo sujetan axialmente, se aprietan entre sí y mueren. Regla: **uno fijo, otro libre** para deslizarse.
El anillo que gira respecto a la carga va con apriete; el otro, con holgura. Y al montar, empuja **solo el anillo que lleva apriete**: si la fuerza pasa por las bolas, deja marcas (brinelado) y nace condenado.

## Precarga
Apretar un poco dos rodamientos entre sí elimina la holgura y aumenta la rigidez. Demasiada, los calienta. En una muñeca de robot, la precarga vale más que la clase de precisión.

## Lubricar
Una película de décimas de micra separa las superficies. Falla más rodamientos la grasa vieja o sucia que la carga.
!uso $F_r$ y $F_a$ salen de la estática del eje. Ese cálculo va primero.`,
form: [[R`L_{10}=(C/P)^3\cdot10^6`, 'Vida en vueltas (bolas)'], [R`L_{10h}=\frac{10^6}{60n}(C/P)^3`, 'Vida en horas'], [R`P=XF_r+YF_a`, 'Carga equivalente'], [R`P_{eq}=(\sum q_iP_i^3)^{1/3}`, 'Carga variable']],
ejemplo: { t: '¿Qué rodamiento para la rueda de un robot móvil?', d: { W: 400, v: 1.2, D: 200, h: 10000, Fa: 120, a: 40, b: 60 }, c: ({ W, v, D, h, Fa, a, b }) => { const n = (v * 60000) / (Math.PI * D), F1 = (W * (a + b)) / b, F2 = (W * a) / b, P = 0.56 * F1 + 1.6 * Fa, Pp = Math.max(P, F1), C = Pp * ((h * 60 * n) / 1e6) ** (1 / 3); return { n, F1, F2, r: Fa / F1, P: Pp, C, L: (1e6 / 60 / n) * (4620 / Pp) ** 3, L2: (1e6 / 60 / n) * (4620 / (2 * Pp)) ** 3, s: 1960 / Pp }; }, x: R`
**Datos.** Cada rueda carga {{W}} N y está en voladizo a {{a}} mm del primer rodamiento; el segundo está {{b}} mm más adentro. Empuje axial de {{Fa}} N en curvas. Rueda de {{D}} mm a {{v}} m/s, {{h}} horas de vida.
**Incógnita.** Un rodamiento adecuado.

**Velocidad.** $n={{n:0}}$ rpm.
**Reacciones.** Momentos: el de afuera recibe $W\dfrac{a+b}{b}={{F1:0}}$ N, **más que el peso**; el de adentro, {{F2:0}} N hacia abajo.
**Carga equivalente.** $F_a/F_r={{r:2}}$ es menor que $e\approx0{,}22$, así que $P=F_r={{P:0}}$ N.
**Capacidad.** $C=P\left(\dfrac{60\,n\,L_h}{10^6}\right)^{1/3}={{C:0}}$ N.
**Elección.** Un 6000 ($d=10$ mm, $C=4620$ N) da {{L:0}} horas.
**Interpretación.** Sobra vida, pero mira la **carga estática**: $C_0=1960$ N entre {{P:0}} da {{s:1}}; un bache con el triple de carga lo marca. Por eso las ruedas llevan rodamientos mayores que los que pide la vida. Acercar la rueda al soporte los alivia sin gastar nada.` },
lab: ['rodamiento', { r: '6204', Fr: 1500, Fa: 0, n: 1500, fi: 90 }, ['Duplica la carga radial y comprueba el factor 8 en la vida.', 'Agrega carga axial y observa cuándo empieza a contar.', 'Sube la confiabilidad al 99 %: ¿cuánta vida garantizada queda?']],
ej: [
{ n: 1, g: (r) => ({ C: r.de([3.45, 4.62, 5.4, 9.95, 13.5, 20.3]), P: r.e(200, 1200, 50), n: r.e(200, 3000, 100) }), x: d => `Un rodamiento de bolas con $C=${f(d.C)}$ kN gira a ${d.n} rpm con ${d.P} N. ¿Cuántas horas dura con 90 % de confiabilidad?`, p: [['L', '$L_{10h}$', 'h']], s: ({ C, P, n }) => ({ L: (1e6 / 60 / n) * ((C * 1000) / P) ** 3 }), h: ['$L_{10h}=\\frac{10^6}{60n}(C/P)^3$.'], y: R`$L_{10h}={{L:0}}$ h.`, m: [[({ C, P, n }) => ({ L: (1e6 / 60 / n) * ((C * 1000) / P) }), 'La relación C/P va al cubo.']] },
{ n: 2, g: (r) => ({ F: r.e(300, 2000, 100), n: r.e(300, 3000, 100), h: r.e(5, 30, 5), a: r.de([[90, 1], [95, 0.64], [99, 0.25]]) }), x: d => `Un rodamiento de bolas con ${d.F} N a ${d.n} rpm debe durar ${d.h}000 h con ${d.a[0]} % de confiabilidad ($a_1=${f(d.a[1])}$). ¿Qué capacidad dinámica necesita?`, p: [['C', '$C$', 'kN']], s: ({ F, n, h, a }) => ({ C: (F * ((h * 1000 * 60 * n) / 1e6 / a[1]) ** (1 / 3)) / 1000 }), h: ['$L=a_1(C/P)^3$ millones de vueltas.', 'Despeja C con raíz cúbica.'], y: R`$C=P\left(\frac{60nL_h}{10^6a_1}\right)^{1/3}={{C:2}}$ kN.`, m: [[({ F, n, h, a }) => ({ C: (F * ((h * 1000 * 60 * n) / 1e6 * a[1]) ** (1 / 3)) / 1000 }), 'Para más confiabilidad se divide entre $a_1$: hace falta un rodamiento mayor.']] },
{ n: 3, g: (r) => ({ a: r.e(1000, 3000, 250), b: r.e(200, 800, 100), q: r.e(10, 40, 5), m: r.e(3, 8), P: r.de([5.4, 9.95, 13.5]) }), x: d => `Un rodamiento con $C=${f(d.P)}$ kN trabaja el ${d.q} % de sus vueltas a ${d.a} N y el resto a ${d.b} N. Halla la carga equivalente y la vida en millones de vueltas. Si la máquina tiene ${d.m} rodamientos iguales al 90 %, ¿qué porcentaje de máquinas llega a esa vida sin fallar?`, p: [['p', '$P_{eq}$', 'N'], ['L', '$L_{10}$', '×10⁶'], ['r', 'Máquinas', '%']], s: ({ a, b, q, m, P }) => { const p = Math.cbrt((q / 100) * a ** 3 + (1 - q / 100) * b ** 3); return { p, L: ((P * 1000) / p) ** 3, r: 100 * 0.9 ** m }; }, h: ['Promedio cúbico, no aritmético.', 'Las probabilidades se multiplican.'], y: R`$P_{eq}={{p:0}}$ N, $L_{10}={{L:0}}$ millones. $0{,}9^{ {{m}} }={{r:1}}$ %.`, m: [[({ a, b, q }) => ({ p: (q / 100) * a + (1 - q / 100) * b }), 'Los picos cuentan mucho más: promedia los cubos.']] },
],
falla: { t: 'rodamientos que duran una semana', x: 'Un husillo casero lleva dos rodamientos de bolas, los dos fijados axialmente en la carcasa y en el eje. En frío gira perfecto. A los veinte minutos se calienta, aumenta el roce y en una semana hay que cambiarlos.', q: '¿Cuál es el error de diseño?', l: ['Los rodamientos son de mala marca', 'No hay lado libre: el eje caliente crece y los aprieta uno contra otro', 'Falta velocidad', 'El eje es muy delgado'], ok: 1, si: 'Un eje de acero de 200 mm crece 2,4 µm por grado; con 30° son 72 µm, más que toda la holgura interna.', no: ['Empieza bien: el problema aparece con el calor.', '', 'La velocidad solo hace que aparezca antes.', 'Daría vibración desde el principio.'] },
preg: [
{ q: 'Un $L_{10}$ de 8000 h significa que…', o: ['todos duran 8000 h', 'el 10 % habrá fallado para entonces', 'el 90 % falla a las 8000 h', 'en promedio duran 8000 h'], ok: 1, si: 'La vida media es unas cinco veces mayor.', no: 'El 10 es el porcentaje que falla antes.' },
{ q: 'Quieres rigidez y nada de juego en la muñeca de un robot. ¿Qué haces?', o: ['Rodamiento más grande', 'Dos de contacto angular precargados, o rodillos cruzados', 'Un buje de bronce', 'Más grasa'], ok: 1, si: 'La precarga elimina la holgura interna.', no: 'Un rodamiento suelto siempre tiene algo de juego radial.' },
{ q: 'Para meter un rodamiento a presión en un eje, ¿dónde empujas?', o: ['En el anillo exterior', 'En el anillo interior', 'En las bolas', 'En cualquiera'], ok: 1, si: 'La fuerza no debe cruzar las bolas.', no: 'Empujas el anillo que ofrece resistencia: el que va con apriete.' },
],
explica: { q: 'Explica por qué un rodamiento gira tan suave y por qué termina gastándose aunque esté bien cuidado.', claves: ['Las bolas ruedan en lugar de resbalar.', 'Tocan la pista en un punto muy pequeño con mucha presión.', 'Cada pasada cansa un poco el metal.', 'La vida se puede estimar, pero solo como probabilidad.'] },
uso: R`
- **Articulaciones:** rodillos cruzados o pares de contacto angular.
- **Ruedas:** dos rodamientos separados y el centro de la rueda entre ellos.
- **Husillos:** fijo–libre y precarga controlada.
- **Mantenimiento:** el ruido a frecuencia no múltiplo del giro los delata.`,
ref: [['shigley', 'Cojinetes de contacto rodante'], ['norton', 'Selección de rodamientos']],
};
