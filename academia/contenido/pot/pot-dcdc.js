import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Llevas agua con un balde de un estanque alto a uno bajo. Si llenas el balde un poco cada vez y vas y vienes muy rápido, el estanque de abajo recibe un flujo casi continuo, y tú decides cuánto. El balde es una bobina.

Con los mismos componentes en otro orden, el balde puede incluso llevar agua **hacia arriba**: sacar 12 V de una batería de 3,7.`,
teoria: R`
## Reductor (buck)
Interruptor, diodo (o segundo MOSFET), bobina y capacitor. Volt–segundos en la bobina: durante $DT$ ve $V_i-V_o$; durante $(1-D)T$, $-V_o$.
$$ (V_i-V_o)D=V_o(1-D)\;\Rightarrow\;V_o=D\,V_i $$ # Un filtro LC que promedia el PWM.

## Elevador (boost)
Primero se carga la bobina contra tierra; luego su corriente se empuja a la salida **sumándose** a la entrada:
$$ V_iD=(V_o-V_i)(1-D)\;\Rightarrow\;V_o=\frac{V_i}{1-D} $$ # Con D = 0,75, cuatro veces la entrada.
!ojo Un elevador no puede cortar un corto en la salida: hay un camino directo por la bobina y el diodo. Y con resistencias reales la ganancia tiene un máximo, en general por debajo de 5.

## Otros
|Inversor (buck–boost)|$V_o=-V_i\dfrac{D}{1-D}$|
|SEPIC|igual, pero positivo: batería que pasa por encima y por debajo de la salida|
|Flyback|con bobina de dos devanados: aísla. Cargadores de teléfono|

## Elegir la bobina
Se fija un rizado del 20–40 % de la corriente media:
$$ L=\frac{V_o(1-D)}{f\,\Delta I}\ \text{(buck)},\qquad I_{pico}=I_o+\tfrac12\Delta I $$ # La corriente de saturación de la bobina debe superar el pico con 20–30 % de margen.
Una bobina saturada pierde inductancia, la corriente se dispara y el MOSFET muere.
**Conducción discontinua:** con poca carga la corriente llega a cero en cada ciclo y las fórmulas cambian: $V_o$ ya depende de la carga. Los controladores modernos saltan pulsos ahí para ahorrar.

## Elegir el capacitor
$$ \Delta V=\frac{\Delta I}{8fC}+\Delta I\cdot ESR $$ # Buck. En electrolíticos domina la ESR; en cerámicos, el primer término.
El capacitor de **entrada** de un buck recibe la corriente a pulsos: $I_{ef}\approx I_o\sqrt{D(1-D)}$. Es el que más trabaja y el que va más cerca del interruptor.

## Eficiencia
Suma: conducción (MOSFET, bobina), diodo, conmutación, núcleo y consumo propio. La máxima suele estar a media carga, y con carga mínima cae: importa en equipos a batería que duermen.

## Controlarlo
El buck visto por su lazo es un LC de segundo orden:
$$ \frac{\hat v_o}{\hat d}=\frac{V_i}{1+s\frac LR+s^2LC} $$ # Doble polo en 1/2π√(LC): resta hasta 180° de fase.
Por eso necesita compensación. El **control por modo de corriente** regula la corriente de la bobina en un lazo interno y deja al externo un sistema de primer orden: es control en cascada, como en un motor.
El elevador es más difícil: tiene un cero en el semiplano derecho. Al pedir más, la salida primero **baja**. Eso obliga a un lazo lento.

