import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un mapa no es el territorio, pero con él puedes planear un viaje. Un modelo matemático es el mapa de una máquina: pocas ecuaciones que predicen qué hará si la empujas. El mapa del metro no muestra las calles… y es perfecto para el metro. Modelar bien es saber **qué dejar fuera**.

Con un modelo puedes probar mil controles en una tarde sin romper nada.`,
teoria: R`
## Cuatro pasos
1. **Delimita:** ¿qué entra (voltaje, fuerza), qué sale (velocidad, posición), qué perturba?
2. **Escribe la física:** Newton, Kirchhoff, balance de masa o de energía.
3. **Linealiza** alrededor del punto de trabajo, si hace falta.
4. **Valida:** compara con datos que no usaste para ajustar.

## El mismo esqueleto en todas partes
| Dominio | Almacena | Disipa | Ecuación |
|-|-|-|-|
| Mecánico | $m$, $k$ | $b$ | $m\ddot x+b\dot x+kx=F$ |
| Eléctrico | $L$, $C$ | $R$ | $L\ddot q+R\dot q+q/C=V$ |
| Térmico | $C_t$ | $1/R_t$ | $C_t\dot T+(T-T_a)/R_t=P$ |
| Hidráulico | $A$ (tanque) | válvula | $A\dot h=Q_e-Q_s$ |
Cada almacén **independiente** de energía aporta un orden.

## Función de transferencia
Con condiciones iniciales cero, la transformada de Laplace convierte derivadas en $s$:
$$ G(s)=\frac{Y(s)}{U(s)}=\frac{b_ms^m+\dots+b_0}{s^n+a_{n-1}s^{n-1}+\dots+a_0} $$ # Solo para sistemas lineales e invariantes en el tiempo.
|**Polos** (raíces del denominador)|deciden el carácter: rapidez, oscilación, estabilidad|
|**Ceros** (del numerador)|deciden cuánto se excita cada modo|
|**Ganancia estática** $G(0)$|a qué valor llega con entrada constante|
Un polo en $s=-a$ es una exponencial $e^{-at}$ con $\tau=1/a$.

## Diagramas de bloques
|En serie|$G_1G_2$|
|En paralelo|$G_1+G_2$|
|Realimentado|$\dfrac{G}{1+GH}$|
$$ T=\frac{G}{1+GH} $$ # Se demuestra en dos líneas: Y = G(R − HY).

## Linealizar
La gravedad en un brazo es $mgL\sin\theta$. Cerca de $\theta_0$:
$$ f(\theta)\approx f(\theta_0)+f'(\theta_0)\,(\theta-\theta_0) $$ # Se trabaja con desviaciones δθ, no con valores absolutos.
!val El modelo lineal solo vale cerca del punto elegido. Un tanque con $Q_s=c\sqrt h$ responde distinto lleno que vacío.

## Retardo
Un tubo o una red introducen $e^{-Ls}$: no cambia la amplitud, solo resta fase. Es lo que más limita un control. Aproximación de Padé: $\dfrac{1-Ls/2}{1+Ls/2}$.

