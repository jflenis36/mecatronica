import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Empuja una puerta con cierre hidráulico: vuelve despacio y no rebota. Empuja una puerta de cantina: va y viene. La primera obedece a **un** número (qué tan rápido); la segunda, a **dos** (qué tan rápido y cuánto rebota).

Con esos tres números describes el 90 % de las máquinas que vas a controlar.`,
teoria: R`
## Primer orden
$$ G=\frac{K}{\tau s+1}\ \Rightarrow\ y(t)=K\left(1-e^{-t/\tau}\right) $$
| Tiempo | Avance |
|-|-|
| $\tau$ | 63,2 % |
| $2{,}3\,\tau$ | 90 % |
| $4\,\tau$ | 98 % |
| $5\,\tau$ | 99,3 % |
La pendiente inicial es $K/\tau$: la tangente en el origen corta el valor final justo en $t=\tau$.

## Segundo orden
$$ G=\frac{K\omega_n^2}{s^2+2\zeta\omega_ns+\omega_n^2},\qquad s=-\zeta\omega_n\pm j\omega_n\sqrt{1-\zeta^2} $$
|$\zeta=0$|oscila para siempre|
|$0<\zeta<1$|subamortiguado: rebota|
|$\zeta=1$|crítico: lo más rápido sin sobrepaso|
|$\zeta>1$|dos exponenciales; manda la lenta|

## Las cuatro medidas (para $\zeta<1$)
$$ M_p=e^{-\pi\zeta/\sqrt{1-\zeta^2}},\qquad t_p=\frac{\pi}{\omega_n\sqrt{1-\zeta^2}} $$ # Sobrepaso y tiempo de pico.
$$ t_s\approx\frac{4}{\zeta\omega_n},\qquad t_r\approx\frac{1{,}8}{\omega_n} $$ # Asentamiento al 2 % y subida 10–90 % (para ζ ≈ 0,5).
| $\zeta$ | 0,2 | 0,4 | 0,5 | 0,6 | 0,7 | 0,8 |
|-|-|-|-|-|-|-|
| $M_p$ | 53 % | 25 % | 16 % | 9,5 % | 4,6 % | 1,5 % |
A la inversa, desde un ensayo: $\zeta=\dfrac{-\ln M_p}{\sqrt{\pi^2+\ln^2M_p}}$.

## Leer el plano de los polos
|Distancia al origen|$\omega_n$: rapidez|
|Parte real|$\zeta\omega_n$: cuánto tarda en calmarse|
|Ángulo con el eje real|$\cos\beta=\zeta$: cuánto rebota|
Pedir "menos de 5 % de sobrepaso y 0,5 s" es pedir que los polos caigan en una **región** del plano.

## Polos dominantes y ceros
Si un polo está 5 veces más a la izquierda que los otros, casi no se nota. Un cero cercano aumenta el sobrepaso. Un cero en el semiplano **derecho** hace que la salida arranque hacia el lado contrario: así giran una bicicleta y un avión.

## Más de dos polos
Un sistema real tiene muchos, pero casi siempre uno o un par **domina**. Se comprueba comparando la respuesta real con la del modelo reducido: si se separan solo al principio, los polos rápidos no importaban; si difieren en el valor final, el error es de ganancia; si la oscilación no coincide, falta un modo.

