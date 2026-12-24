import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un tornillo apretado parece quieto, pero está estirado como un resorte, tirando de las dos piezas para juntarlas. Esa tensión escondida, la **precarga**, es la que mantiene unida la máquina. Un tornillo flojo no une: solo estorba el paso.

Aquí aprendes a elegir y calcular las uniones que hacen que un conjunto de piezas se vuelva una máquina.`,
teoria: R`
## Cómo trabaja una unión atornillada
Al apretar, el tornillo se estira y las placas se comprimen. Son dos resortes en paralelo frente a una carga externa $P$ que intenta separarlas:
$$ F_b=F_i+C\,P,\qquad F_m=F_i-(1-C)P,\qquad C=\frac{k_b}{k_b+k_m} $$ # El tornillo solo recibe la fracción C de la carga; el resto alivia a las placas.
Con placas de acero, $C\approx0{,}15$–$0{,}25$: el tornillo casi no se entera de la carga variable. Eso lo salva de la fatiga. La unión se **separa** cuando $F_m=0$, y desde ahí el tornillo recibe todo.

## Precarga y par de apriete
$$ F_i\approx0{,}75\,A_tS_p,\qquad T=K\,d\,F_i $$ # K ≈ 0,20 en seco, 0,15 lubricado. Solo un 10 % del par estira el tornillo: el resto lo consume la fricción.
|Clase 8.8|$S_{ut}=800$ MPa, $S_y=0{,}8\times800=640$, carga de prueba $S_p\approx600$|
|$A_t$ (mm²)|M3 5,03 · M4 8,78 · M5 14,2 · M6 20,1 · M8 36,6 · M10 58,0|
!ojo Lubricar un tornillo sin bajar el par lo estira un tercio más y puede romperlo.

## La tuerca y la rosca
Los primeros tres hilos cargan casi el 70 %. Por eso una tuerca no necesita más de $0{,}8d$ de altura, y hacerla más larga casi no ayuda. En aluminio se usa $1{,}5$–$2d$; en plástico, un **inserto metálico** colocado con calor.

## Uniones a corte
Mejor que el tornillo no reciba corte: que lo resista la fricción, $F=\mu nF_i$, o un pasador. Un tornillo con holgura deja mover las piezas y se afloja solo.

## Soldadura
En un cordón de filete el esfuerzo se calcula en la **garganta**, $0{,}707h$:
$$ \tau=\frac{F}{0{,}707\,h\,L} $$ # Se considera todo como cortante, un criterio conservador.
El calor ablanda el aluminio tratado al lado del cordón: puede perder la mitad de su resistencia.

## Adhesivos
Resisten muy bien a corte repartido y muy mal al **pelado**. Diseña para que la carga deslice las caras, no para que las abra. La limpieza vale más que la marca.

## Otras uniones y sus preguntas
| Unión | Cuándo |
|-|-|
| Chaveta | par alto, desmontable |
| Ajuste a presión | par alto, buena alineación, casi permanente |
| Anillo de retención | fuerza axial, espacio mínimo |
| Clip a presión | plástico, montaje sin herramientas |
Para elegir pregunta: ¿se desmontará?, ¿vibra?, ¿qué falla primero y qué tan grave es?

## Que no se afloje
La vibración transversal hace resbalar la rosca. En orden de eficacia: precarga alta, tornillo largo y delgado ($l/d>5$), adhesivo de roscas, arandelas de cuña. La arandela de presión común casi no sirve.`,
form: [[R`T=KdF_i`, 'Par de apriete'], [R`F_b=F_i+CP`, 'Carga en el tornillo'], [R`C=k_b/(k_b+k_m)`, 'Constante de la unión'], [R`\tau=F/(0{,}707hL)`, 'Filete de soldadura']],
ejemplo: { t: 'La tapa de un reductor que tira de cuatro tornillos', d: { n: 4, At: 20.1, Sp: 600, d: 6, C: 0.2, P: 12000 }, c: ({ n, At, Sp, d, C, P }) => { const Fi = 0.75 * At * Sp, p = P / n, Fb = Fi + C * p; return { Fi, T: (0.2 * d * Fi) / 1000, p, Fb, s: Fb / At, np: (Sp * At) / Fb, ns: Fi / ((1 - C) * p), sa: (C * p) / (2 * At), sa1: p / (2 * At) }; }, x: R`
**Datos.** {{n}} tornillos M6 clase 8.8 ($A_t={{At}}$ mm², $S_p={{Sp}}$ MPa). La tapa recibe una fuerza que varía entre 0 y {{P}} N. $C={{C}}$.
**Incógnitas.** Par de apriete, seguridad estática, separación y fatiga.