## Dos caminos hacia el modelo
**Caja blanca:** se deduce de la física; explica y se puede extrapolar. **Caja negra:** se ajusta a datos; rápido, pero solo vale donde se midió. Lo habitual es la **caja gris**: la física da la forma de la ecuación y un ensayo da los números. Es lo que harás en [Identificación](#/leccion/con-identificacion).

## Cuánto detalle
Si un polo es 5–10 veces más rápido que los demás, ignóralo: por eso a menudo se desprecia la inductancia del motor. El modelo útil es el **más simple que responde la pregunta**.`,
form: [[R`G=Y(s)/U(s)`, 'Función de transferencia'], [R`T=\dfrac{G}{1+GH}`, 'Lazo realimentado'], [R`\delta f\approx f'(x_0)\,\delta x`, 'Linealización'], [R`\tau=1/a`, 'Polo real en −a']],
ejemplo: { t: 'Un tanque que se vacía solo', d: { A: 0.5, h0: 1.44, c: 0.01, dq: 0.6 }, c: ({ A, h0, c, dq }) => { const Q = c * Math.sqrt(h0), k = c / (2 * Math.sqrt(h0)), tau = A / k; return { Q: Q * 1000, k: k * 1000, tau, K: 1 / k, dh: (dq / 1000) / k, hf: h0 + (dq / 1000) / k, hr: ((Q + dq / 1000) / c) ** 2, tm: tau / 60, er: 100 * (((Q + dq / 1000) / c) ** 2 - h0 - (dq / 1000) / k) / (((Q + dq / 1000) / c) ** 2 - h0) }; }, x: R`
**Datos.** Tanque de área {{A}} m². Sale agua por $Q_s=c\sqrt h$ con $c={{c}}$. Trabaja a $h_0={{h0}}$ m.
**Incógnita.** ¿Cómo responde el nivel si la entrada sube {{dq}} L/s?

**Física.** $A\dot h=Q_e-c\sqrt h$. No lineal.
**Equilibrio.** $Q_0=c\sqrt{h_0}={{Q:0}}$ L/s.
**Linealizar.** $\dfrac{d}{dh}(c\sqrt h)=\dfrac{c}{2\sqrt{h_0}}={{k:3}}\times10^{-3}$. Con desviaciones:
$$ A\,\delta\dot h+k\,\delta h=\delta Q\ \Rightarrow\ \frac{\delta H}{\delta Q}=\frac{1/k}{(A/k)s+1} $$
**Resultado.** Ganancia {{K:0}} s/m² y $\tau=A/k={{tau:0}}$ s ({{tm:0}} minutos).
**Predicción.** El nivel sube {{dh:3}} m, hasta {{hf:3}} m.
**Valor exacto** (sin linealizar): {{hr:3}} m. El modelo lineal subestima el cambio un {{er:1}} %.
**Interpretación.** Un tanque es, para el control, idéntico a un motor o a un horno: primer orden. Y su $\tau$ **depende del nivel**: medio lleno responde más rápido que lleno.` },
lab: ['lti', { g: 'p1', w: 2, z: 0.3, a: 1, K: 2, c: 'no', zc: 1.5, r: 'ab' }, ['Mide la ganancia estática en la gráfica y compárala con K.', 'Mueve el polo y observa la constante de tiempo.', 'Pasa a segundo orden: ¿cuántos almacenes de energía tiene ahora?']],
ej: [
{ n: 1, g: (r) => ({ K: r.e(1, 20), a: r.e(1, 10), u: r.e(1, 10) }), x: 'Un sistema tiene $G(s)=\\dfrac{ {{K}} }{s+{{a}} }$ y recibe un escalón de {{u}}. ¿Cuál es su constante de tiempo? ¿A qué valor llega?', p: [['t', '$\\tau$', 's'], ['y', 'Final', '']], s: ({ K, a, u }) => ({ t: 1 / a, y: (K * u) / a }), h: ['Divide todo entre $a$ para ver la forma $K/(\\tau s+1)$.', '$y_\\infty=G(0)u$.'], y: R`$\tau={{t:3}}$ s; final {{y:2}}.`, m: [[({ K, u }) => ({ y: K * u }), 'La ganancia estática es $K/a$.']] },
{ n: 2, g: (r) => ({ G: r.e(2, 50), H: r.e(1, 10) / 10, t: r.e(1, 10) }), x: d => `Una planta $\\dfrac{${d.G}}{${d.t}s+1}$ se realimenta con $H=${f(d.H, 1)}$. ¿Qué ganancia estática y qué constante de tiempo tiene el lazo cerrado?`, p: [['K', 'Ganancia', ''], ['t2', '$\\tau$', 's']], s: ({ G, H, t }) => ({ K: G / (1 + G * H), t2: t / (1 + G * H) }), h: ['$T=G/(1+GH)$ y simplifica.'], y: R`{{K:3}} y {{t2:3}} s. Los dos se dividen entre $1+GH$: menos ganancia, más rapidez.`, m: [[({ G, H, t }) => ({ t2: t * (1 + G * H) }), 'La realimentación negativa acelera.']] },
{ n: 3, g: (r) => ({ m: r.e(1, 10), L: r.e(20, 80, 5), t: r.e(10, 70, 10), d: r.e(1, 5) }), x: 'Un brazo de {{m}} kg con centro de masa a {{L}} cm forma {{t}}° con la **vertical**; el par de gravedad es $mgL\\sin\\theta$. ¿Cuánto vale ahí? ¿Qué rigidez equivalente $k=\\partial\\tau/\\partial\\theta$ tiene? ¿Cuánto cambia el par, según el modelo lineal, si se mueve {{d}}° más?', p: [['T', 'Par', 'N·m'], ['k', '$k$', 'N·m/rad'], ['q', 'Cambio', 'N·m']], s: ({ m, L, t, d }) => { const g = (m * 9.81 * L) / 100, a = (t * Math.PI) / 180, k = g * Math.cos(a); return { T: g * Math.sin(a), k, q: (k * d * Math.PI) / 180 }; }, h: ['Deriva el seno.', 'Los grados se pasan a radianes.'], y: R`{{T:2}} N·m; k = {{k:2}}; cambia {{q:3}} N·m.`, m: [[(d, s) => ({ q: s.k * d.d }), 'El ángulo va en radianes.']] },
],
falla: { t: 'un modelo que solo acertaba en la mesa', x: 'Un equipo modela un calentador con G = 2/(60s+1) usando datos a 40 °C. A 200 °C el control oscila y el modelo predice temperaturas muy superiores a las reales.', q: '¿Qué ocurre?', l: ['Laplace no sirve para calor', 'Se usa un modelo lineal lejos de donde se linealizó: a 200 °C la radiación cambia la ganancia y τ', 'El sensor es lento', 'Falta un polo'], ok: 1, si: 'Las pérdidas crecen con $T^4$. Identifica en el punto de trabajo real, o usa varios modelos.', no: ['Sirve cerca de un punto.', '', 'No explica temperaturas menores en régimen.', 'Un polo no cambia el valor final.'] },
preg: [
{ q: 'Un sistema con dos masas unidas por un resorte tiene como máximo orden…', o: ['1', '2', '4', '3'], ok: 2, si: 'Posición y velocidad de cada una.', no: 'Cuenta las condiciones iniciales que harían falta.' },
{ q: 'Los polos de G(s) determinan…', o: ['la amplitud de entrada', 'el carácter de la respuesta', 'solo el valor final', 'el color'], ok: 1, si: 'Cada polo es una exponencial.', no: 'Haz fracciones parciales.' },
{ q: '¿Cuándo se puede despreciar la inductancia de un motor?', o: ['Siempre', 'Cuando su constante de tiempo es mucho menor que la mecánica', 'Nunca', 'A bajo voltaje'], ok: 1, si: 'Su efecto termina antes de que el motor se mueva.', no: 'Compara $L/R$ con $RJ/K^2$.' },
],
explica: { q: 'Explica por qué un modelo que ignora cosas puede ser mejor que uno que lo incluye todo.', claves: ['Sirve para una pregunta concreta.', 'Con pocas piezas se entiende y se puede calcular.', 'Lo que se ignora debe tener poco efecto en esa pregunta.', 'Se comprueba contra la realidad y se sabe hasta dónde vale.'] },
uso: R`
- **Motores, hornos y tanques:** la misma ecuación.
- **Simular** antes de construir.
- **Diseñar el control** con números en vez de tanteo.
- **Diagnóstico:** si lo real se aparta del modelo, algo cambió.`,
ref: [['ogata', 'Modelado y función de transferencia'], ['astrom', 'Modelado de sistemas dinámicos'], ['franklin', 'Modelos dinámicos']],
};
