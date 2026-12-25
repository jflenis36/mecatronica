import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
La llave de paso de una manguera de bomberos la mueve una mano, y controla un chorro que derribaría a una persona. Un transistor es esa llave: una corriente pequeñita en la **base** gobierna una corriente cien veces mayor entre **colector** y **emisor**.

Puede trabajar como interruptor (todo o nada) o como regulador fino (amplificador). Son dos mundos y conviene no confundirlos.`,
teoria: R`
## Cómo funciona
Un NPN es un sándwich N–P–N con una base finísima. La unión base–emisor se comporta como un diodo: con 0,7 V inyecta electrones en la base. Como es tan delgada, casi todos la cruzan antes de recombinarse y caen al colector.
$$ I_C=\beta I_B,\qquad I_E=I_B+I_C,\qquad I_C=I_se^{V_{BE}/V_T} $$ # β típico 50–300, y varía mucho entre piezas iguales y con la temperatura.
!ojo Un diseño que dependa del valor exacto de $\beta$ está mal hecho.

## Tres zonas
| Zona | Condición | Se usa como |
|-|-|-|
| Corte | $V_{BE}<0{,}5$ V | interruptor abierto |
| Activa | $V_{CE}>0{,}3$ V | amplificador |
| Saturación | $I_C<\beta I_B$, $V_{CE}\approx0{,}2$ V | interruptor cerrado |

## Interruptor
Carga entre alimentación y colector, emisor a tierra. Se fuerza la saturación con una base generosa:
$$ I_B=\frac{I_C}{10},\qquad R_B=\frac{V_{in}-0{,}7}{I_B} $$ # β forzada de 10, muy por debajo de la real.
Pierde $P=V_{CEsat}I_C$. Con carga inductiva, diodo volante. El PNP hace lo mismo desde el lado positivo, con la lógica invertida.
Para corrientes grandes, un **Darlington** encadena dos: $\beta$ de miles, pero $V_{CEsat}\approx1$ V. Hoy ahí gana un MOSFET.

## Amplificador
Se fija un punto de trabajo a media escala y se suma la señal. La clave es la **transconductancia**:
$$ g_m=\frac{I_C}{V_T},\qquad r_e=\frac1{g_m}=\frac{26\ \text{mV}}{I_C},\qquad A_v=-\frac{R_C}{r_e+R_E} $$ # Emisor común. A 1 mA, r_e = 26 Ω.
Sin $R_E$ la ganancia es alta pero deforme y depende de la temperatura. Con $R_E\gg r_e$, $A_v\approx-R_C/R_E$: la decide un cociente de resistencias. **Se cambia ganancia por exactitud**: es realimentación negativa.

**Polarización estable:** divisor en la base que fije $V_B$, y $R_E$ que fije $I_E=(V_B-0{,}7)/R_E$. Condición: que por el divisor pase al menos 10 veces $I_B$.

## Seguidor de emisor
La salida en el emisor copia a la base menos 0,7 V. No gana voltaje, sino corriente: ve la carga $\beta$ veces mayor. Sirve para que una fuente débil mueva una carga pesada.

## Cuando se calienta
Al subir la temperatura, $V_{BE}$ baja y $I_C$ sube, que calienta más: **embalamiento térmico**. Por eso no se ponen BJT en paralelo sin resistencias de emisor.

## Pareja diferencial
Dos transistores iguales con una corriente compartida amplifican la **diferencia** entre sus bases y anulan lo que tienen en común. Es la entrada de todos los amplificadores operacionales.`,
form: [[R`I_C=\beta I_B`, 'Zona activa'], [R`R_B=\frac{V_{in}-0{,}7}{I_C/10}`, 'Interruptor saturado'], [R`A_v=-\frac{R_C}{r_e+R_E}`, 'Emisor común'], [R`r_e=26\,\text{mV}/I_C`, 'Resistencia dinámica']],
ejemplo: { t: 'Encender un relé desde un microcontrolador', d: { V: 12, Rr: 120, Vin: 3.3, b: 100, Vs: 0.2 }, c: ({ V, Rr, Vin, b, Vs }) => { const Ic = (V - Vs) / Rr, Ib = Ic / 10, Rb = (Vin - 0.7) / Ib; return { Ic: Ic * 1000, Ib: Ib * 1000, Rb, R: 270, I2: ((Vin - 0.7) / 270) * 1000, bf: Ic / ((Vin - 0.7) / 270), P: Vs * Ic * 1000, m: (Ic / b) * 1000, Pa: ((V / 2) * (V / 2 / Rr)) * 1000 }; }, x: R`
**Datos.** Relé de {{V}} V y {{Rr}} Ω. Salida del micro: {{Vin}} V, máximo 12 mA. Transistor 2N2222 con $\beta$ mínima de {{b}}.
**Incógnita.** La resistencia de base.

