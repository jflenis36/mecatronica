import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Para predecir dónde caerá una pelota no basta saber dónde está: también su velocidad. Con esas dos cosas, el pasado sobra. Esa colección mínima de números que resume todo lo que importa se llama **estado**.

Con ella un sistema de veinte variables se escribe en una línea, y el diseño se vuelve álgebra.`,
teoria: R`
## La forma
$$ \dot{\mathbf x}=A\mathbf x+B\mathbf u,\qquad\mathbf y=C\mathbf x+D\mathbf u $$ # x: n estados; u: entradas; y: medidas.
Se eligen como estados las variables que **almacenan**: posiciones, velocidades, corrientes, temperaturas, niveles.
**Masa–resorte:** $x_1=$ posición, $x_2=$ velocidad:
$$ A=\begin{bmatrix}0&1\\-k/m&-b/m\end{bmatrix},\quad B=\begin{bmatrix}0\\1/m\end{bmatrix},\quad C=\begin{bmatrix}1&0\end{bmatrix} $$

## Qué se lee en A
Los **valores propios** de $A$ son los polos. Los vectores propios, las formas de moverse. La solución es
$$ \mathbf x(t)=e^{At}\mathbf x_0+\int_0^te^{A(t-\tau)}B\,\mathbf u\,d\tau $$ # Lo que hereda más lo que se le empuja.
Relación con lo anterior: $G(s)=C(sI-A)^{-1}B+D$. La función de transferencia ve la entrada y la salida; el estado ve **el interior**, incluidos los modos ocultos.

## Realimentar el estado
$$ \mathbf u=-K\mathbf x\ \Rightarrow\ \dot{\mathbf x}=(A-BK)\mathbf x $$ # Se eligen los polos de A − BK a voluntad, si el sistema es controlable.
Método a mano para segundo orden: escribe $\det(sI-A+BK)$ e iguala coeficientes con $s^2+2\zeta\omega_ns+\omega_n^2$. En general: ¦place(A, B, polos)¦.
Un PD es realimentación de estado con $K=[K_p\ K_d]$.
!ojo Polos muy rápidos = ganancias enormes = saturación y ruido. Muévelos solo lo necesario.

## Seguir una consigna
$\mathbf u=-K\mathbf x+N_r\,r$ con $N_r=-\left[C(A-BK)^{-1}B\right]^{-1}$. Funciona solo con el modelo exacto. Para eliminar el error de verdad, añade como estado la **integral** del error:
$$ \dot x_I=r-y,\qquad u=-K\mathbf x-K_Ix_I $$

## Pasarlo al computador
Con periodo $T$:
$$ \mathbf x_{k+1}=A_d\mathbf x_k+B_d\mathbf u_k,\qquad A_d=e^{AT}\approx I+AT+\tfrac{(AT)^2}2 $$ # Estable si todos los valores propios de A_d tienen módulo menor que 1.
Un polo continuo $s$ va a $z=e^{sT}$.

## Elegir los polos con criterio
Tres guías prácticas: no pidas más de 2 a 4 veces la rapidez natural de la planta; conserva los polos que ya son buenos; y simula el esfuerzo $u$ con el mayor desvío esperado antes de aprobar las ganancias. Si el actuador satura, el diseño lineal deja de describir lo que ocurre.