**Precarga.** $F_i=0{,}75A_tS_p={{Fi:0}}$ N.
**Par en seco.** $T=0{,}2\times6\times{{Fi:0}}={{T:1}}$ N·m.
**Carga por tornillo.** $P/n={{p:0}}$ N. El tornillo sube solo a $F_b={{Fb:0}}$ N ({{s:0}} MPa). Factor contra la carga de prueba: {{np:2}}.
**Separación.** $n_s=\dfrac{F_i}{(1-C)P/n}={{ns:1}}$.
**Fatiga.** Amplitud con precarga: $\dfrac{CP}{2nA_t}={{sa:0}}$ MPa. Sin precarga serían {{sa1:0}} MPa, **cinco veces más**, muy por encima de lo que soporta una rosca (unos 50–60 MPa).
**Interpretación.** El factor {{np:2}} asusta, pero es normal: un tornillo bien apretado trabaja cerca de su límite *a propósito*. Lo que lo mataría sería dejarlo flojo.` },
lab: ['tornillo', { d: '8', cl: '8.8', T: 20, K: 0.2, P: 8, l: 24, mat: 'ace' }, ['Sube la carga externa y mira cuánto crece la fuerza en el tornillo. Casi nada.', 'Baja el par a la mitad: ¿a qué carga se separan las placas?', 'Cambia las placas de acero a plástico. ¿Quién recibe ahora la carga?']],
ej: [
{ n: 1, g: (r) => ({ t: r.de([[4, 8.78], [5, 14.2], [6, 20.1], [8, 36.6], [10, 58]]), K: r.de([0.15, 0.2]) }), x: d => `Un tornillo M${d.t[0]} clase 8.8 ($A_t=${f(d.t[1])}$ mm², $S_p=600$ MPa) se aprieta al 75 % de su carga de prueba con $K=${f(d.K)}$. ¿Qué precarga y qué par?`, p: [['F', '$F_i$', 'N'], ['T', '$T$', 'N·m']], s: ({ t, K }) => ({ F: 450 * t[1], T: (K * t[0] * 450 * t[1]) / 1000 }), h: ['$F_i=0{,}75A_tS_p$.', 'Diámetro en metros o divide entre 1000.'], y: R`$F_i={{F:0}}$ N. $T=KdF_i={{T:1}}$ N·m.`, m: [[({ t, K }) => ({ T: (K * t[0] * 600 * t[1]) / 1000 }), 'Usaste el 100 % de la carga de prueba.']] },
{ n: 2, g: (r) => ({ h: r.e(3, 8), L: r.e(30, 120, 10), F: r.e(5, 40, 5) }), x: 'Dos cordones de filete de {{h}} mm de cateto y {{L}} mm de largo cada uno soportan {{F}} kN paralelos a ellos. ¿Qué esfuerzo hay en la garganta? Con un admisible de 145 MPa, ¿qué factor queda?', p: [['t', '$\\tau$', 'MPa'], ['n', 'Factor', '']], s: ({ h, L, F }) => { const t = (F * 1000) / (2 * 0.707 * h * L); return { t, n: 145 / t }; }, h: ['La garganta mide $0{,}707h$.', 'Son dos cordones.'], y: R`$\tau=\frac{F}{2\cdot0{,}707hL}={{t:1}}$ MPa, $n={{n:2}}$.`, m: [[({ h, L, F }) => ({ t: (F * 1000) / (2 * h * L) }), 'Se usa la garganta, no el cateto.']] },
{ n: 3, g: (r) => ({ F: r.e(500, 3000, 250), n: r.e(3, 6), mu: r.e(0.12, 0.2, 0.02), s: r.e(1.5, 2.5, 0.5) }), x: d => `Una placa debe transmitir ${d.F} N de corte solo por fricción ($\\mu=${f(d.mu)}$, una cara) con ${d.n} tornillos y factor ${f(d.s)}. ¿Qué precarga necesita cada tornillo? ¿Qué tamaño mínimo 8.8 sirve?`, p: [['F', '$F_i$', 'N'], ['m', 'Tornillo', '', [['3', 'M3 (2264 N)'], ['4', 'M4 (3951 N)'], ['5', 'M5 (6390 N)'], ['6', 'M6 (9045 N)'], ['8', 'M8 (16 470 N)'], ['10', 'M10 o mayor']]]], s: ({ F, n, mu, s }) => { const q = (s * F) / (n * mu); return { F: q, m: q <= 2264 ? '3' : q <= 3951 ? '4' : q <= 6390 ? '5' : q <= 9045 ? '6' : q <= 16470 ? '8' : '10' }; }, h: ['$\\mu\\,n\\,F_i\\ge s\\,F$.', 'Entre paréntesis está la precarga al 75 %.'], y: R`$F_i=\frac{sF}{n\mu}={{F:0}}$ N.`, m: [[({ F, n, s }) => ({ F: (s * F) / n }), 'La fricción solo aprovecha una fracción μ de la precarga.']] },
],
falla: { t: 'tornillos que se aflojan en una pieza impresa', x: 'Un motor atornillado sobre PLA con arandelas pequeñas queda firme el primer día. A la semana está flojo, aunque nadie lo usó. Lo reaprietan y ocurre otra vez.', q: '¿Qué pasa?', l: ['Vibración durante el uso', 'El plástico cede lentamente bajo la presión de la arandela y la precarga desaparece', 'Los tornillos se estiran', 'La rosca está al revés'], ok: 1, si: 'Es fluencia lenta. Se usan insertos metálicos, casquillos que lleven la compresión de metal a metal y arandelas grandes.', no: ['No se usó en la semana.', '', 'El acero no fluye a esas cargas.', 'No se habría podido apretar.'] },
preg: [
{ q: '¿Por qué un tornillo bien apretado resiste mejor la fatiga?', o: ['Porque es más duro', 'Porque solo recibe una pequeña parte de la carga variable', 'Porque no se mueve la tuerca', 'Porque se calienta menos'], ok: 1, si: 'La constante C reparte: el resto alivia la compresión de las placas.', no: 'Piensa en dos resortes en paralelo, uno mucho más rígido.' },
{ q: 'Un adhesivo falla al despegar pero aguanta mucho al deslizar. ¿Cómo diseñas la unión?', o: ['A tope', 'Con solape, para que trabaje a corte', 'Con menos adhesivo', 'En una arista'], ok: 1, si: 'Y con bordes que no permitan empezar el pelado.', no: 'Hay que evitar que la carga abra la junta desde un borde.' },
{ q: 'En una rosca en aluminio, ¿qué profundidad útil conviene?', o: ['0,5 d', '0,8 d', '1,5 a 2 d', '5 d'], ok: 2, si: 'El aluminio resiste menos a corte que el tornillo de acero. Más allá, los hilos extra casi no trabajan.', no: 'Se busca que falle antes el tornillo que la rosca de la pieza.' },
],
explica: { q: 'Explica por qué un tornillo debe quedar apretado, comparándolo con un resorte.', claves: ['Al apretarlo se estira un poco, como un resorte.', 'Ese estirón aprieta las piezas una contra otra.', 'La carga de fuera primero tiene que vencer ese apriete.', 'Por eso el tornillo casi no nota la carga y no se cansa.'] },
uso: R`
- **Bases de robots:** precarga con torquímetro y marca de pintura para ver si giró.
- **Impresión 3D:** insertos térmicos y tuercas embutidas.
- **Aluminio:** arandelas y rosca profunda.
- **Uniones que se abren a menudo:** pasadores para posicionar y tornillos solo para apretar.`,
ref: [['shigley', 'Tornillos, uniones y soldadura'], ['norton', 'Sujetadores y tornillos de potencia']],
};
