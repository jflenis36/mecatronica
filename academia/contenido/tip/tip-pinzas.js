import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Toma un vaso de papel vacío. Ahora uno lleno. Aprietas distinto sin pensarlo: lo justo para que no resbale, no tanto que lo aplastes. Entre "se cae" y "se rompe" hay una ventana, y tus dedos la encuentran solos.

Diseñar una pinza es calcular esa ventana.`,
teoria: R`
## La cuenta básica
Dos dedos planos que aprietan con fuerza $F$ cada uno. Lo que sostiene es la **fricción** en las dos caras:
$$ 2\mu F\ge m(g+a)\,S\ \Rightarrow\ F\ge\frac{m(g+a)S}{2\mu} $$ # a: aceleración vertical. S: seguridad, 2 con piezas conocidas, 3–4 con dudas o personas cerca.
Con el movimiento **perpendicular** a los dedos, el plano de fricción debe soportar la resultante: $\sqrt{(g)^2+a_h^2}$. Con el movimiento **en la dirección de cierre**, un dedo se descarga: $F\ge m\,a_h+\dots$
| Dedos / pieza | μ aproximado |
|-|-|
| Acero sobre acero | 0,15–0,2 |
| Aluminio, seco | 0,3 |
| Goma o uretano | 0,5–0,9 |
| Con aceite | divide por 2–3 |

## Forma contra fuerza
|**Cierre de fuerza**|la fricción aguanta; depende de μ|
|**Cierre de forma**|la geometría encierra la pieza; no depende de μ|
Un dedo en V sobre un eje redondo multiplica la normal: con semiángulo $\alpha$, $N=F/(2\sin\alpha)$ en cada cara. Siempre que puedas, deja que la **forma** sostenga y la fuerza solo cierre.

## Cono de fricción
La fuerza de contacto debe quedar dentro de un cono de semiángulo $\phi=\arctan\mu$. Dos dedos opuestos sujetan si la **línea que los une cae dentro de los dos conos** (Nguyen, 1988). Regla geométrica, sin calcular fuerzas.

## La pieza también gira
Si se agarra a una distancia $d$ del centro de masa, el peso hace un momento $mgd$. Lo resiste la fricción de la almohadilla, de radio $r$:
$$ M_{max}\approx\tfrac23\,\mu F r\times2\ \text{caras} $$ # Contacto circular con presión uniforme. Con dedos puntuales, casi cero: la pieza cuelga.

## Qué actuador
- **Neumático:** $F=p\,A\,\eta$; rápido, barato, dos posiciones.
- **Eléctrico:** fuerza y apertura regulables. Con husillo irreversible **mantiene** sin corriente.
- **Vacío:** $F=\Delta p\,A\,n/S$; una sola cara, superficies lisas.
- **Magnético:** acero; cuidado al cortar la energía.
- **Blando:** se adapta; poca fuerza.
- **Subactuado:** un motor, varios dedos que envuelven.
!ojo Pregunta obligatoria: ¿qué pasa si se corta la energía? La pieza no debe caer: resorte de cierre, válvula de retención o irreversibilidad.

## Palancas
Una pinza de codillo da mucha fuerza **solo cerca del cierre**. La fuerza nominal vale a cierta distancia de los dedos: con dedos largos, se divide.

