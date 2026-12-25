import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Dos niños en columpios al mismo ritmo, pero uno arranca un poco después. Los dos hacen el mismo movimiento con un **desfase**. En corriente alterna, voltaje y corriente son esos dos columpios, y los capacitores e inductores son quienes los desfasan.

Sumar ondas desfasadas con trigonometría es un tormento. Con flechas que giran, los **fasores**, se vuelve geometría.`,
teoria: R`
## Valor eficaz
$$ v(t)=V_p\cos(\omega t+\phi),\qquad V_{ef}=\sqrt{\frac1T\int v^2dt}=\frac{V_p}{\sqrt2} $$ # Eficaz: el valor continuo que calentaría igual una resistencia.
La red de 120 V eficaces llega a 170 V de pico; la de 230 V, a 325 V. Los diodos y capacitores se eligen por el **pico**.

## Fasores
La onda es la sombra de una flecha que gira: $v(t)=\Re\{\mathbf Ve^{j\omega t}\}$. Como todas giran a la misma velocidad, basta comparar sus posiciones. Y derivar es multiplicar por $j\omega$, así que las ecuaciones diferenciales se vuelven álgebra.

## Impedancia
$$ \mathbf Z=\frac{\mathbf V}{\mathbf I}=R+jX,\qquad Z_R=R,\quad Z_L=j\omega L,\quad Z_C=\frac1{j\omega C} $$ # Es la ley de Ohm con números complejos. Todo Kirchhoff sigue valiendo.
|Inductor|la corriente se **atrasa** 90°; bloquea lo rápido|
|Capacitor|la corriente se **adelanta** 90°; bloquea lo lento|
Módulo $|Z|=\sqrt{R^2+X^2}$ y ángulo $\varphi=\arctan(X/R)$. Los voltajes de los elementos en serie se suman **como vectores**: 30 V en R y 40 V en L son 50 V en total, no 70.

## Potencia
$$ P=V_{ef}I_{ef}\cos\varphi\ [\text{W}],\quad Q=V_{ef}I_{ef}\sin\varphi\ [\text{VAr}],\quad S=V_{ef}I_{ef}\ [\text{VA}] $$ # S² = P² + Q². El factor de potencia es cos φ = P/S.
La **activa** hace trabajo. La **reactiva** va y vuelve entre la fuente y los campos: no gasta por sí misma, pero la corriente extra calienta cables y transformadores. Un motor tiene $\cos\varphi\approx0{,}8$; se corrige con capacitores en paralelo:
$$ C=\frac{P(\tan\varphi_1-\tan\varphi_2)}{\omega V^2} $$ # El capacitor entrega localmente la reactiva que pide el motor.
!ojo Una fuente conmutada barata no desfasa: **deforma**. Toma la corriente en picos, con armónicos que un capacitor no corrige y que hacen que un multímetro sin "true RMS" mienta.

## Trifásica
Tres voltajes desfasados 120°. Entre dos fases, $V_L=\sqrt3\,V_f$: 230 V de fase dan 400 V entre líneas.
$$ P=\sqrt3\,V_LI_L\cos\varphi $$ # Total de las tres fases, en estrella o en triángulo.
Dos ventajas enormes: la potencia total es **constante** en el tiempo, sin pulsos, y crea por sí sola un campo que gira, que es la base de los motores de inducción.

## Medir impedancia
Se inyecta una senoidal y se miden amplitud y desfase. Barriendo la frecuencia se identifica un componente, el estado de una batería o un tejido vivo.`,
form: [[R`V_{ef}=V_p/\sqrt2`, 'Valor eficaz'], [R`Z_L=j\omega L,\ Z_C=1/j\omega C`, 'Impedancias'], [R`P=VI\cos\varphi`, 'Potencia activa'], [R`P=\sqrt3V_LI_L\cos\varphi`, 'Trifásica']],
ejemplo: { t: 'Un motor monofásico y su factura de corriente', d: { V: 230, f: 50, R: 18, L: 48, o: 0.95 }, c: ({ V, f, R, L, o }) => { const w = 2 * Math.PI * f, X = (w * L) / 1000, Z = Math.hypot(R, X), a = Math.atan2(X, R), I = V / Z, P = V * I * Math.cos(a), Q = V * I * Math.sin(a), a2 = Math.acos(o), C = (P * (Math.tan(a) - Math.tan(a2))) / (w * V * V); return { X, Z, a: a * 57.29578, I, P, Q, S: V * I, fp: Math.cos(a), Q2: P * Math.tan(a2), C: C * 1e6, I2: P / (V * o), r: 100 * (1 - (P / (V * o * I)) ** 2), VR: I * R, VX: I * X }; }, x: R`
**Datos.** Motor equivalente a {{R}} Ω en serie con {{L}} mH, en {{V}} V y {{f}} Hz.
**Incógnitas.** Corriente, potencias y el capacitor para llegar a $\cos\varphi={{o}}$.

