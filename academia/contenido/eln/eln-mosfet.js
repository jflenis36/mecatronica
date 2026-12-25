import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Pon una mano sobre una manguera de goma y aprieta: controlas el agua sin tocarla, deformando el tubo desde afuera. Un MOSFET hace eso con un **campo eléctrico**: la compuerta está aislada, no pasa corriente por ella, y aun así abre o cierra un canal que puede llevar cien amperios.

Es la pieza más fabricada de la historia: un teléfono lleva miles de millones.`,
teoria: R`
## Cómo se forma el canal
Entre la compuerta y el silicio hay una capa de óxido de nanómetros. Al subir $V_{GS}$ por encima del **umbral** $V_{th}$, los electrones se juntan debajo y forman un canal entre drenaje y fuente.
| Zona | Condición | Comportamiento |
|-|-|-|
| Corte | $V_{GS}<V_{th}$ | abierto |
| Óhmica | $V_{DS}<V_{GS}-V_{th}$ | resistencia $R_{DS(on)}$ |
| Saturación | $V_{DS}>V_{GS}-V_{th}$ | $I_D=\frac{k_n}2(V_{GS}-V_{th})^2$ |
!ojo "Saturación" significa lo **contrario** que en un BJT. Un MOSFET como interruptor trabaja en la zona **óhmica**.
Y el umbral no es el voltaje de trabajo: en $V_{th}$ apenas pasan 250 µA. Mira la hoja de datos en la línea de $R_{DS(on)}$: el $V_{GS}$ que allí figura es el que debes aplicar. Los de **nivel lógico** la garantizan a 4,5 V o 2,5 V.

## Tres pérdidas
$$ P_{cond}=I^2R_{DS(on)}D,\qquad P_{conm}=\tfrac12V\,I\,(t_r+t_f)f,\qquad P_{gate}=Q_gV_{GS}f $$ # Conducción, conmutación y compuerta.
$R_{DS(on)}$ sube cerca de un 50 % a 100 °C. Es malo para el calor y bueno para el paralelo: el que más se calienta toma menos corriente, y se reparten solos.
A más frecuencia, componentes más pequeños, pero más pérdida de conmutación. Ese compromiso define toda la electrónica de potencia.

## Encender rápido: la compuerta es un capacitor
Hay que mover una carga $Q_g$:
$$ t\approx\frac{Q_g}{I_g} $$ # Con Q_g = 30 nC, un pin de 20 mA tarda 1,5 µs; un driver de 2 A, 15 ns.
Durante la meseta de Miller el voltaje de compuerta se detiene mientras cae el del drenaje: ahí está casi todo el calor.
!uso Resistencia de 10–100 Ω en serie con la compuerta, para calmar oscilaciones; 10–100 kΩ a la fuente, para que no quede flotando; y nunca pases de ±20 V.

## Lado bajo y lado alto
Canal N entre carga y tierra: fácil. Para conmutar el lado positivo con un canal N hace falta una compuerta **por encima** de la alimentación, que se logra con un capacitor de arranque (bootstrap). O un canal P, más simple y con más resistencia.

## El diodo escondido
Entre fuente y drenaje hay un diodo inevitable. En un puente H conduce la corriente del motor durante el **tiempo muerto**, ese instante en que ninguno de los dos transistores conduce para evitar un corto. También significa que un MOSFET solo bloquea en un sentido.