## Interferencia
Cada flanco excita inductancias parásitas. Lazo de conmutación mínimo, plano de tierra continuo y la bobina lejos de los sensores.`,
form: [[R`V_o=DV_i`, 'Reductor'], [R`V_o=V_i/(1-D)`, 'Elevador'], [R`L=\frac{V_o(1-D)}{f\Delta I}`, 'Bobina del reductor'], [R`\Delta V=\frac{\Delta I}{8fC}+\Delta I\,ESR`, 'Rizado de salida']],
ejemplo: { t: 'Diseñar un reductor de 12 a 5 V, 3 A', d: { Vi: 12, Vo: 5, I: 3, f: 500, r: 30, dV: 25 }, c: ({ Vi, Vo, I, f, r, dV }) => { const D = Vo / Vi, dI = (I * r) / 100, L = (Vo * (1 - D)) / (f * 1e3 * dI) * 1e6, Ln = 6.8, dn = (Vo * (1 - D)) / (f * 1e3 * Ln * 1e-6), C = (dn / (8 * f * 1e3 * (dV / 2000))) * 1e6; return { D, dI, L, Ln, dn, ip: I + dn / 2, C, cin: I * Math.sqrt(D * (1 - D)), pc: I * I * 0.02, pl: I * I * 0.025, ps: 0.5 * Vi * I * 30e-9 * f * 1e3, pt: I * I * 0.045 + 0.5 * Vi * I * 30e-9 * f * 1e3 + 0.1, ef: (100 * Vo * I) / (Vo * I + I * I * 0.045 + 0.5 * Vi * I * 30e-9 * f * 1e3 + 0.1), ld: (100 * Vo) / Vi, fr: 1 / (2 * Math.PI * Math.sqrt(Ln * 1e-6 * 44e-6)) / 1000 }; }, x: R`
**Datos.** {{Vi}} V a {{Vo}} V, {{I}} A, {{f}} kHz, rizado de corriente del {{r}} % y de voltaje menor de {{dV}} mV.
**Incógnitas.** Ciclo, bobina, capacitor y eficiencia.

