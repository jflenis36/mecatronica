import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un mesero lleva una bandeja llena. No arranca de golpe ni frena en seco: acelera suave, mantiene, desacelera antes de llegar. Nadie le enseñó cálculo, pero está minimizando el **jerk**, la brusquedad con que cambia la aceleración.

Un camino dice **por dónde**; una trayectoria dice además **cuándo**. La diferencia entre un robot que vibra y uno elegante está ahí.`,
teoria: R`
## Camino y tiempo por separado
$$ \mathbf q(t)=\mathbf q(s(t)),\qquad s\in[0,1] $$ # q(s): geometría. s(t): ley de tiempo. Se cambia una sin tocar la otra.

## Leyes de tiempo
Para recorrer $D$ en $T$:
| Ley | $v_{max}$ | $a_{max}$ | Jerk |
|-|-|-|-|
| Trapecio de tercios | $1{,}5\,D/T$ | $4{,}5\,D/T^2$ | infinito (4 golpes) |
| Cúbica | $1{,}5\,D/T$ | $6\,D/T^2$ | infinito en los extremos |
| Quíntica | $1{,}875\,D/T$ | $5{,}77\,D/T^2$ | finito |
| Cicloidal | $2\,D/T$ | $6{,}28\,D/T^2$ | finito |
$$ s_3=3u^2-2u^3,\qquad s_5=10u^3-15u^4+6u^5,\qquad u=t/T $$ # La quíntica llega con velocidad y aceleración cero en los dos extremos.
**Curva en S:** trapecio con jerk limitado; siete tramos. Es lo que usan los controladores industriales.
Tiempo mínimo que respeta los límites (quíntica):
$$ T\ge\max\left(\frac{1{,}875D}{v_m},\ \sqrt{\frac{5{,}77D}{a_m}}\right) $$

## Sincronizar ejes
Calcula el $T$ de cada articulación, toma el **mayor** y estira las demás. Todas arrancan y llegan juntas.

## Articular o cartesiano
|**Articular** (PTP)|rápido, sin singularidades; la mano describe una curva cualquiera|
|**Cartesiano** (LIN, CIRC)|la mano va recta; exige inversa en cada instante y puede cruzar singularidades|
La orientación se interpola con **slerp**, no componente a componente.

## Pasar por varios puntos
**Splines cúbicos:** unen con velocidad y aceleración continuas; se resuelven con un sistema tridiagonal. Precaución: pueden ondular entre puntos.
**Mezcla (blending):** no hace falta pasar exactamente por los intermedios; se redondea la esquina con radio $r$. Sin ella el robot frena en cada punto.
Una curva de radio $\rho$ a velocidad $v$ exige aceleración centrípeta $v^2/\rho$.

## Vibración residual
Una carga con frecuencia $f_n$ y poco amortiguamiento oscila al terminar si la trayectoria la excita. Remedios:
- Movimiento suave de duración mayor que 2–3 periodos naturales.
- **Input shaping:** partir la orden en dos mitades separadas medio periodo; la segunda cancela la vibración de la primera:
$$ \Delta t=\frac{1}{2f_n} $$ # Con amortiguamiento, amplitudes 1/(1+K) y K/(1+K).