## IGBT, SiC y GaN
|IGBT|600–1700 V, cientos de amperios, menos de 30 kHz|
|SiC|alto voltaje y rápido: autos eléctricos|
|GaN|hasta 650 V, megahercios: cargadores diminutos|`,
form: [[R`P=I^2R_{DS(on)}D`, 'Conducción'], [R`P=\frac12VI(t_r+t_f)f`, 'Conmutación'], [R`t=Q_g/I_g`, 'Tiempo de conmutación'], [R`I_D=\frac{k_n}2(V_{GS}-V_{th})^2`, 'Saturación']],
ejemplo: { t: 'Un MOSFET para el motor de un robot', d: { V: 24, I: 10, R: 8, f: 20, Qg: 30, Ig: 0.5, D: 80, Rja: 50 }, c: ({ V, I, R, f, Qg, Ig, D, Rja }) => { const Pc = I * I * R * 1.5e-3 * D / 100, t = Qg / Ig, Ps = 0.5 * V * I * 2 * t * 1e-9 * f * 1000, P = Pc + Ps, t2 = Qg / 0.02; return { Pc, t, Ps, P, T: 40 + P * Rja, t2, Ps2: 0.5 * V * I * 2 * t2 * 1e-9 * f * 1000, Pg: Qg * 10 * f * 1e-3, sa: 85 / P }; }, x: R`
**Datos.** Bus de {{V}} V, {{I}} A, PWM de {{f}} kHz al {{D}} %. MOSFET de 60 V con $R_{DS(on)}={{R}}$ mΩ, $Q_g={{Qg}}$ nC. Driver de {{Ig}} A. Montado en la tarjeta: {{Rja}} °C/W. Ambiente 40 °C.
**Incógnita.** ¿Aguanta sin disipador?

