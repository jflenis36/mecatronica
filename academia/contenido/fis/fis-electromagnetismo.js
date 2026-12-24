const R = String.raw;
export default {
idea: R`
Si una corriente crea magnetismo, ¿puede el magnetismo crear corriente? Un imán quieto dentro de una bobina no hace nada. Pero **muévelo** y aparece un voltaje. Lo que importa no es el campo, sino que cambie.

De ahí salen el generador, el transformador, la carga inalámbrica, el freno regenerativo y el chispazo que quema transistores cuando apagas un relé.`,
teoria: R`
## Ley de Faraday y ley de Lenz
$$ \mathcal E=-N\frac{d\Phi}{dt},\qquad\Phi=\int\mathbf B\cdot d\mathbf A $$ # Voltaje = vueltas × rapidez con que cambia el flujo.
El signo es la ley de **Lenz**: la corriente inducida se opone al cambio que la creó. Si no lo hiciera, un empujoncito se amplificaría solo y habría energía gratis.
El flujo cambia si cambia $B$, si cambia el área o si gira la espira. En una espira que gira:
$$ e(t)=NBA\,\omega\sin\omega t $$ # Φ = BA cos ωt; se deriva. La amplitud es proporcional a la velocidad.

## La misma máquina en dos sentidos
Un conductor de largo $L$ que cruza un campo a velocidad $v$ genera $e=BLv$; con corriente recibe $F=BIL$. Multiplica: $eI=Fv$. **Potencia eléctrica = potencia mecánica.** Por eso en un motor la constante de par y la de voltaje son la misma: $K_t=K_e$ (en N·m/A y V·s/rad).
Un motor girando genera un voltaje que se opone al de la fuente. Trabado no hay oposición, y la corriente se dispara.

## Autoinducción
Una bobina se induce voltaje a sí misma cuando su corriente cambia:
$$ v=L\frac{di}{dt},\qquad L=\frac{N\Phi}{I}=\frac{\mu N^2A}{l},\qquad U=\tfrac12LI^2 $$ # L en henrios. La inductancia crece con el cuadrado de las vueltas.
La corriente de una bobina **no puede saltar**. Si abres un interruptor de golpe, $di/dt$ es enorme y el voltaje sube lo necesario para que la corriente siga: salta una chispa. Un **diodo volante** le ofrece un camino.

## Transformador
Dos bobinas con el mismo flujo: el voltaje por vuelta es igual en ambas.
$$ \frac{V_1}{V_2}=\frac{N_1}{N_2},\qquad\frac{I_1}{I_2}=\frac{N_2}{N_1},\qquad Z_1=\left(\frac{N_1}{N_2}\right)^2Z_2 $$ # Ideal, y solo con corriente alterna. Con continua no hay cambio y es un corto.
Es el equivalente eléctrico de una caja de engranajes: cambia voltaje por corriente a potencia constante.

## Corrientes parásitas
Un campo que cambia dentro de un metal macizo induce remolinos de corriente que calientan y frenan. Por eso los núcleos se hacen con **láminas** aisladas; las pérdidas van con el cuadrado del espesor. Aprovechadas, dan frenos sin contacto, cocinas de inducción y detectores de metal.

## Maxwell: la imagen completa
|$\nabla\cdot\mathbf E=\rho/\varepsilon_0$|las cargas crean campo eléctrico|
|$\nabla\cdot\mathbf B=0$|no hay polos magnéticos sueltos|
|$\nabla\times\mathbf E=-\partial\mathbf B/\partial t$|un $B$ que cambia crea $E$|
|$\nabla\times\mathbf B=\mu_0\mathbf J+\mu_0\varepsilon_0\,\partial\mathbf E/\partial t$|una corriente, o un $E$ que cambia, crea $B$|
Las dos últimas se alimentan mutuamente en el vacío: una onda que viaja a $c=1/\sqrt{\mu_0\varepsilon_0}$. Todo cable con corriente que cambia rápido es, en parte, una antena.`,
form: [[R`\mathcal E=-N\,d\Phi/dt`, 'Faraday y Lenz'], [R`e_{max}=NBA\omega`, 'Generador'], [R`v=L\,di/dt`, 'Inductancia'], [R`V_1/V_2=N_1/N_2`, 'Transformador']],
ejemplo: { t: 'El pico que quema el transistor de un relé', d: { V: 12, R: 80, L: 120, t: 5, Co: 100 }, c: ({ V, R, L, t, Co }) => { const I = V / R; return { I: I * 1000, v: (L * 1e-3 * I) / (t * 1e-6) / 1000, U: 0.5 * L * 1e-3 * I * I * 1000, vc: I * Math.sqrt((L * 1e-3) / (Co * 1e-12)), tau: ((L * 1e-3) / R) * 1000, off: (3 * L) / R }; }, x: R`
**Datos.** Relé de {{V}} V, {{R}} Ω y {{L}} mH. El transistor lo apaga en {{t}} µs. La capacidad parásita es de {{Co}} pF.
**Incógnitas.** El voltaje que aparece y la forma de evitarlo.

**Corriente.** $I=V/R={{I:0}}$ mA. Energía guardada: $\frac12LI^2={{U:2}}$ mJ.
**Pico.** Si la corriente cayera a cero en {{t}} µs: $v=L\dfrac{\Delta i}{\Delta t}={{v:1}}$ kV.
**Límite físico.** La energía pasa a la capacidad parásita: $\frac12CV^2=\frac12LI^2$ da $V=I\sqrt{L/C}={{vc:0}}$ V. Un transistor de 40 V muere en el intento.
**Solución.** Un diodo en paralelo con la bobina, al revés de la alimentación. Al apagar, la corriente circula por él y el voltaje queda en $V+0{,}7$ V.
**Interpretación.** El precio es que ahora la corriente decae con $\tau=L/R={{tau:1}}$ ms, y el relé tarda unos {{off:1}} ms en soltar. Si eso importa, se pone un Zener en serie con el diodo: más voltaje permitido, apagado más rápido.` },
lab: ['generador', { B: 0.4, N: 100, A: 60, n: 600, R: 20 }, ['Mira el voltaje cuando la espira pasa por la vertical y por la horizontal. ¿Dónde el flujo es máximo? ¿Y el voltaje?', 'Duplica las rpm: cambian la amplitud y la frecuencia.', 'Baja la resistencia de carga. ¿Qué pasa con el par que hay que hacer para girarla? Eso es la ley de Lenz.']],
ej: [
{ n: 1, g: (r) => ({ N: r.e(50, 500, 50), A: r.e(5, 50, 5), B: r.e(0.1, 0.8, 0.1), t: r.e(5, 50, 5) }), x: 'Un imán sale de una bobina de {{N}} vueltas y {{A}} cm²: el campo pasa de {{B}} T a cero en {{t}} ms. ¿Qué voltaje medio aparece?', p: [['E', '$|\\mathcal E|$', 'V']], s: ({ N, A, B, t }) => ({ E: (N * A * 1e-4 * B) / (t / 1000) }), h: ['$\\Delta\\Phi=BA$ por vuelta.'], y: R`$\mathcal E=N\frac{BA}{\Delta t}={{E:3}}$ V.`, m: [[(d, s) => ({ E: s.E / d.N }), 'Cada vuelta aporta lo mismo: multiplica por N.']] },
{ n: 2, g: (r) => ({ V: r.de([120, 230]), W: r.de([12, 24, 48]), P: r.e(20, 200, 20), ef: r.e(85, 95, 5), N: r.e(400, 1200, 100) }), x: 'Un transformador de {{V}} a {{W}} V alimenta {{P}} W con {{ef}} % de eficiencia. Su primario tiene {{N}} vueltas. ¿Cuántas vueltas lleva el secundario y qué corriente toma de la red (carga resistiva)?', p: [['n', 'Vueltas', ''], ['I', 'Corriente', 'A']], s: ({ V, W, P, ef, N }) => ({ n: (N * W) / V, I: P / (ef / 100) / V }), h: ['El voltaje por vuelta es igual en los dos lados.', 'Potencia de entrada = salida / eficiencia.'], y: R`$N_2=N_1V_2/V_1={{n:1}}$ vueltas. $I_1=\frac{P/\eta}{V_1}={{I:3}}$ A.`, m: [[({ V, P }) => ({ I: P / V }), 'Falta incluir la eficiencia: toma más de lo que entrega.']] },
{ n: 3, g: (r) => ({ L: r.e(20, 100, 10), I: r.e(2, 10), V: r.de([12, 24, 48]), m: r.e(60, 150, 10), v: r.e(4, 10), n: r.e(40, 70, 10) }), x: 'a) Una bobina de {{L}} mH lleva {{I}} A y se descarga contra una fuente de {{V}} V a través de diodos. ¿Cuánto tarda en llegar a cero? b) Una bicicleta con su conductor suma {{m}} kg y frena desde {{v}} m/s regenerando con {{n}} % de eficiencia. ¿Cuánta energía vuelve a la batería?', p: [['t', 'Tiempo', 'ms'], ['E', 'Energía', 'J']], s: ({ L, I, V, m, v, n }) => ({ t: (L * I) / V, E: (0.5 * m * v * v * n) / 100, w: (0.5 * m * v * v * n) / 100 / 3600 }), h: ['$V=L\\,\\Delta i/\\Delta t$: la corriente baja en línea recta.', 'Energía cinética por eficiencia.'], y: R`$t=LI/V={{t:1}}$ ms. $E=\eta\frac12mv^2={{E:0}}$ J, apenas {{w:3}} Wh. Regenerar ayuda más en bajadas largas que en frenadas cortas.`, m: [[({ L, I, V }) => ({ t: (0.5 * L * I) / V }), 'La corriente cae linealmente: usa $\\Delta t=L\\,\\Delta i/V$, sin el ½ de la energía.']] },
],
falla: { t: 'un cargador inalámbrico que calienta una llave', x: 'Alguien deja una llave de acero entre su teléfono y la base de carga. A los pocos minutos la llave quema, aunque no está conectada a nada.', q: '¿De dónde sale el calor?', l: ['De la fricción con la base', 'De la batería del teléfono', 'De corrientes inducidas en el metal por el campo que cambia más de cien mil veces por segundo', 'De la luz infrarroja del cargador'], ok: 2, si: 'Son corrientes parásitas, y en acero se suma la histéresis. Los cargadores serios miden la potencia que se pierde y se apagan.', no: ['No hay movimiento.', 'El calor nace dentro de la llave.', '', 'No usa infrarrojo.'] },
preg: [
{ q: 'Un transformador se conecta a una batería. ¿Qué pasa?', o: ['Funciona normal', 'Da el doble de voltaje', 'Tras un instante, la salida es cero y el primario se calienta', 'Se comporta como un motor'], ok: 2, si: 'Sin cambio de flujo no hay voltaje inducido, y solo queda la resistencia del cable.', no: 'Faraday exige un flujo que cambie en el tiempo.' },
{ q: 'Dejas caer un imán por un tubo de cobre y baja lentamente. ¿Por qué?', o: ['El cobre es magnético', 'Las corrientes inducidas crean un campo que se opone al movimiento', 'Hay fricción con las paredes', 'El aire queda atrapado'], ok: 1, si: 'El cobre no atrae imanes, pero el movimiento induce remolinos de corriente. Lenz en acción.', no: 'Pasaría aunque el imán no toque el tubo. Con un tubo cortado a lo largo, el efecto casi desaparece.' },
{ q: 'Si $K_e$ de un motor es 0,05 V·s/rad, su $K_t$ es…', o: ['0,05 N·m/A', '20 N·m/A', '0,5 N·m/A', 'No se puede saber'], ok: 0, si: 'Son la misma constante; es conservación de la energía.', no: 'Iguala potencia eléctrica con mecánica: $eI=\\tau\\omega$.' },
],
explica: { q: 'Explica por qué un motor puede funcionar como generador y qué tiene que ver con frenar.', claves: ['Mover un cable dentro de un campo produce voltaje.', 'Si hay un circuito cerrado, circula corriente.', 'Esa corriente recibe una fuerza que se opone al movimiento.', 'La energía de frenado sale como electricidad y puede volver a la batería o quemarse en una resistencia.'] },
uso: R`
- **Diodos volantes:** obligatorios en relés, solenoides y motores.
- **Regeneración:** al frenar, el voltaje del bus sube; hace falta batería que lo reciba o resistencia de frenado.
- **Sensores inductivos:** detectan metal por corrientes parásitas.
- **EMC:** menos área de lazo y cambios de corriente más lentos significan menos ruido.`,
ref: [['serway', 'Ley de Faraday, inductancia y circuitos'], ['griffiths', 'Electrodinámica y ecuaciones de Maxwell']],
};
