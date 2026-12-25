import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
En un estadio, la gente hace "la ola". Nadie corre alrededor: cada persona solo se levanta y se sienta. Lo que viaja es **el gesto**, no la gente.

Una onda es eso: una perturbación que transporta energía e información sin llevarse la materia. El sonido, la luz, un golpe en una viga y la señal en un cable largo son la misma idea.`,
teoria: R`
## Anatomía de una onda
$$ y(x,t)=A\cos(kx-\omega t),\qquad v=\lambda f=\frac\omega k $$ # Un punto de fase constante cumple kx − ωt = cte, y avanza a ω/k.
|$\lambda$|longitud de onda: distancia entre crestas|m|
|$k=2\pi/\lambda$|número de onda|rad/m|
La **frecuencia** la pone la fuente; la **velocidad**, el medio. Al cambiar de medio cambia $\lambda$, no $f$.
| Medio | $v$ | De qué sale |
|-|-|-|
| Cuerda | $\sqrt{T/\mu}$ | tensión entre masa por metro |
| Sonido en aire | $331+0{,}6\,T_{^\circ C}$ m/s | $\sqrt{\gamma RT/M}$ |
| Barra de acero | $\sqrt{E/\rho}\approx5100$ m/s | rigidez entre densidad |
| Luz en vacío | $3{,}00\times10^8$ m/s | $1/\sqrt{\mu_0\varepsilon_0}$ |
Siempre la misma forma: raíz de (lo que regresa) entre (lo que se resiste).

## Superposición e interferencia
Dos ondas pequeñas se suman sin estorbarse. Si llegan en fase se refuerzan; con media longitud de diferencia, se cancelan. Dos frecuencias parecidas producen **batidos** a $|f_1-f_2|$, útiles para afinar o para medir velocidades con radar.

## Reflexión e impedancia
Cada medio tiene una impedancia $Z=\rho v$. En una frontera, la fracción de amplitud reflejada es
$$ R=\frac{Z_2-Z_1}{Z_2+Z_1} $$ # Se exige que la presión y la velocidad sean continuas en la frontera.
Aire contra piel: $R\approx-0{,}999$ y casi todo rebota. Por eso el ultrasonido médico necesita gel. En un cable rige la misma fórmula: una terminación distinta de su impedancia crea ecos que ensucian un bus digital.

## Ondas estacionarias
Una onda y su reflejo forman nodos quietos. En una cuerda fija en los extremos solo caben medias ondas enteras:
$$ f_n=\frac{n\,v}{2L},\qquad n=1,2,3\dots $$ # λ = 2L/n. Son los modos de vibración, vistos como ondas.

## Atenuación y decibelios
Al abrirse en una esfera, la intensidad cae con $1/r^2$; además, el medio absorbe, y absorbe más las frecuencias altas. La escala en decibelios comprime ese rango:
$$ L=10\log_{10}\frac{P_2}{P_1}=20\log_{10}\frac{A_2}{A_1} $$ # +3 dB duplica la potencia; +20 dB multiplica la amplitud por 10.

## Doppler
$$ f'=f\,\frac{v\pm v_o}{v\mp v_f} $$ # Si observador y fuente se acercan, llegan más crestas por segundo. Signos superiores: se acercan.
Un radar o un sensor de caudal mide velocidad con ese corrimiento. Al reflejarse en un objeto que se mueve a $u\ll v$, el efecto es doble: $\Delta f\approx2uf/v$.`,
form: [[R`v=\lambda f`, 'Velocidad de una onda'], [R`f_n=\frac{nv}{2L}`, 'Modos de una cuerda'], [R`R=\frac{Z_2-Z_1}{Z_2+Z_1}`, 'Reflexión'], [R`L=20\log_{10}(A_2/A_1)`, 'Decibelios (amplitud)']],
ejemplo: { t: 'Un sensor ultrasónico en un día caluroso', d: { t: 5.8, T: 35, T0: 20, f: 40 }, c: ({ t, T, T0, f }) => { const v = 331 + 0.6 * T, v0 = 331 + 0.6 * T0; return { v, v0, d: (v * t) / 2 / 10, d0: (v0 * t) / 2 / 10, e: ((v0 - v) * t) / 20, p: (100 * (v0 - v)) / v, l: v / f, mn: (v * 1) / 2 / 10 }; }, x: R`
**Datos.** Un sensor de {{f}} kHz recibe su eco a los {{t}} ms. El programa supone {{T0}} °C, pero hace {{T}} °C.
**Incógnitas.** La distancia real y el error por no medir la temperatura.

