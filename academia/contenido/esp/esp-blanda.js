import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un pulpo abre un frasco, se mete por un agujero del tamaño de su ojo y levanta un huevo sin romperlo. No tiene **ni un solo hueso**.

Durante décadas hicimos robots rígidos y gastamos una fortuna en sensores para que no aplasten nada. La robótica blanda empieza por el otro lado: si el material cede, el agarre se adapta **solo**. A cambio, ya no sabes exactamente dónde está tu propia mano.`,
teoria: R`
## La inteligencia está en el material
Un dedo rígido necesita planear cada contacto. Uno blando se amolda, y reparte la presión sin pensar: **computación morfológica**. El precio: infinitas libertades, pocas medidas y poca fuerza.

## Goma: elasticidad grande
Con deformaciones del 100 % o más, Hooke no vale. El modelo más simple es el neo-hookeano:
$$ \sigma_{ing}=\mu\left(\lambda-\frac1{\lambda^2}\right),\qquad\mu=\frac E3 $$ # Tracción simple. λ = largo final / inicial. Goma incompresible: ν ≈ 0,5.
Para más estiramiento: Mooney–Rivlin, Yeoh u Ogden, ajustados a **tus** probetas. Las siliconas usuales van de 0,05 a 1 MPa.
**Histéresis y viscoelasticidad:** al cargar y descargar no vuelve por la misma curva; y con el uso cambia (efecto Mullins): se "doma" con varios ciclos antes de calibrar.

## Cómo se mueve
|**Neumático**|cámaras que se inflan; una capa inextensible obliga a doblar|
|**Tendones**|cables que tiran; precisos, con fricción|
|**Memoria de forma**|se contrae al calentar; fuerte y lenta|
|**Dieléctricos**|goma con electrodos; rápidos, a kilovoltios|
|**Magnéticos**|partículas orientadas; sin cables|
Un músculo **McKibben** (tubo con malla trenzada) se acorta al inflarse:
$$ F=p\,\frac{\pi D^2}{4}\,(2\cot^2\theta-1) $$ # Sale de igualar el trabajo del aire, p dV, con el de la fuerza, −F dL. D: diámetro actual; θ: ángulo de la malla con el eje. Fuerza cero en 54,7°: ahí ya no se acorta más.

## La forma: curvatura constante
Cada tramo se aproxima por un arco (curvatura κ, plano φ, largo ℓ):
$$ x=\frac{1-\cos\kappa\ell}{\kappa},\qquad z=\frac{\operatorname{sen}\kappa\ell}{\kappa},\qquad\theta=\kappa\ell $$
Con tres cámaras a 120° y distancia $d$ al centro: $\kappa=\dfrac{2\sqrt{l_1^2+l_2^2+l_3^2-l_1l_2-l_2l_3-l_1l_3}}{d\,(l_1+l_2+l_3)}$.
!aprox Falla con cargas en la punta o gravedad importante. Entonces: varilla de **Cosserat**, o elementos finitos.

## ¿Cuánta curvatura?
Balance de momentos: el de la presión contra el de la goma.
$$ p\,A_c\,e\approx E I\kappa $$ # A_c: área de la cámara; e: distancia a la capa inextensible. Un orden de magnitud, no un diseño.

## Sentirse a sí mismo
Goma con carbón o metal líquido (la resistencia cambia al estirar), fibra óptica, imanes con sensores Hall, cámara mirando desde fuera. Todas tienen deriva e histéresis: se calibran y se fusionan con el modelo.

## Control
Presión en lazo cerrado (fácil) → curvatura en lazo cerrado con sensor → modelos aprendidos o FEM reducido.
!abierto Fatiga de cientos de miles de ciclos, propiocepción estable, unir lo blando con lo rígido, y fuerza alta sin perder suavidad.

## Fabricar
Moldes impresos → silicona mezclada, **sin burbujas** (vacío) → curado → unir capas. El fallo típico: la unión se abre. Presión de prueba baja, y siempre con gafas.

