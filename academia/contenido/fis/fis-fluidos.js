import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Tapa parte de la salida de una manguera con el dedo y el agua sale más rápido y llega más lejos. No creaste energía: obligaste a la misma agua a pasar por menos espacio.

Un fluido es materia que no opone resistencia a cambiar de forma, pero sí a cambiar de volumen o a frotarse consigo misma. Con tres ideas (presión, continuidad y energía) se diseña desde una pinza neumática hasta un submarino.`,
teoria: R`
## Presión
$$ p=\frac FA,\qquad p=p_0+\rho gh $$ # La segunda es el peso de la columna de fluido por unidad de área.
En un fluido quieto la presión empuja igual en todas direcciones y se transmite entera (**Pascal**). Con dos pistones conectados, $F_2=F_1\frac{A_2}{A_1}$: la prensa hidráulica. A cambio, el pistón grande se mueve menos.
!uso 1 bar = 10⁵ Pa = 0,1 MPa = 0,1 N/mm² ≈ 14,5 psi. Un cilindro de 32 mm a 6 bar empuja 482 N.
**Manométrica** es respecto a la atmósfera; **absoluta** es respecto al vacío. Una ventosa no "chupa": la atmósfera empuja, y nunca más de 1 bar.

## Flotación
$$ F_b=\rho_{fluido}\,g\,V_{sumergido} $$ # Diferencia de presión entre abajo y arriba. Arquímedes.
Un submarino queda quieto cuando su masa iguala a la del agua que desplaza. La estabilidad exige el centro de flotación **por encima** del centro de masa.

## Continuidad
$$ Q=A_1v_1=A_2v_2 $$ # Lo que entra sale, si el fluido no se comprime.

## Bernoulli: energía por unidad de volumen
$$ p+\tfrac12\rho v^2+\rho gh=\text{constante} $$ # Trabajo de la presión = cambio de energía cinética y potencial de un tapón de fluido.
Donde va más rápido, la presión es menor. Con eso se mide velocidad (tubo de Pitot, $v=\sqrt{2\Delta p/\rho}$) y se generan vacíos.
!val Vale sin viscosidad, en régimen estable y sobre una misma línea de corriente. En tuberías reales se agrega un término de pérdidas.

## Viscosidad y número de Reynolds
$$ Re=\frac{\rho vD}{\mu} $$ # Fuerzas de inercia entre fuerzas viscosas. No tiene unidades.
Por debajo de unos 2300 en un tubo, el flujo es **laminar**: capas ordenadas. Por encima de 4000 es **turbulento**: remolinos, más mezcla y más pérdida. El agua en una tubería casi siempre es turbulenta; el aceite en un canal pequeño, laminar.

## Pérdidas en tuberías
$$ \Delta p=f\,\frac LD\,\frac{\rho v^2}{2},\qquad f_{lam}=\frac{64}{Re} $$ # Darcy-Weisbach. En turbulento f sale del diagrama de Moody o de Colebrook.
Con caudal fijo, $v\propto1/D^2$: en turbulento la pérdida va casi con $1/D^5$. **Subir un tamaño de tubo casi siempre es más barato que una bomba mayor.**

## Arrastre
$$ F_D=\tfrac12\rho C_DA\,v^2 $$ # A es el área frontal; C_D ≈ 0,05 en un ala, 0,47 en una esfera, 1,1 en una placa.
La potencia para vencerlo crece con $v^3$. En el agua, 800 veces más densa que el aire, por eso los vehículos van despacio.`,
form: [[R`p=p_0+\rho gh`, 'Presión hidrostática'], [R`Q=Av`, 'Continuidad'], [R`p+\frac12\rho v^2+\rho gh=cte`, 'Bernoulli'], [R`\Delta p=f\frac LD\frac{\rho v^2}{2}`, 'Pérdidas en tubería']],
ejemplo: { t: '¿Qué manguera necesita el sistema de refrigeración?', d: { Q: 6, D: 6, L: 4, D2: 8 }, c: ({ Q, D, L, D2 }) => { const q = (d) => { const v = Q / 60000 / ((Math.PI * (d / 1000) ** 2) / 4), Re = (1000 * v * d) / 1000 / 0.001, f = 0.3164 / Re ** 0.25; return { v, Re, f, p: ((f * L) / (d / 1000)) * 500 * v * v }; }, a = q(D), b = q(D2); return { v: a.v, Re: a.Re, f: a.f, p: a.p / 1000, v2: b.v, p2: b.p / 1000, k: a.p / b.p, W: (a.p * Q) / 60000 / 0.3 }; }, x: R`
**Datos.** Agua ($\rho=1000$ kg/m³, $\mu=0{,}001$ Pa·s) a {{Q}} L/min por {{L}} m de manguera lisa de {{D}} mm.
**Incógnita.** La caída de presión.

