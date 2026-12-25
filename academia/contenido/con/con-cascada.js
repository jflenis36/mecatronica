import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un capitán no le dice al timonel cuántos grados girar cada segundo. Le dice: "rumbo norte". El timonel se encarga del viento y las olas, sin molestar arriba. A su vez, el armador le dijo al capitán: "a Veracruz", y nada más.

Cada nivel ve un problema simple porque el de abajo ya resolvió el suyo. Eso es control en cascada, y así funciona casi todo robot que se mueve bien.`,
teoria: R`
## La estructura
| Lazo | Controla | Ancho de banda típico | Controlador |
|-|-|-|-|
| Corriente | par | 1–2 kHz | PI |
| Velocidad | velocidad | 100–300 Hz | PI |
| Posición | posición | 10–50 Hz | P (o PD) |
La salida de cada uno es la **consigna** del siguiente hacia adentro.

## Por qué funciona
- Las perturbaciones se corrigen **donde ocurren**: una caída de batería la resuelve el lazo de corriente antes de que la velocidad se entere.
- Cada lazo interno, visto desde afuera, es casi una ganancia de 1: el diseño se simplifica.
- Los límites son naturales: saturar la consigna de corriente protege el motor; la de velocidad, la mecánica.
$$ \omega_{int}\ge5\text{ a }10\;\omega_{ext} $$ # Regla de separación. Si se acercan, los lazos pelean.

## Diseñar de adentro hacia afuera
**Corriente.** Planta $\dfrac{1}{Ls+R}$: PI con cancelación, $K_p=\omega_iL$, $K_i=\omega_iR$.
**Velocidad.** La planta es $\dfrac{K_t}{Js}$ (el lazo interno se toma como 1): $K_p=\dfrac{J\omega_v}{K_t}$, $T_i\approx\dfrac{4}{\omega_v}$.
**Posición.** Solo queda un integrador: $K_p=\omega_p$ (en 1/s). Sin integral: la de velocidad ya absorbe las cargas.
!uso Sintoniza en ese orden, con los de afuera **abiertos**. Al revés es imposible.

## Anticipar (feedforward)
Realimentar es corregir el error **después** de que existe. Si sabes qué movimiento quieres, calcula de antemano lo que hará falta:
$$ \tau_{ff}=J\ddot\theta_d+b\dot\theta_d+\tau_{fric}\operatorname{signo}(\dot\theta_d)+mgL\sin\theta_d $$ # El realimentado solo corrige lo que el modelo no supo.
Sin él, un lazo de posición proporcional sigue una rampa con atraso constante:
$$ e=\frac{v}{K_p} $$ # A 200 mm/s con Kp = 20 1/s: 10 mm de atraso. Añadir la velocidad deseada a la consigna lo anula.
El feedforward **no afecta la estabilidad** (no está en el lazo) y no necesita ser exacto: con un modelo al 80 %, el error baja 5 veces.

## Perturbación medible
Si puedes medir lo que molesta (caudal de entrada, peso cargado), compénsalo directamente. En procesos, la cascada clásica es temperatura → caudal de vapor.

## Antiwindup en cadena
Si el lazo interno satura, el externo debe saberlo y detener su integral.

