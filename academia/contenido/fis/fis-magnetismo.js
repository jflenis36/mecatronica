const R = String.raw;
export default {
idea: R`
Pon un cable junto a una brújula y hazle pasar corriente: la aguja gira. Fue un hallazgo casual y cambió el mundo, porque unió dos cosas que parecían ajenas. Una carga quieta crea campo eléctrico; una carga **en movimiento** crea, además, campo magnético.

Todos los motores son esa frase aplicada con ingenio: corriente dentro de un campo produce fuerza.`,
teoria: R`
## Fuerza sobre una carga y sobre un cable
$$ \mathbf F=q(\mathbf E+\mathbf v\times\mathbf B),\qquad\mathbf F=I\,\mathbf L\times\mathbf B $$ # Lorentz. La segunda sale de sumar la primera sobre todas las cargas del cable.
La fuerza magnética es perpendicular a la corriente y al campo. Módulo: $F=BIL\sin\theta$. Como siempre es perpendicular a la velocidad de la carga, no hace trabajo sobre ella: solo la desvía.
$B$ se mide en **teslas**: la Tierra tiene 50 µT, un imán de neodimio pega 1,0–1,4 T en su cara y un motor trabaja a 0,5–1 T en el entrehierro.

## De la fuerza al par
Una espira de área $A$ con $N$ vueltas en un campo $B$ siente dos fuerzas opuestas en lados opuestos:
$$ \tau=NIAB\sin\theta $$ # Par de fuerzas: BIL por lado, separado el ancho de la espira.
Todo está fijo por la construcción salvo $I$: por eso en un motor $\tau=K_tI$.

## Qué campo crea una corriente
$$ \oint\mathbf B\cdot d\mathbf l=\mu_0I_{enc} $$ # Ampère. μ₀ = 4π×10⁻⁷ T·m/A.
|Cable recto|$B=\dfrac{\mu_0I}{2\pi r}$|10 A a 1 cm: 0,2 mT|
|Solenoide|$B=\mu_0\dfrac NLI$|uniforme por dentro|
Dos cables paralelos se atraen si sus corrientes van en el mismo sentido y se repelen si son contrarias.

## El hierro ayuda
Un núcleo **ferromagnético** tiene regiones ya imantadas que se alinean y refuerzan el campo: $B=\mu_r\mu_0H$, con $\mu_r$ de 1000 o más. Pero se agota: el acero se **satura** cerca de 1,5–2 T. De ahí en adelante más corriente solo produce calor.
Al invertir el campo, parte de la imantación queda (**histéresis**). El área de ese ciclo es energía perdida en cada vuelta. Por eso los núcleos son de acero blando al silicio y los imanes permanentes, de lo contrario.

## Circuito magnético
El flujo $\Phi=BA$ (en webers) recorre el hierro como la corriente un circuito:
$$ \Phi=\frac{NI}{\mathcal R},\qquad\mathcal R=\frac{l}{\mu A} $$ # NI hace de voltaje y la reluctancia, de resistencia.
Un milímetro de **aire** equivale a un metro o más de hierro. El entrehierro manda, y por eso los motores se fabrican con décimas de milímetro.

## Fuerza de un electroimán
$$ F=\frac{B^2A}{2\mu_0},\qquad B\approx\frac{\mu_0NI}{g} $$ # Energía del campo por unidad de volumen, B²/2μ₀, por el área. g es la suma de los entrehierros.
A 1 T son 40 N/cm². Y como $B\propto1/g$, la fuerza cae con el **cuadrado** de la distancia: un relé pega fuerte solo al final.`,
form: [[R`F=BIL\sin\theta`, 'Fuerza sobre un cable'], [R`\tau=NIAB\sin\theta`, 'Par en una espira'], [R`B=\mu_0NI/g`, 'Campo en un entrehierro'], [R`F=B^2A/2\mu_0`, 'Tracción magnética']],
ejemplo: { t: 'Dimensionar el electroimán de una pinza magnética', d: { d: 20, g: 0.3, N: 600, F: 60 }, c: ({ d, g, N, F }) => { const A = Math.PI * (d / 2000) ** 2, mu = 4e-7 * Math.PI, B = Math.sqrt((2 * mu * F) / A), I = (B * 2 * g * 1e-3) / (mu * N); return { A: A * 1e6, B, I, NI: N * I, B2: B / 2, F2: F / 4, m: F / 9.81 / 3 }; }, x: R`
**Datos.** Núcleo de acero blando con polo de {{d}} mm, entrehierro efectivo de {{g}} mm (pintura y rugosidad) que el flujo cruza dos veces. Bobina de {{N}} vueltas. Se necesitan {{F}} N.
**Incógnita.** La corriente.

**Campo.** De $F=\dfrac{B^2A}{2\mu_0}$ con $A={{A:0}}$ mm² (polo central; el retorno se supone más ancho):
$$ B=\sqrt{\frac{2\mu_0F}{A}}={{B:2}}\ \text{T} $$
Está por debajo de 1,5 T: el acero no se satura.
**Corriente.** El hierro casi no cuenta, así que $NI=\dfrac{B\cdot2g}{\mu_0}={{NI:0}}$ amperios-vuelta: $I={{I:2}}$ A.
**Interpretación.** Si la pieza tiene óxido y el entrehierro se duplica, el campo baja a la mitad y la fuerza a la cuarta parte: {{F2:0}} N. Con un factor de seguridad de 3 levanta con confianza unos {{m:1}} kg. Y si se corta la energía, la pieza cae: para personas cerca se usan imanes permanentes que se *desactivan* con corriente.` },
lab: ['giro', { eje: 'z', w: 4, d: 0, m: 1 }, ['Este laboratorio muestra el producto vectorial en acción: el eje de giro, el radio y la velocidad son perpendiculares entre sí, como corriente, campo y fuerza.', 'Con tu mano derecha: índice en la corriente, medio en el campo; el pulgar da la fuerza.', 'Pasa después al laboratorio del generador, donde el campo y la espira aparecen juntos.']],
ej: [
{ n: 1, g: (r) => ({ B: r.e(0.2, 1, 0.1), I: r.e(1, 20), L: r.e(2, 20) }), x: 'Un conductor de {{L}} cm lleva {{I}} A perpendicular a un campo de {{B}} T. ¿Qué fuerza recibe? ¿Y si forma 30° con el campo?', p: [['F', 'A 90°', 'N'], ['G', 'A 30°', 'N']], s: ({ B, I, L }) => ({ F: (B * I * L) / 100, G: (B * I * L) / 200 }), h: ['$F=BIL\\sin\\theta$ con L en metros.'], y: R`$F=BIL={{F:3}}$ N. A 30°, $\sin30°=0{,}5$: {{G:3}} N.`, m: [[(d, s) => ({ G: s.F * 0.8660254 }), 'Es seno del ángulo entre cable y campo, no coseno.']] },
{ n: 2, g: (r) => ({ N: r.e(20, 200, 10), a: r.e(10, 40, 2), L: r.e(20, 60, 5), B: r.e(0.3, 0.8, 0.1), I: r.e(0.5, 5, 0.5) }), x: 'Una bobina de {{N}} vueltas mide {{a}} mm × {{L}} mm y está en un campo de {{B}} T. ¿Qué par máximo da con {{I}} A? ¿Cuál sería su constante de par?', p: [['T', '$\\tau$', 'N·m'], ['k', '$K_t$', 'N·m/A']], s: ({ N, a, L, B, I }) => ({ T: N * I * a * L * 1e-6 * B, k: N * a * L * 1e-6 * B }), h: ['$\\tau=NIAB$ con el área en m².', '$K_t=\\tau/I$.'], y: R`$\tau=NIAB={{T:4}}$ N·m y $K_t=NAB={{k:4}}$ N·m/A.`, m: [[(d, s) => ({ T: s.T / 2 }), 'Las dos caras de la bobina empujan: el par usa el área completa.']] },
{ n: 3, g: (r) => ({ I: r.e(20, 100, 10), d: r.e(5, 30, 5), L: r.e(0.2, 1, 0.2), r: r.e(5, 20, 5) }), x: 'Dos cables paralelos de batería, separados {{d}} mm, llevan {{I}} A de ida y vuelta durante {{L}} m. ¿Qué fuerza hay entre ellos y se atraen o se repelen? ¿Qué campo ve una brújula a {{r}} cm de **uno solo** de esos cables?', p: [['F', 'Fuerza', 'mN'], ['e', 'Efecto', '', [['a', 'Se atraen'], ['r', 'Se repelen']]], ['B', '$B$', 'µT']], s: ({ I, d, L, r }) => ({ F: ((2e-7 * I * I * L) / (d / 1000)) * 1000, e: 'r', B: ((2e-7 * I) / (r / 100)) * 1e6 }), h: ['$F/L=\\mu_0I_1I_2/2\\pi d$ y $\\mu_0/2\\pi=2\\times10^{-7}$.', 'Ida y vuelta: sentidos contrarios.'], y: R`$F=\frac{2\times10^{-7}I^2L}{d}={{F:2}}$ mN y se repelen. $B=\frac{2\times10^{-7}I}{r}={{B:0}}$ µT, frente a los 50 µT de la Tierra. Trenzados, ida y vuelta casi se cancelan.`, m: [[() => ({ e: 'a' }), 'Se atraen si las corrientes van en el mismo sentido. Aquí una va y la otra vuelve.']] },
],
falla: { t: 'un dron que vuela en círculos', x: 'Un dron mantiene bien el nivel, pero al subir el acelerador empieza a desviarse en círculos cada vez más grandes. En tierra, con motores apagados, su brújula marca bien.', q: '¿Qué sucede?', l: ['Las hélices están dobladas', 'La corriente de los motores crea un campo que tuerce la brújula, montada junto a los cables de potencia', 'El GPS perdió satélites', 'La batería está baja'], ok: 1, si: 'Decenas de amperios a pocos centímetros crean un campo mayor que el terrestre. Se aleja la brújula en un mástil y se trenzan los cables.', no: ['Produciría vibración, no un error de rumbo que crece con la corriente.', '', 'No dependería del acelerador.', 'Bajaría la potencia, no torcería el rumbo.'] },
preg: [
{ q: '¿Por qué el entrehierro de un motor se hace tan pequeño?', o: ['Para que no entre polvo', 'Porque el aire se opone al flujo mil veces más que el hierro', 'Para ahorrar cobre', 'Para reducir ruido'], ok: 1, si: 'Casi todos los amperios-vuelta se gastan en cruzarlo.', no: 'Piensa en el circuito magnético: ¿qué "resistencia" domina?' },
{ q: 'Un motor ya saturado recibe el doble de corriente. ¿Qué ocurre?', o: ['El par se duplica', 'El par crece poco y el calor se multiplica por 4', 'El par baja', 'No pasa nada'], ok: 1, si: 'El hierro ya no aporta. El calor sigue siendo $I^2R$.', no: '$\\tau=K_tI$ solo vale mientras el hierro no está saturado.' },
{ q: 'Una carga entra a un campo magnético uniforme perpendicular a su velocidad. ¿Qué hace?', o: ['Acelera en línea recta', 'Se frena', 'Gira en círculo sin cambiar su rapidez', 'Sigue igual'], ok: 2, si: 'La fuerza siempre es perpendicular: solo cambia la dirección.', no: 'Una fuerza perpendicular a la velocidad no hace trabajo.' },
],
explica: { q: 'Explica por qué gira un motor empezando por un solo cable con corriente dentro de un imán.', claves: ['Una corriente dentro de un campo recibe una fuerza hacia un lado.', 'Si el cable es una vuelta, un lado va hacia arriba y el otro hacia abajo.', 'Esas dos fuerzas opuestas hacen girar la espira.', 'Más corriente, más vueltas o más campo dan más par.'] },
uso: R`
- **Motores:** $K_t$ sale de vueltas, área y campo.
- **Relés y electroválvulas:** la fuerza cae rápido con la distancia, por eso basta menos corriente para sostener que para atraer.
- **Sensores Hall:** miden $B$, y con él corriente o posición sin contacto.
- **Cableado:** ida y vuelta juntos y trenzados.`,
ref: [['serway', 'Campos magnéticos y sus fuentes'], ['griffiths', 'Magnetostática y campos en la materia'], ['hughes', 'Circuitos magnéticos y producción de par']],
};