**Corriente de colector.** $I_C=\dfrac{V-V_{CEsat}}{R}={{Ic:0}}$ mA.
**Base mínima.** Con $\beta={{b}}$ harían falta {{m:2}} mA: el límite, no la meta.
**Base de diseño.** $I_B=I_C/10={{Ib:1}}$ mA. $R_B=\dfrac{ {{Vin}}-0{,}7}{I_B}={{Rb:0}}$ Ω.
**Elección.** {{R}} Ω: {{I2:1}} mA, dentro de lo que da el pin, con $\beta$ forzada de {{bf:0}}.
**Pérdidas.** $V_{CEsat}I_C={{P:0}}$ mW: ni se entibia. Si no saturara y quedara a media escala, disiparía {{Pa:0}} mW.
**Complementos.** Diodo volante en el relé y 10 kΩ de base a tierra, para que el relé no se active solo mientras el micro arranca con los pines flotando.
**Interpretación.** Un interruptor vive en los extremos. Los transistores se queman en el medio.` },
lab: ['transistor', { t: 'bjt', V: 12, RC: 220, Vi: 2.5, RB: 10, b: 120, as: 0 }, ['Sube el voltaje de entrada despacio y mira las tres zonas.', 'En la zona activa, cambia β: ¿qué pasa con la salida?', 'Encuentra el RB más alto que todavía satura.']],
ej: [
{ n: 1, g: (r) => ({ I: r.e(20, 400, 20), V: r.de([3.3, 5]), b: r.e(80, 250, 10) }), x: d => `Un NPN debe conmutar ${d.I} mA con una señal de ${f(d.V)} V. Usa β forzada de 10. ¿Qué resistencia de base pones? Si por error pones 10 veces más, con β = ${d.b}, ¿satura?`, p: [['R', '$R_B$', 'Ω'], ['s', '¿Satura con 10·R_B?', '', [['s', 'Sí'], ['n', 'No']]]], s: ({ I, V, b }) => ({ R: ((V - 0.7) / (I / 10)) * 1000, s: b >= 100 ? 's' : 'n' }), h: ['$I_B=I_C/10$.', 'Con 10 veces más resistencia haría falta β ≥ 100.'], y: R`$R_B=\frac{V-0{,}7}{I_C/10}={{R:0}}$ Ω. Con la errónea, $I_C/I_B=100$.`, m: [[({ I, V }) => ({ R: (V / (I / 10)) * 1000 }), 'Falta restar los 0,7 V de la unión base–emisor.']] },
{ n: 2, g: (r) => ({ V: r.de([9, 12, 15]), I: r.e(0.5, 3, 0.5), A: r.e(3, 12) }), x: d => `Diseña un emisor común con ${d.V} V, $I_C=${f(d.I)}$ mA, colector a mitad de la alimentación y ganancia −${d.A}. Halla $R_C$, y $R_E$ teniendo en cuenta $r_e=26\\,\\text{mV}/I_C$.`, p: [['c', '$R_C$', 'kΩ'], ['e', '$R_E$', 'Ω']], s: ({ V, I, A }) => ({ c: V / 2 / I, e: ((V / 2 / I) * 1000) / A - 26 / I, r: 26 / I }), h: ['$R_C=(V/2)/I_C$.', '$R_E=R_C/|A|-r_e$.'], y: R`$R_C={{c:2}}$ kΩ. $r_e={{r:1}}$ Ω y $R_E={{e:0}}$ Ω.`, m: [[({ V, I, A }) => ({ e: ((V / 2 / I) * 1000) / A }), 'Falta descontar $r_e$, que ya está dentro del transistor.']] },
{ n: 3, g: (r) => ({ V: r.de([9, 12, 15]), a: r.de([33, 47, 68, 82]), b: r.de([8.2, 10, 12, 15]), e: r.de([0.47, 0.68, 1]), c: r.de([1.8, 2.2, 2.7]) }), x: d => `Polarización por divisor: ${d.V} V, $R_1=${d.a}$ kΩ, $R_2=${f(d.b)}$ kΩ, $R_E=${f(d.e)}$ kΩ, $R_C=${f(d.c)}$ kΩ. Desprecia la corriente de base. Halla $I_C$ y $V_{CE}$. ¿Está en zona activa?`, p: [['I', '$I_C$', 'mA'], ['v', '$V_{CE}$', 'V', 0.03], ['z', '¿Activa?', '', [['s', 'Sí'], ['n', 'No, saturado']]]], piso: { v: 0.05 }, s: ({ V, a, b, e, c }) => { const vb = (V * b) / (a + b), I = (vb - 0.7) / e, v = V - I * (e + c); return { I, v, z: v > 0.3 ? 's' : 'n', vb }; }, h: ['$V_B$ sale del divisor.', '$I_E=(V_B-0{,}7)/R_E$.'], y: R`$V_B={{vb:2}}$ V, $I_C={{I:2}}$ mA, $V_{CE}=V-I(R_C+R_E)={{v:2}}$ V.`, m: [[({ V, a, b, e }) => ({ I: (V * b) / (a + b) / e }), 'Resta los 0,7 V entre base y emisor.']] },
],
falla: { t: 'un transistor que quema sin llevar mucha corriente', x: 'Un NPN enciende una tira de LED de 12 V y 400 mA. La base va con 10 kΩ a 3,3 V. La tira alumbra a medias y el transistor quema al tocarlo.', q: '¿Qué ocurre?', l: ['La tira es de 24 V', 'No satura: con 0,26 mA en la base queda en zona activa, con varios voltios y cientos de miliamperios a la vez', 'Tiene demasiada corriente de base', 'El transistor está al revés'], ok: 1, si: 'Con β = 150 pasan 39 mA… o más si β es alta, y el transistor retiene el resto del voltaje. Hacen falta unos 40 mA de base: mejor un MOSFET lógico.', no: ['Entonces no se calentaría el transistor.', '', 'Tiene muy poca.', 'Casi no conduciría.'] },
preg: [
{ q: '¿Por qué se fuerza β = 10 si el transistor tiene 200?', o: ['Para gastar más', 'Para garantizar la saturación con cualquier pieza y temperatura', 'Porque lo pide el micro', 'Para que sea más rápido'], ok: 1, si: 'Se diseña con lo peor que puede tocar.', no: 'β cambia de una pieza a otra.' },
{ q: 'Un seguidor de emisor con entrada de 5 V entrega unos…', o: ['5,7 V', '5 V', '4,3 V', '0,7 V'], ok: 2, si: 'Una caída base–emisor por debajo.', no: 'El emisor está siempre 0,7 V bajo la base.' },
{ q: 'Agregar $R_E$ a un amplificador…', o: ['sube la ganancia', 'baja la ganancia y la vuelve predecible', 'no cambia nada', 'lo apaga'], ok: 1, si: 'Pasa a depender de un cociente de resistencias.', no: 'Es realimentación negativa.' },
],
explica: { q: 'Explica cómo una corriente pequeña controla una grande y por qué un interruptor no debe quedar a medio abrir.', claves: ['La base recibe un poco de corriente y deja pasar mucha más.', 'La energía grande viene de la fuente, no de la base.', 'Cerrado casi no tiene voltaje; abierto casi no tiene corriente.', 'A medias tiene las dos cosas, y eso es calor.'] },
uso: R`
- **Relés, zumbadores, LED** de menos de unos 200 mA.
- **Sensores industriales NPN y PNP:** la salida es un BJT.
- **Espejos y pares diferenciales** dentro de los integrados.
- **Traductores de nivel** entre 3,3 V y 24 V.`,
ref: [['sedra', 'Transistores bipolares'], ['horowitz', 'Transistores: modelo de Ebers-Moll'], ['makee', 'Transistores como interruptores']],
};