## Lo más rápido posible
Dado un camino y límites de par, el tiempo óptimo se halla moviéndose siempre en el borde de lo permitido en el plano $(s,\dot s)$ (algoritmo TOPP). Es rápido y brusco: se combina con límite de jerk.`,
form: [[R`s_5=10u^3-15u^4+6u^5`, 'Perfil quíntico'], [R`T\ge\max(1{,}875D/v,\sqrt{5{,}77D/a})`, 'Tiempo mínimo quíntico'], [R`a_c=v^2/\rho`, 'Aceleración en curva'], [R`\Delta t=1/2f_n`, 'Conformado de entrada']],
ejemplo: { t: 'Sincronizar tres articulaciones', d: { d1: 90, d2: 40, d3: 120, v1: 180, v2: 150, v3: 300, a1: 500, a2: 400, a3: 1200 }, c: ({ d1, d2, d3, v1, v2, v3, a1, a2, a3 }) => { const t = (d, v, a) => [1.875 * d / v, Math.sqrt(5.7735 * d / a)], A = t(d1, v1, a1), B = t(d2, v2, a2), C = t(d3, v3, a3), T = Math.max(...A, ...B, ...C); return { A0: A[0], A1: A[1], B0: B[0], B1: B[1], C0: C[0], C1: C[1], T, vb: 1.875 * d2 / T, vc: 1.875 * d3 / T, ab: 5.7735 * d2 / T / T, ac: 5.7735 * d3 / T / T, pb: 100 * 1.875 * d2 / T / v2, fn: 1 / (2 * 8) * 1000, n: T * 8, u: 0.25, s: 10 / 64 - 15 / 256 + 6 / 1024, q: d1 * (10 / 64 - 15 / 256 + 6 / 1024) }; }, x: R`
**Datos.** Giros de {{d1}}°, {{d2}}° y {{d3}}°. Límites: velocidades {{v1}}, {{v2}}, {{v3}} °/s; aceleraciones {{a1}}, {{a2}}, {{a3}} °/s². Perfil quíntico.
**Tiempo mínimo de cada eje (s):**
| Eje | por velocidad | por aceleración |
|-|-|-|
| 1 | {{A0:3}} | **{{A1:3}}** |
| 2 | {{B0:3}} | {{B1:3}} |
| 3 | {{C0:3}} | {{C1:3}} |
**Manda el eje 1, por aceleración:** $T={{T:2}}$ s para todos.
**Los otros van holgados.** El eje 2 llega a {{vb:0}} °/s ({{pb:0}} % de su límite) y {{ab:0}} °/s²; el 3, a {{vc:0}} °/s.
**Un punto intermedio.** En $t=T/4$: $s=10u^3-15u^4+6u^5={{s:4}}$; el eje 1 lleva {{q:1}}°. A un cuarto del tiempo, apenas un 10 % del recorrido.
**¿Vibrará?** Si la carga oscila a 8 Hz, el movimiento dura {{n:1}} periodos: suave de sobra.
**Interpretación.** Para acelerar **este** movimiento solo sirve mejorar el eje 1. Invertir en los otros no ahorra ni un milisegundo.` },
lab: ['trayectoria', { t: 'tra', d: 90, T: 1, fr: 0.25, fn: 5, z: 0.03, vm: 360, am: 2500 }, ['Compara la vibración residual del trapecio y de la quíntica.', 'Acorta T hasta violar un límite: ¿velocidad o aceleración?', 'Prueba una duración igual a un múltiplo del periodo natural.']],
ej: [
{ n: 1, g: (r) => ({ D: r.e(20, 180, 10), T: r.e(5, 30, 5) / 10 }), x: d => `Una articulación gira ${d.D}° en ${f(d.T, 1)} s con perfil quíntico. ¿Qué velocidad y aceleración máximas alcanza?`, p: [['v', '$v_{max}$', '°/s'], ['a', '$a_{max}$', '°/s²']], s: ({ D, T }) => ({ v: (1.875 * D) / T, a: (5.7735 * D) / (T * T) }), h: ['$1{,}875D/T$ y $5{,}77D/T^2$.'], y: R`{{v:0}} °/s y {{a:0}} °/s².`, m: [[({ D, T }) => ({ v: D / T }), 'Esa es la velocidad media.']] },
{ n: 2, g: (r) => ({ D: r.e(20, 180, 10), v: r.e(90, 360, 30), a: r.e(200, 2000, 100) }), x: 'Con límites de {{v}} °/s y {{a}} °/s², ¿en cuánto tiempo mínimo se giran {{D}}° con perfil quíntico? ¿Qué límite manda?', p: [['T', '$T$', 's'], ['q', 'Manda', '', [['v', 'Velocidad'], ['a', 'Aceleración']]]], s: ({ D, v, a }) => { const x = (1.875 * D) / v, y = Math.sqrt((5.7735 * D) / a); return { T: Math.max(x, y), q: x > y ? 'v' : 'a', x, y }; }, h: ['Calcula los dos tiempos y toma el mayor.'], y: R`Por velocidad {{x:3}} s, por aceleración {{y:3}} s: {{T:3}} s.`, m: [[({ D, v, a }) => ({ T: Math.min((1.875 * D) / v, Math.sqrt((5.7735 * D) / a)) }), 'El menor violaría el otro límite.']] },
{ n: 3, g: (r) => ({ v: r.e(100, 1000, 50), a: r.e(1000, 8000, 500), f: r.e(2, 20), K: r.e(80, 98, 2) }), x: d => `a) Una mano va a ${d.v} mm/s y admite ${d.a} mm/s². ¿Qué radio mínimo debe tener una curva para no frenar? b) Una carga oscila a ${d.f} Hz con $K=${f(d.K / 100)}$ (relación entre semioscilaciones). ¿Cada cuánto van los dos impulsos del conformador y qué amplitud tiene el primero?`, p: [['r', 'Radio', 'mm'], ['t', 'Separación', 'ms'], ['A', 'Primer impulso', '', 0.01]], s: ({ v, a, f, K }) => ({ r: (v * v) / a, t: 500 / f, A: 1 / (1 + K / 100) }), h: ['$\\rho=v^2/a$.', '$1/2f_n$ y $1/(1+K)$.'], y: R`{{r:1}} mm; {{t:1}} ms; {{A:3}} (el segundo, el resto).`, m: [[({ f }) => ({ t: 1000 / f }), 'Es medio periodo: el segundo debe llegar en contrafase.']] },
],
falla: { t: 'una impresora con ondas junto a las esquinas', x: 'Al imprimir cubos, junto a cada esquina aparecen ondas ("ringing") cada 2 mm a 100 mm/s. Más lento, las ondas se juntan.', q: '¿Qué indican y cuál es el mejor remedio?', l: ['Filamento húmedo; secarlo', 'Una resonancia a 50 Hz excitada en la esquina; conformado de entrada a esa frecuencia', 'Temperatura baja; subirla', 'Correa larga; cortarla'], ok: 1, si: '$f=v/\\lambda=100/2=50$ Hz. Al bajar la velocidad, la distancia entre ondas baja, pero la frecuencia es la misma: es de la máquina.', no: ['Daría burbujas y poros.', '', 'No es periódico.', 'La tensión influye, pero cortarla no es la solución.'] },
preg: [
{ q: 'La ventaja de la quíntica sobre la cúbica es que…', o: ['es más rápida', 'arranca y termina con aceleración cero', 'necesita menos par', 'es lineal'], ok: 1, si: 'No hay golpes de par en los extremos.', no: 'Deriva dos veces en u = 0.' },
{ q: 'Dos ejes deben llegar juntos. Se usa…', o: ['el tiempo menor', 'el tiempo del más lento para los dos', 'el promedio', 'el de la base'], ok: 1, si: 'Se estira la ley del más rápido.', no: '¿Podría el lento cumplir el tiempo del rápido?' },
{ q: 'Un movimiento lineal cartesiano puede fallar aunque los dos extremos sean alcanzables porque…', o: ['la recta es larga', 'en el camino puede haber una singularidad o un punto fuera de alcance', 'el robot es viejo', 'la inversa es única'], ok: 1, si: 'El espacio de trabajo no siempre es convexo.', no: 'Piensa en dos puntos a los lados de la base.' },
],
explica: { q: 'Explica con el mesero y la bandeja la diferencia entre camino y trayectoria.', claves: ['Camino: por dónde pasa.', 'Trayectoria: además, en qué instante está en cada punto.', 'El mismo camino puede hacerse suave o a tirones.', 'Lo que derrama la sopa son los cambios bruscos de aceleración.'] },
uso: R`
- **Pick and place:** segundos por ciclo.
- **Impresoras y CNC:** curva en S y conformado.
- **Ascensores:** comodidad = jerk limitado.
- **Drones:** trayectorias de mínimo *snap*.`,
ref: [['lynch', 'Generación de trayectorias'], ['craig', 'Generación de trayectorias'], ['siciliano', 'Planificación de trayectorias']],
};
