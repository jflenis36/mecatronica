import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Vas en un tren sin ventanas y con un reloj: sabes que vas a 100 km/h y puedes **calcular** dónde estás. De pronto ves un cartel borroso: "km 52… o 58". Tu cálculo decía 50. ¿A quién le crees?

A los dos, **según cuánto confíes en cada uno**. Y tras combinarlos sabes más que con cualquiera por separado. Eso, repetido mil veces por segundo, es el filtro de Kalman.`,
teoria: R`
## La idea en una dimensión
Dos opiniones independientes de la misma cantidad: $x_1\pm\sigma_1$ y $x_2\pm\sigma_2$. La mejor mezcla:
$$ x=x_1+K(x_2-x_1),\quad K=\frac{\sigma_1^2}{\sigma_1^2+\sigma_2^2},\quad\sigma^2=(1-K)\sigma_1^2 $$ # K entre 0 (creo en la 1) y 1 (creo en la 2). El resultado es siempre más seguro que ambas.

## El modelo
$$ \mathbf x_{k+1}=F\mathbf x_k+B\mathbf u_k+\mathbf w,\quad\mathbf w\sim N(0,Q);\qquad\mathbf z_k=H\mathbf x_k+\mathbf v,\quad\mathbf v\sim N(0,R) $$
|$Q$|cuánto puede desviarse la realidad de tu modelo en un paso|
|$R$|ruido del sensor: **se mide** con el sensor quieto|
|$P$|incertidumbre actual de la estimación|

## Las cinco ecuaciones
**Predecir** (la incertidumbre crece):
$$ \hat{\mathbf x}^-=F\hat{\mathbf x}+B\mathbf u,\qquad P^-=FPF^T+Q $$
**Corregir** (la incertidumbre baja):
$$ K=P^-H^T(HP^-H^T+R)^{-1} $$
$$ \hat{\mathbf x}=\hat{\mathbf x}^-+K(\mathbf z-H\hat{\mathbf x}^-),\qquad P=(I-KH)P^- $$ # Entre paréntesis, la innovación: la sorpresa. Es un observador de Luenberger que recalcula su ganancia en cada paso.
Con ruido gaussiano y modelo lineal es **óptimo**: ningún otro método da menos varianza (Kalman, 1960).

## La magia: estimar lo que no mides
Midiendo solo posición, con $F=\begin{bmatrix}1&T\\0&1\end{bmatrix}$, el filtro descubre la **velocidad**. ¿Cómo? $P$ aprende que ambas están relacionadas: si la posición sorprende hacia adelante, la velocidad debía ser mayor. Esa correlación vive fuera de la diagonal.
Para aceleración desconocida de desviación $\sigma_a$:
$$ Q=\sigma_a^2\begin{bmatrix}T^4/4&T^3/2\\T^3/2&T^2\end{bmatrix} $$

## Ajustarlo
Solo importa la **proporción** $Q/R$.
|$Q$ grande|sigue rápido, hereda ruido|
|$Q$ pequeña|suave, pero tarda en creer un cambio real|
**Comprobar con la innovación.** Debe ser ruido blanco de media cero, y su tamaño debe coincidir con lo que el filtro espera:
$$ NIS=\nu^TS^{-1}\nu,\quad S=HP^-H^T+R $$ # Promedio ≈ número de medidas. Mucho mayor: filtro demasiado confiado. Mucho menor: desconfiado.
NIS también rechaza medidas absurdas: con una medida, descarta si supera 6,6 (99 %).