**Conducción.** En caliente $R\approx1{,}5\times{{R}}$ mΩ: $P=I^2RD={{Pc:2}}$ W.
**Conmutación.** $t\approx Q_g/I_g={{t:0}}$ ns en cada flanco: $\frac12VI(2t)f={{Ps:2}}$ W.
**Compuerta.** {{Pg:0}} mW, que paga el driver.
**Temperatura.** $T_j=40+{{P:2}}\times{{Rja}}={{T:0}}$ °C.
**Interpretación.** Al límite de 125–150 °C: hace falta más cobre o un disipador pequeño; con {{sa:0}} °C/W en total quedaría en 125 °C. ¿Y si se manejara la compuerta directamente con un pin de 20 mA? El flanco duraría {{t2:0}} ns y la conmutación, {{Ps2:1}} W: moriría en segundos. **El driver no es un lujo.** El voltaje de 60 V, más del doble del bus, es para los picos de las inductancias parásitas.` },
lab: ['transistor', { t: 'mos', V: 12, RC: 50, Vi: 4, vt: 2, kn: 0.4, as: 0 }, ['Sube la compuerta desde 0: ¿a qué voltaje empieza a conducir y a cuál conduce bien?', 'Cambia el umbral a 3,5 V y maneja con 3,3 V. ¿Qué pasa?', 'Compara la potencia en el transistor a medio encender y encendido del todo.']],
ej: [
{ n: 1, g: (r) => ({ I: r.e(2, 30, 2), R: r.e(2, 40, 2), T: r.e(20, 60, 10) }), x: 'Un MOSFET conduce {{I}} A continuos con $R_{DS(on)}={{R}}$ mΩ (ya caliente). ¿Qué potencia disipa y cuánto cae en él? Con {{T}} °C/W, ¿cuánto sube su temperatura?', p: [['P', '$P$', 'W'], ['v', 'Caída', 'mV'], ['t', 'Subida', '°C']], s: ({ I, R, T }) => ({ P: (I * I * R) / 1000, v: I * R, t: ((I * I * R) / 1000) * T }), h: ['$P=I^2R$.'], y: R`{{P:3}} W, {{v:0}} mV y {{t:1}} °C sobre el ambiente.`, m: [[({ I, R }) => ({ P: (I * R) / 1000 }), 'La corriente va al cuadrado.']] },
{ n: 2, g: (r) => ({ Q: r.e(10, 100, 10), I: r.de([0.02, 0.5, 1, 2, 4]), V: r.de([12, 24, 48]), A: r.e(5, 20, 5), f: r.e(10, 100, 10) }), x: d => `Un MOSFET de $Q_g=${d.Q}$ nC se maneja con ${f(d.I)} A. Conmuta ${d.A} A a ${d.V} V y ${d.f} kHz. ¿Cuánto dura cada flanco y cuánta potencia se pierde al conmutar (dos flancos por ciclo)?`, p: [['t', 'Flanco', 'ns'], ['P', 'Pérdida', 'W']], s: ({ Q, I, V, A, f }) => ({ t: Q / I, P: 0.5 * V * A * 2 * (Q / I) * 1e-9 * f * 1000 }), h: ['$t=Q_g/I_g$.', '$P=\\frac12VI(t_r+t_f)f$.'], y: R`$t={{t:0}}$ ns y $P={{P:3}}$ W.`, m: [[(d, s) => ({ P: s.P / 2 }), 'Hay dos flancos por ciclo: encender y apagar.']] },
{ n: 3, g: (r) => ({ V: r.de([24, 36, 48]), I: r.e(5, 25, 5), a: r.e(5, 20), b: r.e(20, 60, 5), t: r.e(20, 50, 10), u: r.e(60, 120, 10) }), x: 'Con {{V}} V y {{I}} A al 100 % de conducción más flancos, compara dos MOSFET: A tiene {{a}} mΩ y flancos de {{u}} ns; B tiene {{b}} mΩ y flancos de {{t}} ns. ¿A qué frecuencia pierden lo mismo? ¿Cuál conviene por debajo de ella?', p: [['f', 'Frecuencia', 'kHz'], ['m', 'Por debajo', '', [['a', 'A'], ['b', 'B']]]], s: ({ V, I, a, b, t, u }) => ({ f: (((I * I * (b - a)) / 1000) / (V * I * (u - t) * 1e-9)) / 1000, m: 'a' }), h: ['Iguala $I^2R_A+VIt_Af=I^2R_B+VIt_Bf$.'], y: R`$f=\frac{I(R_B-R_A)}{V(t_A-t_B)}={{f:0}}$ kHz. Por debajo gana el de menor resistencia.`, m: [[(d, s) => ({ f: s.f * 2 }), 'Con dos flancos por ciclo, $\\frac12VI\\cdot2t\\,f=VIt\\,f$.']] },
],
falla: { t: 'un MOSFET que funciona en la mesa y muere en el robot', x: 'Un IRF540 ($V_{th}$ = 2–4 V, $R_{DS(on)}$ especificada a 10 V) se maneja desde un ESP32 a 3,3 V. Con un LED de prueba funciona. Con el motor de 5 A se quema en segundos.', q: '¿Por qué?', l: ['El motor es de alterna', 'Con 3,3 V apenas supera el umbral: queda a medio encender con mucha corriente', 'Le falta ventilación al ESP32', 'El MOSFET soporta poco voltaje'], ok: 1, si: 'Con miliamperios no se nota. Hace falta un MOSFET de nivel lógico especificado a 2,5–3 V, o un driver a 10 V.', no: ['No cambiaría el diagnóstico.', '', 'El que se quema es el transistor.', 'Soporta 100 V.'] },
preg: [
{ q: 'La corriente de compuerta de un MOSFET en régimen permanente es…', o: ['$I_D/\\beta$', 'casi cero', 'igual a la de drenaje', '20 mA'], ok: 1, si: 'Solo circula al cargar y descargar: hay que mover $Q_g$.', no: 'Está aislada por óxido.' },
{ q: '¿Para qué sirve el tiempo muerto en un puente H?', o: ['Para enfriar', 'Para que nunca conduzcan a la vez los dos transistores de una rama', 'Para medir', 'Para ahorrar energía'], ok: 1, si: 'Si coinciden, la fuente queda en corto a través de los dos.', no: 'Un transistor tarda en apagarse.' },
{ q: 'Dos MOSFET en paralelo reparten bien la corriente porque…', o: ['son iguales', 'su resistencia sube con la temperatura', 'tienen diodo', 'comparten compuerta'], ok: 1, si: 'Lo contrario del BJT, que se embala.', no: 'Piensa qué hace el que se calienta más.' },
],
explica: { q: 'Explica cómo un MOSFET controla corriente sin que entre corriente por su compuerta, y por qué hay que encenderlo de golpe.', claves: ['La compuerta está aislada y actúa con su campo eléctrico.', 'El campo junta electrones y abre un camino.', 'Para cambiarla hay que moverle carga, como a un capacitor.', 'Mientras cambia, tiene voltaje y corriente a la vez y se calienta.'] },
uso: R`
- **PWM de motores, calentadores y LED.**
- **Puentes H y ESC.**
- **Protección de polaridad** con canal P.
- **Lógica CMOS:** pares N y P que casi no consumen en reposo.`,
ref: [['sedra', 'Transistores MOS de efecto de campo'], ['erickson', 'Pérdidas de conmutación'], ['mohan', 'Semiconductores de potencia']],
};