**Velocidad.** $v=\dfrac{Q}{\pi D^2/4}={{v:2}}$ m/s.
**Régimen.** $Re=\dfrac{\rho vD}{\mu}={{Re:0}}$: turbulento.
**Fricción.** Para tubo liso, Blasius: $f=0{,}316/Re^{0{,}25}={{f:4}}$.
$$ \Delta p={{f:4}}\cdot\frac{ {{L}} }{0{,}00{{D}} }\cdot\frac{1000\cdot{{v:2}}^2}{2}={{p:1}}\ \text{kPa} $$
**Interpretación.** Una bomba pequeña con 30 % de eficiencia gastaría {{W:1}} W solo en eso. Con manguera de {{D2}} mm la caída baja a {{p2:1}} kPa, {{k:1}} veces menos, por unos centavos. Falta sumar codos y racores, que en tramos cortos pueden perder tanto como el tubo.` },
lab: ['tuberia', { f: 'agua', D: 40, d: 22, Q: 60, L: 10 }, ['En la garganta sube la velocidad y baja la presión. Compáralo con lo que predice Bernoulli.', 'Cambia a aceite con el mismo caudal: mira el número de Reynolds y qué pasa con las pérdidas.', 'Reduce la garganta hasta que la presión se acerque a cero absoluto. En agua real ahí aparece la cavitación.']],
ej: [
{ n: 1, g: (r) => ({ D: r.e(10, 40, 2), Q: r.e(5, 80, 5), h: r.e(1, 30) }), x: 'Por un tubo de {{D}} mm circulan {{Q}} L/min de agua. ¿A qué velocidad? ¿Qué presión manométrica hay {{h}} m por debajo de la superficie de un tanque?', p: [['v', '$v$', 'm/s'], ['p', '$p$', 'bar']], s: ({ D, Q, h }) => ({ v: Q / 60000 / ((Math.PI * (D / 1000) ** 2) / 4), p: (1000 * 9.81 * h) / 1e5 }), h: ['1 L/min = 1/60 000 m³/s.', 'Cada 10 m de agua son casi 1 bar.'], y: R`$v=\frac{4Q}{\pi D^2}={{v:3}}$ m/s. $p=\rho gh={{p:3}}$ bar.`, m: [[(d, s) => ({ v: s.v / 4 }), 'Usaste el diámetro como radio en el área.']] },
{ n: 2, g: (r) => ({ a: r.e(20, 50, 5), k: r.e(1.5, 3, 0.25), Q: r.e(10, 60, 5) }), x: d => `Un caudalímetro Venturi pasa de ${d.a} mm a ${f(d.a / d.k, 2)} mm con ${d.Q} L/min de agua. ¿Qué diferencia de presión marca, sin pérdidas?`, p: [['p', '$\\Delta p$', 'kPa']], s: ({ a, k, Q }) => { const v = Q / 60000 / ((Math.PI * (a / 1000) ** 2) / 4); return { p: 0.5 * v * v * (k ** 4 - 1), v, w: v * k * k }; }, h: ['Halla las dos velocidades con continuidad.', '$\\Delta p=\\frac12\\rho(v_2^2-v_1^2)$.'], y: R`$v_1={{v:3}}$ m/s y $v_2={{w:3}}$ m/s. $\Delta p=\frac12\cdot1000(v_2^2-v_1^2)={{p:3}}$ kPa.`, m: [[(d, s) => ({ p: 0.5 * (s.w - s.v) ** 2 }), 'Se restan los cuadrados de las velocidades, no se eleva la resta.']] },
{ n: 3, g: (r) => ({ m: r.e(10, 40, 5), k: r.e(0.95, 1.05, 0.02), A: r.e(0.05, 0.2, 0.05), Cd: r.e(0.6, 1.2, 0.1), v: r.e(0.5, 2, 0.25) }), x: d => `Un submarino de ${d.m} kg tiene un volumen de ${f((d.m / 1.025) * d.k, 2)} L (agua de mar: 1025 kg/m³). Avanza a ${f(d.v)} m/s con $C_D=${f(d.Cd)}$ y área frontal de ${f(d.A)} m². Halla su flotación neta (positiva hacia arriba) y la potencia que gasta en vencer el arrastre.`, p: [['b', 'Flotación neta', 'N', 0.04], ['P', 'Potencia', 'W']], piso: { b: 0.4 }, s: ({ m, k, A, Cd, v }) => ({ b: m * 9.81 * (k - 1), P: 0.5 * 1025 * Cd * A * v ** 3, F: 0.5 * 1025 * Cd * A * v * v }), h: ['Flotación menos peso.', 'Potencia = fuerza por velocidad: crece con $v^3$.'], y: R`Flotación neta: $\rho gV-mg={{b:1}}$ N. Arrastre: $\frac12\rho C_DAv^2={{F:1}}$ N; por la velocidad, {{P:1}} W.`, m: [[(d, s) => ({ P: s.F }), 'Esa es la fuerza. Falta multiplicar por la velocidad.']] },
],
falla: { t: 'una ventosa que debía levantar 40 kg', x: 'Un equipo usa una ventosa de 50 mm con una bomba "de −3 bar" y calcula 589 N de fuerza. En la prueba levanta poco más de 15 kg y se suelta.', q: '¿Qué está mal en el cálculo?', l: ['El área de la ventosa', 'No existe un vacío de −3 bar: como máximo se puede quitar la atmósfera, 1 bar, unos 199 N', 'El peso de la ventosa', 'La goma es demasiado blanda'], ok: 1, si: 'La fuerza la hace la atmósfera. Con un vacío real de −0,8 bar quedan 157 N, unos 16 kg, y se diseña con un factor de 2 a 4.', no: ['$\\pi\\cdot50^2/4=1963$ mm² es correcto.', '', 'Es insignificante frente a esa diferencia.', 'Afecta el sello, pero el error principal es de física.'] },
preg: [
{ q: 'Un tubo se estrecha a la mitad de su diámetro. ¿Por cuánto se multiplica la velocidad?', o: ['2', '4', '8', '16'], ok: 1, si: 'El área baja a la cuarta parte.', no: 'Lo que se conserva es área por velocidad, y el área va con el cuadrado del diámetro.' },
{ q: '¿Qué indica un Reynolds de 200?', o: ['Flujo turbulento', 'Flujo laminar, dominado por la viscosidad', 'Que falta un dato', 'Que el fluido es un gas'], ok: 1, si: 'Miel, aceite espeso o canales diminutos.', no: 'Reynolds compara inercia con viscosidad. Un número bajo significa que gana la viscosidad.' },
{ q: 'En una prensa hidráulica el pistón grande empuja 10 veces más. ¿Qué se paga?', o: ['Nada', 'Se mueve 10 veces menos', 'Se pierde el 90 % de la energía', 'La presión baja 10 veces'], ok: 1, si: 'El volumen que sale de un lado entra en el otro: más área, menos carrera. El trabajo es el mismo.', no: 'La presión es igual en los dos lados. Lo que cambia es la relación fuerza–recorrido.' },
],
explica: { q: 'Explica por qué el agua sale más rápido al tapar parte de la manguera y por qué un tubo un poco más ancho ahorra tanta energía.', claves: ['La misma cantidad de agua debe pasar por menos espacio, así que va más rápido.', 'Esa velocidad la paga la presión.', 'La pérdida por roce crece con el cuadrado de la velocidad.', 'Con un tubo más ancho el agua va mucho más lento y casi no pierde presión.'] },
uso: R`
- **Neumática e hidráulica:** fuerza = presión × área; velocidad = caudal ÷ área.
- **Ventosas:** nunca más de 1 bar de diferencia.
- **Submarinos:** flotación casi neutra y centro de masa bajo.
- **Drones:** la potencia de avance crece con el cubo de la velocidad.`,
ref: [['white', 'Estática de fluidos, Bernoulli, Reynolds y pérdidas'], ['cengel', 'Ecuación de energía en flujo estable']],
};