## Ruta para seguir
Beer (elasticidad) → un dedo PneuNet moldeado en casa → medir presión contra ángulo, ida y vuelta → cerrar el lazo → artículos de revisión recientes.`,
form: [[R`\sigma=\mu(\lambda-\lambda^{-2})`, 'Neo-hookeano, tracción'], [R`x=\frac{1-\cos\kappa\ell}{\kappa}`, 'Punta de un arco'], [R`F=p\frac{\pi D^2}{4}(2\cot^2\theta-1)`, 'Músculo McKibben ideal'], [R`pA_ce\approx EI\kappa`, 'Curvatura por presión']],
ejemplo: { t: 'Un dedo neumático que sujeta un tomate', d: { E: 0.6, w: 18, h: 14, a: 10, c: 6, e: 8, L: 90, p: 60, mt: 0.12, g: 55 }, c: ({ E, w, h, a, c, e, L, p, mt, g }) => { const Ac = a * c, M = (p / 1000) * Ac * e, I = (w * h ** 3) / 12 - (a * c ** 3) / 12, k = M / (E * I), th = k * L, x = (1 - Math.cos(th)) / k, z = Math.sin(th) / k, F = M / L; return { Ac, M, I, k: 1000 * k, R: 1 / k, th: (th * 180) / Math.PI, x, z, F, F3: 3 * F, nec: (mt * 9.81) / 0.8, ps: 100 * (1 - (g - 6) / g), s1: (E / 3) * (1.5 - 1 / 2.25), sh: E * 0.5, ar: 80, pr: (F * 1000) / 80 }; }, x: R`
**El dedo.** Silicona de E = {{E}} MPa; sección {{w}}×{{h}} mm; cámara de {{a}}×{{c}} mm a {{e}} mm de la capa inextensible; {{L}} mm de largo; {{p}} kPa.
**Momento de la presión:** $M=pA_ce=0{,}06\times60\times8={{M:1}}$ N·mm.
**Rigidez:** $I={{I:0}}$ mm⁴ (sin la cámara).
$$ \kappa=\frac{M}{EI}={{k:1}}\ \text{m}^{-1}\Rightarrow R={{R:0}}\ \text{mm},\qquad\theta=\kappa L={{th:0}}° $$
La punta queda a {{x:0}} mm de lado y {{z:0}} de frente: suficiente para rodear el tomate. Con **fuelles** (muchas cámaras separadas, de pared delgada) la rigidez baja varias veces, y el mismo arco se logra con mucha menos presión.
**Fuerza en la punta** si algo lo bloquea: $M/L={{F:2}}$ N por dedo. Tres dedos: {{F3:2}} N.
**El tomate** de {{mt}} kg necesita, con μ = 0,8, un apretón total de {{nec:1}} N. **No alcanza** ni agarrándolo por fricción… pero sí **acunándolo** por debajo: la forma sostiene, no la fricción.
**¿Lo daña?** {{F:2}} N sobre 80 mm² de contacto son {{pr:1}} kPa: ni se entera.
**¿Hooke o neo-hookeano?** Con 50 % de estiramiento, Hooke predice {{sh:2}} MPa y el neo-hookeano {{s1:2}}: 30 % menos. La goma cede más de lo que dice Hooke: el dedo real se doblará más que los 63° calculados. Por eso se ajusta con una probeta.
**Interpretación.** Antes de mezclar silicona ya sabemos qué esperar: **forma, sí; fuerza, no**. El agarre debe diseñarse para abrazar, no para apretar.` },
lab: ['blando', { a: 45, b: 0, c: 0, d: 0, e: 40, f: 0, E: 120, r: 18, L: 130, me: '0' }, ['Infla una sola cámara: ¿hacia dónde se dobla?', 'Infla las tres por igual: ¿se dobla o se alarga?', 'Endurece la silicona: ¿cuánta presión de más hace falta?']],
ej: [
{ n: 1, g: (r) => ({ k: r.e(2, 20), L: r.e(60, 200, 10) }), x: 'Un tramo blando de {{L}} mm toma curvatura constante de {{k}} m⁻¹. ¿Cuántos grados gira la punta? ¿Dónde queda (lateral y axial, en mm)?', p: [['t', 'Giro', '°'], ['x', 'Lateral', 'mm'], ['z', 'Axial', 'mm']], piso: { x: 0.3, z: 0.5 }, s: ({ k, L }) => { const c = k / 1000, t = c * L; return { t: (t * 180) / Math.PI, x: (1 - Math.cos(t)) / c, z: Math.sin(t) / c }; }, h: ['$\\theta=\\kappa\\ell$ en radianes.'], y: R`{{t:1}}°; x = {{x:1}} mm; z = {{z:1}} mm.`, m: [[({ k, L }) => { const c = k / 1000, t = c * L; return { x: L * Math.sin(t), z: L * Math.cos(t) }; }, 'Así sería un brazo rígido articulado en la base. Un arco no llega tan lejos.']] },
{ n: 2, g: (r) => ({ D: r.e(8, 40, 2), p: r.e(100, 600, 50), t: r.e(18, 35) }), x: 'Un músculo McKibben de {{D}} mm de diámetro se infla a {{p}} kPa con la malla a {{t}}° del eje. ¿Fuerza ideal? ¿Cuántas veces la de un cilindro del mismo diámetro? ¿Cuánto puede acortarse, como máximo, respecto a ese largo ($\\cos54{,}7°/\\cos\\theta$)?', p: [['F', 'Fuerza', 'N'], ['k', 'Veces', ''], ['a', 'Acortamiento', '%']], s: ({ D, p, t }) => { const A = (Math.PI * D * D) / 4, q = (t * Math.PI) / 180, k = 2 / Math.tan(q) ** 2 - 1; return { F: (p / 1000) * A * k, k, a: 100 * (1 - 1 / Math.sqrt(3) / Math.cos(q)) }; }, h: ['$F=p\\frac{\\pi D^2}{4}(2\\cot^2\\theta-1)$.'], y: R`{{F:0}} N, {{k:1}} veces un cilindro; hasta {{a:0}} %. (Real: 60–80 % de eso, por fricción y pared.)`, m: [[({ D, p }) => ({ F: ((p / 1000) * Math.PI * D * D) / 4, k: 1 }), 'La malla actúa como palanca: multiplica la fuerza del simple pistón.']] },
{ n: 3, g: (r) => ({ E: r.e(1, 12) / 10, l: r.e(12, 30) / 10, A: r.e(10, 80, 5) }), x: d => `Una tira de silicona (E = ${f(d.E, 1)} MPa, sección ${d.A} mm²) se estira hasta λ = ${f(d.l, 1)}. ¿Qué fuerza predice Hooke? ¿Y el modelo neo-hookeano? ¿Cuánto se equivoca Hooke respecto a este, en %?`, p: [['a', 'Hooke', 'N'], ['b', 'Neo-hookeano', 'N'], ['c', 'Diferencia', '%']], piso: { a: 0.01, b: 0.01, c: 1 }, s: ({ E, l, A }) => { const a = E * (l - 1) * A, b = (E / 3) * (l - 1 / (l * l)) * A; return { a, b, c: (100 * (a - b)) / b }; }, h: ['Hooke: $E(\\lambda-1)A$.', '$\\mu=E/3$.'], y: R`{{a:2}} N contra {{b:2}} N: {{c:0}} % de más.`, m: [[({ E, l, A }) => ({ b: E * (l - 1 / (l * l)) * A }), 'Falta dividir: $\\mu=E/3$ para una goma incompresible.']] },
],
falla: { t: 'una pinza blanda que hoy no llega donde llegaba ayer', x: 'Con 50 kPa el dedo doblaba 60°. Tras mil ciclos, con los mismos 50 kPa dobla 72°. No hay fugas.', q: '¿Qué ocurre?', l: ['El sensor de presión falló', 'Efecto Mullins y fluencia: la goma se ablandó con el uso', 'Hace frío', 'La presión es otra'], ok: 1, si: 'Se doma con varios ciclos antes de calibrar, y se controla la **curvatura** medida, no la presión.', no: ['Posible, pero mil ciclos y ablandamiento van juntos.', '', 'La endurecería.', 'Se midió igual.'] },
preg: [
{ q: 'Una pinza blanda agarra objetos distintos sin planear porque…', o: ['tiene mejor software', 'la deformación reparte el contacto sola', 'aprieta más', 'usa ventosas'], ok: 1, si: 'Computación morfológica.', no: '¿Qué hace el material sin que nadie se lo pida?' },
{ q: 'Un McKibben deja de acortarse cuando la malla llega a…', o: ['45°', '54,7°', '90°', '30°'], ok: 1, si: '2cot²θ = 1.', no: 'Iguala la fuerza a cero.' },
{ q: 'La capa inextensible del dedo sirve para…', o: ['dar color', 'convertir el alargamiento en doblez', 'evitar fugas', 'dar fuerza'], ok: 1, si: 'Un lado crece y el otro no puede.', no: '¿Qué haría si los dos lados crecieran igual?' },
],
explica: { q: 'Explica por qué un globo con una cinta pegada en un lado se dobla al inflarlo, y qué tiene que ver con un robot.', claves: ['El lado con cinta no puede alargarse.', 'El otro sí: el conjunto se curva.', 'Al ceder, se adapta a lo que toca.', 'A cambio, es difícil saber su forma exacta.'] },
uso: R`
- **Agarrar fruta, pan, ropa.**
- **Rehabilitación:** guantes que ayudan a cerrar la mano.
- **Endoscopios** y exploración en huecos.
- **Robots junto a niños** y personas mayores.`,
ref: [['beer', 'Flexión y energía de deformación'], ['callister', 'Elastómeros y viscoelasticidad'], ['handbook', 'Robots blandos y continuos']],
};