## Cuándo no usarla
Si no hay medida interna confiable o si no se logra la separación de velocidades: entonces conviene un control de estados completo.`,
form: [[R`K_p=\omega_iL,\ K_i=\omega_iR`, 'Lazo de corriente'], [R`K_p=J\omega_v/K_t`, 'Lazo de velocidad'], [R`e=v/K_p`, 'Atraso en rampa'], [R`\omega_{int}\ge5\,\omega_{ext}`, 'Separación']],
ejemplo: { t: 'Sintonizar un servo de tres lazos', d: { R: 0.8, L: 0.6, Kt: 0.05, J: 80, fi: 1000, fv: 100, fp: 15, v: 0.25 }, c: ({ R, L, Kt, J, fi, fv, fp, v }) => { const wi = 2 * Math.PI * fi, wv = 2 * Math.PI * fv, wp = 2 * Math.PI * fp, j = J * 1e-6; return { wi, wv, wp, pi: (wi * L) / 1000, ii: wi * R, pv: (j * wv) / Kt, tv: 4000 / wv, pp: wp, e: (v * 1000) / wp, e2: (0.1 * v * 1000) / wp, a: 20, tf: j * 1e3 * 1000, I: (j * 3000) / Kt, ph: (360 * fv * 0.0001 * 1.5) }; }, x: R`
**Datos.** Motor con $R={{R}}$ Ω, $L={{L}}$ mH, $K_t={{Kt}}$ N·m/A e inercia total de {{J}}×10⁻⁶ kg·m². Se eligen anchos de {{fi}}, {{fv}} y {{fp}} Hz: separados 10 y 6,7 veces.
**Corriente.** $\omega_i={{wi:0}}$ rad/s.
$$ K_p=\omega_iL={{pi:2}}\ \text{V/A},\qquad K_i=\omega_iR={{ii:0}}\ \text{V/(A·s)} $$
**Velocidad.** $K_p=\dfrac{J\omega_v}{K_t}={{pv:2}}$ A·s/rad; $T_i=4/\omega_v={{tv:1}}$ ms.
**Posición.** $K_p=\omega_p={{pp:0}}$ s⁻¹.
**Seguimiento.** Un eje lineal a {{v}} m/s se atrasa $v/K_p={{e:2}}$ mm: inaceptable en un corte. Con anticipación de velocidad al 90 % de exactitud, {{e2:2}} mm.
**Aceleración.** Para 3000 rad/s² hacen falta {{I:1}} A: se suman directo a la consigna de corriente.
**Interpretación.** Cinco números, ninguno por tanteo. Al medir, el lazo de velocidad suele aceptar menos de lo calculado por resonancias mecánicas y retardo del encoder: se baja {{fv}} Hz, no se "ajusta un poquito" todo a la vez.` },
lab: ['pid', { g: 'pos', r: 40, kp: 2, ki: 0, kd: 0.5, L: 0, ru: 0, d: 0.2, aw: true }, ['Este es un solo lazo de posición con perturbación: mide el error que deja.', 'Agrega integral: ¿cuánto tarda en corregir? En cascada lo haría el lazo de velocidad, más rápido.', 'Aumenta el retardo: ¿qué ancho de banda queda?']],
ej: [
{ n: 1, g: (r) => ({ v: r.e(50, 1000, 50), k: r.e(10, 100, 5), q: r.e(80, 98, 2) }), x: 'Un eje va a {{v}} mm/s con un lazo de posición proporcional de $K_p={{k}}$ s⁻¹. ¿Cuánto se atrasa? ¿Y si se anticipa la velocidad con {{q}} % de acierto?', p: [['e', 'Atraso', 'mm'], ['f2', 'Anticipado', 'mm']], s: ({ v, k, q }) => ({ e: v / k, f2: (v / k) * (1 - q / 100) }), h: ['$e=v/K_p$.', 'Queda la parte no anticipada.'], y: R`{{e:2}} mm y {{f2:3}} mm.`, m: [[({ v, k }) => ({ e: (v * k) / 1000 }), 'Más ganancia, menos atraso: se divide.']] },
{ n: 2, g: (r) => ({ R: r.e(2, 30) / 10, L: r.e(1, 30) / 10, f: r.de([500, 1000, 1500, 2000]) }), x: d => `Diseña el PI de corriente de un motor con $R=${f(d.R, 1)}$ Ω y $L=${f(d.L, 1)}$ mH para un ancho de banda de ${d.f} Hz.`, p: [['p', '$K_p$', 'V/A'], ['i', '$K_i$', 'V/(A·s)']], s: ({ R, L, f }) => ({ p: (2 * Math.PI * f * L) / 1000, i: 2 * Math.PI * f * R }), h: ['$\\omega=2\\pi f$.', '$K_p=\\omega L$, $K_i=\\omega R$.'], y: R`$K_p={{p:2}}$ y $K_i={{i:0}}$.`, m: [[({ R, L, f }) => ({ p: (f * L) / 1000 }), 'Falta convertir hertz a rad/s.']] },
{ n: 3, g: (r) => ({ J: r.e(20, 500, 20), K: r.e(2, 12), f: r.de([50, 80, 100, 150]), a: r.e(500, 3000, 250) }), x: d => `Inercia total de ${d.J}×10⁻⁶ kg·m² y $K_t=${f(d.K / 100)}$ N·m/A. Se quiere un lazo de velocidad de ${d.f} Hz. ¿Kp de velocidad? ¿Qué corriente se debe anticipar para ${d.a} rad/s²? ¿Cuál es el mayor ancho de posición recomendable con separación de 5?`, p: [['p', '$K_p$', 'A·s/rad'], ['i', 'Anticipo', 'A'], ['w', 'Posición', 'Hz']], s: ({ J, K, f, a }) => ({ p: (J * 1e-6 * 2 * Math.PI * f) / (K / 100), i: (J * 1e-6 * a) / (K / 100), w: f / 5 }), h: ['$K_p=J\\omega_v/K_t$.', '$I=J\\alpha/K_t$.'], y: R`{{p:3}} A·s/rad; {{i:2}} A; {{w:0}} Hz.`, m: [[({ J, K, f }) => ({ p: J * 1e-6 * 2 * Math.PI * f * (K / 100) }), 'La constante de par divide: más par por amperio, menos ganancia.']] },
],
falla: { t: 'un eje que ronronea', x: 'Un técnico quiere más precisión y triplica la ganancia de posición. El eje empieza a oscilar a 20 Hz. El lazo de velocidad es de 40 Hz.', q: '¿Qué principio violó?', l: ['El de Ohm', 'La separación: el lazo externo quedó casi tan rápido como el interno', 'Faltaba integral', 'El sensor está sucio'], ok: 1, si: 'Primero se acelera el lazo interno, si la mecánica lo permite, y se añade anticipación para la precisión.', no: ['No aplica.', '', 'La integral lo empeoraría.', 'Oscilaría siempre.'] },
preg: [
{ q: '¿Qué lazo se sintoniza primero?', o: ['El de posición', 'El más interno', 'Los tres a la vez', 'Da igual'], ok: 1, si: 'Los externos lo dan por resuelto.', no: '¿Sobre qué se apoya cada uno?' },
{ q: 'Un feedforward mal calculado puede…', o: ['volver inestable el lazo', 'aumentar el error, pero no desestabilizar', 'quemar el sensor', 'nada'], ok: 1, si: 'No forma parte del lazo.', no: '¿Depende de la medida?' },
{ q: 'La cascada resuelve mejor una caída de voltaje de batería porque…', o: ['la mide el lazo de posición', 'la corrige el lazo de corriente en milisegundos', 'usa más energía', 'no la nota nadie'], ok: 1, si: 'Donde ocurre, antes de que se propague.', no: '¿Qué variable se altera primero?' },
],
explica: { q: 'Explica con el barco por qué conviene repartir el control en niveles.', claves: ['Cada nivel decide una cosa y se la pide al de abajo.', 'El de abajo es más rápido y resuelve sus propios problemas.', 'El de arriba no se entera de cada ola.', 'Si el de abajo fuera lento, los dos se estorbarían.'] },
uso: R`
- **Servos industriales y robots.**
- **Drones:** posición → velocidad → inclinación → giro.
- **Calderas:** temperatura → caudal.
- **Vehículos autónomos:** ruta → dirección → motor.`,
ref: [['astrompid', 'Control en cascada y prealimentación'], ['franklin', 'Ejemplos de diseño con varios lazos'], ['krause', 'Control de corriente en máquinas']],
};