## Cuándo vale la pena
Varias entradas y salidas acopladas (dron, péndulo invertido, brazo flexible), y como base de Kalman, control óptimo y predictivo. Para un solo eje sencillo, un PID bien hecho es igual de bueno y más fácil de explicar.`,
form: [[R`\dot x=Ax+Bu,\ y=Cx`, 'Espacio de estados'], [R`G=C(sI-A)^{-1}B`, 'Paso a transferencia'], [R`\det(sI-A+BK)=0`, 'Polos de lazo cerrado'], [R`A_d=e^{AT}`, 'Discretización']],
ejemplo: { t: 'Colocar los polos de un péndulo invertido', d: { L: 0.5, m: 0.4, z: 0.8, w: 8 }, c: ({ L, m, z, w }) => { const g = 9.81, a = g / L, J = m * L * L; return { a, p: Math.sqrt(a), J, b: 1 / J, s1: 2 * z * w, s0: w * w, k1: (w * w + a) * J, k2: 2 * z * w * J, u: (w * w + a) * J * 0.1745, mn: a * J, T: 1000 * Math.log(2) / Math.sqrt(a), re: z * w, im: w * Math.sqrt(1 - z * z) }; }, x: R`
**Datos.** Péndulo invertido de {{m}} kg a {{L}} m, con un motor que aplica par $u$ en el pivote. Cerca de la vertical, $\sin\theta\approx\theta$.
**Modelo.** $J\ddot\theta=mgL\,\theta+u$, con $J=mL^2={{J:2}}$ kg·m²:
$$ A=\begin{bmatrix}0&1\\{{a:2}}&0\end{bmatrix},\qquad B=\begin{bmatrix}0\\{{b:0}}\end{bmatrix} $$
**Sin control.** Valores propios $\pm\sqrt{g/L}=\pm{{p:2}}$: uno **positivo**. Cualquier desviación se duplica cada {{T:0}} ms.
**Con $u=-k_1\theta-k_2\dot\theta$.**
$$ \det(sI-A+BK)=s^2+{{b:0}}k_2\,s+({{b:0}}k_1-{{a:2}}) $$
**Deseado.** ζ = {{z}}, ωₙ = {{w}}: $s^2+{{s1:1}}s+{{s0}}$.
**Igualando.** $k_1={{k1:2}}$ N·m/rad, $k_2={{k2:2}}$ N·m·s/rad. Polos en $-{{re:1}}\pm j{{im:1}}$.
**Comprobación.** Para apenas sostenerlo hace falta $k_1>mgL={{mn:2}}$. Se cumple con holgura.
**Par inicial** con 10° de desvío: {{u:2}} N·m. ¿Los da tu motor?
**Interpretación.** El control creó un resorte más fuerte que la gravedad y un amortiguador que no existían en la mecánica. Eso es literalmente lo que hace: **cambiar la física aparente**.` },
lab: ['pendulo', { ct: 'pid', L: 0.6, m: 0.2, M: 0.8, qa: 100, qx: 10, r: 0.5, kp: 60, kd: 8, F: 15, a0: 8, ref: 0, ret: 0 }, ['El PD usa dos de los cuatro estados. ¿Qué pasa con el carro?', 'Cambia a LQR: usa los cuatro. Compara.', 'Limita la fuerza: ¿desde qué ángulo ya no se puede salvar?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(1, 12), b: r.e(1, 8) }), x: 'Sea $A=\\begin{bmatrix}0&1\\\\-{{a}}&-{{b}}\\end{bmatrix}$. ¿Cuál es su determinante y su traza? ¿Es estable?', p: [['d', 'Determinante', ''], ['t', 'Traza', ''], ['s', '¿Estable?', '', [['s', 'Sí'], ['n', 'No']]]], s: ({ a, b }) => ({ d: a, t: -b, s: 's' }), h: ['Los polos cumplen $s^2-\\text{tr}\\,s+\\det=0$.'], y: R`det = {{d}}, traza = {{t}}. Traza negativa y determinante positivo: estable.`, m: [[({ a }) => ({ d: -a }), '$0\\cdot(-b)-1\\cdot(-a)=a$.']] },
{ n: 2, g: (r) => ({ m: r.e(1, 10), w: r.e(2, 20), z: r.de([0.7, 0.8, 1]) }), x: d => `Una masa de ${d.m} kg sobre un riel sin fricción se controla con $u=-k_1x-k_2v$. ¿Qué ganancias dan ωₙ = ${d.w} rad/s y ζ = ${f(d.z, 1)}? ¿Qué fuerza pide al soltarla a 10 cm del objetivo?`, p: [['a', '$k_1$', 'N/m'], ['b', '$k_2$', 'N·s/m'], ['F', 'Fuerza', 'N']], s: ({ m, w, z }) => ({ a: m * w * w, b: 2 * z * w * m, F: 0.1 * m * w * w }), h: ['$s^2+\\frac{k_2}{m}s+\\frac{k_1}{m}$.'], y: R`{{a:0}}, {{b:1}} y {{F:1}} N.`, m: [[({ w, z }) => ({ a: w * w, b: 2 * z * w }), 'Falta multiplicar por la masa.']] },
{ n: 3, g: (r) => ({ s: r.e(-20, 4, 2) || -3, T: r.de([5, 10, 20, 50]) }), x: d => `Un sistema $\\dot x=${d.s}\\,x+u$ se muestrea cada ${d.T} ms. ¿Cuánto vale $a_d=e^{aT}$? ¿Es estable? Con $u_k=-k\\,x_k$ y $b_d=(a_d-1)/a$, ¿qué $k$ lleva el polo discreto a 0,5?`, p: [['a', '$a_d$', '', 0.005], ['q', '¿Estable?', '', [['s', 'Sí'], ['n', 'No']]], ['k', '$k$', '']], s: ({ s, T }) => { const a = Math.exp((s * T) / 1000), b = (a - 1) / s; return { a, q: a < 1 ? 's' : 'n', k: (a - 0.5) / b }; }, h: ['Discreto: estable si $|a_d|<1$.', '$a_d-b_dk=0{,}5$.'], y: R`$a_d={{a:4}}$; $k={{k:2}}$. Pedir 0,5 en un periodo corto exige mucha ganancia.`, m: [[({ s, T }) => ({ a: Math.exp(s * T) }), 'T va en segundos: 5 ms son 0,005.']] },
],
falla: { t: 'un control perfecto que se queda corto', x: 'Una grúa con realimentación de estados llega siempre 4 cm antes del objetivo. En simulación el error era cero. En la real hay fricción y la carga pesa distinto.', q: '¿Cuál es la corrección apropiada?', l: ['Mover los polos más a la izquierda', 'Agregar la integral del error como estado', 'Quitar la realimentación', 'Medir más rápido'], ok: 1, si: '$N_r$ solo es exacto con el modelo exacto. La integral lo corrige aunque el modelo falle.', no: ['Reduce el error, no lo elimina, y exige más fuerza.', '', 'Sería peor.', 'No cambia el valor final.'] },
preg: [
{ q: 'El estado de una masa con resorte es…', o: ['su posición', 'posición y velocidad', 'su fuerza', 'su masa'], ok: 1, si: 'Con las dos se predice el futuro.', no: '¿Basta con saber dónde está un péndulo?' },
{ q: 'Los valores propios de A − BK son…', o: ['los ceros', 'los polos del lazo cerrado', 'las ganancias', 'las salidas'], ok: 1, si: 'Es lo que se elige al diseñar.', no: '¿Qué matriz gobierna el sistema realimentado?' },
{ q: 'En tiempo discreto, estable significa…', o: ['parte real negativa', 'módulo menor que 1', 'módulo mayor que 1', 'valores enteros'], ok: 1, si: 'Cada paso multiplica por algo menor que uno.', no: '¿Qué pasa con $0{,}9^k$ y con $1{,}1^k$?' },
],
explica: { q: 'Explica qué es el "estado" con una pelota en el aire.', claves: ['Es lo mínimo que hay que saber ahora para predecir después.', 'La posición sola no basta: también la velocidad.', 'Con eso, no importa cómo llegó ahí.', 'Un control que usa todo el estado puede reaccionar antes.'] },
uso: R`
- **Péndulos, drones y cohetes.**
- **Robots con uniones flexibles.**
- **Procesos con varias variables acopladas.**
- **Base** de los observadores y del control óptimo.`,
ref: [['astrom', 'Sistemas lineales y realimentación de estado'], ['ogata', 'Análisis en el espacio de estados'], ['franklin', 'Diseño en espacio de estados']],
};
