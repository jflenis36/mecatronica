import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Para regular el brillo de una lámpara puedes ponerle una resistencia y quemar lo que sobra. O puedes encenderla y apagarla mil veces por segundo, tan rápido que el ojo solo ve el promedio. El segundo método casi no pierde nada: un interruptor cerrado no tiene voltaje y uno abierto no tiene corriente.

Esa es toda la idea de la electrónica de potencia: **nunca a medias**.`,
teoria: R`
## El promedio manda
$$ V_{med}=D\,V,\qquad D=\frac{t_{on}}T $$ # PWM: ancho de pulso. La inductancia del motor o del filtro hace el promedio.
En una bobina la corriente sube y baja en rectas:
$$ \Delta I=\frac{V\,D(1-D)}{L\,f} $$ # Rizado, máximo con D = 0,5. Se reduce con más frecuencia o más L.

## Balance: las dos reglas para analizar todo
En régimen periódico:
- **Bobina:** el voltaje medio es cero (volt–segundos).
- **Capacitor:** la corriente media es cero (carga).
Con esas dos frases se deduce cualquier convertidor.

## El interruptor real
Tres pérdidas: conducción $I^2R$, conmutación $\frac12VI(t_r+t_f)f$ y compuerta. Y siempre hay un **camino para la corriente inductiva** cuando se abre el interruptor: un diodo, o el diodo interno del otro MOSFET.
**Rectificación síncrona:** reemplazar el diodo (0,5 V) por un MOSFET (0,02 V) mejora varios puntos de eficiencia.

## Puente H
Cuatro interruptores permiten los dos sentidos y frenar:
|S1 y S4|adelante|
|S2 y S3|atrás|
|S2 y S4|freno: el motor en corto|
|todos abiertos|rueda libre|
!ojo S1 y S2 a la vez es un corto directo. **Tiempo muerto** de 50 ns a 1 µs, siempre.
**Decaimiento lento** (recircular por abajo): menos rizado. **Rápido** (devolver a la fuente): la corriente baja antes, necesario en motores paso a paso a alta velocidad.

## Regeneración
Un motor que frena empuja corriente de vuelta. Si la fuente no la acepta, el voltaje del bus sube:
$$ \tfrac12C(V_2^2-V_1^2)=\eta\,\tfrac12J\omega^2 $$ # La energía cinética se va al capacitor del bus.
Con una batería no hay problema; con una fuente conmutada hace falta una **resistencia de frenado** con su interruptor.

## Proteger
|Fusible|cortos sostenidos; lento|
|Límite electrónico de corriente|microsegundos|
|TVS en el bus|picos de inductancia de cables|
|Snubber RC|calma el campaneo en cada flanco|
|Capacitor pegado al puente|cierra el lazo de corriente pulsante|
Ese lazo (capacitor → interruptor de arriba → interruptor de abajo) debe medir milímetros. $V=L\,di/dt$: 20 nH con 10 A en 20 ns son 10 V de pico.

## Frecuencia
Por encima de 20 kHz no se oye. Más alta reduce bobinas y rizado; aumenta calor y ruido. 20–40 kHz en motores; 0,2–2 MHz en fuentes pequeñas.`,
form: [[R`V_{med}=DV`, 'PWM'], [R`\Delta I=\frac{VD(1-D)}{Lf}`, 'Rizado de corriente'], [R`V=L\,di/dt`, 'Pico por inductancia parásita'], [R`\frac12C(V_2^2-V_1^2)=E`, 'Energía al bus']],
ejemplo: { t: 'Un puente H para un motor de 24 V que frena', d: { V: 24, L: 0.3, f: 20, D: 50, J: 0.004, n: 3000, C: 1000, eta: 70 }, c: ({ V, L, f, D, J, n, C, eta }) => { const d = D / 100, w = (n * Math.PI) / 30, E = 0.5 * J * w * w, Er = (E * eta) / 100, V2 = Math.sqrt(V * V + (2 * Er) / (C * 1e-6)); return { dI: (V * d * (1 - d)) / (L * f), E, Er, V2, R: (35 * 35) / (Er / 0.3), P: Er / 0.3, Cn: ((2 * Er) / (35 * 35 - V * V)) * 1e6, vp: (15 * 20) / 25 }; }, x: R`
**Datos.** Bus de {{V}} V, motor de {{L}} mH, PWM a {{f}} kHz. Inercia total de {{J}} kg·m² a {{n}} rpm. Capacitor de bus de {{C}} µF. La fuente **no** acepta corriente de regreso. El driver aguanta 40 V.
**Incógnitas.** Rizado de corriente y qué ocurre al frenar.