**Ciclo.** $D=V_o/V_i={{D:3}}$.
**Bobina.** $\Delta I={{dI:1}}$ A; $L=\dfrac{V_o(1-D)}{f\Delta I}={{L:1}}$ µH → {{Ln}} µH. Rizado real {{dn:2}} A; pico {{ip:2}} A: elegir saturación ≥ 4,5 A.
**Salida.** Dejando la mitad del rizado a la ESR: $C\ge{{C:0}}$ µF. Se usan 2 × 22 µF cerámicos, que con 5 V aplicados pierden buena parte de su valor y aun así alcanzan.
**Entrada.** Corriente eficaz de {{cin:2}} A: cerámicos de 10 µF pegados al chip.
**Pérdidas.** Conducción $I^2(20+25\text{ mΩ})$, conmutación {{ps:2}} W y control: {{pt:2}} W.
**Eficiencia.** {{ef:0}} %, contra {{ld:0}} % de un lineal, que tiraría 21 W.
**Interpretación.** El polo doble del LC está en {{fr:1}} kHz: el lazo debe cruzar por encima con compensación, o usar modo de corriente. En un módulo comprado eso ya viene resuelto, y para una sola tarjeta casi siempre conviene comprarlo.` },
lab: ['buck', { t: 'buck', Vi: 12, D: 0.42, f: 100, L: 47, C: 100, R: 5, rs: 40, vd: 0.4 }, ['Aumenta R hasta que la corriente toque cero: entraste en conducción discontinua.', 'Cambia a elevador y busca la máxima salida real subiendo D.', 'Compara duplicar L con duplicar la frecuencia.']],
ej: [
{ n: 1, g: (r) => ({ i: r.de([9, 12, 24, 36, 48]), o: r.de([3.3, 5]), b: r.de([3.7, 5, 7.4]), k: r.de([9, 12, 24]) }), x: d => `¿Qué ciclo de trabajo ideal necesita un reductor de ${d.i} a ${f(d.o)} V? ¿Y un elevador de ${f(d.b)} a ${d.k} V?`, p: [['a', 'Reductor', ''], ['b', 'Elevador', '']], s: ({ i, o, b, k }) => ({ a: o / i, b: 1 - b / k }), h: ['$V_o=DV_i$; $V_o=V_i/(1-D)$.'], y: R`{{a:3}} y $1-V_i/V_o={{b:3}}$.`, m: [[({ b, k }) => ({ b: b / k }), 'Ese es $1-D$.']] },
{ n: 2, g: (r) => ({ i: r.de([12, 24]), o: r.de([3.3, 5]), I: r.e(1, 6), f: r.de([200, 300, 500, 1000]), r: r.e(20, 40, 5) }), x: d => `Reductor de ${d.i} a ${f(d.o)} V, ${d.I} A, ${d.f} kHz, rizado del ${d.r} %. ¿Qué inductancia y qué corriente de pico?`, p: [['L', '$L$', 'µH'], ['p', 'Pico', 'A']], s: ({ i, o, I, f, r }) => { const dI = (I * r) / 100; return { L: ((o * (1 - o / i)) / (f * 1e3 * dI)) * 1e6, p: I + dI / 2, dI }; }, h: ['$\\Delta I$ es el {{r}} % de la corriente.'], y: R`$\Delta I={{dI:2}}$ A. $L=\frac{V_o(1-D)}{f\Delta I}={{L:2}}$ µH, pico {{p:2}} A.`, m: [[({ i, o, I, f, r }) => ({ L: (o / (f * 1e3 * ((I * r) / 100))) * 1e6 }), 'Falta el factor $(1-D)$.']] },
{ n: 3, g: (r) => ({ b: r.de([3.7, 7.4, 12]), k: r.e(1.8, 3, 0.2), P: r.e(5, 30, 5), n: r.e(85, 94, 3) }), x: d => `Un elevador saca ${f(d.b * d.k, 2)} V y ${d.P} W de ${f(d.b)} V con ${d.n} % de eficiencia. ¿Qué corriente media lleva la bobina? Si el rizado es del 30 % de esa media, ¿qué corriente de pico? ¿Cuánto calor hay que evacuar?`, p: [['I', 'Media', 'A'], ['p', 'Pico', 'A'], ['Q', 'Calor', 'W']], s: ({ b, P, n }) => { const I = P / (n / 100) / b; return { I, p: 1.15 * I, Q: P / (n / 100) - P }; }, h: ['En un elevador la bobina lleva la corriente de **entrada**.'], y: R`$I_L=\frac{P}{\eta V_i}={{I:2}}$ A, pico {{p:2}} A, calor {{Q:2}} W.`, m: [[({ b, k, P }) => ({ I: P / (b * k) }), 'Esa es la de salida. La bobina está a la entrada.']] },
],
falla: { t: 'un reductor que se quema al calentarse', x: 'Un reductor de 5 A usa una bobina marcada "10 µH, 5 A". En frío anda. Tras diez minutos a plena carga, el MOSFET se destruye. En el osciloscopio la corriente, antes triangular, mostraba puntas afiladas.', q: '¿Qué pasó?', l: ['El capacitor se secó', 'La bobina se satura: con el rizado el pico llega a 6 A, y en caliente satura antes', 'La frecuencia es muy baja', 'El diodo está invertido'], ok: 1, si: 'Las puntas afiladas son la firma de la saturación. Hay que mirar $I_{sat}$, no solo la corriente térmica, y dejar margen.', no: ['Subiría el rizado de voltaje.', '', 'El rizado sería mayor desde el principio.', 'No habría funcionado nunca.'] },
preg: [
{ q: 'Un reductor ideal toma 1 A de 12 V y entrega 5 V. ¿Qué corriente da?', o: ['1 A', '2,4 A', '0,42 A', '5 A'], ok: 1, si: 'Conserva potencia: es como una caja de engranajes.', no: 'A diferencia del lineal, la corriente de salida puede ser mayor que la de entrada.' },
{ q: '¿Por qué subir la frecuencia permite bobinas más pequeñas?', o: ['Porque el cobre conduce mejor', 'Porque hay que guardar menos energía en cada ciclo', 'Porque hay menos corriente', 'Porque se calienta menos'], ok: 1, si: 'Más viajes, balde más chico.', no: 'Mira dónde está f en la fórmula de L.' },
{ q: 'Un elevador sin interruptor activo (D = 0) entrega…', o: ['0 V', 'casi el voltaje de entrada', 'infinito', 'la mitad'], ok: 1, si: 'La corriente pasa directo por bobina y diodo. Por eso no se apaga del todo.', no: '$V_o=V_i/(1-0)$.' },
],
explica: { q: 'Explica cómo se puede obtener más voltaje del que da la batería sin violar la conservación de la energía.', claves: ['Una bobina se carga de energía desde la batería.', 'Al cortar el camino, la bobina sigue empujando y su voltaje se suma al de la batería.', 'Se repite miles de veces por segundo y un capacitor junta los empujones.', 'Sale más voltaje pero menos corriente: la potencia no aumenta.'] },
uso: R`
- **Robots a batería:** 5 V para el computador, 12 V para sensores.
- **LED de potencia:** convertidor de corriente constante.
- **Carga de baterías** y paneles solares.
- **Drones:** reductores ligeros a alta frecuencia.`,
ref: [['erickson', 'Análisis de convertidores en régimen permanente y dinámica'], ['mohan', 'Convertidores reductor, elevador y aislados'], ['horowitz', 'Conmutación en fuentes']],
};