**Impedancia.** $X_L=\omega L={{X:1}}$ Ω. $|Z|=\sqrt{R^2+X^2}={{Z:1}}$ Ω, $\varphi={{a:1}}$°.
**Corriente.** $I=V/|Z|={{I:2}}$ A.
**Voltajes internos.** {{VR:0}} V en R y {{VX:0}} V en L. Sumados como vectores dan {{V}} V.
**Potencias.** $P={{P:0}}$ W, $Q={{Q:0}}$ VAr, $S={{S:0}}$ VA. $\cos\varphi={{fp:2}}$.
**Corrección.** El capacitor aporta $Q-Q'={{Q:0}}-{{Q2:0}}$ VAr:
$$ C=\frac{P(\tan\varphi_1-\tan\varphi_2)}{\omega V^2}={{C:1}}\ \text{µF} $$
**Resultado.** La línea baja a {{I2:2}} A y sus pérdidas, un {{r:0}} %.
**Interpretación.** El motor sigue tomando sus {{I:2}} A: lo que mejora es el cable hasta él. Por eso el capacitor se pone junto al motor. Debe ser de película, clase para alterna: un electrolítico explota.` },
lab: ['rlc', { t: 'rl', o: 'sen', V: 10, R: 100, L: 30, C: 1, f: 500 }, ['Mide el desfase entre voltaje y corriente y compáralo con arctan(ωL/R).', 'Sube la frecuencia: ¿qué hace la corriente?', 'Cambia a RC y observa que el desfase cambia de signo.']],
ej: [
{ n: 1, g: (r) => ({ f: r.e(100, 5000, 100), L: r.e(1, 50), C: r.de([0.1, 0.22, 0.47, 1, 2.2]) }), x: d => `A ${d.f} Hz, ¿qué reactancia tienen una bobina de ${d.L} mH y un capacitor de ${f(d.C)} µF?`, p: [['a', '$X_L$', 'Ω'], ['b', '$X_C$', 'Ω']], s: ({ f, L, C }) => ({ a: (2 * Math.PI * f * L) / 1000, b: 1e6 / (2 * Math.PI * f * C) }), h: ['$X_L=2\\pi fL$ y $X_C=1/(2\\pi fC)$.'], y: R`$X_L={{a:2}}$ Ω y $X_C={{b:1}}$ Ω.`, m: [[({ f, L }) => ({ a: (f * L) / 1000 }), 'Falta el 2π.']] },
{ n: 2, g: (r) => ({ R: r.e(50, 500, 50), C: r.de([0.47, 1, 2.2, 4.7]), f: r.e(100, 1000, 100), V: r.e(5, 24) }), x: d => `Un RC serie de ${d.R} Ω y ${f(d.C)} µF recibe ${d.V} V eficaces a ${d.f} Hz. Halla |Z|, la corriente eficaz y el voltaje eficaz en el capacitor.`, p: [['Z', '$|Z|$', 'Ω'], ['I', '$I$', 'mA'], ['v', '$V_C$', 'V']], s: ({ R, C, f, V }) => { const X = 1e6 / (2 * Math.PI * f * C), Z = Math.hypot(R, X); return { Z, I: (V / Z) * 1000, v: (V * X) / Z, X }; }, h: ['$|Z|=\\sqrt{R^2+X_C^2}$.'], y: R`$X_C={{X:1}}$ Ω, $|Z|={{Z:1}}$ Ω, $I={{I:2}}$ mA, $V_C=IX_C={{v:2}}$ V.`, m: [[(d, s) => ({ Z: d.R + s.X }), 'Están a 90°: se suman como los catetos de un triángulo.']] },
{ n: 3, g: (r) => ({ P: r.e(1, 15), V: r.de([230, 400, 480]), c: r.e(0.7, 0.9, 0.05), n: r.e(80, 92, 2) }), x: d => `Un motor trifásico entrega ${d.P} kW en el eje con ${d.n} % de eficiencia y $\\cos\\varphi=${f(d.c)}$, a ${d.V} V entre líneas. ¿Qué corriente de línea toma? ¿Cuánta potencia reactiva?`, p: [['I', '$I_L$', 'A'], ['Q', '$Q$', 'kVAr']], s: ({ P, V, c, n }) => { const p = P / (n / 100); return { I: (p * 1000) / (Math.sqrt(3) * V * c), Q: p * Math.tan(Math.acos(c)), p }; }, h: ['Primero la potencia eléctrica: $P/\\eta$.', '$Q=P\\tan\\varphi$.'], y: R`Toma {{p:2}} kW. $I=\frac{P}{\sqrt3V_L\cos\varphi}={{I:2}}$ A y $Q={{Q:2}}$ kVAr.`, m: [[({ P, V, c, n }) => ({ I: (P * 1000) / (n / 100) / (V * c) }), 'En trifásica va √3 en el denominador.'], [({ P, V, c }) => ({ I: (P * 1000) / (Math.sqrt(3) * V * c) }), 'Falta la eficiencia: la potencia de placa es la mecánica.']] },
],
falla: { t: 'capacitores que revientan en la alimentación', x: 'Se rectifica la red de 120 V con un puente y se filtra con un capacitor de 150 V. "Sobra margen", dicen. A los pocos minutos el capacitor revienta.', q: '¿Qué ignoraron?', l: ['Que 120 V es eficaz: el pico es 170 V', 'Que el capacitor es pequeño', 'Que falta una resistencia', 'Que la red es de 60 Hz'], ok: 0, si: 'El capacitor se carga al pico. Para 120 V se usan de 200 V; para 230 V, de 400 V.', no: ['', 'La capacidad cambia el rizado, no el voltaje máximo.', 'No reduciría el voltaje final.', 'La frecuencia no cambia el pico.'] },
preg: [
{ q: 'En una bobina ideal conectada a la red, la potencia media es…', o: ['$V^2/X$', 'cero', 'infinita', '$VI$'], ok: 1, si: 'Un cuarto de ciclo guarda energía y el siguiente la devuelve.', no: '$\\cos90°=0$.' },
{ q: '¿Por qué los motores industriales son trifásicos?', o: ['Porque giran más rápido', 'Porque su campo gira solo y la potencia es constante', 'Porque usan menos voltaje', 'Porque no se calientan'], ok: 1, si: 'Uno monofásico necesita un truco para arrancar y vibra al doble de la frecuencia de red.', no: 'Suma tres senoidales al cuadrado desfasadas 120°.' },
{ q: 'Miden 30 V en R y 40 V en C, en serie. La fuente es de…', o: ['70 V', '10 V', '50 V', '35 V'], ok: 2, si: 'Triángulo 3-4-5.', no: 'Están desfasados 90°.' },
],
explica: { q: 'Explica qué es la potencia reactiva con el ejemplo de alguien que empuja un columpio.', claves: ['Parte de la energía va y vuelve sin gastarse.', 'Esa energía la guardan bobinas y capacitores un instante y la devuelven.', 'No hace trabajo útil, pero la corriente que la lleva sí calienta los cables.', 'Se puede suministrar cerca del motor con un capacitor para que no viaje.'] },
uso: R`
- **Motores e industria:** corrección de factor de potencia.
- **Fuentes:** el pico decide los componentes.
- **Sensores inductivos y capacitivos:** se leen por su impedancia.
- **Variadores:** crean trifásica de frecuencia variable.`,
ref: [['sadiku', 'Fasores, potencia en alterna y circuitos trifásicos'], ['hughes', 'Alimentación trifásica de motores']],
};