**Rizado** (peor caso, $D=0{,}5$): $\Delta I=\dfrac{VD(1-D)}{Lf}={{dI:2}}$ A.
**Energía del rotor.** $\frac12J\omega^2={{E:0}}$ J. Con {{eta}} % recuperado, {{Er:0}} J van al bus.
**Voltaje final.** $V_2=\sqrt{V^2+\dfrac{2E}{C}}={{V2:0}}$ V. **El driver explota.**
**¿Más capacitor?** Para no pasar de 35 V harían falta {{Cn:0}} µF: absurdo.
**Resistencia de frenado.** Que se conecte al llegar a 35 V. Si la frenada dura 0,3 s, debe absorber {{P:0}} W de pico: $R\le35^2/{{P:0}}={{R:1}}$ Ω. Como dura poco, sirve una de 50 W que soporte pulsos.
**Interpretación.** Es la causa clásica de drivers quemados "sin motivo" al frenar o al mover el eje a mano con fuerza. Con batería, el problema desaparece: ella absorbe.` },
lab: ['buck', { t: 'buck', Vi: 24, D: 0.5, f: 100, L: 47, C: 100, R: 5, rs: 40, vd: 0.4 }, ['Mira el voltaje en la bobina: ¿cuánto valen las dos áreas?', 'Baja la frecuencia y observa el rizado de corriente.', 'Reduce la caída del diodo a casi cero, como en la rectificación síncrona, y compara la eficiencia.']],
ej: [
{ n: 1, g: (r) => ({ V: r.de([12, 24, 36, 48]), D: r.e(20, 80, 10), L: r.e(0.1, 2, 0.1), f: r.e(10, 40, 5) }), x: d => `Un motor de ${f(d.L)} mH recibe PWM de ${d.V} V y ${d.f} kHz al ${d.D} %. ¿Qué voltaje medio ve y cuánto rizado de corriente tiene?`, p: [['v', 'Medio', 'V'], ['i', 'Rizado', 'A']], s: ({ V, D, L, f }) => ({ v: (V * D) / 100, i: (V * (D / 100) * (1 - D / 100)) / (L * f) }), h: ['mH × kHz = Ω.'], y: R`{{v:1}} V y $\Delta I=\frac{VD(1-D)}{Lf}={{i:3}}$ A.`, m: [[({ V, D, L, f }) => ({ i: (V * (D / 100)) / (L * f) }), 'Mientras conduce, la bobina ve $V-DV$, no $V$.']] },
{ n: 2, g: (r) => ({ I: r.e(5, 50, 5), t: r.e(10, 60, 10), L: r.e(5, 40, 5), V: r.de([24, 36, 48]), M: r.de([40, 60, 80, 100]) }), x: 'Un interruptor corta {{I}} A en {{t}} ns en un lazo con {{L}} nH parásitos y bus de {{V}} V. ¿Qué pico aparece sobre él? ¿Lo aguanta un MOSFET de {{M}} V?', p: [['p', 'Pico total', 'V'], ['s', '¿Aguanta?', '', [['s', 'Sí'], ['n', 'No']]]], s: ({ I, t, L, V, M }) => { const p = V + (L * I) / t; return { p, s: p <= M ? 's' : 'n', q: (L * I) / t }; }, h: ['$V=L\\,di/dt$: nH·A/ns = V.', 'Se suma al bus.'], y: R`$L\frac{di}{dt}={{q:1}}$ V, más el bus: {{p:1}} V. En la práctica se deja 30 % de margen.`, m: [[(d, s) => ({ p: s.q }), 'Falta sumar el voltaje del bus.']] },
{ n: 3, g: (r) => ({ m: r.e(5, 40, 5), v: r.e(1, 4, 0.5), n: r.e(50, 80, 10), V: r.de([24, 36, 48]), C: r.e(1000, 10000, 1000) }), x: d => `Un robot de ${d.m} kg frena desde ${f(d.v)} m/s regenerando el ${d.n} % hacia un bus de ${d.V} V con ${d.C} µF y fuente que no absorbe. ¿A qué voltaje llega el bus?`, p: [['E', 'Energía', 'J'], ['V', 'Voltaje', 'V']], s: ({ m, v, n, V, C }) => { const E = (0.5 * m * v * v * n) / 100; return { E, V: Math.sqrt(V * V + (2 * E) / (C * 1e-6)) }; }, h: ['$\\frac12C(V_2^2-V_1^2)=E$.'], y: R`$E={{E:1}}$ J y $V_2=\sqrt{V_1^2+2E/C}={{V:0}}$ V.`, m: [[(d, s) => ({ V: d.V + Math.sqrt((2 * s.E) / (d.C * 1e-6)) }), 'Se suman las energías, es decir, los cuadrados de los voltajes.']] },
],
falla: { t: 'un puente H que se calienta sin motor', x: 'Un puente H hecho con MOSFET discretos y un micro se calienta incluso sin carga conectada. La fuente marca 0,8 A a 20 kHz y casi nada a 1 kHz.', q: '¿Qué sospechas?', l: ['Los MOSFET son falsos', 'Falta tiempo muerto: en cada flanco conducen los dos de una misma rama', 'El motor está en corto', 'La fuente es ruidosa'], ok: 1, si: 'Cada conmutación es un corto brevísimo. Como la pérdida es por flanco, crece con la frecuencia.', no: ['No explicaría la dependencia con la frecuencia.', '', 'No hay motor.', 'No aumentaría el consumo.'] },
preg: [
{ q: '¿Por qué conmutar pierde menos que regular con resistencia?', o: ['Porque usa menos voltaje', 'Porque en cada estado, el voltaje o la corriente del interruptor es casi cero', 'Porque es más rápido', 'Porque no hay corriente'], ok: 1, si: 'Solo hay pérdida en los instantes de cambio.', no: '$P=VI$ en el interruptor.' },
{ q: 'En régimen permanente, el voltaje **medio** sobre una bobina ideal es…', o: ['el de la fuente', 'la mitad', 'cero', 'depende de D'], ok: 2, si: 'Si no, la corriente crecería sin fin.', no: 'La corriente empieza y termina cada ciclo en el mismo valor.' },
{ q: 'El PWM del motor silba. ¿Qué cambias?', o: ['El voltaje', 'La frecuencia, por encima de 20 kHz', 'El motor', 'El ciclo de trabajo'], ok: 1, si: 'Fuera del oído humano.', no: 'El silbido está a la frecuencia del PWM.' },
],
explica: { q: 'Explica cómo se regula la velocidad de un motor encendiéndolo y apagándolo muy rápido.', claves: ['El motor no alcanza a notar cada pulso.', 'Siente el promedio entre encendido y apagado.', 'Si está encendido más tiempo, el promedio sube.', 'El interruptor casi no se calienta porque nunca queda a medias.'] },
uso: R`
- **Drivers de motores** DC, BLDC y paso a paso.
- **Resistencias de frenado** en ejes con fuente fija.
- **Calentadores** de impresora por PWM.
- **Layout:** lazo de conmutación diminuto.`,
ref: [['erickson', 'Balance volt–segundo, pérdidas y conmutación'], ['mohan', 'Convertidores conmutados y puentes'], ['hughes', 'Convertidores para accionamientos']],
};
