import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Cierra los ojos en un ascensor: sabes si arranca o frena, y si giras la cabeza, también. Tu oído interno tiene piedritas que se hunden (acelerómetro) y canales con líquido (giroscopio).

Una IMU es un oído interno de silicio de 3 mm. Y como a ti, después de dar vueltas un rato **se marea**: hay que ayudarla.`,
teoria: R`
## Acelerómetro: una masa en resortes
$$ x=\frac{m}{k}\,a=\frac{a}{\omega_n^2} $$ # Más rígido: más ancho de banda y menos sensibilidad.
Lo que mide es la **fuerza específica**: $f=a-g$. Quieto sobre la mesa marca **+1 g hacia arriba**; en caída libre, cero.
En reposo da la inclinación:
$$ \text{alabeo}=\operatorname{atan2}(a_y,a_z),\qquad\text{cabeceo}=\operatorname{atan2}\left(-a_x,\sqrt{a_y^2+a_z^2}\right) $$ # Solo si la única aceleración es la gravedad. No dice nada del rumbo.

## Giroscopio: Coriolis
Una masa vibra a decenas de kHz; al girar aparece una fuerza lateral
$$ F_c=-2m\,\boldsymbol\omega\times\mathbf v $$ # Nanómetros de desplazamiento, medidos con capacitores.
Entrega **velocidad angular**. El ángulo se obtiene integrando, y con él se integra también el error.

## El presupuesto de error
| Error | Efecto tras integrar | Típico MEMS |
|-|-|-|
| Sesgo $b$ | ángulo $b\,t$ | 0,1–5 °/s al encender |
| Ruido $N$ (ARW) | $N\sqrt t$ | 0,1–0,5 °/√h |
| Escala | proporcional al giro | 0,5–3 % |
| Desalineación | mezcla los ejes | 1–2 % |
| Temperatura | mueve el sesgo | 0,01–0,05 °/s/°C |
Para posición es peor: un error de inclinación $\theta$ mete $g\sin\theta$ como aceleración falsa:
$$ e_x=\tfrac12 g\,\theta\,t^2 $$ # Con 0,1° de error, 0,86 m a los 10 s. Por eso no se navega solo con una IMU barata.

## Calibrar
1. **Giro:** promedio de 2–5 s en reposo al encender = sesgo.
2. **Acelerómetro:** seis posiciones (±x, ±y, ±z). Offset $=(a_++a_-)/2$, escala $=(a_+-a_-)/2g$.
3. **Magnetómetro:** girar en todas direcciones; el elipsoide se vuelve esfera centrada (hierro duro y blando).