## En la práctica
- Arranca con $P$ grande si no sabes nada.
- La forma $P=(I-KH)P^-(I-KH)^T+KRK^T$ es más estable numéricamente.
- Si una medida no llega, solo predice: el filtro lo soporta.
- Con sistema constante, $K$ converge: puedes guardarla y ahorrar todo el cálculo.
!ojo Un filtro con $Q$ muy pequeña **se vuelve sordo**: $P$ baja tanto que ignora los datos. Se llama divergencia y es silenciosa.`,
form: [[R`P^-=FPF^T+Q`, 'Predecir'], [R`K=P^-H^T(HP^-H^T+R)^{-1}`, 'Ganancia'], [R`\hat x=\hat x^-+K(z-H\hat x^-)`, 'Corregir'], [R`NIS=\nu^TS^{-1}\nu`, 'Prueba de coherencia']],
ejemplo: { t: 'Dos pasos completos a mano', d: { T: 1, x0: 0, v0: 1, pp: 1, pv: 1, q: 0.1, R: 4, z1: 3, z2: 3.5 }, c: ({ T, x0, v0, pp, pv, q, R, z1, z2 }) => { const paso = (x, v, a, b, c, z) => { const xp = x + v * T, A = a + 2 * b * T + c * T * T + (q * T ** 4) / 4, B = b + c * T + (q * T ** 3) / 2, C = c + q * T * T, S = A + R, k1 = A / S, k2 = B / S, n = z - xp; return { xp, A, B, C, S, k1, k2, n, x: xp + k1 * n, v: v + k2 * n, a: (1 - k1) * A, b: (1 - k1) * B, c: C - k2 * B, nis: (n * n) / S }; }, p = paso(x0, v0, pp, 0, pv, z1), s = paso(p.x, p.v, p.a, p.b, p.c, z2), o = {}; for (const k in p) { o[`${k}_1`] = p[k]; o[`${k}_2`] = s[k]; } return { ...o, s0: Math.sqrt(R), s1: Math.sqrt(p.a), s2: Math.sqrt(s.a), sv: Math.sqrt(s.c) }; }, x: R`
**Situación.** Un carro: creemos $x=0\pm1$ m, $v=1\pm1$ m/s. Aceleración desconocida, $\sigma_a^2={{q}}$. Un sensor de posición con $R={{R}}$ (±{{s0:0}} m), cada segundo.
**Paso 1, predecir.** $\hat x^-={{xp_1:2}}$ m.
$$ P^-=\begin{bmatrix}{{A_1:3}}&{{B_1:3}}\\{{B_1:3}}&{{C_1:3}}\end{bmatrix} $$
La incertidumbre de posición se duplicó: no saber la velocidad pasa factura. Y apareció la **correlación** ({{B_1:2}}).
**Corregir con** $z={{z1}}$. Innovación {{n_1:2}}; $S={{S_1:3}}$; $K=({{k1_1:3}},\ {{k2_1:3}})$.
$$ \hat x={{x_1:2}}\ \text{m},\quad\hat v={{v_1:2}}\ \text{m/s} $$
El sensor solo midió posición, pero **la velocidad también se corrigió**: si apareció más adelante, iba más rápido.
Incertidumbre: ±{{s1:2}} m, mejor que la predicción (±1,42) y que el sensor (±2).
**Paso 2.** Predice {{xp_2:2}} m; llega $z={{z2}}$; innovación {{n_2:2}}; $K=({{k1_2:3}},\ {{k2_2:3}})$. Queda $\hat x={{x_2:2}}$, $\hat v={{v_2:2}}$, ±{{s2:2}} m y ±{{sv:2}} m/s.
**¿Medidas creíbles?** NIS = {{nis_1:2}} y {{nis_2:2}}: muy por debajo de 6,6.
**Interpretación.** El filtro no promedia: **razona** con el modelo. Un número que no mides queda atado a los que sí.` },
lab: ['kalman', { tr: 'cte', sr: 0.3, R: 0.3, Q: 0.3, cada: 0.2, cie: false }, ['Pon Q casi en cero y cambia a maniobra: mira cómo se vuelve sordo.', 'Miente en R (diez veces menor): ¿qué pasa con la estimación?', 'Corta las medidas y observa crecer la incertidumbre.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(20, 80), s: r.e(1, 9), k: r.e(-12, 12), t: r.e(1, 9) }), x: d => `Un cálculo dice ${d.a} ± ${d.s} cm; un sensor, ${d.a + d.k} ± ${d.t} cm. ¿Ganancia, estimación combinada e incertidumbre?`, p: [['K', '$K$', ''], ['x', 'Estimación', 'cm'], ['q', 'Desviación', 'cm']], s: ({ a, s, k, t }) => { const K = (s * s) / (s * s + t * t); return { K, x: a + K * k, q: Math.sqrt(1 - K) * s }; }, h: ['$K=\\sigma_1^2/(\\sigma_1^2+\\sigma_2^2)$.'], y: R`K = {{K:3}}; {{x:2}} ± {{q:2}} cm.`, m: [[({ s, t }) => ({ K: s / (s + t) }), 'Se pesan las **varianzas**, no las desviaciones.']] },
{ n: 2, g: (r) => ({ P: r.e(1, 20) / 10, q: r.e(1, 20) / 10, R: r.e(5, 60, 5) / 10, x: r.e(10, 30), u: r.e(-3, 3), n: r.e(-4, 4) }), x: d => `Filtro escalar: estimación ${d.x}, $P=${f(d.P, 1)}$. Se ordena un cambio de ${d.u}, con $Q=${f(d.q, 1)}$. Llega la medida ${d.x + d.u + d.n}, con $R=${f(d.R, 1)}$. ¿$P^-$, ganancia, estimación y $P$ final?`, p: [['m', '$P^-$', ''], ['K', '$K$', ''], ['e', 'Estimación', ''], ['F', '$P$', '']], s: ({ P, q, R, x, u, n }) => { const m = P + q, K = m / (m + R); return { m, K, e: x + u + K * n, F: (1 - K) * m }; }, h: ['Predice: suma $u$ y suma $Q$ a $P$.', 'Corrige con la innovación.'], y: R`{{m:2}}; {{K:3}}; {{e:2}}; {{F:3}}.`, m: [[({ P, R }) => ({ K: P / (P + R) }), 'Usa $P^-$, después de sumar $Q$.']] },
{ n: 3, g: (r) => ({ a: r.e(5, 40, 5) / 10, b: r.e(1, 9) / 10, c: r.e(10, 40, 5) / 10, R: r.e(5, 60, 5) / 10, v: r.e(-10, 20) / 10, n: r.de([-4, -3, -2, 2, 3, 4, 8]) }), x: d => `Tras predecir, $P^-=\\begin{bmatrix}${f(d.a, 1)}&${f(d.b, 1)}\\\\${f(d.b, 1)}&${f(d.c, 1)}\\end{bmatrix}$ (posición y velocidad) y la velocidad estimada es ${f(d.v, 1)} m/s. Se mide solo posición, $R=${f(d.R, 1)}$, con innovación ${d.n} m. ¿Ganancia de velocidad, velocidad corregida y NIS? ¿Se rechaza la medida (límite 6,63)?`, p: [['k', '$K_v$', ''], ['w', 'Velocidad', 'm/s'], ['N', 'NIS', ''], ['q', '¿Rechazar?', '', [['s', 'Sí'], ['n', 'No']]]], piso: { w: 0.01 }, s: ({ a, b, R, v, n }) => { const S = a + R, k = b / S, N = (n * n) / S; return { k, w: v + k * n, N, q: N > 6.63 ? 's' : 'n' }; }, h: ['$K_v=P_{12}/S$.', '$NIS=\\nu^2/S$.'], y: R`{{k:3}}; {{w:3}} m/s; NIS = {{N:2}}.`, m: [[({ R, n }) => ({ N: (n * n) / R }), 'La innovación también trae la duda de la predicción: $S=P^-+R$.']] },
],
falla: { t: 'un filtro impecable que no se entera de un giro', x: 'Un filtro sigue un vehículo en recta con un error bajísimo. El vehículo dobla y el filtro continúa recto varios segundos. Q se había puesto en 10⁻⁶ "porque quedaba más suave".', q: '¿Qué ocurrió?', l: ['El sensor falló', 'P se hizo minúscula, K cayó a casi cero y el filtro ignora las medidas', 'Falta memoria', 'R es muy pequeña'], ok: 1, si: 'Decirle "mi modelo es perfecto" lo vuelve sordo. La señal de alarma: innovaciones que crecen todas hacia el mismo lado.', no: ['Las medidas mostraban el giro.', '', 'No es de recursos.', 'Con R pequeña creería de más en el sensor.'] },
preg: [
{ q: 'Si R es enorme, la ganancia K…', o: ['tiende a 1', 'tiende a 0', 'no cambia', 'es negativa'], ok: 1, si: 'Sensor malo: confía en el modelo.', no: 'Mira la fórmula de K.' },
{ q: 'El filtro estima la velocidad sin medirla gracias a…', o: ['derivar la posición', 'la correlación entre posición y velocidad en P', 'un sensor oculto', 'Q'], ok: 1, si: 'Está fuera de la diagonal.', no: '¿Qué término de P aparece en K_v?' },
{ q: 'Las innovaciones de un filtro sano son…', o: ['cero', 'ruido de media cero sin patrón', 'crecientes', 'constantes'], ok: 1, si: 'Si hay patrón, queda información sin usar.', no: '¿Qué significaría que siempre fueran positivas?' },
],
explica: { q: 'Explica con el tren y el cartel borroso qué hace el filtro de Kalman.', claves: ['Calcula dónde debería estar.', 'Mira una medida imperfecta.', 'Las mezcla según la confianza en cada una.', 'La sorpresa corrige también lo que no se midió, como la velocidad.'] },
uso: R`
- **Navegación:** del Apolo a tu teléfono.
- **Seguimiento por radar o cámara.**
- **Estado de carga de baterías.**
- **Drones y robots:** en todos.`,
ref: [['barfoot', 'Estimación lineal gaussiana'], ['thrun', 'Filtros gaussianos'], ['astrom', 'Filtro de Kalman']],
};