**Análisis.** El sonido va y vuelve: $d=\dfrac{v\,t}{2}$. La velocidad del sonido depende de la temperatura.
$$ v=331+0{,}6\times{{T}}={{v:0}}\ \text{m/s},\qquad d=\frac{ {{v:0}}\times{{t}}\times10^{-3} }{2}={{d:1}}\ \text{cm} $$
**Con {{T0}} °C** el programa usa {{v0:0}} m/s y da {{d0:1}} cm: {{e:1}} cm de error, un {{p:1}} %.
**Interpretación.** Es un error de **escala**: crece con la distancia. Se corrige con un termómetro de bajo costo. La longitud de onda es {{l:1}} mm, así que no puede distinguir detalles menores. Y si el transductor sigue vibrando 1 ms tras emitir, es ciego por debajo de unos {{mn:0}} cm.` },
lab: ['ondas', { m: 'est', n: 3, T: 16, mu: 250 }, ['En la cuerda fija cuenta los nodos del modo 3. ¿Cuántas medias ondas caben?', 'Cuadruplica la tensión: ¿por cuánto se multiplica la frecuencia?', 'Pasa a ondas viajeras con frecuencias casi iguales (2 y 2,5 Hz) en el mismo sentido y busca los batidos.']],
ej: [
{ n: 1, g: (r) => ({ f: r.de([25, 40, 58, 200]), T: r.e(5, 40, 5), d: r.e(20, 300, 10) }), x: 'Un ultrasonido de {{f}} kHz mide un objeto a {{d}} cm con aire a {{T}} °C. ¿Cuánto tarda el eco y cuánto mide la longitud de onda?', p: [['t', 'Tiempo', 'ms'], ['l', '$\\lambda$', 'mm']], s: ({ f, T, d }) => { const v = 331 + 0.6 * T; return { t: (2 * d * 10) / v, l: v / f, v }; }, h: ['$v=331+0{,}6T$.', 'El eco recorre dos veces la distancia.'], y: R`$v={{v:1}}$ m/s. $t=2d/v={{t:3}}$ ms y $\lambda=v/f={{l:2}}$ mm.`, m: [[(d, s) => ({ t: s.t / 2 }), 'Ese es solo el viaje de ida.']] },
{ n: 2, g: (r) => ({ L: r.e(0.3, 1.2, 0.1), mu: r.e(2, 20, 2), T: r.e(20, 150, 10), n: r.e(1, 4) }), x: 'Una correa tensada de {{L}} m entre poleas tiene {{mu}} g/m y vibra en su modo {{n}} con una tensión de {{T}} N. ¿A qué frecuencia? ¿Qué tensión haría falta para subirla 10 %?', p: [['f', '$f$', 'Hz'], ['q', 'Tensión nueva', 'N']], s: ({ L, mu, T, n }) => ({ f: (n * Math.sqrt(T / (mu / 1000))) / (2 * L), q: 1.21 * T, v: Math.sqrt(T / (mu / 1000)) }), h: ['$v=\\sqrt{T/\\mu}$ con μ en kg/m.', 'La frecuencia va con la raíz de la tensión.'], y: R`$v={{v:1}}$ m/s, $f=nv/2L={{f:1}}$ Hz. Para $1{,}1f$: $T\times1{,}1^2={{q:1}}$ N. Así se mide la tensión de una correa con el micrófono de un teléfono.`, m: [[({ T }) => ({ q: 1.1 * T }), 'La tensión está dentro de una raíz: hay que elevar 1,1 al cuadrado.']] },
{ n: 3, g: (r) => ({ f: r.de([10.525, 24.125, 77]), u: r.e(1, 30), z: r.e(75, 150, 25) }), x: d => `Un radar de ${f(d.f, 3)} GHz recibe el reflejo de un objeto que se acerca a ${d.u} m/s. Halla el corrimiento Doppler. Aparte: si su cable de 50 Ω termina en ${d.z} Ω, ¿qué porcentaje de la **potencia** se refleja?`, p: [['d', '$\\Delta f$', 'Hz'], ['p', 'Potencia reflejada', '%']], s: ({ f, u, z }) => ({ d: (2 * u * f * 1e9) / 3e8, p: 100 * ((z - 50) / (z + 50)) ** 2 }), h: ['Al reflejarse, el efecto se cuenta dos veces: $\\Delta f=2uf/c$.', 'La potencia va con el cuadrado de $R$.'], y: R`$\Delta f=2uf/c={{d:0}}$ Hz. $R=\frac{ {{z}}-50 }{ {{z}}+50 }$ y $R^2={{p:2}}$ %.`, m: [[(d, s) => ({ d: s.d / 2 }), 'La onda se corre al llegar al objeto y otra vez al volver.'], [({ z }) => ({ p: (100 * (z - 50)) / (z + 50) }), 'Eso es la amplitud reflejada. La potencia es su cuadrado.']] },
],
falla: { t: 'un sensor ultrasónico que no ve la pared', x: 'Un robot detecta bien una pared cuando se acerca de frente, pero si llega a 50° respecto a la perpendicular el sensor marca "libre" y choca.', q: '¿Por qué?', l: ['La pared absorbe el sonido', 'La pared es lisa comparada con la longitud de onda y refleja el sonido hacia otro lado, como un espejo', 'La temperatura cambió', 'El sensor se satura'], ok: 1, si: 'Con $\\lambda\\approx8{,}6$ mm, una pared pintada es un espejo. El eco no vuelve. Se resuelve con varios sensores en distintos ángulos o sumando otro principio.', no: ['De frente la detecta bien, así que no absorbe.', '', 'Un cambio de temperatura alteraría la distancia, no haría desaparecer el eco.', 'La saturación daría una lectura corta, no libre.'] },
preg: [
{ q: 'Un sonido pasa del aire al agua. ¿Qué no cambia?', o: ['La velocidad', 'La longitud de onda', 'La frecuencia', 'La intensidad'], ok: 2, si: 'Las crestas que llegan por segundo a la frontera son las que salen.', no: 'Velocidad y longitud de onda crecen cerca de 4 veces, y casi toda la energía se refleja.' },
{ q: 'Una señal baja 40 dB. ¿En qué factor bajó su amplitud?', o: ['4', '40', '100', '10 000'], ok: 2, si: '$10^{40/20}=100$. La potencia bajó 10 000 veces.', no: 'Para amplitud se divide entre 20; para potencia, entre 10.' },
{ q: 'La cuerda de un instrumento y un cable de datos mal terminado tienen en común que…', o: ['ambos conducen electricidad', 'ambos reflejan una onda en el extremo', 'ambos vibran a 440 Hz', 'nada'], ok: 1, si: 'El cambio de impedancia en el extremo devuelve la onda. En el instrumento se busca; en el cable se evita.', no: 'Piensa en qué ocurre cuando una onda llega a una frontera donde cambia el medio.' },
],
explica: { q: 'Explica qué viaja en una onda y qué no, con el ejemplo de la ola del estadio, y cómo un sensor usa eso para medir distancia.', claves: ['Viaja la perturbación y su energía, no la materia.', 'La velocidad la pone el medio, no la fuente.', 'El sensor emite, espera el eco y multiplica velocidad por la mitad del tiempo.', 'Si el medio cambia, por ejemplo por temperatura, la cuenta se desajusta.'] },
uso: R`
- **Ultrasonido, radar y LiDAR:** tiempo de vuelo y Doppler.
- **Buses digitales:** terminaciones de 120 Ω en CAN y RS-485 para evitar reflejos.
- **Correas:** su nota al pulsarla indica la tensión.
- **Ensayos no destructivos:** una grieta es una frontera que devuelve eco.`,
ref: [['serway', 'Movimiento ondulatorio, sonido y superposición'], ['fraden', 'Sensores ultrasónicos y de microondas']],
};
