import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
En un esquema, una línea es un cable perfecto. En la tarjeta real, esa línea es una lámina de cobre de 35 micras con resistencia, inductancia y capacidad hacia todo lo que la rodea. Dos tarjetas con el **mismo** esquema pueden comportarse como un reloj suizo y como una radio mal sintonizada.

Diseñar un PCB es decidir por dónde vuelve la corriente.`,
teoria: R`
## El orden de trabajo
1. Esquema revisado: cada chip con sus capacitores, pines sin usar definidos, puntos de prueba.
2. Huellas verificadas contra la hoja de datos e impresas en papel a escala 1:1.
3. **Colocación:** es el 80 % del resultado. Conectores al borde, potencia lejos de lo analógico, desacoplo pegado al pin.
4. Ruteo: primero lo crítico (conmutación, reloj, USB, analógico); al final, lo demás.
5. Reglas del fabricante (DRC): pista y separación ≥ 0,15 mm, taladro ≥ 0,3 mm son baratos en casi todos.

## Ancho de pista
Por calor, IPC-2221 ajusta datos experimentales:
$$ I=k\,\Delta T^{0{,}44}A^{0{,}725} $$ # A en mils²; k = 0,048 en capas externas y 0,024 en internas.
Regla práctica con 35 µm, externa y +10 °C: 1 A ≈ 0,3 mm; 3 A ≈ 1,4 mm; 5 A ≈ 2,8 mm. Por caída de voltaje: una pista de 35 µm tiene $0{,}49$ mΩ **por cuadrado**. Cuenta cuántos cuadrados caben a lo largo.
!uso Para mucha corriente no uses pistas: usa planos.

## La corriente de retorno
A baja frecuencia vuelve por el camino de menor resistencia; por encima de unos 100 kHz, por el de menor **inductancia**: justo debajo de la pista de ida. Si el plano de tierra tiene una ranura, debe rodearla, y ese lazo se vuelve antena.
!ojo Nunca cruces una pista rápida sobre una división del plano.
Con **cuatro capas** (señal–tierra–alimentación–señal) desaparecen la mitad de los problemas por poco más dinero.

## Desacoplo
100 nF por cada pin de alimentación, a menos de 3 mm, con vía directa al plano; 10 µF por zona. La inductancia del montaje (1 nH por mm de pista) importa más que el valor.

## Pistas que son líneas de transmisión
Si el flanco dura menos que el doble del tiempo de viaje, la pista refleja. La señal viaja a unos 15 cm/ns:
$$ L_{crit}\approx\frac{t_r\,v}{2} $$ # Flanco de 1 ns: 7,5 cm. A partir de ahí hay que controlar la impedancia.
Impedancia típica de 50 Ω: pista de 0,3 mm sobre 0,2 mm de fibra. USB necesita par diferencial de 90 Ω y largos iguales.

## Calor
El cobre es el disipador. Bajo un chip con almohadilla térmica, una matriz de vías de 0,3 mm lleva el calor al plano: cada una, unos 100–200 °C/W; veinte en paralelo, menos de 10.

## Potencia y lazo
El capacitor de entrada de un convertidor, sus dos interruptores y la vuelta deben formar el lazo **más pequeño** de la tarjeta. Es la pista más importante de todas.

## Aislamiento
Para voltaje de red: 6–8 mm entre primario y secundario, y ranuras fresadas si hace falta. A menos de 50 V, 0,5 mm basta.