## Combinarlos: filtro complementario
Acelerómetro: bueno a la larga, nervioso. Giro: bueno en lo rápido, deriva.
$$ \theta_k=\alpha(\theta_{k-1}+\omega\,\Delta t)+(1-\alpha)\,\theta_{acc},\qquad\alpha=\frac{\tau}{\tau+\Delta t} $$ # Pasa-altos al giro y pasa-bajos al acelerómetro; suman 1. τ entre 0,5 y 2 s.
Con sesgo $b$ sin corregir queda un error permanente $b\,\tau$. Los filtros de Mahony, Madgwick y Kalman estiman también el sesgo: [Filtro de Kalman](#/leccion/est-kalman).

## Vibración
Un dron vibra a 100–400 Hz con varios g. Si se muestrea sin filtrar, aparece como **alias** lento, parecido a una inclinación. Montaje blando, filtro interno de la IMU y muestreo a 1 kHz o más.

## Nombres
6 ejes: acelerómetro + giro. 9 ejes: + magnetómetro. **AHRS:** además calcula la orientación.`,
form: [[R`f=a-g`, 'Fuerza específica'], [R`e_\theta=b\,t+N\sqrt t`, 'Deriva del giro'], [R`e_x=\tfrac12g\theta t^2`, 'Error de posición por inclinación'], [R`\alpha=\tau/(\tau+\Delta t)`, 'Filtro complementario']],
ejemplo: { t: 'Cuánto dura la verdad de una IMU barata', d: { b: 0.05, N: 0.3, S: 1, tau: 1, dt: 2 }, c: ({ b, N, S, tau, dt }) => { const e = (t) => b * t + (N / 60) * Math.sqrt(t), x = (t) => (9.81 * ((b * Math.PI) / 180) * t ** 3) / 6; return { m1: e(60), n1: (N / 60) * Math.sqrt(60), b1: b * 60, x10: x(10), x60: x(60), al: tau / (tau + dt / 1000), er: b * tau, s: (S / 100) * 360 }; }, x: R`
**Datos.** Tras calibrar, un giro conserva {{b}} °/s de sesgo y ruido de {{N}} °/√h. Muestreo cada {{dt}} ms.
**Ángulo en 60 s.** Por sesgo: {{b1:1}}°. Por ruido: $0{,}3/60\times\sqrt{60}={{n1:2}}$°. Manda el sesgo.
**Posición.** El error de inclinación crece con $t$, la aceleración falsa también, y al integrar dos veces:
$$ e_x=\frac{g\,b\,t^3}{6} $$
A los 10 s: {{x10:2}} m. A los 60 s: **{{x60:0}} m**.
**Con filtro complementario** (τ = {{tau}} s): $\alpha=\dfrac{1}{1+0{,}002}={{al:4}}$. El error de inclinación queda acotado en $b\tau={{er:2}}$° **para siempre**.
**¿Y el rumbo?** El acelerómetro no ayuda: la gravedad es igual si miras al norte o al sur. Hace falta magnetómetro, cámara o GPS.
**Escala.** Con 1 % de error, una vuelta completa se mide con {{s:1}}° de fallo aunque el sesgo sea cero.
**Interpretación.** La IMU es insustituible durante **un segundo** e inútil durante un minuto. Toda la fusión de sensores nace de esa frase.` },
lab: ['imu', { m: 'osc', A: 25, f: 0.3, sesgo: 1.5, rg: 0.5, ra: 0.6, tau: 0.6 }, ['Compara las tres curvas: giro solo, acelerómetro solo y combinado.', 'Elige "vibración" y busca la constante de tiempo que mejor se defiende.', 'En reposo, sube el sesgo y comprueba que el error final es sesgo × τ.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(-60, 60, 5), b: r.e(-40, 40, 5) }), x: d => { const A = (d.a * Math.PI) / 180, B = (d.b * Math.PI) / 180; return `Quieta, una IMU marca $a_x=${f(-Math.sin(B), 3)}$, $a_y=${f(Math.sin(A) * Math.cos(B), 3)}$ y $a_z=${f(Math.cos(A) * Math.cos(B), 3)}$ g. ¿Qué alabeo y qué cabeceo tiene?`; }, p: [['a', 'Alabeo', '°'], ['b', 'Cabeceo', '°']], piso: { a: 0.4, b: 0.4 }, s: ({ a, b }) => ({ a, b }), h: ['$\\operatorname{atan2}(a_y,a_z)$.', '$\\operatorname{atan2}(-a_x,\\sqrt{a_y^2+a_z^2})$.'], y: R`{{a:1}}° y {{b:1}}°.`, m: [[({ a, b }) => ({ b: -b }), 'Revisa el signo de $a_x$.']] },
{ n: 2, g: (r) => ({ b: r.e(1, 20) / 100, t: r.e(10, 120, 10), N: r.e(1, 10) / 10 }), x: d => `Un giroscopio tiene sesgo residual de ${f(d.b)} °/s y ruido de ${f(d.N, 1)} °/√h. ¿Qué error de ángulo aporta cada uno tras ${d.t} s?`, p: [['s', 'Sesgo', '°'], ['n', 'Ruido', '°']], s: ({ b, t, N }) => ({ s: b * t, n: N * Math.sqrt(t / 3600) }), h: ['$b\\,t$.', '$N\\sqrt t$ con t en **horas**.'], y: R`{{s:2}}° y {{n:3}}°.`, m: [[({ N, t }) => ({ n: N * Math.sqrt(t) }), 'El ruido viene por raíz de hora: convierte el tiempo.']] },
{ n: 3, g: (r) => ({ d: r.de([1, 2, 5, 10]), T: r.e(2, 20) / 10, b: r.e(1, 20) / 10 }), x: d => `Un filtro complementario usa τ = ${f(d.T, 1)} s con muestras cada ${d.d} ms. ¿Cuánto vale α? Si el giro tiene ${f(d.b, 1)} °/s de sesgo sin corregir, ¿qué error permanente queda? ¿Cuánto sería en 60 s sin filtro?`, p: [['a', 'α', '', 0.0008], ['e', 'Error', '°'], ['z', 'Sin filtro', '°']], s: ({ d, T, b }) => ({ a: T / (T + d / 1000), e: b * T, z: 60 * b }), h: ['$\\alpha=\\tau/(\\tau+\\Delta t)$.', '$e=b\\tau$.'], y: R`α = {{a:4}}; {{e:2}}° contra {{z:0}}°. Bajar τ reduce el error, pero deja pasar más aceleraciones.`, m: [[({ d, T }) => ({ a: d / 1000 / (T + d / 1000) }), 'Ese es 1 − α, el peso del acelerómetro.']] },
],
falla: { t: 'un robot que se inclina al acelerar', x: 'Un robot de dos ruedas usa solo el acelerómetro para saber su inclinación. Quieto se equilibra bien; al arrancar fuerte se cae siempre hacia el mismo lado.', q: '¿Por qué?', l: ['El motor es débil', 'Al acelerar, el acelerómetro suma la aceleración a la gravedad y ve una inclinación que no existe', 'El sensor está al revés', 'La batería baja'], ok: 1, si: 'Con 2 m/s² ve $\\arctan(2/9{,}8)=11{,}5$° falsos. El giro no se engaña: por eso se combinan.', no: ['Falla siempre hacia el mismo lado y solo al acelerar.', '', 'Quieto funciona.', 'Tampoco se equilibraría quieto.'] },
preg: [
{ q: 'En caída libre un acelerómetro marca…', o: ['1 g', '0', '2 g', '−1 g'], ok: 1, si: 'Mide la fuerza que lo sostiene, y nadie lo sostiene.', no: '¿Qué siente tu cuerpo en una caída?' },
{ q: 'Integrar un giroscopio con sesgo constante produce un error que…', o: ['es constante', 'crece en línea recta', 'desaparece', 'oscila'], ok: 1, si: 'Grados por segundo, por segundos.', no: 'Integra una constante.' },
{ q: '¿Qué ángulo NO puede dar el acelerómetro?', o: ['Alabeo', 'Cabeceo', 'Rumbo', 'Ninguno'], ok: 2, si: 'Girar sobre la vertical no cambia la gravedad.', no: '¿Respecto a qué se orienta?' },
],
explica: { q: 'Explica por qué hacen falta dos sensores para saber si algo está inclinado, usando tu propio oído.', claves: ['Uno siente hacia dónde es abajo, pero se confunde cuando te aceleran.', 'Otro siente los giros, pero acumula error.', 'A corto plazo se cree al que siente giros.', 'A largo plazo se corrige con el que siente la gravedad.'] },
uso: R`
- **Drones y robots equilibristas.**
- **Teléfonos y relojes:** pasos, orientación.
- **Mantenimiento predictivo:** vibración de rodamientos.
- **Navegación** entre dos lecturas de GPS o cámara.`,
ref: [['fraden', 'Acelerómetros y giroscopios'], ['thrun', 'Modelos de movimiento con sensores inerciales'], ['beard', 'Sensores de aeronaves pequeñas']],
};
