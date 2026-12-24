import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un tenedor de acero y uno de plástico tienen la misma forma y vidas muy distintas. La diferencia está a una escala que no ves: cómo se ordenan los átomos y qué defectos tiene ese orden.

Elegir material no es buscar "el más fuerte". Es preguntar: ¿fuerte **para qué forma de carga**, por kilo o por peso?`,
teoria: R`
## Tres familias según su enlace
| Familia | Enlace | Consecuencia |
|-|-|-|
| Metales | electrones compartidos entre todos | conducen, se deforman antes de romper |
| Cerámicas | iónico o covalente | duras, calientes, frágiles |
| Polímeros | cadenas largas, unidas débilmente entre sí | ligeros, blandos, sensibles a la temperatura |
Los **compuestos** combinan: fibras que resisten y una matriz que las mantiene juntas.

## Por qué un metal cede antes de romperse
La resistencia teórica de un cristal perfecto es 100 veces mayor que la real. La diferencia son las **dislocaciones**: filas de átomos fuera de lugar que se mueven una a una, como la arruga con que se corre una alfombra pesada. Endurecer un metal es **ponerles obstáculos**:
- **Aleación:** átomos de otro tamaño deforman la red.
- **Grano fino:** cada frontera las detiene, $\sigma_y=\sigma_0+k/\sqrt d$ (Hall–Petch).
- **Deformación en frío:** se enredan entre sí.
- **Precipitados:** partículas finas, como en el aluminio T6.
!uso Todos suben la resistencia y casi todos bajan la ductilidad. Ninguno cambia $E$, que depende del enlace entre átomos.

## Acero: el mismo metal, muchas vidas
Con 0,1–1,5 % de carbono y un tratamiento térmico cambia todo. Calentado sobre unos 800 °C y enfriado de golpe (**temple**) atrapa el carbono en **martensita**, dura y frágil como vidrio. Un **revenido** a 200–600 °C le devuelve tenacidad. Enfriado lento queda blando y mecanizable. El inoxidable lleva más de 10,5 % de cromo, que forma una capa de óxido que se repara sola.

## Polímeros
Su propiedad clave es la temperatura de **transición vítrea** $T_g$: por debajo son rígidos; por encima, gomosos. PLA 60 °C, PETG 80 °C, ABS 105 °C, policarbonato 147 °C. Bajo carga constante siguen cediendo con el tiempo: es la [[fluencia lenta]].

## Elegir con índices de material
Para un tirante de masa mínima y rigidez dada: $m=\rho AL$ con $A=kL/E$, así que $m\propto\rho/E$. Repite la cuenta para otras formas y salen los índices de **Ashby**: se elige el material con el mayor valor.
| Pieza | Rigidez, mínimo peso | Resistencia, mínimo peso |
|-|-|-|
| Tirante | $E/\rho$ | $\sigma_y/\rho$ |
| Viga (sección libre) | $E^{1/2}/\rho$ | $\sigma_y^{2/3}/\rho$ |
| Panel | $E^{1/3}/\rho$ | $\sigma_y^{1/2}/\rho$ |
Acero, aluminio y titanio tienen casi el mismo $E/\rho$. La ventaja del aluminio aparece en **vigas y paneles**, donde ser más grueso cuenta doble.

## Ambiente
Un metal menos noble unido a otro más noble en presencia de humedad se sacrifica (**corrosión galvánica**): tornillos de inox en aluminio, en el mar, corroen el aluminio. El sol degrada el ABS; el agua hincha el nylon.`,
form: [[R`\sigma_y=\sigma_0+k/\sqrt d`, 'Hall–Petch'], [R`M=E^{1/2}/\rho`, 'Viga rígida y ligera'], [R`M=\sigma_y^{2/3}/\rho`, 'Viga resistente y ligera'], [R`E_c=V_fE_f+(1-V_f)E_m`, 'Compuesto, a lo largo de la fibra']],
ejemplo: { t: '¿De qué hacer el eslabón de un brazo?', d: { L: 400, d: 1, P: 50 }, c: ({ L, d, P }) => { const f = (E, r) => { const I = (P * L ** 3) / (3 * E * d), b = (12 * I) ** 0.25; return [b, b * b * L * r * 1e-6]; }, [ba, ma] = f(205000, 7850), [bl, ml] = f(69000, 2700), [bc, mc] = f(100000, 1600), [bp, mp] = f(3000, 1250); return { ba, ma: ma * 1000, bl, ml: ml * 1000, bc, mc: mc * 1000, bp, mp: mp * 1000, ia: Math.sqrt(205) / 7.85, il: Math.sqrt(69) / 2.7, ic: 10 / 1.6, ip: Math.sqrt(3) / 1.25 }; }, x: R`
**Datos.** Voladizo de {{L}} mm que baja como máximo {{d}} mm con {{P}} N en la punta. Sección cuadrada maciza de lado libre. Se busca la menor masa.
**Incógnitas.** Lado y masa para cada material.