## Error permanente
Lo que queda cuando todo se calmó se llama error en estado estacionario. Con realimentación unitaria, depende del número de integradores del lazo (**tipo**):
| Tipo | Escalón | Rampa |
|-|-|-|
| 0 | $\dfrac{1}{1+K_p}$ | $\infty$ |
| 1 | 0 | $\dfrac1{K_v}$ |
| 2 | 0 | 0 |
$$ e_{ss}=\lim_{s\to0}\frac{s\,R(s)}{1+L(s)} $$ # Teorema del valor final. Solo si el lazo es estable.`,
form: [[R`M_p=e^{-\pi\zeta/\sqrt{1-\zeta^2}}`, 'Sobrepaso'], [R`t_s\approx4/\zeta\omega_n`, 'Asentamiento (2 %)'], [R`t_p=\pi/\omega_d`, 'Tiempo de pico'], [R`e_{ss}=1/(1+K_p)`, 'Error ante escalón, tipo 0']],
ejemplo: { t: 'Leer una articulación con un solo ensayo', d: { yf: 30, yp: 36.9, tp: 0.21, u: 6 }, c: ({ yf, yp, tp, u }) => { const M = (yp - yf) / yf, l = Math.log(M), z = -l / Math.sqrt(Math.PI ** 2 + l * l), wd = Math.PI / tp, wn = wd / Math.sqrt(1 - z * z); return { M: 100 * M, z, wd, wn, ts: 4 / (z * wn), K: yf / u, re: z * wn, w2: wn * wn, c: 2 * z * wn, zn: 0.7, b: 0.7 / z }; }, x: R`
**Ensayo.** A un servo se le ordena un escalón de {{u}} V. Se asienta en {{yf}}°, con un pico de {{yp}}° a los {{tp}} s.
**Incógnita.** Su modelo.

**Ganancia.** $K=30/6={{K:0}}$ °/V.
**Sobrepaso.** $M_p=\dfrac{36{,}9-30}{30}={{M:0}}$ %.
**Amortiguamiento.** $\zeta=\dfrac{-\ln0{,}23}{\sqrt{\pi^2+\ln^20{,}23}}={{z:3}}$.
**Frecuencia.** $\omega_d=\pi/t_p={{wd:1}}$ rad/s; $\omega_n=\omega_d/\sqrt{1-\zeta^2}={{wn:1}}$ rad/s.
**Modelo.**
$$ G(s)=\frac{5\times{{w2:0}}}{s^2+{{c:1}}s+{{w2:0}}} $$
**Predicción.** $t_s\approx4/\zeta\omega_n={{ts:2}}$ s: compruébalo en la grabación. Si no coincide, no era de segundo orden.
**¿Qué falta para quedar bien?** Llegar a $\zeta={{zn}}$: multiplicar el amortiguamiento por {{b:1}}. Eso hará la acción derivativa.
**Interpretación.** Dos medidas en una gráfica bastaron. Hacer un buen ensayo ahorra una semana de tanteo.` },
lab: ['lti', { g: 'p2', w: 5, z: 0.3, a: 0.5, K: 1, c: 'no', zc: 1.5, r: 'ab' }, ['Mide el sobrepaso y calcula ζ. Compáralo con el control.', 'Deja ζ fijo y cambia ω: ¿qué cambia y qué no?', 'Mira los polos: ¿qué movimiento corresponde a menos sobrepaso?']],
ej: [
{ n: 1, g: (r) => ({ t: r.e(1, 20), K: r.e(2, 50), q: r.de([80, 90, 95, 99]) }), x: 'Un proceso de primer orden tiene ganancia {{K}} y τ = {{t}} s. Con un escalón unitario, ¿cuánto vale la salida a los {{t}} s? ¿Cuándo llega al {{q}} % del final?', p: [['y', 'Salida', ''], ['T', 'Tiempo', 's']], s: ({ t, K, q }) => ({ y: K * (1 - Math.exp(-1)), T: -t * Math.log(1 - q / 100) }), h: ['63,2 % en una constante de tiempo.', 'Despeja la exponencial.'], y: R`{{y:2}} y {{T:2}} s.`, m: [[({ t, q }) => ({ T: (t * q) / 63.2 }), 'La respuesta es exponencial, no una recta.']] },
{ n: 2, g: (r) => ({ z: r.e(15, 80, 5) / 100, w: r.e(2, 40) }), x: d => `Un sistema de segundo orden tiene ζ = ${f(d.z)} y ωₙ = ${d.w} rad/s. ¿Cuánto sobrepasa, cuándo ocurre el pico y cuánto tarda en asentarse (2 %)?`, p: [['M', '$M_p$', '%'], ['p', '$t_p$', 's'], ['s2', '$t_s$', 's']], s: ({ z, w }) => ({ M: 100 * Math.exp((-Math.PI * z) / Math.sqrt(1 - z * z)), p: Math.PI / (w * Math.sqrt(1 - z * z)), s2: 4 / (z * w) }), h: ['Usa las tres fórmulas.'], y: R`{{M:1}} %, {{p:3}} s y {{s2:3}} s.`, m: [[({ z }) => ({ M: 100 * Math.exp(-Math.PI * z) }), 'Falta dividir entre $\\sqrt{1-\\zeta^2}$.']] },
{ n: 3, g: (r) => ({ M: r.e(5, 25, 5), t: r.e(2, 20) / 10 }), x: d => `Se exige sobrepaso de ${d.M} % y asentamiento (2 %) de ${f(d.t, 1)} s. ¿Qué ζ y qué ωₙ hacen falta? ¿Dónde quedan los polos (parte real e imaginaria)?`, p: [['z', '$\\zeta$', ''], ['w', '$\\omega_n$', 'rad/s'], ['a', 'Parte real', 'rad/s'], ['b', 'Imaginaria', 'rad/s']], s: ({ M, t }) => { const l = Math.log(M / 100), z = -l / Math.sqrt(Math.PI ** 2 + l * l), w = 4 / (z * t); return { z, w, a: -z * w, b: w * Math.sqrt(1 - z * z) }; }, h: ['Primero ζ desde $M_p$.', '$\\zeta\\omega_n=4/t_s$.'], y: R`$\zeta={{z:3}}$, $\omega_n={{w:2}}$; polos en $ {{a:2}}\pm j{{b:2}}$.`, m: [[({ M, t }) => ({ w: 4 / t }), 'Ese es $\\zeta\\omega_n$: divide entre ζ.']] },
],
falla: { t: 'un horno que nadie entendía', x: 'Un operador pone 180 °C, ve que tras 10 minutos va por 114 °C (partió de 0) y sube la orden a 300 "para que llegue". Media hora después el horno está a 290 °C y quema el producto.', q: '¿Qué debió saber?', l: ['Que el termómetro es malo', 'Que 114 es el 63 %: τ = 10 min y llegaría solo a 180 en unos 40–50 minutos', 'Que hacía frío', 'Que faltaba potencia'], ok: 1, si: 'Un solo punto en t = τ describe todo el futuro. La impaciencia es un controlador pésimo.', no: ['Marcaba bien.', '', 'No importa.', 'Tenía de sobra: llegó a 290.'] },
preg: [
{ q: 'El sobrepaso de un segundo orden depende…', o: ['solo de ζ', 'solo de ωₙ', 'de los dos', 'de la ganancia'], ok: 0, si: 'ωₙ solo estira o encoge el tiempo.', no: 'Mira la fórmula de $M_p$.' },
{ q: 'Un lazo sin integrador ante un escalón…', o: ['llega exacto', 'deja error permanente', 'siempre oscila', 'no responde'], ok: 1, si: 'Tipo 0: $1/(1+K_p)$.', no: '¿Quién sostiene la salida si el error es cero?' },
{ q: 'Una salida que primero va hacia el lado contrario indica…', o: ['un polo inestable', 'un cero en el semiplano derecho', 'mucho ruido', 'ganancia alta'], ok: 1, si: 'Fase no mínima: limita la rapidez del control.', no: 'Piensa en cómo empieza a doblar una bicicleta.' },
],
explica: { q: 'Explica con dos puertas la diferencia entre un sistema de primer y uno de segundo orden.', claves: ['La de cierre hidráulico vuelve sin pasarse; basta decir cuánto tarda.', 'La de cantina va y viene: hay masa y resorte.', 'Hace falta decir qué tan rápido y cuánto rebota.', 'Con el rebote y el tiempo se conoce la puerta entera.'] },
uso: R`
- **Ensayo al escalón:** el primer paso de casi toda sintonía.
- **Especificar** un servo a un proveedor.
- **Filtros:** la misma ecuación.
- **Suspensiones:** ζ cercano a 0,3 por comodidad, 0,7 para carreras.`,
ref: [['ogata', 'Análisis de la respuesta transitoria y estacionaria'], ['franklin', 'Respuesta dinámica y especificaciones']],
};