## Soldar y probar
Primera energización con fuente limitada a 100 mA. Mide las alimentaciones **antes** de colocar los chips caros.`,
form: [[R`I=k\Delta T^{0{,}44}A^{0{,}725}`, 'Corriente en una pista'], [R`R=0{,}49\,\text{mΩ}\times\text{cuadrados}`, 'Resistencia (35 µm)'], [R`L_{crit}\approx t_rv/2`, 'Longitud crítica']],
ejemplo: { t: 'La pista que alimenta un motor de 6 A', d: { I: 6, L: 60, dT: 20, w0: 1 }, c: ({ I, L, dT, w0 }) => { const w = (t, k) => ((I / (k * t ** 0.44)) ** (1 / 0.725) / 1.378) * 0.0254, w1 = w(dT, 0.048), sq = L / w1, R = sq * 0.49, tr = (w0 / 0.0254) * 1.378, d0 = (I / (0.048 * tr ** 0.725)) ** (1 / 0.44); return { w1, wi: w(dT, 0.024), sq, R, dv: R * I, P: (R * I * I) / 1000, d0, dv2: 2 * R * I, w70: w1 / 2 }; }, x: R`
**Datos.** {{I}} A a {{L}} mm, capa externa de 35 µm, permitiendo {{dT}} °C de calentamiento.
**Incógnita.** Ancho, caída y si conviene otra solución.

