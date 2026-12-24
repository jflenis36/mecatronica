import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Para llegar al aeropuerto puedes gastar poco y tardar, o volar y gastar mucho. No hay una respuesta "correcta" hasta que digas **cuánto vale tu tiempo**. Una vez dicho, el mejor plan ya no es cuestión de gusto: se calcula.

El control óptimo hace eso: tú declaras qué te importa, y las matemáticas entregan la ley de control.`,
teoria: R`
## El costo
$$ J=\int_0^\infty\left(\mathbf x^TQ\,\mathbf x+\mathbf u^TR\,\mathbf u\right)dt $$ # Q castiga el desvío; R, el esfuerzo. Solo importa su **proporción**.
Regla de Bryson para empezar: $Q_{ii}=1/x_{i,max}^2$ y $R_{jj}=1/u_{j,max}^2$, con los máximos aceptables. Así todo queda sin unidades y comparable.

## LQR: la respuesta exacta
Para $\dot{\mathbf x}=A\mathbf x+B\mathbf u$, el óptimo es una realimentación lineal:
$$ \mathbf u=-K\mathbf x,\qquad K=R^{-1}B^TP $$
donde $P$ resuelve la ecuación de Riccati
$$ A^TP+PA-PBR^{-1}B^TP+Q=0 $$ # P simétrica y positiva; xᵀPx es el costo que falta por pagar.
**Caso escalar** ($\dot x=ax+bu$):
$$ p=\frac{r}{b^2}\left(a+\sqrt{a^2+\frac{qb^2}{r}}\right),\qquad a-bk=-\sqrt{a^2+\frac{qb^2}r} $$ # Siempre estable, aunque a > 0.
Con $r\to\infty$ (esfuerzo carísimo) y planta inestable, el polo se refleja: de $+a$ a $-a$. Es lo mínimo para sobrevivir.
**Doble integrador** (masa $1$, $Q=\text{diag}(q,0)$): $k_1=\sqrt{q/r}$, $k_2=\sqrt{2k_1}$: siempre **ζ = 0,707**. No es casualidad que ese número guste.

## Sus garantías
Con todos los estados medidos: margen de fase ≥ 60° y tolera que la ganancia crezca sin límite o baje a la mitad. Con un observador (**LQG**) esas garantías **desaparecen**: hay que comprobar.

## Restricciones: MPC
LQR no sabe que el motor satura ni que hay una pared. El **control predictivo** resuelve en cada paso:
$$ \min_{\mathbf u_0..\mathbf u_{N-1}}\sum_{k=0}^{N-1}\left(\mathbf x_k^TQ\mathbf x_k+\mathbf u_k^TR\mathbf u_k\right)+\mathbf x_N^TP\mathbf x_N $$ # sujeto a la dinámica, |u| ≤ u_max, x dentro de lo permitido.
Aplica **solo la primera** acción, mide otra vez y repite. Con modelo lineal es un programa cuadrático: microsegundos a milisegundos. Es lo que usan cuadrúpedos, autos y refinerías.
Horizonte: que cubra el transitorio dominante. Con costo final $P$ de LQR y sin restricciones activas, coincide con LQR.

## Tiempo mínimo
Si solo importa llegar cuanto antes con $|u|\le u_m$, el óptimo es **todo o nada** (*bang-bang*): acelera a tope y frena a tope.
$$ t_{min}=2\sqrt{\frac{D}{a_m}} $$ # Reposo a reposo. Rápido, brusco y excita vibraciones.

