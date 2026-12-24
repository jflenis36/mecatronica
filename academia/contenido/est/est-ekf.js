import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Kalman supone que el mundo es una regla recta. Pero un robot gira, y senos y cosenos doblan la regla. ¿Qué hacer? Lo que haces con un mapa de tu ciudad: la Tierra es redonda, pero tu barrio es **casi plano**.

El EKF aplana el mundo justo donde estás, y vuelve a aplanarlo a cada paso. Funciona de maravilla… mientras no te equivoques de barrio.`,
teoria: R`
## El problema no lineal
$$ \mathbf x_{k+1}=\mathbf f(\mathbf x_k,\mathbf u_k)+\mathbf w,\qquad\mathbf z_k=\mathbf h(\mathbf x_k)+\mathbf v $$
Una gaussiana que pasa por una función curva **deja de ser gaussiana**.

## EKF: linealizar en cada paso
$$ F=\frac{\partial\mathbf f}{\partial\mathbf x}\Big|_{\hat{\mathbf x}},\qquad H=\frac{\partial\mathbf h}{\partial\mathbf x}\Big|_{\hat{\mathbf x}^-} $$
El estado se mueve con las funciones **verdaderas**; las jacobianas solo se usan para $P$:
$$ \hat{\mathbf x}^-=\mathbf f(\hat{\mathbf x},\mathbf u),\quad P^-=FPF^T+Q,\quad\hat{\mathbf x}=\hat{\mathbf x}^-+K(\mathbf z-\mathbf h(\hat{\mathbf x}^-)) $$
**Ejemplo central:** robot en el plano que ve una baliza conocida $(l_x,l_y)$ con distancia y ángulo. Con $d_x=l_x-x$, $d_y=l_y-y$, $q=d_x^2+d_y^2$:
$$ \mathbf h=\begin{bmatrix}\sqrt q\\\operatorname{atan2}(d_y,d_x)-\theta\end{bmatrix},\qquad H=\begin{bmatrix}-d_x/\sqrt q&-d_y/\sqrt q&0\\d_y/q&-d_x/q&-1\end{bmatrix} $$
!ojo Envuelve la innovación de ángulo en ±180°. Es el error más común de todos: un salto de 359° destruye el filtro en un paso.

## Cuándo falla
- La incertidumbre es grande comparada con la curvatura: aplanar ya no vale.
- Arranque malo: lineariza en el lugar equivocado y se convence.
- Es **optimista**: su $P$ suele ser menor que el error real. Se corrige inflando $Q$ y $R$.

## UKF: enviar exploradores
En vez de derivar, elige $2n+1$ **puntos sigma** alrededor de la media, los pasa por la función verdadera, y calcula media y covarianza de lo que sale:
$$ \boldsymbol\chi_i=\hat{\mathbf x}\pm\left(\sqrt{(n+\lambda)P}\right)_i $$ # Exacto hasta segundo orden, sin jacobianas. Cuesta parecido.

## Filtro de partículas: muchas hipótesis
Miles de "robots posibles". Se mueven con ruido, se **pesan** según lo bien que explican la medida, y se remuestrean.
$$ N_{ef}=\frac1{\sum w_i^2} $$ # Remuestrea cuando baja de la mitad. Representa cualquier forma, incluso "o aquí, o allá".
Costo: crece exponencialmente con la dimensión. Bueno para 3; imposible para 15.

## Elegir
| | Forma | Costo | Uso típico |
|-|-|-|-|
| KF | una gaussiana, lineal | mínimo | seguimiento |
| EKF | una gaussiana | bajo | IMU, fusión |
| UKF | una gaussiana | bajo | no linealidad fuerte |
| Partículas | cualquiera | alto | localización global |
| Optimización (grafo) | una, pero revisa el pasado | medio | SLAM moderno |