**Ancho.** Se despeja $A=\left(\dfrac{I}{k\,\Delta T^{0{,}44}}\right)^{1/0{,}725}$ y se divide entre el espesor (1,378 mils):
$$ w={{w1:2}}\ \text{mm (externa)},\qquad{{wi:1}}\ \text{mm (interna)} $$
**Resistencia.** $60/{{w1:2}}={{sq:0}}$ cuadrados × 0,49 mΩ = {{R:1}} mΩ.
**Caída.** {{dv:0}} mV en la ida, el doble contando la vuelta: {{dv2:0}} mV. Disipa {{P:2}} W.
**¿Y si se dejara en {{w0}} mm?** Subiría unos {{d0:0}} °C: el esmalte se oscurece y la pista se despega con el tiempo.
**Interpretación.** La mejor respuesta no es una pista ancha, sino un **plano** o cobre de 70 µm, que admite la mitad de ancho. Y ojo con la interna: necesita más del doble porque no se enfría con el aire.` },
lab: ['pcb', { I: 3, w: 0.5, L: 80, cu: '35', capa: 'ext', h: 0.2, er: 4.4, di: 100 }, ['Ensancha la pista hasta bajar de 10 °C.', 'Aléjala del plano: ¿qué pasa con la impedancia y con la inductancia del lazo?', 'Obliga a la corriente de retorno a desviarse y mira la antena que se forma.']],
ej: [
{ n: 1, g: (r) => ({ L: r.e(20, 200, 10), w: r.de([0.25, 0.5, 1, 2]), I: r.e(0.5, 5, 0.5) }), x: d => `Una pista de 35 µm mide ${d.L} mm × ${f(d.w)} mm y lleva ${f(d.I)} A. ¿Qué resistencia tiene y cuántos milivoltios cae?`, p: [['R', '$R$', 'mΩ'], ['v', 'Caída', 'mV']], s: ({ L, w, I }) => ({ R: (0.49 * L) / w, v: (0.49 * L * I) / w }), h: ['Cuadrados: $L/w$.', '0,49 mΩ por cuadrado.'], y: R`{{R:1}} mΩ y {{v:1}} mV.`, m: [[({ L, w }) => ({ R: 0.49 * L * w }), 'Se divide entre el ancho: más ancha, menos cuadrados.']] },
{ n: 2, g: (r) => ({ t: r.de([0.5, 1, 2, 5, 10]), L: r.e(10, 200, 10) }), x: d => `Una señal con flancos de ${f(d.t)} ns recorre ${d.L} mm (viaja a 150 mm/ns). ¿Cuál es la longitud crítica? ¿Hay que tratarla como línea de transmisión?`, p: [['c', 'Crítica', 'mm'], ['s', '¿Línea?', '', [['s', 'Sí'], ['n', 'No']]]], s: ({ t, L }) => ({ c: 75 * t, s: L >= 75 * t ? 's' : 'n' }), h: ['$t_rv/2$.'], y: R`$L_{crit}={{c:0}}$ mm. Importa el **flanco**, no la frecuencia del reloj.`, m: [[({ t }) => ({ c: 150 * t }), 'La reflexión va y vuelve: divide entre 2.']] },
{ n: 3, g: (r) => ({ P: r.e(1, 4, 0.5), n: r.e(6, 30, 2), k: r.e(8, 25), T: r.e(25, 50, 5) }), x: d => `Un chip disipa ${f(d.P)} W por ${d.n} vías térmicas de 150 °C/W cada una hacia un plano que está a ${d.k} °C/W del aire. $R_{jc}=2$ °C/W, ambiente de ${d.T} °C. ¿Qué temperatura alcanza la unión? ¿Cuánto bajaría duplicando las vías?`, p: [['T', '$T_j$', '°C'], ['b', 'Baja', '°C']], s: ({ P, n, k, T }) => ({ T: T + P * (2 + 150 / n + k), b: (P * 75) / n }), h: ['Las vías están en paralelo: $150/n$.', 'Todo lo demás en serie.'], y: R`$T_j=T_a+P(2+\frac{150}n+R_{plano})={{T:1}}$ °C. Con el doble de vías baja {{b:1}} °C.`, m: [[({ P, n, k, T }) => ({ T: T + P * (150 / n + k) }), 'Falta la resistencia interna del chip.']] },
],
falla: { t: 'un ADC que funciona en la protoboard y no en la tarjeta', x: 'En la tarjeta, el ADC de 12 bits baila ±30 cuentas. El plano de tierra se partió en "analógica" y "digital", unidas en un punto junto al conector. El bus SPI cruza la división.', q: '¿Cuál es el problema?', l: ['El ADC es malo', 'La corriente de retorno del SPI rodea toda la división y su lazo pasa por la zona analógica', 'Falta separar más las tierras', 'El SPI es muy lento'], ok: 1, si: 'La solución moderna es un plano **único** y separar por colocación: lo digital a un lado, lo analógico al otro.', no: ['En la protoboard funcionaba.', '', 'Lo empeoraría.', 'La velocidad del reloj no es el problema.'] },
preg: [
{ q: '¿Dónde pones el capacitor de 100 nF de un microcontrolador?', o: ['Junto al regulador', 'Pegado a sus pines de alimentación', 'En el borde', 'Donde quepa'], ok: 1, si: 'Cada milímetro suma inductancia, que es lo que se quiere evitar.', no: '¿Qué distancia debe recorrer la corriente en nanosegundos?' },
{ q: 'La capa interna necesita pistas más anchas porque…', o: ['el cobre es peor', 'no se enfría directamente con el aire', 'está más lejos', 'es ruidosa'], ok: 1, si: 'La norma le da la mitad de la constante.', no: 'Es una cuestión térmica.' },
{ q: 'Al energizar por primera vez una tarjeta, conviene…', o: ['conectar la batería completa', 'usar una fuente con límite de corriente bajo y medir los voltajes', 'programar primero el micro', 'encender y ver'], ok: 1, si: 'Un corto se vuelve un aviso y no humo.', no: 'Supón que hay un error de soldadura.' },
],
explica: { q: 'Explica por qué importa el camino de regreso de la corriente y qué pasa si se le corta el paso.', claves: ['Toda corriente que sale tiene que volver a su fuente.', 'Si es rápida, vuelve justo por debajo del camino de ida.', 'Si el piso de cobre está cortado, da un rodeo.', 'Ese rodeo forma un lazo grande que emite y capta ruido.'] },
uso: R`
- **Drivers de motor:** planos anchos y lazo mínimo.
- **Sensores:** zona tranquila, lejos de bobinas.
- **Fabricación:** panelizar, serigrafía clara, puntos de prueba.
- **Reparación:** prevé cómo se desuelda lo que más falla.`,
ref: [['ott', 'Diseño de tarjetas, retorno de corriente y desacoplo'], ['scherz', 'Construcción de circuitos']],
};