## Programación dinámica
Principio de Bellman: el resto de un camino óptimo también es óptimo. Resuelto hacia atrás da LQR, los algoritmos de rutas y el [aprendizaje por refuerzo](#/leccion/ia-refuerzo).
!abierto Garantizar estabilidad y tiempo de cálculo en MPC no lineal con contactos (patas, manos) sigue siendo investigación activa.`,
form: [[R`J=\int(x^TQx+u^TRu)\,dt`, 'Costo cuadrático'], [R`K=R^{-1}B^TP`, 'Ganancia LQR'], [R`a-bk=-\sqrt{a^2+qb^2/r}`, 'Caso escalar'], [R`Q_{ii}=1/x_{max}^2`, 'Regla de Bryson']],
ejemplo: { t: 'LQR de un eje, a mano', d: { m: 2, xm: 0.02, um: 20 }, c: ({ m, xm, um }) => { const q = 1 / xm ** 2, r = 1 / um ** 2, k1 = Math.sqrt(q / r), k2 = Math.sqrt(2 * m * k1), w = Math.sqrt(k1 / m); return { q, r, k1, k2, w, z: k2 / (2 * m * w), F: 0.1 * k1, ts: 4 / (0.7071 * w), k1b: k1 / 2, wb: w / Math.SQRT2, d: um / k1 * 1000, tb: 2 * Math.sqrt(0.1 / (um / m)) }; }, x: R`
**Datos.** Carro de {{m}} kg sobre riel. Se acepta hasta {{xm}} m de error y {{um}} N de fuerza.
**Pesos (Bryson).** $q=1/0{,}02^2={{q:0}}$; $r=1/20^2={{r:4}}$.
**Riccati.** Con $m\ddot x=u$ y sin castigar la velocidad, se resuelve elemento por elemento:
$$ k_1=\sqrt{\frac qr}={{k1:0}}\ \text{N/m},\qquad k_2=\sqrt{2m\,k_1}={{k2:1}}\ \text{N·s/m} $$
Fíjate: $k_1$ es justo $u_{max}/x_{max}$.
**Polos.** $\omega_n=\sqrt{k_1/m}={{w:1}}$ rad/s, $\zeta={{z:3}}$.
**Asentamiento.** {{ts:2}} s.
**¿Satura?** Con 10 cm de error pediría {{F:0}} N: cinco veces el máximo. LQR solo es óptimo **sin** límites: a partir de {{d:0}} mm satura y deja de cumplir lo prometido.
**Referencia.** El tiempo mínimo físico para 10 cm con 20 N es {{tb:2}} s.
**Si se castiga 4 veces más la fuerza,** $k_1$ baja a {{k1b:0}} y $\omega_n$ a {{wb:1}}: más lento y más barato, con el mismo ζ.
**Interpretación.** No se eligieron polos ni ganancias: se eligió **qué es aceptable**. Esa conversación sí se puede tener con quien paga la máquina.` },
lab: ['pendulo', { ct: 'lqr', L: 0.6, m: 0.2, M: 0.8, qa: 100, qx: 10, r: 0.5, kp: 60, kd: 8, F: 15, a0: 8, ref: 0, ret: 0 }, ['Aumenta el peso del ángulo: ¿qué hace el carro?', 'Sube r hasta que el control sea perezoso. ¿Sigue de pie?', 'Pide 1 m de desplazamiento: observa que primero va hacia el lado contrario.']],
ej: [
{ n: 1, g: (r) => ({ x: r.e(1, 20), v: r.e(5, 50, 5), u: r.e(2, 50, 2) }), x: 'Se aceptan errores de {{x}} mm y de {{v}} mm/s, con fuerza máxima de {{u}} N. Con la regla de Bryson (en SI), ¿cuánto valen los pesos $q_1$, $q_2$ y $r$?', p: [['a', '$q_1$', ''], ['b', '$q_2$', ''], ['r', '$r$', '']], s: ({ x, v, u }) => ({ a: 1e6 / (x * x), b: 1e6 / (v * v), r: 1 / (u * u) }), h: ['$1/x_{max}^2$ en metros.'], y: R`$q_1={{a:0}}$, $q_2={{b:0}}$, $r={{r:5}}$.`, m: [[({ x, v, u }) => ({ a: 1000 / x }), 'Falta elevar al cuadrado.']] },
{ n: 2, g: (r) => ({ a: r.e(-4, 5) || 2, b: r.e(1, 4), q: r.e(1, 50), R: r.de([0.5, 1, 2, 5]) }), x: d => `Planta $\\dot x=${d.a}x+${d.b}u$ con costo $q=${d.q}$, $r=${f(d.R, 1)}$. ¿Dónde queda el polo óptimo de lazo cerrado y qué ganancia $k$ lo logra?`, p: [['s', 'Polo', '1/s'], ['k', '$k$', '']], s: ({ a, b, q, R }) => { const s = -Math.sqrt(a * a + (q * b * b) / R); return { s, k: (a - s) / b }; }, h: ['$a-bk=-\\sqrt{a^2+qb^2/r}$.'], y: R`Polo en {{s:3}}; $k={{k:3}}$.`, m: [[({ a, b, q, R }) => ({ s: Math.sqrt(a * a + (q * b * b) / R) }), 'La raíz negativa: el lazo debe ser estable.']] },
{ n: 3, g: (r) => ({ m: r.e(1, 10), x: r.e(5, 50, 5), u: r.e(5, 60, 5), D: r.e(5, 50, 5) }), x: 'Un carro de {{m}} kg usa LQR con $k_1=u_{max}/x_{max}$, donde $x_{max}={{x}}$ mm y $u_{max}={{u}}$ N, y $k_2=\\sqrt{2mk_1}$. ¿Qué ωₙ resulta? ¿Cuál es el tiempo mínimo teórico (todo o nada) para mover {{D}} cm? ¿Cuántas veces excede la fuerza límite el LQR al iniciar ese movimiento?', p: [['w', '$\\omega_n$', 'rad/s'], ['t', 'Mínimo', 's'], ['k', 'Exceso', '×']], s: ({ m, x, u, D }) => ({ w: Math.sqrt((u / (x / 1000)) / m), t: 2 * Math.sqrt((D / 100) / (u / m)), k: (D * 10) / x }), h: ['$\\omega_n=\\sqrt{k_1/m}$.', '$t=2\\sqrt{D/a}$.', '$k_1D/u_{max}$.'], y: R`{{w:1}} rad/s; {{t:3}} s; {{k:1}} veces. Por encima de 1, usa trayectoria o MPC.`, m: [[({ m, u, D }) => ({ t: Math.sqrt((2 * D) / 100 / (u / m)) }), 'Eso es solo acelerar: también hay que frenar.']] },
],
falla: { t: 'un óptimo que se cae', x: 'Un robot equilibrista usa LQR con estados estimados. En simulación tolera el doble de ganancia. En el real, con un 15 % de error en la altura del centro de masa, oscila.', q: '¿Qué se supuso mal?', l: ['LQR no funciona', 'Que los márgenes del LQR se conservan al usar un estimador', 'Que el robot pesa', 'Que Q es simétrica'], ok: 1, si: 'Hay que analizar el lazo completo (LQG) y, si hace falta, sacrificar algo de rapidez del estimador (*loop transfer recovery*).', no: ['Con el estado medido los márgenes son reales.', '', 'Se tuvo en cuenta.', 'Lo es.'] },
preg: [
{ q: 'Si multiplicas Q y R por 10…', o: ['el control se vuelve 10 veces más fuerte', 'no cambia nada', 'se vuelve inestable', 'gasta menos'], ok: 1, si: 'Solo cuenta su cociente.', no: '¿Cambia el mínimo de una función si la multiplicas por 10?' },
{ q: 'La ventaja principal de MPC sobre LQR es…', o: ['que no necesita modelo', 'que maneja límites explícitamente', 'que calcula menos', 'que es más viejo'], ok: 1, si: 'Sabe de antemano que va a saturar.', no: '¿Qué ignora LQR?' },
{ q: 'Un control de tiempo mínimo…', o: ['es suave', 'está siempre en un extremo u otro', 'usa la mitad de fuerza', 'es proporcional'], ok: 1, si: 'Pontryagin lo demuestra.', no: '¿De qué serviría no usar toda la fuerza?' },
],
explica: { q: 'Explica con el viaje al aeropuerto qué significa que un control sea "óptimo".', claves: ['Óptimo solo según lo que declares que importa.', 'Hay que poner precio al error y al esfuerzo.', 'Con esos precios, el mejor plan se calcula.', 'Si cambian los precios, cambia el mejor plan.'] },
uso: R`
- **Cohetes y drones.**
- **Cuadrúpedos:** MPC a 50–500 Hz.
- **Refinerías:** MPC desde los años ochenta.
- **Edificios:** climatización según tarifa.`,
ref: [['anderson', 'Regulador lineal cuadrático y márgenes'], ['rawlings', 'Control predictivo por modelo'], ['tedrake', 'LQR y optimización de trayectorias']],
};