## No romper la pieza
Presión de contacto $p=F/A$ por debajo del límite; en cilindros y esferas usa Hertz. Dedos blandos reparten.`,
form: [[R`F\ge\dfrac{m(g+a)S}{2\mu}`, 'Fuerza por dedo'], [R`\phi=\arctan\mu`, 'Cono de fricción'], [R`F_{vac}=\Delta p\,A\,n/S`, 'Ventosa'], [R`N=F/(2\sin\alpha)`, 'Dedo en V']],
ejemplo: { t: 'Una pinza para frascos de 0,8 kg', d: { m: 0.8, mu: 0.4, a: 5, S: 2, d: 30, r: 12, Fmax: 90, p: 0.6, eta: 0.85 }, c: ({ m, mu, a, S, d, r, Fmax, p, eta }) => { const g = 9.81, F0 = (m * g) / 2 / mu, F = (m * (g + a) * S) / 2 / mu, Mg = m * g * d / 1000, Mx = (2 / 3) * mu * F * (r / 1000) * 2, D = Math.sqrt((4 * 2 * F) / Math.PI / (p * eta)), As = Math.PI * 100, Fo = p * eta * As; return { F0, F, Mg, Mx, Fm: Mg / ((4 / 3) * mu * (r / 1000)), D, Fo: Fo / 2, mo: F / 3, fo: (m * (g + a) * S) / 2 / (mu / 2), ph: (Math.atan(mu) * 180) / Math.PI }; }, x: R`
**Datos.** Frasco de {{m}} kg, μ = {{mu}}, sube con {{a}} m/s², seguridad {{S}}. El frasco se rompe con {{Fmax}} N.
**En reposo, justo:** $\dfrac{0{,}8\times9{,}81}{2\times0{,}4}={{F0:1}}$ N por dedo.
**Con aceleración y margen:**
$$ F=\frac{0{,}8\,(9{,}81+5)\times2}{2\times0{,}4}={{F:1}}\ \text{N} $$
**Ventana:** entre {{F:0}} y {{Fmax}} N. Existe, y es amplia.
**¿Y si se moja?** μ cae a la mitad y harían falta {{fo:0}} N: la ventana se estrecha a la mitad. Se corrige con un material mejor, no apretando siempre más.
**¿Gira?** Agarrado de costado, a {{d}} mm del centro de masa, el momento es {{Mg:3}} N·m y una almohadilla de {{r}} mm de radio resiste {{Mx:3}}: **gira**. Harían falta {{Fm:0}} N, una almohadilla mayor o, mejor, agarrar más cerca del centro.
**Actuador.** Un pistón que mueve los dos dedos necesita $2F$: a {{p}} MPa y 85 %, diámetro {{D:1}} mm. Se elige 16 mm.
**Ángulo del cono:** {{ph:0}}°. Los dedos pueden desviarse hasta eso antes de resbalar.
**Interpretación.** La seguridad no se gana con fuerza bruta: se gana con fricción, con forma y acelerando menos.` },
lab: ['agarre', { m: 0.8, mu: 0.4, F: 25, a: 2, in: 0, d: 0, ra: 6, S: 2 }, ['Inclina el agarre hasta que la línea salga de los conos.', 'Desplaza el centro de masa: ¿cuándo gira?', 'Sube la aceleración y busca la nueva fuerza mínima.']],
ej: [
{ n: 1, g: (r) => ({ m: r.e(1, 40) / 10, mu: r.e(2, 9) / 10, a: r.e(0, 15), S: r.de([1.5, 2, 3]) }), x: d => `Una pieza de ${f(d.m, 1)} kg se levanta a ${d.a} m/s² con dos dedos, μ = ${f(d.mu, 1)} y seguridad ${f(d.S, 1)}. ¿Qué fuerza hace cada dedo?`, p: [['F', '$F$', 'N']], s: ({ m, mu, a, S }) => ({ F: (m * (9.81 + a) * S) / 2 / mu }), h: ['$F=m(g+a)S/2\\mu$.'], y: R`{{F:1}} N.`, m: [[({ m, mu, a, S }) => ({ F: (m * (9.81 + a) * S) / mu }), 'Hay dos caras de fricción: divide entre 2.']] },
{ n: 2, g: (r) => ({ m: r.e(5, 100, 5) / 10, p: r.e(40, 80, 5), n: r.e(1, 6), S: r.de([2, 3, 4]), a: r.e(0, 10) }), x: d => `Se levanta una lámina horizontal de ${f(d.m, 1)} kg con ${d.n} ventosas a ${d.p} kPa de vacío, aceleración ${d.a} m/s² y seguridad ${d.S}. ¿Qué diámetro mínimo tiene cada una?`, p: [['D', 'Diámetro', 'mm']], s: ({ m, p, n, S, a }) => ({ D: 1000 * Math.sqrt((4 * m * (9.81 + a) * S) / Math.PI / (p * 1000) / n) }), h: ['$F_{total}S=\\Delta p\\,A\\,n$.', '$A=\\pi D^2/4$.'], y: R`{{D:1}} mm; se toma la medida comercial siguiente.`, m: [[({ m, p, S, a }) => ({ D: 1000 * Math.sqrt((4 * m * (9.81 + a) * S) / Math.PI / (p * 1000)) }), 'Reparte entre el número de ventosas.'], [({ m, p, n, S, a }) => ({ D: 1000 * Math.sqrt((m * (9.81 + a) * S) / Math.PI / (p * 1000) / n) }), 'Ese es el radio.']] },
{ n: 3, g: (r) => ({ m: r.e(2, 20) / 10, d: r.e(5, 60, 5), mu: r.e(3, 9) / 10, r: r.e(5, 20), a: r.e(5, 30) }), x: d => `Una barra horizontal de ${f(d.m, 1)} kg se agarra a ${d.d} mm de su centro de masa con dos almohadillas de ${d.r} mm de radio y μ = ${f(d.mu, 1)}. a) ¿Qué fuerza por dedo evita que caiga (S = 1)? b) ¿Y que gire? c) Si los dedos forman ${d.a}° con la normal de las caras, ¿es estable el agarre?`, p: [['A', 'Que no caiga', 'N'], ['B', 'Que no gire', 'N'], ['e', '¿Estable?', '', [['s', 'Sí'], ['n', 'No']]]], s: ({ m, d, mu, r, a }) => ({ A: (m * 9.81) / 2 / mu, B: (m * 9.81 * d) / ((4 / 3) * mu * r), e: a < (Math.atan(mu) * 180) / Math.PI ? 's' : 'n', ph: (Math.atan(mu) * 180) / Math.PI }), h: ['Momento: $\\tfrac43\\mu Fr=mgd$.', 'Compara con $\\arctan\\mu$.'], y: R`{{A:1}} N contra {{B:1}} N. El cono abre {{ph:1}}°.`, m: [[({ m, d, mu, r }) => ({ B: (m * 9.81 * d) / ((2 / 3) * mu * r) }), 'Hay dos almohadillas resistiendo.']] },
],
falla: { t: 'piezas que caen solo por la mañana', x: 'Una pinza neumática suelta piezas en la primera hora de trabajo. La fuerza calculada tenía seguridad 1,2 con μ = 0,3. Las piezas llegan con una película de humedad y aceite.', q: '¿Cuál es la corrección de fondo?', l: ['Subir la presión al máximo', 'Medir μ en la condición real y rediseñar los dedos (forma, material, S ≥ 2)', 'Esperar a que se calienten', 'Ir más lento siempre'], ok: 1, si: 'μ no es una constante de catálogo. Con cierre de forma, el problema desaparece.', no: ['Puede romper la pieza y no alcanza si μ cae a la mitad.', '', 'La causa sigue ahí.', 'Ayuda algo; no arregla el margen.'] },
preg: [
{ q: 'Si μ se reduce a la mitad, la fuerza necesaria…', o: ['no cambia', 'se duplica', 'se reduce', 'se cuadruplica'], ok: 1, si: 'Es inversamente proporcional.', no: 'Mira el denominador.' },
{ q: 'Una pinza segura ante corte de energía…', o: ['se abre', 'mantiene el agarre', 'gira', 'vibra'], ok: 1, si: 'Resorte, retención o husillo irreversible.', no: '¿Qué haría la pieza?' },
{ q: 'Un cierre de forma es preferible porque…', o: ['usa menos dedos', 'no depende de la fricción', 'es más barato', 'aprieta más'], ok: 1, si: 'La geometría impide el movimiento.', no: '¿Qué es lo menos confiable de la fórmula?' },
],
explica: { q: 'Explica con el vaso de papel cómo se decide la fuerza de una pinza.', claves: ['Hay un mínimo para que no resbale.', 'Hay un máximo para que no se aplaste.', 'Moverse rápido sube el mínimo.', 'Mejor agarre (goma, forma) baja el mínimo sin tocar el máximo.'] },
uso: R`
- **Pick and place.**
- **Prótesis de mano.**
- **Cosecha robótica:** ventana de fuerza muy estrecha.
- **Mordazas de taller:** los mismos cálculos.`,
ref: [['mason', 'Mecánica del contacto y la manipulación'], ['murray', 'Agarre con dedos múltiples'], ['lynch', 'Cierre de forma y de fuerza']],
};
