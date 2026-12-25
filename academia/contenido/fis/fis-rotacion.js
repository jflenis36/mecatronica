const R = String.raw;
export default {
idea: R`
Una patinadora gira con los brazos abiertos. Los cierra y, sin que nadie la empuje, gira mucho más rápido. No ganó nada de la nada: lo que se conservó no fue su velocidad, sino el **momento angular**.

Todo lo que sabes del movimiento en línea recta tiene un gemelo que gira. Cambia fuerza por torque, masa por inercia y velocidad por velocidad angular, y las leyes son las mismas.`,
teoria: R`
## El diccionario
| Lineal | Rotación | Relación |
|-|-|-|
| $x$, $v$, $a$ | $\theta$, $\omega$, $\alpha$ | $v=\omega r$ |
| masa $m$ | inercia $I=\sum mr^2$ | depende del eje |
| fuerza $F$ | torque $\tau=rF\sin\phi$ | $\boldsymbol\tau=\mathbf r\times\mathbf F$ |
| $F=ma$ | $\tau=I\alpha$ | cuerpo rígido, eje fijo |
| $p=mv$ | $L=I\omega$ | $\mathbf L=\mathbf r\times\mathbf p$ |
| $\frac12mv^2$ | $\frac12I\omega^2$ | |

## Por qué $\tau=I\alpha$
Cada trocito de masa cumple $F_t=m\alpha r$. Multiplica por $r$ y suma todos: $\sum rF_t=\alpha\sum mr^2$. Las fuerzas internas se cancelan por parejas y queda:
$$ \sum\tau=I\alpha,\qquad I=\int r^2\,dm $$ # La inercia pesa la distancia al cuadrado: el borde manda.
| Cuerpo | Eje | $I$ |
|-|-|-|
| Cilindro macizo | su eje | $\frac12mR^2$ |
| Aro delgado | su eje | $mR^2$ |
| Barra | centro / extremo | $\frac1{12}mL^2$ / $\frac13mL^2$ |
| Esfera maciza | centro | $\frac25mR^2$ |

## Inercia a través de una reducción
Una caja de relación $i$ (el motor gira $i$ veces más rápido) iguala energías: $\frac12I_L\omega_L^2=\frac12I_{eq}\omega_m^2$.
$$ I_{eq}=\frac{I_L}{i^2} $$ # Vista desde el motor. Al revés, el rotor visto desde la carga pesa i² veces más.
Con $i=50$, una carga parece 2500 veces más liviana. Pero el rotor, visto desde la mano del robot, parece 2500 veces más pesado, y por eso un brazo muy reducido golpea fuerte.

## Rodar sin deslizar
Si no patina, $v=\omega R$. La energía se reparte entre avanzar y girar: $K=\frac12mv^2(1+\frac{I}{mR^2})$. En una rampa,
$$ a=\frac{g\sin\theta}{1+I/mR^2} $$ # Un aro baja más lento que un cilindro macizo, sin importar masa ni radio.

## Momento angular
$$ \boldsymbol\tau=\frac{d\mathbf L}{dt} $$ # Sin torque externo, L no cambia.
La patinadora reduce $I$, así que sube $\omega$ para mantener $I\omega$. Su energía **aumenta**: la pone ella al tirar de los brazos hacia adentro.

## Giroscopio
$\mathbf L$ es un vector. Un torque perpendicular no lo alarga: lo **gira**. Un volante rápido, sujetado por un extremo, no cae; gira despacio alrededor de la vertical:
$$ \Omega=\frac{\tau}{L}=\frac{mgd}{I\omega} $$ # Precesión: dL = τ dt es horizontal y perpendicular a L.
Es lo que siente un dron cuando sus motores no están balanceados, y lo que aprovechan los satélites con ruedas de reacción para girar sin gastar combustible.
!ojo En 3D, $I$ es una matriz y $\mathbf L$ no siempre es paralelo a $\boldsymbol\omega$. Por eso una pieza mal balanceada sacude sus rodamientos.`,
form: [[R`\sum\tau=I\alpha`, 'Dinámica de rotación'], [R`I_{eq}=I_L/i^2`, 'Inercia reflejada al motor'], [R`L=I\omega`, 'Momento angular'], [R`\Omega=\tau/(I\omega)`, 'Precesión']],
ejemplo: { t: '¿Qué par necesita el motor de una mesa giratoria?', d: { M: 4, D: 400, m: 1.5, r: 150, i: 20, ef: 80, Jm: 80, q: 90, T: 0.6 }, c: ({ M, D, m, r, i, ef, Jm, q, T }) => { const I = (M * (D / 2000) ** 2) / 2 + m * (r / 1000) ** 2, w = (4 * (q / 57.29578)) / (T * T), jm = Jm * 1e-7, tl = I * w, t = tl / (i * ef / 100) + jm * i * w; return { I1: (M * (D / 2000) ** 2) / 2, I2: m * (r / 1000) ** 2, I, a: w, tl, a1: (tl / (i * ef / 100)) * 1000, a2: jm * i * w * 1000, t: t * 1000, n: (((q / 57.29578) * 2) / T) * i * 9.5493 }; }, x: R`
**Datos.** Disco de {{M}} kg y {{D}} mm de diámetro con una pieza de {{m}} kg a {{r}} mm del eje. Debe girar {{q}}° en {{T}} s partiendo y terminando en reposo. Reducción {{i}}:1 con {{ef}} % de eficiencia; rotor de {{Jm}} g·cm².
**Incógnitas.** Par y velocidad máximos del motor.

**Inercia.** Disco $\frac12MR^2={{I1:4}}$ y pieza $mr^2={{I2:4}}$: $I={{I:4}}$ kg·m².
**Aceleración.** Con perfil triangular (mitad acelera, mitad frena): $\alpha=\dfrac{4\theta}{T^2}={{a:2}}$ rad/s².
**Par en la mesa.** $I\alpha={{tl:3}}$ N·m.
**En el motor.** Carga: $\dfrac{ {{tl:3}} }{ {{i}}\cdot0{,}{{ef}} }={{a1:1}}$ mN·m. Su propio rotor: $J_m\,i\,\alpha={{a2:1}}$ mN·m. Total: {{t:1}} mN·m a un máximo de {{n:0}} rpm.
**Interpretación.** El rotor no es despreciable: a mayor reducción, más par gasta el motor en acelerarse a sí mismo. Falta sumar la fricción y dejar un margen de al menos 1,5.` },
lab: ['giro', { eje: 'y', w: 6, d: 0.1, m: 2 }, ['Gira sobre el eje de inercia intermedia: la caja da volteretas sola. El momento angular no cambia, pero la velocidad angular sí.', 'Cambia al eje de mayor inercia: es estable. Prueba con una perturbación más grande.', 'Mira la energía y el módulo de L en las lecturas mientras la caja se retuerce.']],
ej: [
{ n: 1, g: (r) => ({ m: r.e(0.5, 5, 0.5), D: r.e(80, 300, 20), n: r.e(300, 3000, 100), t: r.e(1, 8) }), x: 'Un volante macizo de {{m}} kg y {{D}} mm debe llegar a {{n}} rpm en {{t}} s. ¿Qué par constante hace falta?', p: [['T', '$\\tau$', 'N·m']], s: ({ m, D, n, t }) => ({ T: ((m * (D / 2000) ** 2) / 2) * ((n * Math.PI) / 30 / t), I: (m * (D / 2000) ** 2) / 2, a: (n * Math.PI) / 30 / t }), h: ['$I=\\frac12mR^2$ con el radio en metros.', 'Pasa las rpm a rad/s.'], y: R`$I={{I:5}}$ kg·m² y $\alpha={{a:2}}$ rad/s². $\tau=I\alpha={{T:4}}$ N·m.`, m: [[(d, s) => ({ T: 4 * s.T }), 'Usaste el diámetro como radio.']] },
{ n: 2, g: (r) => ({ L: r.e(0.2, 0.6, 0.05), m: r.e(0.2, 1, 0.1), M: r.e(0.2, 2, 0.1), i: r.e(10, 100, 10), J: r.e(20, 200, 10) }), x: 'Un eslabón (barra uniforme de {{m}} kg y {{L}} m) lleva {{M}} kg en la punta y se mueve con un motor de {{J}} g·cm² y reducción {{i}}:1. Halla la inercia de la carga vista por el motor y la inercia del rotor vista por la carga.', p: [['a', 'Carga en el motor', 'g·cm²'], ['b', 'Rotor en la carga', 'kg·m²']], s: ({ L, m, M, i, J }) => { const I = ((m / 3 + M) * L * L); return { a: (I / (i * i)) * 1e7, b: J * 1e-7 * i * i, I }; }, h: ['Barra por el extremo: $mL^2/3$.', 'Se divide o multiplica por $i^2$. 1 kg·m² = 10⁷ g·cm².'], y: R`$I_L={{I:4}}$ kg·m². Vista por el motor: $I_L/i^2={{a:1}}$ g·cm². El rotor visto por la carga: $J\,i^2={{b:4}}$ kg·m².`, m: [[({ L, m, M, i }) => ({ a: (((m / 3 + M) * L * L) / i) * 1e7 }), 'La relación entra al cuadrado.']] },
{ n: 3, g: (r) => ({ I: r.e(2, 9), k: r.e(1, 5), n: r.e(1000, 6000, 500) }), x: 'Un satélite de inercia {{I}} kg·m² está quieto. Dentro tiene una rueda de {{k}} $\\times10^{-3}$ kg·m² que pasa de 0 a {{n}} rpm. ¿Qué ángulo gira el satélite por cada segundo, y cuánto tarda en girar 30°?', p: [['w', 'Giro', '°/s'], ['t', 'Tiempo', 's']], s: ({ I, k, n }) => { const w = ((k * 1e-3 * n * Math.PI) / 30 / I) * 57.29578; return { w, t: 30 / w }; }, h: ['El momento angular total sigue siendo cero.', '$I\\,\\Omega=I_r\\,\\omega_r$ (con $I_r\\ll I$).'], y: R`$\Omega=\frac{I_r\omega_r}{I}={{w:3}}$ °/s, en sentido contrario a la rueda. 30° en {{t:1}} s. Para detenerse basta frenar la rueda.`, m: [[({ I, k, n }) => ({ w: (k * 1e-3 * n * 6) / I / 57.29578 }), 'Revisa la conversión: 1 rpm = 6 °/s.']] },
],
falla: { t: 'un brazo que con más reducción acelera menos', x: 'Un brazo ligero usa una reducción de 20:1. Para que "tenga más fuerza" la cambian por 200:1. Ahora levanta más, pero acelera más despacio incluso sin carga.', q: '¿Por qué?', l: ['La reducción grande siempre pierde toda la potencia', 'El par del motor se gasta en acelerar su propio rotor, cuya inercia vista desde el brazo creció 100 veces', 'La carga pesa más con más reducción', 'El voltaje cayó'], ok: 1, si: '$J_mi^2$ pasó a dominar. La aceleración máxima de la carga ocurre cuando $i=\\sqrt{I_L/J_m}$; de ahí en adelante, más reducción es peor.', no: ['Pierde algo más, pero no explica el cambio.', '', 'La carga vista desde el motor se hizo más pequeña, no mayor.', 'No hay motivo para eso.'] },
preg: [
{ q: 'Un aro y un cilindro macizo, de igual masa y radio, ruedan por una rampa. ¿Cuál llega primero?', o: ['El aro', 'El cilindro macizo', 'Llegan juntos', 'Depende de la masa'], ok: 1, si: 'Gasta menos energía en girar y le queda más para avanzar.', no: 'La masa y el radio se cancelan; queda solo $I/mR^2$, que es 1 para el aro y ½ para el cilindro.' },
{ q: 'La patinadora cierra los brazos y su inercia baja a la mitad. ¿Qué pasa con su energía cinética?', o: ['No cambia', 'Se duplica, por el trabajo que hizo al cerrarlos', 'Baja a la mitad', 'Se cuadruplica'], ok: 1, si: '$K=L^2/2I$: con el mismo $L$ y la mitad de $I$, el doble.', no: 'Lo que se conserva es $L$. La energía puede cambiar si alguien hace trabajo.' },
{ q: '¿Por qué un dron cuadricóptero tiene dos hélices que giran en cada sentido?', o: ['Para tener más empuje', 'Para que sus pares de reacción se cancelen y el cuerpo no gire', 'Para enfriar los motores', 'Por estética'], ok: 1, si: 'Y al desbalancearlos un poco a propósito, el dron cambia de rumbo.', no: 'El empuje sería igual con todas en el mismo sentido, pero el cuerpo giraría al contrario.' },
],
explica: { q: 'Explica por qué la patinadora gira más rápido al cerrar los brazos y por qué cuesta más hacer girar una rueda con el peso en el borde.', claves: ['Lo que se conserva es inercia por velocidad de giro.', 'La inercia depende de qué tan lejos está la masa del eje.', 'Al acercar la masa baja la inercia y sube la velocidad.', 'Una masa en el borde se mueve más rápido por cada vuelta, y por eso cuesta más arrancarla.'] },
uso: R`
- **Selección de motores:** par de aceleración = inercia total × aceleración angular.
- **Cinemática de brazos:** mover motores pesados hacia la base reduce la inercia.
- **Satélites y robots en equilibrio:** usan ruedas de reacción.
- **Volantes:** suavizan un par irregular guardando energía.`,
ref: [['serway', 'Rotación de cuerpos rígidos y momento angular'], ['beer', 'Momentos de inercia'], ['hibbelerdin', 'Movimiento plano y giroscópico']],
};