## Orientaciones 3D
No sumes cuaterniones: se estima un pequeño **error de actitud** de tres componentes y se compone con el cuaternión (filtro de estado de error). Es el estándar en drones.`,
form: [[R`F=\partial f/\partial x,\ H=\partial h/\partial x`, 'Linealización local'], [R`\hat x^-=f(\hat x,u)`, 'Predicción con el modelo real'], [R`H_r=[-d_x/r,\ -d_y/r,\ 0]`, 'Jacobiana de una distancia'], [R`N_{ef}=1/\sum w_i^2`, 'Partículas efectivas']],
ejemplo: { t: 'Un robot, una baliza, una corrección', d: { x: 1, y: 1, th: 20, lx: 4, ly: 5, r: 5.3, b: 30, sx: 0.3, st: 5, sr: 0.1, sb: 2 }, c: ({ x, y, th, lx, ly, r, b, sx, st, sr, sb }) => { const D = Math.PI / 180, dx = lx - x, dy = ly - y, q = dx * dx + dy * dy, R = Math.sqrt(q), H = [[-dx / R, -dy / R, 0], [dy / q, -dx / q, -1]], P = [sx * sx, sx * sx, (st * D) ** 2], ze = [R, Math.atan2(dy, dx) - th * D], n = [r - ze[0], b * D - ze[1]], S = [[0, 0], [0, 0]]; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) S[i][j] = H[i].reduce((s, h, k) => s + h * P[k] * H[j][k], 0) + (i === j ? [sr * sr, (sb * D) ** 2][i] : 0); const d = S[0][0] * S[1][1] - S[0][1] ** 2, Si = [[S[1][1] / d, -S[0][1] / d], [-S[0][1] / d, S[0][0] / d]], K = [0, 1, 2].map((k) => [0, 1].map((j) => P[k] * (H[0][k] * Si[0][j] + H[1][k] * Si[1][j]))), dX = K.map((f) => f[0] * n[0] + f[1] * n[1]), Pd = [0, 1, 2].map((k) => P[k] - (K[k][0] * H[0][k] + K[k][1] * H[1][k]) * P[k]); return { dx, dy, R, be: ze[1] / D, n0: n[0], n1: n[1] / D, h11: H[0][0], h12: H[0][1], h21: H[1][0], h22: H[1][1], X: x + dX[0], Y: y + dX[1], T: th + dX[2] / D, a: Math.sqrt(Pd[0]), c: Math.sqrt(Pd[1]), e: Math.sqrt(Pd[2]) / D, rn: Math.hypot(lx - x - dX[0], ly - y - dX[1]), nis: n[0] * (Si[0][0] * n[0] + Si[0][1] * n[1]) + n[1] * (Si[1][0] * n[0] + Si[1][1] * n[1]) }; }, x: R`
**Creencia.** Robot en ({{x}}, {{y}}) ± {{sx}} m, mirando a {{th}}° ± {{st}}°. Baliza conocida en ({{lx}}, {{ly}}).
**Lo que debería ver.** $d=({{dx}},\ {{dy}})$: distancia {{R:2}} m; ángulo $53{,}13-20={{be:2}}^\circ$.
**Lo que ve.** {{r}} m y {{b}}°, con ±{{sr}} m y ±{{sb}}°.
**Innovación:** {{n0:2}} m y {{n1:2}}°.
**Jacobiana:**
$$ H=\begin{bmatrix}{{h11:2}}&{{h12:2}}&0\\{{h21:2}}&{{h22:2}}&-1\end{bmatrix} $$
La primera fila es un vector unitario: la distancia solo informa **a lo largo** de la línea a la baliza.
**Corrección.** Nueva pose: ({{X:2}}, {{Y:2}}) y {{T:1}}°.
Estaba más lejos de lo creído: el robot se retira de la baliza. La nueva distancia calculada, {{rn:2}} m, se acerca a la medida.
**Incertidumbre.** Posición ±{{a:2}} y ±{{c:2}} m; rumbo ±{{e:1}}°. Mejora en todo, pero no del todo: **una sola baliza** deja libre moverse alrededor de ella.
**¿Creíble?** NIS = {{nis:2}} con 2 medidas (límite 9,2 al 99 %).
**Interpretación.** Las derivadas parciales dicen qué enseña cada medida. Dos balizas en direcciones distintas lo resolverían todo.` },
lab: ['localiza', { n: 1000, ini: 'glo', k: 10, sz: 0.5, sm: 15, sec: false, ra: 3 }, ['Empieza global: ¿cuántos grupos de partículas aparecen?', 'Un EKF solo podría tener uno: ¿qué haría aquí?', 'Empieza cerca (loc) y compara lo rápido que converge.']],
ej: [
{ n: 1, g: (r) => ({ x: r.e(-4, 4), y: r.e(-4, 4), t: r.e(-90, 90, 10), a: r.de([-6, -5, 5, 6, 7]), b: r.de([-6, -5, 5, 6, 7]) }), x: 'Un robot en ({{x}}, {{y}}) m mira a {{t}}°. ¿Qué distancia y ángulo predice para una baliza en ({{a}}, {{b}}) m? (Ángulo entre −180° y 180°.)', p: [['r', 'Distancia', 'm'], ['q', 'Ángulo', '°']], piso: { q: 0.4 }, s: ({ x, y, t, a, b }) => { let q = (Math.atan2(b - y, a - x) * 180) / Math.PI - t; q = ((((q + 180) % 360) + 360) % 360) - 180; return { r: Math.hypot(a - x, b - y), q }; }, h: ['$\\operatorname{atan2}(d_y,d_x)-\\theta$, envuelto.'], y: R`{{r:2}} m y {{q:1}}°.`, m: [[({ x, y, a, b }) => ({ q: (Math.atan2(b - y, a - x) * 180) / Math.PI }), 'Resta el rumbo del robot.']] },
{ n: 2, g: (r) => ({ a: r.de([-8, -6, -3, 3, 4, 6, 8]), b: r.de([-8, -6, -4, 3, 4, 6, 8]), n: r.e(-10, 10), s: r.e(5, 50, 5), R: r.e(5, 30, 5) }), x: d => `Una baliza está a (${d.a}, ${d.b}) m del robot. ¿Derivadas de la distancia respecto a $x$ e $y$ del robot? Con ±${d.s} cm de duda en cada eje (independientes) y un sensor de ±${d.R} cm, la distancia medida sale ${d.n} cm mayor. ¿Cuánto se corrige $x$?`, p: [['hx', '$\\partial r/\\partial x$', ''], ['hy', '$\\partial r/\\partial y$', ''], ['c', 'Corrección en x', 'cm']], piso: { c: 0.05 }, s: ({ a, b, n, s, R }) => { const r = Math.hypot(a, b), hx = -a / r, hy = -b / r; return { hx, hy, c: ((s * s * hx) / (s * s + R * R)) * n }; }, h: ['$-d_x/r$, $-d_y/r$.', '$HPH^T=\\sigma^2$, porque la fila es unitaria.'], y: R`{{hx:3}} y {{hy:3}}; {{c:2}} cm.`, m: [[({ a, b, n, s, R }) => ({ hx: a / Math.hypot(a, b), hy: b / Math.hypot(a, b), c: ((s * s * a) / Math.hypot(a, b) / (s * s + R * R)) * n }), 'Al acercarte, la distancia **baja**: el signo es negativo.']] },
{ n: 3, g: (r) => ({ t: r.e(-80, 80, 10), d: r.e(5, 30) / 10, s: r.e(2, 15), p: r.e(5, 30, 5), w: [r.e(1, 9), r.e(1, 9), r.e(1, 9), r.e(1, 9)] }), x: d => `a) Un robot con rumbo ${d.t}° ± ${d.s}° y posición ±${d.p} cm avanza ${f(d.d, 1)} m, sin ruido propio. ¿Qué desviación tiene en $y$ después (EKF)? b) Cuatro partículas tienen pesos proporcionales a ${d.w.join(', ')}. ¿Cuántas partículas efectivas hay?`, p: [['y', 'Desviación en y', 'cm'], ['N', '$N_{ef}$', '']], s: ({ t, d, s, p, w }) => { const D = Math.PI / 180, S = w.reduce((a, b) => a + b, 0); return { y: Math.hypot(p, 100 * d * Math.cos(t * D) * s * D), N: (S * S) / w.reduce((a, b) => a + b * b, 0) }; }, h: ['$P_{yy}^-=P_{yy}+(d\\cos\\theta)^2P_{\\theta\\theta}$.', 'Normaliza y usa $1/\\sum w^2$.'], y: R`{{y:1}} cm; {{N:2}}.`, m: [[({ t, d, s, p }) => ({ y: p + 100 * d * Math.cos((t * Math.PI) / 180) * s * (Math.PI / 180) }), 'Se suman varianzas, no desviaciones.']] },
],
falla: { t: 'un EKF que explota al pasar por detrás de una baliza', x: 'El filtro va perfecto. En un punto preciso del recorrido, cuando la baliza queda justo atrás del robot, la estimación salta 20 metros.', q: '¿Cuál es el error?', l: ['La baliza se movió', 'La innovación de ángulo no se envuelve: −179° contra 179° da 358°', 'Q muy pequeña', 'Pocas partículas'], ok: 1, si: 'Solo ocurre al cruzar ±180°: ese detalle delata la causa.', no: ['El error sería permanente.', '', 'Lo volvería sordo, no saltarín.', 'Un EKF no usa partículas.'] },
preg: [
{ q: 'En el EKF, la jacobiana se usa para…', o: ['mover el estado', 'propagar la incertidumbre', 'medir', 'nada'], ok: 1, si: 'El estado usa la función real.', no: '¿Qué ecuación contiene F?' },
{ q: 'Para "no sé en qué cuarto estoy" conviene…', o: ['EKF', 'filtro de partículas', 'KF', 'mediana'], ok: 1, si: 'Hace falta representar varias hipótesis a la vez.', no: '¿Cuántas campanas tiene una gaussiana?' },
{ q: 'Un N_ef mucho menor que N indica que…', o: ['todo va bien', 'casi todo el peso está en pocas partículas', 'sobran sensores', 'hay que parar'], ok: 1, si: 'Toca remuestrear.', no: 'Calcula N_ef si una tiene peso 1.' },
],
explica: { q: 'Explica con el mapa del barrio qué hace un EKF y cuándo se equivoca.', claves: ['El mundo es curvo, pero cerca parece plano.', 'Se hace un mapa plano justo donde crees estar.', 'Se rehace a cada paso.', 'Si crees estar en otro barrio, el mapa plano no sirve.'] },
uso: R`
- **Drones:** estado de error con IMU y GPS.
- **Localización con balizas.**
- **Baterías:** estado de carga con curva no lineal.
- **Cohetes y satélites.**`,
ref: [['thrun', 'EKF, UKF y filtros de partículas'], ['barfoot', 'Estimación no lineal'], ['siegwart', 'Localización con Kalman']],
};
