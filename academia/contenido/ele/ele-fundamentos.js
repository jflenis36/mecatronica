import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un tanque de agua en la azotea, una tubería y un molino abajo. La altura del tanque es el **voltaje**, el agua que pasa cada segundo es la **corriente**, lo angosto del tubo es la **resistencia** y lo que hace el molino es la **potencia**. Con esa imagen puedes razonar la mitad de los circuitos antes de escribir un número.

En el libro ya usaste la ley de Ohm. Aquí le damos cimientos: de dónde sale, cuándo falla y cómo se diseña con ella.`,
teoria: R`
## Las cuatro magnitudes
| Magnitud | Qué es | Unidad |
|-|-|-|
| Voltaje $V$ | energía por carga entre **dos puntos** | V = J/C |
| Corriente $I$ | carga que pasa por segundo | A = C/s |
| Resistencia $R$ | oposición al paso | Ω = V/A |
| Potencia $P$ | energía por segundo | W = V·A |
$$ V=IR,\qquad P=VI=I^2R=\frac{V^2}R $$ # Ohm y Joule.
Los electrones avanzan despacio, menos de 1 mm/s en un cable común. Lo que va casi a la velocidad de la luz es el **empujón**: un tubo ya lleno de agua responde de inmediato en el otro extremo.

## De dónde sale la resistencia
$$ R=\rho\frac LA $$ # Más largo, más choques; más grueso, más caminos en paralelo.
|Cobre|$1{,}72\times10^{-8}$ Ω·m|
|Aluminio|$2{,}65\times10^{-8}$ Ω·m|
|Nicromo|$1{,}1\times10^{-6}$ Ω·m|
En metales sube con la temperatura: $R=R_0[1+\alpha(T-T_0)]$, con $\alpha=0{,}0039$/°C en cobre. A 100 °C, un motor tiene 31 % más resistencia que en frío.

## Cuándo no vale Ohm
La ley de Ohm no es una ley de la naturaleza: es una **propiedad** de algunos materiales. Un diodo, una lámpara, una batería o un arco no la cumplen. Lo que siempre vale es $P=VI$ y la conservación de carga y energía.

## Fuentes reales
Una batería es una fuente ideal con una resistencia interna en serie:
$$ V=\mathcal E-I\,r $$ # Al pedir más corriente, el voltaje en los bornes cae.
La mayor potencia que puede entregar se logra con $R=r$, y ahí la mitad se pierde dentro de ella. Se busca en radio y audio; en potencia se evita.

## Series de valores y potencia
Las resistencias se venden en valores **E12**: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 y sus múltiplos. Una común es de ¼ W; úsala a la mitad.

## Cables y seguridad
El calor del cable limita su corriente: 0,5 mm² ≈ 3 A, 1,5 mm² ≈ 15 A, 2,5 mm² ≈ 20 A en instalación, menos si van en mazo. Y en baja tensión limita antes la **caída**: $\Delta V=2IR_{cable}$ (ida y vuelta).
!ojo Lo que mata es la corriente por el corazón: 30 mA de 50/60 Hz pueden bastar. Con piel seca, menos de 50 V rara vez la alcanzan; con piel mojada, sí. Y una batería de 12 V no da descarga, pero en corto funde una llave.

## Medir
Voltímetro **en paralelo** (resistencia altísima), amperímetro **en serie** (casi cero). Un amperímetro puesto en paralelo es un cortocircuito. La resistencia se mide con el circuito apagado.`,
form: [[R`V=IR`, 'Ohm'], [R`P=VI=I^2R=V^2/R`, 'Potencia'], [R`R=\rho L/A`, 'Resistencia de un conductor'], [R`V=\mathcal E-Ir`, 'Fuente real']],
ejemplo: { t: '¿Por qué se reinicia el robot al arrancar los motores?', d: { E: 11.1, r: 60, I1: 0.6, I2: 14, L: 1.2, A: 0.75, Vm: 7 }, c: ({ E, r, I1, I2, L, A, Vm }) => { const Rc = (1.72e-8 * 2 * L) / (A * 1e-6), f = (I, R) => E - I * (r / 1000 + R), R2 = (1.72e-8 * 2 * L) / 2.5e-6; return { Rc: Rc * 1000, V1: f(I1, Rc), V2: f(I2, Rc), Pc: I2 * I2 * Rc, dr: I2 * r / 1000, dc: I2 * Rc, V3: f(I2, R2), Imax: (E - Vm) / (r / 1000 + Rc) }; }, x: R`
**Datos.** Batería de {{E}} V con $r={{r}}$ mΩ. Cable de {{L}} m (ida) de {{A}} mm². En reposo consume {{I1}} A; al arrancar, los motores piden {{I2}} A. El regulador del microcontrolador necesita al menos {{Vm}} V.
**Incógnita.** ¿Qué voltaje le llega?