**Análisis.** $\delta=\dfrac{PL^3}{3EI}$ con $I=b^4/12$ da $b=\left(\dfrac{4PL^3}{E\delta}\right)^{1/4}$, y $m=\rho b^2L\propto\rho/\sqrt E$.
| Material | $\sqrt E/\rho$ | Lado (mm) | Masa (g) |
|-|-|-|-|
| Acero | {{ia:2}} | {{ba:1}} | {{ma:0}} |
| Aluminio | {{il:2}} | {{bl:1}} | {{ml:0}} |
| Fibra de carbono (tejido) | {{ic:2}} | {{bc:1}} | {{mc:0}} |
| PLA macizo | {{ip:2}} | {{bp:1}} | {{mp:0}} |
**Interpretación.** El aluminio pesa casi la mitad que el acero para la misma rigidez, aunque $E/\rho$ sea igual, porque puede ser más grueso. El PLA pierde poco en peso, pero ocupa mucho más y cede con el tiempo. La fibra gana en peso y pierde en costo y uniones. Con sección en tubo, todos mejoran.` },
lab: ['traccion', { m: 's235', d: 10, des: 0 }, ['Reconoce en la curva: zona recta, fluencia, endurecimiento y estricción.', 'Descarga la probeta tras pasar la fluencia: ¿por qué recta regresa?', 'Compara acero y aluminio: la pendiente cambia tres veces, y la resistencia puede ser parecida.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(10, 100, 10), b: r.e(2, 8), s: r.e(50, 100, 10), k: r.e(0.4, 0.8, 0.1) }), x: d => `Un acero tiene $\\sigma_0=${d.s}$ MPa y $k=${f(d.k)}$ MPa·m^½. ¿Qué límite de fluencia tiene con grano de ${d.a} µm? ¿Y si se afina a ${d.b} µm?`, p: [['x', 'Grueso', 'MPa'], ['y', 'Fino', 'MPa']], s: ({ a, b, s, k }) => ({ x: s + k / Math.sqrt(a * 1e-6), y: s + k / Math.sqrt(b * 1e-6) }), h: ['Hall–Petch con $d$ en metros.'], y: R`$\sigma_0+k/\sqrt d$: {{x:0}} MPa y {{y:0}} MPa. Más fronteras de grano, más obstáculos.`, m: [[({ b, s, k }) => ({ y: s + (k / (b * 1e-6)) * 1e-3 }), 'Es la raíz del tamaño de grano.']] },
{ n: 2, g: (r) => ({ F: r.e(1, 10), s: r.de([['Acero 4140', 655, 7850], ['Titanio 6-4', 880, 4430], ['Aluminio 7075-T6', 500, 2810]]), t: r.de([['acero S235', 235, 7850], ['aluminio 6061-T6', 276, 2700]]), L: r.e(0.5, 3, 0.5) }), x: d => `Un tirante de ${f(d.L)} m debe soportar ${d.F} kN con factor 2. ¿Cuánto pesa si es de ${d.s[0]} ($\\sigma_y=${d.s[1]}$ MPa, $\\rho=${d.s[2]}$ kg/m³)? ¿Y de ${d.t[0]} (${d.t[1]} MPa, ${d.t[2]} kg/m³)?`, p: [['a', 'Primero', 'g'], ['b', 'Segundo', 'g']], s: ({ F, s, t, L }) => { const m = (q) => ((2 * F * 1000) / (q[1] * 1e6)) * L * q[2] * 1000; return { a: m(s), b: m(t) }; }, h: ['$A=2F/\\sigma_y$.', '$m=\\rho AL$: solo importa $\\sigma_y/\\rho$.'], y: R`$m=\frac{2FL\rho}{\sigma_y}$: {{a:1}} g y {{b:1}} g.`, m: [[(d, s) => ({ a: s.a / 2 }), 'Falta el factor de seguridad.']] },
{ n: 3, g: (r) => ({ V: r.e(40, 65, 5), Ef: r.de([70, 230, 290]), Em: r.e(3, 4, 0.5) }), x: 'Un compuesto unidireccional tiene {{V}} % de fibra con $E_f={{Ef}}$ GPa en epoxi de $E_m={{Em}}$ GPa. Estima su módulo a lo largo de la fibra (en paralelo) y perpendicular a ella (en serie).', p: [['a', 'Longitudinal', 'GPa'], ['b', 'Transversal', 'GPa']], s: ({ V, Ef, Em }) => { const v = V / 100; return { a: v * Ef + (1 - v) * Em, b: 1 / (v / Ef + (1 - v) / Em) }; }, h: ['En paralelo comparten deformación: se promedian los módulos.', 'En serie comparten esfuerzo: se promedian las flexibilidades $1/E$.'], y: R`Longitudinal: {{a:1}} GPa. Transversal: {{b:2}} GPa. La fibra solo ayuda en su dirección, y por eso se apilan capas a 0°, 45° y 90°.`, m: [[(d, s) => ({ b: s.a }), 'Perpendicular a la fibra la matriz blanda queda en serie y manda ella.']] },
],
falla: { t: 'un engranaje templado que se astilla', x: 'Un taller fabrica engranajes de acero con 0,45 % de carbono. Para que no se desgasten, los calienta a 850 °C y los mete en agua. Quedan durísimos, pero los dientes se astillan al primer golpe.', q: '¿Qué faltó?', l: ['Más carbono', 'Revenir: la martensita recién templada es dura y frágil', 'Enfriar más rápido', 'Pulirlos'], ok: 1, si: 'Un revenido de una hora a 200–400 °C cambia un poco de dureza por mucha tenacidad. Mejor aún: endurecer solo la superficie y dejar el núcleo tenaz.', no: ['Lo haría más duro y más frágil.', '', 'Aumentaría el riesgo de grietas.', 'Ayuda a la fatiga, pero no cambia la fragilidad.'] },
preg: [
{ q: 'Templar un acero aumenta su…', o: ['módulo de elasticidad', 'dureza y resistencia', 'densidad', 'ductilidad'], ok: 1, si: 'Bloquea las dislocaciones. El módulo no cambia.', no: 'El módulo depende de los enlaces y la densidad de los átomos; el temple solo cambia cómo se mueven los defectos.' },
{ q: '¿Por qué un panel de aluminio es más ligero que uno de acero de igual rigidez, si $E/\\rho$ es casi igual?', o: ['Porque el aluminio es más fuerte', 'Porque puede ser más grueso, y la rigidez del panel crece con el cubo del espesor', 'Porque el acero se oxida', 'No es más ligero'], ok: 1, si: 'Su índice es $E^{1/3}/\\rho$.', no: 'Piensa en $I=bt^3/12$.' },
{ q: 'Una pieza de PLA sostiene un peso al sol en un auto y se dobla. ¿Qué límite se superó?', o: ['El de fusión', 'La transición vítrea', 'El de fatiga', 'El de corrosión'], ok: 1, si: 'A 60 °C el PLA deja de ser rígido, mucho antes de fundirse.', no: 'El PLA funde a unos 170 °C.' },
],
explica: { q: 'Explica por qué un metal se dobla antes de romperse y una taza de cerámica no, con la comparación de la alfombra.', claves: ['En un metal hay defectos que se mueven poco a poco, como la arruga que corre una alfombra.', 'Eso le permite cambiar de forma sin separarse.', 'En la cerámica esos defectos casi no se mueven.', 'El esfuerzo se concentra en una grieta y se rompe de golpe.'] },
uso: R`
- **Brazos y drones:** aluminio o fibra de carbono por $E^{1/2}/\rho$.
- **Ejes y engranajes:** aceros con tratamiento térmico.
- **Carcasas:** PETG, ABS o ASA según temperatura y sol.
- **Uniones:** evitar metales muy distintos en ambiente húmedo.`,
ref: [['callister', 'Dislocaciones, endurecimiento, tratamientos térmicos y polímeros'], ['ashby', 'Índices de material y selección'], ['groover', 'Propiedades de los materiales de ingeniería']],
};