**Cable.** $R=\rho\dfrac{2L}{A}={{Rc:0}}$ mΩ (ida y vuelta).
**En reposo.** $V={{E}}-{{I1}}(r+R)={{V1:2}}$ V.
**Al arrancar.** Cae $ {{dr:2}}$ V en la batería y $ {{dc:2}}$ V en el cable: llegan **{{V2:2}} V**.
**Interpretación.** Queda por encima de {{Vm}} V, pero sin mucho margen: el límite está en {{Imax:0}} A, y con la batería fría o a medio cargar $r$ se duplica. Además, el cable disipa {{Pc:0}} W. Con cable de 2,5 mm² llegarían {{V3:2}} V. La solución completa: cable más grueso para motores, alimentación separada para la lógica desde los bornes de la batería y un capacitor que sostenga el instante del arranque.` },
lab: ['circuito', { t: 'div', V: 12, r1: 1000, r2: 2000, rl: 100000 }, ['Predice el voltaje de salida antes de mirarlo.', 'Baja la resistencia de carga poco a poco. ¿Por qué cae el voltaje?', 'Cambia r1 y r2 por valores 10 veces menores: ¿qué mejora y qué empeora?']],
ej: [
{ n: 1, g: (r) => ({ V: r.de([3.3, 5, 9, 12, 24]), f: r.de([1.8, 2, 2.2, 3]), I: r.e(5, 20, 5) }), x: d => `Un LED de ${f(d.f)} V debe llevar ${d.I} mA desde ${f(d.V)} V. ¿Qué resistencia necesita y cuánta potencia disipa ella?`, p: [['R', '$R$', 'Ω'], ['P', '$P$', 'mW']], s: ({ V, f, I }) => ({ R: ((V - f) / I) * 1000, P: (V - f) * I }), h: ['La resistencia recibe lo que el LED no usa: $V-V_f$.'], y: R`$R=\frac{V-V_f}{I}={{R:0}}$ Ω; disipa {{P:1}} mW. Elige el valor E12 inmediatamente superior.`, m: [[({ V, I }) => ({ R: (V / I) * 1000 }), 'Falta restar el voltaje del LED.']] },
{ n: 2, g: (r) => ({ L: r.e(2, 20), A: r.de([0.5, 0.75, 1, 1.5, 2.5]), I: r.e(1, 10), V: r.de([12, 24]) }), x: d => `Un actuador de ${d.V} V está a ${d.L} m y consume ${d.I} A. Se usa cable de cobre de ${f(d.A)} mm² ($\\rho=1{,}72\\times10^{-8}$). ¿Cuánto voltaje se pierde y cuántos vatios calientan el cable?`, p: [['v', 'Caída', 'V'], ['P', 'Pérdida', 'W']], s: ({ L, A, I }) => { const R = (1.72e-8 * 2 * L) / (A * 1e-6); return { v: I * R, P: I * I * R, R }; }, h: ['La corriente va y vuelve: usa $2L$.'], y: R`$R={{R:3}}$ Ω. $\Delta V={{v:2}}$ V, $P=I^2R={{P:2}}$ W.`, m: [[(d, s) => ({ v: s.v / 2 }), 'Contaste solo la ida. El cable de vuelta también cae.']] },
{ n: 3, g: (r) => ({ E: r.de([3.7, 7.4, 11.1, 12]), a: r.e(0.5, 2, 0.5), r: r.e(40, 300, 20), b: r.e(5, 12) }), x: d => `Una batería marca ${f(d.E - d.a * d.r / 1000, 3)} V con ${f(d.a)} A y ${f(d.E - d.b * d.r / 1000, 3)} V con ${d.b} A. ¿Cuáles son su resistencia interna y su voltaje en vacío? ¿Qué corriente daría en corto?`, p: [['r', '$r$', 'mΩ'], ['E', '$\\mathcal E$', 'V'], ['c', 'Corto', 'A']], s: ({ E, r }) => ({ r, E, c: (E / r) * 1000 }), h: ['$r=\\Delta V/\\Delta I$.', '$\\mathcal E=V+Ir$ con cualquiera de las medidas.'], y: R`$r=\frac{V_1-V_2}{I_2-I_1}={{r:0}}$ mΩ, $\mathcal E={{E:2}}$ V, $I_{cc}=\mathcal E/r={{c:0}}$ A: por eso toda batería lleva fusible.`, m: [[(d) => ({ r: ((d.E - (d.b * d.r) / 1000) / d.b) * 1000 }), 'Eso es la resistencia de la carga. La interna sale de la diferencia entre medidas.']] },
],
falla: { t: 'el multímetro que "dice" 12 V y nada enciende', x: 'Un relé de 12 V no se activa. En sus bornes, sin conectar el relé, el multímetro marca 12,1 V. Al conectarlo marca 1,3 V.', q: '¿Qué indica?', l: ['El relé está en corto', 'Hay una resistencia alta en serie: un contacto malo o un cable casi cortado', 'El multímetro no sirve', 'La fuente es de corriente alterna'], ok: 1, si: 'Sin carga no circula corriente y no hay caída, así que el defecto se esconde. Con carga aparece. Mide siempre **con la carga puesta**.', no: ['Entonces la fuente se protegería o caería a cero; mide la resistencia del relé para descartarlo.', '', 'Las dos lecturas son coherentes entre sí.', 'En continua no marcaría 12,1 V.'] },
preg: [
{ q: 'Dos focos de 60 W y 100 W, de 120 V, se conectan **en serie**. ¿Cuál brilla más?', o: ['El de 100 W', 'El de 60 W', 'Igual', 'Ninguno enciende'], ok: 1, si: 'Tiene más resistencia, y con la misma corriente $P=I^2R$ es mayor en él.', no: 'La potencia escrita vale a 120 V. En serie comparten la corriente, no el voltaje.' },
{ q: 'Un pájaro se posa en un cable de alta tensión. ¿Por qué no le pasa nada?', o: ['Las patas aíslan', 'Sus dos patas están casi al mismo voltaje', 'El cable está forrado', 'Tiene poca masa'], ok: 1, si: 'Sin diferencia de potencial no hay corriente.', no: 'El voltaje se mide entre dos puntos. ¿Cuáles son los del pájaro?' },
{ q: 'Un calentador se conecta a la mitad de su voltaje. Su potencia es…', o: ['la mitad', 'la cuarta parte', 'igual', 'el doble'], ok: 1, si: '$P=V^2/R$.', no: 'Al bajar V también baja I.' },
],
explica: { q: 'Explica voltaje, corriente y resistencia con agua, y di dónde deja de servir la comparación.', claves: ['El voltaje es como la altura o presión que empuja.', 'La corriente es cuánta agua pasa por segundo.', 'La resistencia es lo estrecho del tubo.', 'La comparación falla porque la electricidad necesita un camino cerrado: si cortas el cable, no se derrama.'] },
uso: R`
- **Dimensionar cables** por caída y por calor.
- **LED y sensores:** resistencia en serie.
- **Baterías:** la resistencia interna decide cuánta corriente pueden dar.
- **Diagnóstico:** medir voltaje con carga encuentra casi todas las fallas de conexión.`,
ref: [['sadiku', 'Conceptos básicos y leyes básicas'], ['scherz', 'Teoría: corriente, voltaje, resistencia y potencia'], ['makee', 'Experimentos iniciales con corriente y resistencia']],
};
